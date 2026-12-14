"use client";

import { useState } from "react";

import { Card, InfoBlock } from "@/components/admin/order/primitives";

import AiAnalysisModal from "./ai-analysis/AiAnalysisModal";
import { getShortReason } from "./ai-analysis/parse-analysis";

type ProcessingCardProps = {
  status: string;
  intakeStatus: string | null;
  photoCount: number;
  expectedImageCount: number | null;
  documentCount: number;
  requiresManualEstimate: boolean;
  aiEstimateStale?: boolean;
  manualEstimateReason: string | null;
};

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    in_progress: "Neu",
    in_execution: "In Bearbeitung",
    completed: "Abgeschlossen",
  };

  return labels[status] ?? status;
}

export default function ProcessingCard({
  status,
  intakeStatus,
  photoCount,
  expectedImageCount,
  documentCount,
  requiresManualEstimate,
  aiEstimateStale = false,
  manualEstimateReason,
}: ProcessingCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const fullReason = manualEstimateReason?.trim() ?? "";

  const shortReason = fullReason ? getShortReason(fullReason) : "";

  return (
    <>
      <Card title="Bearbeitung">
        <InfoBlock label="Auftragsstatus" value={getStatusLabel(status)} />

        <InfoBlock label="Upload-Status" value={intakeStatus} />

        <InfoBlock label="Fotos aktuell" value={String(photoCount)} />

        <InfoBlock
          label="Beim Kunden erwartet"
          value={String(expectedImageCount ?? 0)}
        />

        <InfoBlock label="Dokumente" value={String(documentCount)} />

        <InfoBlock
          label="Manuelle Prüfung"
          value={requiresManualEstimate ? "Ja" : "Nein"}
        />

        {fullReason && (
          <div className="space-y-2">
            {aiEstimateStale && <p className="text-sm font-medium text-amber-700">Vorherige KI-Analyse (veraltet)</p>}
            <InfoBlock
              label={requiresManualEstimate ? "Grund" : "KI-Zusammenfassung"}
              value={shortReason}
            />

            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="cursor-pointer rounded-md text-sm font-semibold text-slate-700 underline underline-offset-4 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Details anzeigen
            </button>
          </div>
        )}
      </Card>

      {showDetails && fullReason && (
        <AiAnalysisModal
          explanation={fullReason}
          onClose={() => setShowDetails(false)}
        />
      )}
    </>
  );
}
