import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { authorizeDemoUser } from "@/lib/server/demo/auth";

type DemoSession = {
  id: string;
  userId: string;
  verifiedEmail: string;
  createdAt: string;
  expiresAt: string;
  ipHash: string;
};

export type DemoSessionResult =
  | { ok: true; session: DemoSession }
  | { ok: false; status: number; reason: string };

export async function requireDemoSession(
  request: Request,
): Promise<DemoSessionResult> {
  const auth = await authorizeDemoUser(request);
  if (!auth.ok) return auth;

  const admin = createAdminClient();
  const { data: settings, error: settingsError } = await admin
    .from("demo_settings")
    .select("config")
    .eq("id", true)
    .single();

  if (settingsError || !settings) {
    console.error("Demo configuration lookup failed", settingsError?.code);
    return { ok: false, status: 503, reason: "demo_unavailable" };
  }
  if (settings.config?.enabled !== true) {
    return { ok: false, status: 503, reason: "demo_disabled" };
  }

  const { data: session, error } = await admin
    .from("demo_sessions")
    .select("id,user_id,verified_email,created_at,expires_at")
    .eq("user_id", auth.userId)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Demo session lookup failed", error.code);
    return { ok: false, status: 503, reason: "session_lookup_failed" };
  }
  if (!session) {
    return { ok: false, status: 403, reason: "session_inactive" };
  }
  if (session.verified_email.toLowerCase() !== auth.verifiedEmail) {
    return { ok: false, status: 403, reason: "email_changed" };
  }

  return {
    ok: true,
    session: {
      id: session.id,
      userId: auth.userId,
      verifiedEmail: auth.verifiedEmail,
      createdAt: session.created_at,
      expiresAt: session.expires_at,
      ipHash: auth.ipHash,
    },
  };
}
