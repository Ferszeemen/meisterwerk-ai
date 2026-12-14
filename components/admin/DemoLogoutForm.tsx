"use client";

import {
  clearAnfrageStorage,
  setAnfrageStorageSession,
} from "@/lib/anfrage/storage";

export default function DemoLogoutForm({ sessionId }: { sessionId: string }) {
  function clearLocalDraft() {
    setAnfrageStorageSession(sessionId);
    clearAnfrageStorage();
  }

  return (
    <form action="/api/admin/logout" method="POST" onSubmit={clearLocalDraft}>
      <button
        type="submit"
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-950"
      >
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
            d="M10 17l5-5-5-5M15 12H3M14 3h4a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-4"
          />
        </svg>
        Abmelden
      </button>
    </form>
  );
}
