import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { authorizeDemoUser } from "@/lib/server/demo/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  const auth = await authorizeDemoUser(request);
  if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("demo_sessions")
    .select("id,verified_email,expires_at,status")
    .eq("user_id", auth.userId)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Demo session lookup failed", error.code);
    return json({ ok: false, reason: "session_lookup_failed" }, 503);
  }
  if (!data) return json({ ok: true, active: false });
  if (data.verified_email.toLowerCase() !== auth.verifiedEmail) {
    return json({ ok: false, reason: "email_changed" }, 403);
  }
  return json({
    ok: true,
    active: true,
    session: {
      id: data.id,
      expiresAt: data.expires_at,
      email: data.verified_email,
    },
  });
}

export async function POST(request: Request) {
  const auth = await authorizeDemoUser(request);
  if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("demo_get_or_create_session", {
    p_user_id: auth.userId,
    p_ip_hash: auth.ipHash,
    p_request_key: randomUUID(),
  });

  if (error) {
    console.error("Demo session RPC failed", error.code);
    return json({ ok: false, reason: "session_creation_failed" }, 503);
  }

  if (!data || data.ok !== true) {
    const reason =
      typeof data?.reason === "string" ? data.reason : "session_denied";
    const status =
      reason === "demo_disabled"
        ? 503
        : reason === "email_not_verified" ||
            reason === "owner_account" ||
            reason === "email_changed"
          ? 403
          : reason.endsWith("_limit")
            ? 429
            : 400;
    return json({ ok: false, reason }, status);
  }
  const seed = await admin.rpc("demo_seed_session_orders", {
    p_user_id: auth.userId,
    p_session_id: data.session_id,
  });
  if (seed.error) {
    console.error("Demo sample order seeding failed", seed.error.code);
    return json({ ok: false, reason: "session_initialization_failed" }, 503);
  }

  return json(
    {
      ok: true,
      created: data.created === true,
      session: {
        id: data.session_id,
        expiresAt: data.expires_at,
        email: data.verified_email,
      },
    },
    data.created === true ? 201 : 200,
  );
}
