import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function getAdminOrder(orderId: string, sessionId: string) {
  const supabase = createAdminClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      created_at,
      updated_at,
      customer_name,
      customer_email,
      customer_phone,
      customer_plz,
      customer_location,
      subject,
      description,
      trade_type,
      status,
      source,
      intake_status,
      image_count,
      expected_image_count,
      requires_manual_estimate,
      manual_estimate_reason,
      manual_estimate_min,
      manual_estimate_max,
      ai_estimate_stale,
      ai_estimate_min,
      ai_estimate_max,
      ai_confidence,
      admin_notes
    `,
    )
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();

  if (error) {
    console.error("Admin order load failed:", error);

    throw new Error("Der Auftrag konnte nicht geladen werden.");
  }

  return order;
}
