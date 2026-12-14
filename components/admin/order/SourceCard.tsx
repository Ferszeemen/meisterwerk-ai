type SourceCardProps = {
  source: string;
};

const SOURCE_LABELS: Record<string, string> = {
  website: "Website",
  whatsapp: "WhatsApp",
  email: "E-Mail",
  phone: "Telefon",
  referral: "Empfehlung",
  other: "Sonstiges",
};

export default function SourceCard({ source }: SourceCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Quelle
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Herkunft der Kundenanfrage.
      </p>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Anfragequelle
        </p>

        <p className="mt-1 font-semibold text-slate-950">
          {SOURCE_LABELS[source] ?? source ?? "—"}
        </p>
      </div>
    </section>
  );
}
