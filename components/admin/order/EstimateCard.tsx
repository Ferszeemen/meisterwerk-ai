import {
  Card,
  InfoBlock,
  InfoLabel,
} from "@/components/admin/order/primitives";

type EstimateCardProps = {
  aiEstimateStale?: boolean;
  aiEstimateMin: number | null;
  aiEstimateMax: number | null;
  manualEstimateMin: number | null;
  manualEstimateMax: number | null;
  aiConfidence: number | null;
};

export default function EstimateCard({
  aiEstimateStale = false,
  aiEstimateMin,
  aiEstimateMax,
  manualEstimateMin,
  manualEstimateMax,
  aiConfidence,
}: EstimateCardProps) {
  return (
    <Card title="Einschätzung">
      <Estimate title="AI" min={aiEstimateMin} max={aiEstimateMax} />
      {aiEstimateStale && <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">KI-Einschätzung veraltet. Bitte starten Sie bei Bedarf eine neue Analyse.</p>}

      <div className="my-6 border-t border-slate-200" />

      <Estimate
        title="Manuell"
        min={manualEstimateMin}
        max={manualEstimateMax}
      />

      {aiConfidence !== null && (
        <>
          <div className="my-6 border-t border-slate-200" />

          <InfoBlock label="AI Confidence" value={String(aiConfidence)} />
        </>
      )}
    </Card>
  );
}

function Estimate({
  title,
  min,
  max,
}: {
  title: string;
  min: number | null;
  max: number | null;
}) {
  return (
    <div>
      <InfoLabel>{title}</InfoLabel>

      <p className="mt-2 text-lg font-semibold text-slate-950">
        {formatEstimate(min, max)}
      </p>
    </div>
  );
}

function formatEstimate(min: number | null, max: number | null) {
  if (min === null && max === null) {
    return "Noch nicht verfügbar";
  }

  if (min !== null && max !== null) {
    return `${formatEuro(min)} – ${formatEuro(max)}`;
  }

  return formatEuro(min ?? max ?? 0);
}

function formatEuro(value: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}
