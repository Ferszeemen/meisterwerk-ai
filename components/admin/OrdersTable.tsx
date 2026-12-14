import Link from "next/link";

type Order = {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_plz: string;
  customer_location: string | null;
  image_count: number;
  status: string;
  requires_manual_estimate: boolean;
  ai_estimate_stale: boolean;
  ai_estimate_min: number | null;
  ai_estimate_max: number | null;
};

type OrdersTableProps = {
  orders: Order[];
};

export default function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Kunde
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Standort
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Fotos
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>

              <th className="whitespace-nowrap px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                KI-Schätzung
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Eingang
              </th>

              <th className="px-6 py-4">
                <span className="sr-only">Öffnen</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-slate-50">
                <td className="px-6 py-5">
                  <p className="font-semibold text-slate-950">
                    {order.customer_name}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {order.customer_email}
                  </p>
                </td>

                <td className="px-6 py-5">
                  <p className="text-sm font-medium text-slate-900">
                    {order.customer_plz}
                    {order.customer_location
                      ? ` ${order.customer_location}`
                      : ""}
                  </p>
                </td>

                <td className="px-6 py-5">
                  <p className="text-sm text-slate-700">
                    {order.image_count ?? 0}
                  </p>
                </td>

                <td className="px-6 py-5">
                  <div className="flex flex-col gap-2">
                    <StatusBadge status={order.status} />

                    {order.requires_manual_estimate && (
                      <span className="text-xs font-medium text-amber-700">
                        Manuelle Prüfung
                      </span>
                    )}
                  </div>
                </td>

                <td className="whitespace-nowrap px-6 py-5">
                  <p className="text-sm font-medium tabular-nums text-slate-800">
                    {formatEstimate(
                      order.ai_estimate_min,
                      order.ai_estimate_max,
                    )}
                  </p>
                  {order.ai_estimate_stale && <p className="mt-1 text-xs font-medium text-amber-700">Veraltet</p>}
                </td>

                <td className="px-6 py-5">
                  <p className="whitespace-nowrap text-sm text-slate-600">
                    {formatDate(order.created_at)}
                  </p>
                </td>

                <td className="px-6 py-5 text-right">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="whitespace-nowrap text-sm font-semibold text-slate-900 underline-offset-4 hover:underline"
                  >
                    Öffnen →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    in_progress: "Neu",
    in_execution: "In Bearbeitung",
    completed: "Abgeschlossen",
  };

  return (
    <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
      {labels[status] ?? status}
    </span>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatEstimate(min: number | null, max: number | null) {
  if (
    min == null ||
    max == null ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min < 0 ||
    max < min
  ) {
    return "—";
  }

  const formatter = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 2,
  });

  if (min === max) {
    return `${formatter.format(min)} €`;
  }

  return `${formatter.format(min)}–${formatter.format(max)} €`;
}
