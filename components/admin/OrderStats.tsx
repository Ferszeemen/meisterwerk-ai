type OrderStatsProps = {
  total: number;
  open: number;
  completed: number;
};

export default function OrderStats({
  total,
  open,
  completed,
}: OrderStatsProps) {
  const stats = [
    {
      label: "Aufträge insgesamt",
      value: total,
    },
    {
      label: "Offene Aufträge",
      value: open,
    },
    {
      label: "Abgeschlossen",
      value: completed,
    },
  ];

  return (
    <div className="mb-8 grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}
