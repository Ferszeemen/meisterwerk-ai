"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { AiLimitsModalProps } from "./types";

const EXIT_DURATION = 240;

export default function AiLimitsModal({ onClose }: AiLimitsModalProps) {
  const titleId = useId();

  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeModal = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;
    setClosing(true);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    timerRef.current = setTimeout(
      () => onCloseRef.current(),
      reducedMotion ? 0 : EXIT_DURATION,
    );
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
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

      if (timerRef.current !== undefined) {
        clearTimeout(timerRef.current);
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
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 ${
        closing ? "ai-backdrop-exit" : "ai-backdrop-enter"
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
        className={`flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${
          closing ? "ai-modal-exit" : "ai-modal-enter"
        }`}
        style={{ maxHeight: "80dvh" }}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h3 id={titleId} className="text-lg font-bold text-slate-950">
              Warum gibt es KI-Limits?
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Informationen zu den Nutzungslimits
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeModal}
            aria-label="Dialog schließen"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          <div className="space-y-6">
            <section className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-amber-500"
                />
                Demo-Projekt mit echter KI
              </h4>

              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-sm leading-6 text-amber-950">
                  Dieses Projekt dient Lern- und Demonstrationszwecken. Jede
                  durchgeführte KI-Analyse nutzt eine kostenpflichtige API und
                  verbraucht Tokens.
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-900">
                Welche Limits gelten?
              </h4>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-800">
                  5
                </span>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    5 Minuten Wartezeit
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Zwischen zwei manuellen KI-Starts müssen mindestens 5
                    Minuten liegen. So werden unnötige Wiederholungen vermieden.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-800">
                  3
                </span>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    3 Starts innerhalb von 24 Stunden
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Pro Auftrag sind maximal drei manuelle KI-Starts innerhalb
                    der jeweils vergangenen 24 Stunden möglich.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Warum diese Begrenzung?
              </h4>

              <p className="text-sm leading-6 text-slate-600">
                Die Limits helfen dabei, API-Kosten zu kontrollieren, Tokens
                sinnvoll einzusetzen und wiederholte Analysen desselben Auftrags
                zu reduzieren.
              </p>
            </section>

            <section className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">
                Gut zu wissen
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Die 5 Minuten werden ab dem letzten manuellen KI-Start gezählt,
                nicht ab dem Abschluss der Analyse. Das Tageslimit gilt für ein
                gleitendes 24-Stunden-Fenster.
              </p>
            </section>
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-200 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Verstanden
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
