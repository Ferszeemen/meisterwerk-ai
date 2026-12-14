"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { AiStartConfirmModalProps } from "./types";

const ANIMATION_DURATION = 200;

export default function AiStartConfirmModal({
  isSubmitting,
  onStart,
  onClose,
}: AiStartConfirmModalProps) {
  const titleId = useId();

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const closingRef = useRef(false);
  const submittingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeModal = useCallback((force = false) => {
    if (closingRef.current) return;

    if (!force && submittingRef.current) {
      return;
    }

    closingRef.current = true;
    setVisible(false);

    closeTimerRef.current = setTimeout(() => {
      onCloseRef.current();
    }, ANIMATION_DURATION);
  }, []);

  const handleStart = useCallback(
    async (sendEmail: boolean) => {
      if (submittingRef.current) return;

      submittingRef.current = true;

      try {
        await onStart(sendEmail);
      } finally {
        closeModal(true);
      }
    },
    [onStart, closeModal],
  );

  useEffect(() => {
    let visibleFrame = 0;
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      visibleFrame = requestAnimationFrame(() => setVisible(true));
    });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(visibleFrame);
    };
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusFrame = requestAnimationFrame(() => {
      submitButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(focusFrame);

      if (closeTimerRef.current !== undefined) {
        clearTimeout(closeTimerRef.current);
      }

      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [closeModal]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 transition-colors duration-200 ${
        visible ? "bg-slate-950/60" : "bg-slate-950/0"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-busy={isSubmitting}
        className={`w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all duration-200 ease-out ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <h3 id={titleId} className="text-lg font-bold text-slate-950">
          KI-Analyse starten
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Möchten Sie die KI-Kostenschätzung nach erfolgreicher Analyse
          automatisch per E-Mail an den Kunden senden?
        </p>

        {isSubmitting && (
          <p
            role="status"
            className="mt-4 flex items-center gap-2 text-sm text-slate-600"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900"
            />
            KI-Start wird angefordert...
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => closeModal()}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Abbrechen
          </button>

          <button
            ref={submitButtonRef}
            type="button"
            onClick={() => handleStart(false)}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Nein, nur analysieren
          </button>

          <button
            type="button"
            onClick={() => handleStart(true)}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ja, mit E-Mail
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
