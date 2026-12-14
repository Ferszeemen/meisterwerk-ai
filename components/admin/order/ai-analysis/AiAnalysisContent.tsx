import { parseAnalysis } from "./parse-analysis";
import type { AiAnalysisContentProps } from "./types";

export default function AiAnalysisContent({
  explanation,
}: AiAnalysisContentProps) {
  const analysis = parseAnalysis(explanation);

  if (!analysis.summary) {
    return (
      <p className="text-sm text-slate-500">Keine KI-Analyse verfügbar.</p>
    );
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h4 className="relative pl-4 text-sm font-semibold leading-5 text-slate-900 before:absolute before:left-0 before:top-1/2 before:h-2 before:w-2 before:-translate-y-1/2 before:rounded-full before:bg-amber-500">
          Ergebnis der KI-Analyse
        </h4>

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="break-words text-sm font-medium leading-6 text-amber-950">
            {analysis.summary}
          </p>
        </div>
      </section>

      {analysis.paragraphs.length > 0 && (
        <section className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Begründung</h4>

          <div className="space-y-3">
            {analysis.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      )}

      {analysis.questions.length > 0 && (
        <section className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Offene Fragen und Prüfpunkte
          </h4>

          <ol className="space-y-3">
            {analysis.questions.map((question, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  {index + 1}
                </span>

                <p className="min-w-0 break-words pt-0.5 text-sm leading-6 text-slate-600">
                  {question}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {analysis.conclusion && (
        <section className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Fazit</h4>

          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
              {analysis.conclusion}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
