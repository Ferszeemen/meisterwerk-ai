import type { ReactNode } from "react";

export function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        {title}
      </h2>

      <div className="mt-6">{children}</div>
    </section>
  );
}

export function InfoLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </p>
  );
}

export function InfoBlock({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="mb-5 last:mb-0">
      <InfoLabel>{label}</InfoLabel>

      <p className="mt-1 break-words text-slate-900">{value || "—"}</p>
    </div>
  );
}
