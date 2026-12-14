import type { SupabaseClient } from "@supabase/supabase-js";

type DeleteAdminOrderResult =
  { ok: true } | { ok: false; status: 404 | 500; error: string };

export async function deleteAdminOrder(
  adminClient: SupabaseClient,
  orderId: string,
  sessionId: string,
): Promise<DeleteAdminOrderResult> {
  const { data, error } = await adminClient.rpc("demo_delete_order", {
    p_order_id: orderId,
    p_session_id: sessionId,
  });

  if (error) {
    console.error("Order deletion failed:", error.code);
    return {
      ok: false,
      status: 500,
      error: "Der Auftrag konnte nicht gelöscht werden.",
    };
  }
  if (data !== true) {
    return { ok: false, status: 404, error: "Auftrag nicht gefunden." };
  }

  return { ok: true };
}
