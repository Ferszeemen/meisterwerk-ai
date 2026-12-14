type OrderHeaderProps = {
  customerName: string;
  createdAt: string | null;
  status: string;
};

export default function OrderHeader({
  customerName,
  createdAt,
  status,
}: OrderHeaderProps) {
  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="break-words text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          {customerName}
        </h1>

        <p className="mt-3 text-slate-600">
          Eingegangen am {formatDate(createdAt)}
        </p>
      </div>

      <StatusBadge status={status} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="w-fit rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
      {getStatusLabel(status)}
    </span>
  );
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    in_progress: "Neu",
    in_execution: "In Bearbeitung",
    completed: "Abgeschlossen",
  };

  return labels[status] ?? status;
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
