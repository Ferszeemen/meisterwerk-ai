import { createAdminClient } from "@/lib/supabase/admin";

const ORDERS_PER_PAGE = 12;

const ORDER_STATUSES = ["in_progress", "in_execution", "completed"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

type GetOrdersOptions = {
  sessionId: string;
  search?: string;
  status?: string;
  page?: number;
};

export function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

export async function getOrders({
  sessionId,
  search = "",
  status = "",
  page = 1,
}: GetOrdersOptions) {
  const supabase = createAdminClient();

  const normalizedSearch = search
    .trim()
    .slice(0, 80)
    .replace(/[,()%_\\"]/g, " ")
    .trim();
  const safePage = Math.max(1, page);

  const from = (safePage - 1) * ORDERS_PER_PAGE;

  const to = from + ORDERS_PER_PAGE - 1;

  let query = supabase
    .from("orders")
    .select(
      `
    id,
    created_at,
    customer_name,
    customer_email,
    customer_plz,
    customer_location,
    status,
    image_count,
    requires_manual_estimate,
    ai_estimate_stale,
    ai_estimate_min,
    ai_estimate_max
  `,
      {
        count: "exact",
      },
    )
    .eq("intake_status", "ready")
    .eq("demo_session_id", sessionId);

  if (normalizedSearch) {
    query = query.or(
      [
        `customer_name.ilike.%${normalizedSearch}%`,
        `customer_email.ilike.%${normalizedSearch}%`,
        `customer_plz.ilike.%${normalizedSearch}%`,
        `customer_location.ilike.%${normalizedSearch}%`,
      ].join(","),
    );
  }

  if (isOrderStatus(status)) {
    query = query.eq("status", status);
  }

  const result = await query
    .order("created_at", {
      ascending: false,
    })
    .range(from, to);

  return {
    ...result,
    page: safePage,
    pageSize: ORDERS_PER_PAGE,
    totalPages: Math.max(1, Math.ceil((result.count ?? 0) / ORDERS_PER_PAGE)),
  };
}
