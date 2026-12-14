"use client";

import { useId, useRef } from "react";
import Link from "next/link";

type DemoStartButtonProps = {
  className?: string;
  label?: string;
};

const features = [
  {
    title: "Aufträge verwalten",
    description: "Erstellen und bearbeiten Sie Projektanfragen.",
    icon: "orders",
  },
  {
    title: "KI-Funktionen entdecken",
    description: "Erleben Sie KI-gestützte Kostenschätzungen.",
    icon: "ai",
  },
  {
    title: "Private Testumgebung",
    description: "Mit bestätigter E-Mail für 24 Stunden testen.",
    icon: "shield",
  },
];

export default function DemoStartButton({
  className,
  label = "Live-Demo",
}: DemoStartButtonProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={
          className ??
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        }
      >
        {label}

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="size-4"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 17 17 7M7 7h10v10"
          />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
      >
        <div className="ai-modal-enter p-6 sm:p-9">
          <div className="flex items-center justify-between">
            <div className="flex size-12 items-center justify-center rounded-xl bg-slate-100">
              <FeatureIcon name="orders" />
            </div>

            <button
              type="button"
              onClick={closeDialog}
              aria-label="Schließen"
              className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-5"
                aria-hidden="true"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-slate-500">
            MeisterWerk Live-Demo
          </p>

          <h2
            id={titleId}
            className="mt-2 text-3xl font-bold tracking-tight"
          >
            Einfach ausprobieren.
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Entdecken Sie die digitale Auftragsverwaltung in Ihrer persönlichen
            Demo-Umgebung.
          </p>

          <div className="my-7 space-y-5 border-y border-slate-200 py-6">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-start gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  <FeatureIcon name={feature.icon} />
                </div>

                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>

                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/demo/login"
            onClick={closeDialog}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-slate-900 px-6 py-4 font-semibold text-white transition hover:bg-slate-700"
          >
            Demo starten
            <span aria-hidden="true">→</span>
          </Link>

          <p className="mt-4 text-center text-xs leading-5 text-slate-500">
            Kostenlos · Anmeldung per E-Mail-Code
          </p>

          <p className="mt-2 text-center text-xs text-slate-400">
            Ihre persönliche, isolierte Demo-Umgebung
          </p>
        </div>
      </dialog>
    </>
  );
}

function FeatureIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      {name === "orders" ? (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      ) : name === "ai" ? (
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
      ) : (
        <>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
    </svg>
  );
}
