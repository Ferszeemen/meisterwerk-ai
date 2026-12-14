import "server-only";

import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DemoSessionResult } from "./require-session";

type Session = Extract<DemoSessionResult, { ok: true }>["session"];
type QuotaAction =
  "upload" | "ai_manual" | "ai_auto" | "order_edit" | "result_email";

export async function reserveDemoAction(
  session: Session,
  action: QuotaAction,
  metadata: Record<string, unknown> = {},
  requestKey = randomUUID(),
) {
  const { data, error } = await createAdminClient().rpc("demo_reserve_action", {
    p_user_id: session.userId,
    p_session_id: session.id,
    p_ip_hash: session.ipHash,
    p_action: action,
    p_request_key: `${action}:${requestKey}`,
    p_metadata: metadata,
  });
  if (error) {
    console.error("Demo quota reservation failed:", error.code);
    throw new Error("quota_unavailable");
  }
  return {
    ok: data?.ok === true && data?.reused !== true,
    reason: String(data?.reason ?? "rate_limited"),
    eventId: Number(data?.event_id ?? 0),
  };
}

export async function finishDemoAction(
  session: Session,
  eventId: number,
  success: boolean,
) {
  const { data, error } = await createAdminClient().rpc("demo_finish_action", {
    p_event_id: eventId,
    p_user_id: session.userId,
    p_success: success,
  });
  if (error || data !== true)
    console.error("Demo quota completion failed:", error?.code ?? "not_found");
}
