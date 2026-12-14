import { createAdminClient } from "@/lib/supabase/admin";

export async function getOrderStats(sessionId: string) {
  const supabase = createAdminClient();

  const [totalResult, completedResult] = await Promise.all([
    supabase
      .from("orders")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("intake_status", "ready")
      .eq("demo_session_id", sessionId),

    supabase
      .from("orders")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("intake_status", "ready")
      .eq("demo_session_id", sessionId)
      .eq("status", "completed"),
  ]);

  if (totalResult.error || completedResult.error) {
    console.error(
      "Order stats loading failed:",
      totalResult.error ?? completedResult.error,
    );

    return null;
  }

  const total = totalResult.count ?? 0;
  const completed = completedResult.count ?? 0;

  return {
    total,
    open: Math.max(0, total - completed),
    completed,
  };
}
