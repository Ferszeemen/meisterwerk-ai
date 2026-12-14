import "server-only";

import { createHmac } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type DemoAuthResult =
  | { ok: true; userId: string; verifiedEmail: string; ipHash: string }
  | { ok: false; status: number; reason: string };

function getTrustedIp(request: Request): string | null {
  const header = process.env.DEMO_TRUSTED_IP_HEADER?.toLowerCase();
  if (!header || !/^[a-z0-9-]+$/.test(header)) return null;
  const value = request.headers.get(header)?.trim();
  if (!value || value.length > 128 || value.includes(",") || /\s/.test(value))
    return null;

  if (!/^[0-9a-fA-F:.]+$/.test(value)) return null;
  return value.toLowerCase();
}

export async function authorizeDemoUser(
  request: Request,
): Promise<DemoAuthResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user)
    return { ok: false, status: 401, reason: "not_authenticated" };
  if (!user.email || !user.email_confirmed_at) {
    return { ok: false, status: 403, reason: "email_not_verified" };
  }
  if (user.id === process.env.OWNER_AUTH_USER_ID) {
    return { ok: false, status: 403, reason: "owner_account" };
  }

  const ip =
    getTrustedIp(request) ??
    (process.env.NODE_ENV === "development" ? "local-development" : null);
  const secret = process.env.DEMO_IP_HASH_SECRET;
  if (!ip || !secret || secret.length < 32) {
    console.error("Demo IP trust configuration missing or invalid");
    return { ok: false, status: 503, reason: "demo_not_configured" };
  }

  const admin = createAdminClient();
  const { data: owner, error: ownerError } = await admin
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (ownerError) {
    console.error("Demo owner lookup failed", ownerError.code);
    return { ok: false, status: 503, reason: "authorization_unavailable" };
  }
  if (owner) return { ok: false, status: 403, reason: "owner_account" };

  return {
    ok: true,
    userId: user.id,
    verifiedEmail: user.email.toLowerCase(),
    ipHash: createHmac("sha256", secret).update(ip).digest("hex"),
  };
}
