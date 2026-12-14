import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function ownsDemoOrder(orderId: string, sessionId: string) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(orderId))
    return false;
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("demo_session_id", sessionId)
    .maybeSingle();
  if (error) throw new Error("Order ownership check failed");
  return Boolean(data);
}
