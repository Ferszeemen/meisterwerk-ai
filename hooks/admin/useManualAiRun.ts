"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import type {
  ApiResponse,
  Notice,
} from "@/components/admin/order/ai-estimate/types";

const POLL_INTERVAL = 3000;
const MAX_POLL_DURATION = 5 * 60 * 1000;

function getFallbackError(status: number): string {
  if (status === 401 || status === 403) {
    return "Ihre Sitzung ist abgelaufen oder Sie haben keine Berechtigung.";
  }

  if (status === 409) {
    return "Der KI-Start ist derzeit nicht möglich. Bitte den Auftragsstatus prüfen.";
  }

  if (status === 429) {
    return "Zu viele Anfragen. Bitte versuchen Sie es später erneut.";
  }

  if (status >= 500) {
    return "Der KI-Dienst ist momentan nicht verfügbar.";
  }

  return "Die KI-Anfrage konnte nicht verarbeitet werden.";
}

function getClaimError(
  reason?: string
): string | null {
  switch (reason) {
    case "fuenf_minuten_warten":
      return "Bitte warten Sie 5 Minuten vor dem nächsten KI-Start.";

    case "tageslimit_erreicht":
      return "Maximal 3 KI-Starts innerhalb von 24 Stunden erlaubt.";

    case "bereits_in_bearbeitung":
      return "Dieser Auftrag wird bereits von der KI verarbeitet.";

    case "auftrag_nicht_bereit":
      return "Der Auftrag ist noch nicht bereit für die KI-Analyse.";

    case "auftrag_nicht_gefunden":
      return "Der Auftrag wurde nicht gefunden.";

    case "ungueltige_anfrage":
      return "Ungültige Anfrage. Bitte versuchen Sie es erneut.";

    default:
      return null;
  }
}

export function useManualAiRun(orderId: string) {
  const router = useRouter();

  const [notice, setNotice] = useState<Notice | null>(
    null
  );

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [activeRunId, setActiveRunId] = useState<
    string | null
  >(null);

  const submitLock = useRef(false);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const startAnalysis = useCallback(
    async (sendEmail: boolean): Promise<void> => {

      if (submitLock.current) return;

      submitLock.current = true;
      setIsSubmitting(true);
      setNotice(null);

      try {
        const response = await fetch(
          `/api/admin/orders/${encodeURIComponent(orderId)}/send-to-ai`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ sendEmail }),
            cache: "no-store",
          }
        );

        let data: ApiResponse = {};

        try {
          data = (await response.json()) as ApiResponse;
        } catch {

        }

        if (!response.ok) {
          const isUncertain =
            data.reason === "delivery_uncertain" ||
            data.reason === "claim_uncertain";

          const serverMessage =
            typeof data.error === "string" &&
            data.error.trim()
              ? data.error
              : null;

          setNotice({
            type: isUncertain ? "warning" : "error",
            text:
              getClaimError(data.reason) ??
              serverMessage ??
              getFallbackError(response.status),
            reason: data.reason,
          });

          return;
        }

        if (!data.runId) {
          setNotice({
            type: "warning",
            text: "KI-Start bestätigt, aber die Durchlauf-ID fehlt.",
          });

          return;
        }

        setActiveRunId(data.runId);

        setNotice({
          type: "success",
          text: "KI-Analyse läuft. Die Seite wird nach Abschluss automatisch aktualisiert.",
        });

        router.refresh();
      } catch (error) {
        console.error(
          "Manual AI request failed:",
          error
        );

        setNotice({
          type: "warning",
          text: "Die Verbindung wurde unterbrochen. Der KI-Start könnte trotzdem erfolgt sein. Bitte den Auftragsstatus prüfen, bevor Sie es erneut versuchen.",
        });
      } finally {
        submitLock.current = false;
        setIsSubmitting(false);
      }
    },
    [orderId, router]
  );

  useEffect(() => {
    if (!activeRunId) return;

    let stopped = false;

    let timeout:
      | ReturnType<typeof setTimeout>
      | undefined;

    const startedAt = Date.now();

    async function checkStatus() {
      if (stopped) return;

      if (
        Date.now() - startedAt >=
        MAX_POLL_DURATION
      ) {
        setActiveRunId(null);

        setNotice({
          type: "warning",
          text: "Die KI-Analyse dauert länger als erwartet. Bitte den Auftragsstatus später prüfen.",
        });

        return;
      }

      try {
        const response = await fetch(
          `/api/admin/orders/${encodeURIComponent(orderId)}/ai-run-status?runId=${encodeURIComponent(activeRunId!)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error(
            `Status request failed: ${response.status}`
          );
        }

        const data = (await response.json()) as {
          status: string;
        };

        if (stopped) return;

        if (data.status === "completed") {
          setActiveRunId(null);

          setNotice({
            type: "success",
            text: "KI-Analyse abgeschlossen. Die Auftragsdaten wurden aktualisiert.",
          });

          router.refresh();
          return;
        }

        if (data.status === "failed") {
          setActiveRunId(null);

          setNotice({
            type: "error",
            text: "Die KI-Analyse ist fehlgeschlagen. Bitte den Workflow prüfen.",
          });

          router.refresh();
          return;
        }
      } catch (error) {
        if (stopped) return;

        console.error(
          "AI polling failed:",
          error
        );
      }

      if (!stopped) {
        timeout = setTimeout(
          checkStatus,
          POLL_INTERVAL
        );
      }
    }

    timeout = setTimeout(
      checkStatus,
      POLL_INTERVAL
    );

    return () => {
      stopped = true;

      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [activeRunId, orderId, router]);

  return {
    notice,
    isSubmitting,
    isProcessing: activeRunId !== null,
    startAnalysis,
    clearNotice,
  };
}
