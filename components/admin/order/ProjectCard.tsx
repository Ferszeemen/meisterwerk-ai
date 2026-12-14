type ProjectCardProps = {
  subject: string | null;
  description: string;
  tradeType: string | null;
};

export default function ProjectCard({
  subject,
  description,
  tradeType,
}: ProjectCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        Projekt
      </h2>

      <div className="mt-6">
        {subject && (
          <div>
            <InfoLabel>Betreff (optional)</InfoLabel>

            <p className="mt-1 font-semibold text-slate-950">{subject}</p>
          </div>
        )}

        <div className={subject ? "mt-6" : undefined}>
          <InfoLabel>Beschreibung</InfoLabel>

          <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-700">
            {description}
          </p>
        </div>

        {tradeType && (
          <div className="mt-6">
            <InfoLabel>Gewerk</InfoLabel>

            <p className="mt-1 text-slate-900">{tradeType}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function InfoLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </p>
  );
}
