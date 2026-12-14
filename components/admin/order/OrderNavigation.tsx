import Link from "next/link";

type OrderNavigationProps = {
  previousOrderId: string | null;
  nextOrderId: string | null;
};

export default function OrderNavigation({
  previousOrderId,
  nextOrderId,
}: OrderNavigationProps) {
  return (
    <div className="mb-10">
      <Link
        href="/admin"
        className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        ← Zurück zu den Aufträgen
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {previousOrderId ? (
          <Link
            href={`/admin/orders/${previousOrderId}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            ← Vorheriger Auftrag
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400">
            ← Vorheriger Auftrag
          </span>
        )}

        {nextOrderId ? (
          <Link
            href={`/admin/orders/${nextOrderId}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Nächster Auftrag →
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400">
            Nächster Auftrag →
          </span>
        )}
      </div>
    </div>
  );
}
