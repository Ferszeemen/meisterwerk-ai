"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type DescriptionTipsModalProps = {
  onClose: () => void;
};

const EXIT_DURATION = 240;

const tips = [
  {
    title: "Arbeiten konkret benennen",
    description:
      "Beschreiben Sie, was repariert, entfernt, erneuert oder eingebaut werden soll.",
  },
  {
    title: "Mengen und Maße angeben",
    description:
      "Nennen Sie möglichst genaue Angaben, zum Beispiel 5 m², 3 Steckdosen oder 2 Türen. Schätzwerte sind ebenfalls hilfreich.",
  },
  {
    title: "Aktuellen Zustand beschreiben",
    description:
      "Erklären Sie, was beschädigt ist, welche Materialien vorhanden sind und ob Vorarbeiten nötig sind.",
  },
  {
    title: "Gewünschtes Ergebnis erklären",
    description:
      "Schreiben Sie, ob nur eine Reparatur oder eine vollständige Erneuerung gewünscht ist.",
  },
  {
    title: "Aussagekräftige Fotos hochladen",
    description:
      "Fotografieren Sie den gesamten Bereich und wichtige Details möglichst gut beleuchtet.",
  },
];

export default function DescriptionTipsModal({
  onClose,
}: DescriptionTipsModalProps) {
  const titleId = useId();

  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeModal = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;
    setIsClosing(true);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    closeTimerRef.current = setTimeout(
      () => onCloseRef.current(),
      reduceMotion ? 0 : EXIT_DURATION,
    );
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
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

      if (closeTimerRef.current !== undefined) {
        clearTimeout(closeTimerRef.current);
      }

      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);

      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [closeModal]);

  if (!isMounted) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 ${
        isClosing
          ? "description-tips-backdrop-exit"
          : "description-tips-backdrop-enter"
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
        className={`flex w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${
          isClosing
            ? "description-tips-modal-exit"
            : "description-tips-modal-enter"
        }`}
        style={{ maxHeight: "80dvh" }}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h3 id={titleId} className="text-lg font-bold text-slate-950">
              Tipps für Ihre Projektbeschreibung
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              So kann die KI Ihre Anfrage besser einschätzen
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
              <h4 className="text-sm font-semibold text-slate-900">
                Worauf kommt es an?
              </h4>

              <p className="text-sm leading-6 text-slate-600">
                Je genauer Sie Ihr Vorhaben beschreiben, desto besser kann die
                KI die benötigten Arbeiten und Mengen einschätzen.
              </p>

              <ol className="space-y-4">
                {tips.map((tip, index) => (
                  <li key={tip.title} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                      {index + 1}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {tip.title}
                      </p>

                      <p className="text-sm leading-6 text-slate-600">
                        {tip.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Beispiel einer guten Beschreibung
              </h4>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-sm leading-7 text-emerald-950">
                  „Im Badezimmer sollen etwa 2 m² beschädigte Wandfliesen
                  entfernt und durch neue Fliesen ersetzt werden. Der Untergrund
                  muss möglicherweise ausgebessert werden. Ersatzfliesen sind
                  noch nicht vorhanden. Fotos sind beigefügt.“
                </p>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                Dieses Beispiel nennt den Ort, die Arbeiten, die ungefähre
                Fläche und mögliche Zusatzarbeiten.
              </p>
            </section>

            <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-semibold text-amber-950">
                Gut zu wissen
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-900">
                Sie müssen nicht alle Maße kennen. Kennzeichnen Sie unsichere
                Angaben einfach als „ca.“ oder „unbekannt“. Die KI kann eine
                erste Einschätzung unterstützen, aber nicht jede Arbeit oder
                jeden Preis sicher bestimmen.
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
