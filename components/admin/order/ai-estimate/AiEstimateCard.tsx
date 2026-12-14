"use client";

import { useState } from "react";

import { useManualAiRun } from "@/hooks/admin/useManualAiRun";

import AiStartConfirmModal from "./AiStartConfirmModal";
import AiLimitsModal from "./AiLimitsModal";

import type { AiEstimateCardProps } from "./types";

function isLimitReason(reason?: string): boolean {
  return reason === "fuenf_minuten_warten" || reason === "tageslimit_erreicht";
}

export default function AiEstimateCard({ orderId }: AiEstimateCardProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [showLimitsModal, setShowLimitsModal] = useState(false);

  const { notice, isSubmitting, startAnalysis, clearNotice } =
    useManualAiRun(orderId);

  function openConfirmModal() {
    if (isSubmitting) return;

    clearNotice();
    setShowConfirmModal(true);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-950">
        KI-Einschätzung
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Auftrag und Fotos durch die KI analysieren lassen.
      </p>

      <button
        type="button"
        onClick={openConfirmModal}
        disabled={isSubmitting}
        className="mt-5 cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        An KI senden
      </button>

      {notice && (
        <div
          role={notice.type === "success" ? "status" : "alert"}
          className={`mt-4 rounded-lg border px-4 py-3 text-sm leading-6 ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : notice.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          <p>{notice.text}</p>

          {notice.type === "error" && isLimitReason(notice.reason) && (
            <button
              type="button"
              onClick={() => setShowLimitsModal(true)}
              aria-haspopup="dialog"
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px] leading-none"
              >
                ?
              </span>
              Warum?
            </button>
          )}
        </div>
      )}

      {showConfirmModal && (
        <AiStartConfirmModal
          isSubmitting={isSubmitting}
          onStart={startAnalysis}
          onClose={() => setShowConfirmModal(false)}
        />
      )}

      {showLimitsModal && (
        <AiLimitsModal onClose={() => setShowLimitsModal(false)} />
      )}
    </section>
  );
}
