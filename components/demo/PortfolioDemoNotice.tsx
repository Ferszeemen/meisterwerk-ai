"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

const NOTICE_STORAGE_KEY = "meisterwerk:portfolio-demo-notice:v1";

export default function PortfolioDemoNotice() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let acknowledged = false;
    try {
      acknowledged = window.localStorage.getItem(NOTICE_STORAGE_KEY) === "1";
    } catch {
    }

    if (!acknowledged && !dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(NOTICE_STORAGE_KEY, "1");
    } catch {
    }
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={dismiss}
      aria-labelledby="portfolio-demo-title"
      aria-describedby="portfolio-demo-description"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-7 sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
          Portfolio-Demo
        </span>

        <h2
          id="portfolio-demo-title"
          className="mt-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
        >
          Willkommen bei MeisterWerk
        </h2>

        <p
          id="portfolio-demo-description"
          className="mt-4 text-base leading-7 text-slate-600"
        >
          Diese Website ist ein interaktives Demonstrationsprojekt aus meinem
          Entwickler-Portfolio. Sie zeigt eine digitale Auftragsverwaltung mit
          Demo-Sitzungen und KI-gestützten Kosteneinschätzungen.
        </p>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <p className="font-semibold text-amber-950">Bitte beachten</p>
          <p className="mt-2 text-sm leading-6 text-amber-900">
            Hier werden keine echten Handwerksleistungen angeboten oder
            vermittelt. Anfragen und Kostenschätzungen dienen nur zum Testen
            der Software. Verwenden Sie möglichst fiktive Daten und laden Sie
            keine vertraulichen Dokumente hoch.
          </p>
        </div>

        <button
          type="button"
          autoFocus
          onClick={dismiss}
          className="mt-7 w-full cursor-pointer rounded-xl bg-slate-900 px-5 py-3.5 text-base font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Verstanden – Demo ansehen
        </button>

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Weitere Informationen:{" "}
          <Link
            href="/impressum"
            onClick={dismiss}
            className="font-medium underline underline-offset-2 hover:text-slate-800"
          >
            Impressum
          </Link>
          {" · "}
          <Link
            href="/datenschutz"
            onClick={dismiss}
            className="font-medium underline underline-offset-2 hover:text-slate-800"
          >
            Datenschutz
          </Link>
        </p>
      </div>
    </dialog>
  );
}
