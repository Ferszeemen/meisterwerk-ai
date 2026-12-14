import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function getOrderNavigation(
  currentOrderId: string,
  sessionId: string,
) {
  const supabase = createAdminClient();

  const { data: orderedOrders, error } = await supabase
    .from("orders")
    .select("id")
    .eq("demo_session_id", sessionId)
    .eq("intake_status", "ready")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("Admin order navigation load failed:", error);

    throw new Error("Die Auftragsnavigation konnte nicht geladen werden.");
  }

  const currentIndex = (orderedOrders ?? []).findIndex(
    (order) => order.id === currentOrderId,
  );

  return {
    previousOrderId:
      currentIndex > 0 ? orderedOrders![currentIndex - 1].id : null,

    nextOrderId:
      currentIndex >= 0 && currentIndex < (orderedOrders?.length ?? 0) - 1
        ? orderedOrders![currentIndex + 1].id
        : null,
  };
}
