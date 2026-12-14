"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { OwnerDashboard } from "@/lib/server/owner/dashboard";
import { EDITABLE_SETTINGS } from "@/lib/demo/owner-config";

const labels: Record<string, string> = {
  session_hours: "Sitzungsdauer (Stunden)",
  seed_orders: "Beispielaufträge pro Sitzung",
  new_orders_per_session: "Neue Aufträge pro Sitzung",
  new_sessions_per_user_24h: "Neue Sitzungen pro Nutzer / 24 h",
  new_sessions_per_ip_24h: "Neue Sitzungen pro IP / 24 h",
  create_order_per_user_minute: "Aufträge pro Nutzer / Minute",
  create_order_per_ip_minute: "Aufträge pro IP / Minute",
  create_order_burst_seconds: "Mindestabstand beim Erstellen (Sek.)",
  edit_order_per_user_minute: "Änderungen pro Nutzer / Minute",
  upload_operations_per_user_minute: "Upload-Operationen / Minute",
  ai_per_user_24h: "KI-Aufrufe pro Nutzer / 24 h",
  ai_per_ip_24h: "KI-Aufrufe pro IP / 24 h",
  ai_global_24h: "KI-Aufrufe insgesamt / 24 h",
};

function formatDate(value: string | null) {
  return value
    ? new Date(value).toLocaleString("de-DE", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
}

export default function OwnerConsole({
  ownerEmail,
  dashboard,
}: {
  ownerEmail: string;
  dashboard: OwnerDashboard;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<
    Record<string, number | boolean | string>
  >({ ...dashboard.settings });
  const [busy, setBusy] = useState(false);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function saveSettings() {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    const changes: Record<string, boolean | number> = {
      enabled: settings.enabled === true,
    };
    for (const name of Object.keys(EDITABLE_SETTINGS))
      changes[name] = Number(settings[name]);
    try {
      const response = await fetch("/api/owner/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!response.ok) throw new Error("Save failed");
      setMessage("Einstellungen gespeichert.");
      router.refresh();
    } catch {
      setError("Die Einstellungen konnten nicht gespeichert werden.");
    } finally {
      setBusy(false);
    }
  }

  async function endSession(id: string) {
    if (
      !window.confirm(
        "Diese Demo-Sitzung sofort beenden? Der Zugang wird gesperrt.",
      )
    )
      return;
    setEndingId(id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/owner/sessions/${encodeURIComponent(id)}/end`,
        { method: "POST" },
      );
      if (!response.ok) throw new Error("Failed");
      setMessage("Sitzung beendet. Die Bereinigung ist eingeplant.");
      router.refresh();
    } catch {
      setError("Die Sitzung konnte nicht beendet werden.");
    } finally {
      setEndingId(null);
    }
  }

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/owner/login");
    router.refresh();
  }

  const stats = [
    { name: "Aktive Sitzungen", value: dashboard.sessions_active },
    { name: "Aktive Demo-Aufträge", value: dashboard.orders_active },
    { name: "KI-Aufrufe / 24 h", value: dashboard.ai_runs_24h },
    { name: "Bereinigungsaufträge", value: dashboard.cleanup_pending },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-xl font-bold tracking-tight">MeisterWerk</p>
            <p className="mt-1 text-xs text-slate-500">Owner Console</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-slate-500 sm:block">
              {ownerEmail}
            </span>
            <Link
              href="/"
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Website
            </Link>
            <button
              onClick={() => void logout()}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Abmelden
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-9 px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-slate-500">
              Plattformstatus
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">
              Übersicht
            </h1>
            <p className="mt-3 text-slate-500">
              Sitzungen verwalten, Limits konfigurieren und den Betrieb
              überwachen.
            </p>
          </div>
          <button
            onClick={() => router.refresh()}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-100"
          >
            ↻ Aktualisieren
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            {message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.name}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">{stat.name}</p>
              <p className="mt-3 text-3xl font-bold tabular-nums text-slate-950">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-6">
            <div>
              <h2 className="text-lg font-bold">Demo-Sitzungen</h2>
              <p className="mt-1 text-sm text-slate-500">
                Letzte 50 Sitzungen. Keine Einsicht in private Auftragsinhalte.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "Nutzer",
                    "Sitzung",
                    "Aufträge",
                    "KI",
                    "Ende",
                    "Bereinigung",
                    "Aktion",
                  ].map((label) => (
                    <th key={label} className="px-5 py-4 font-medium">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboard.sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4">
                      <span className="block font-medium">
                        {session.verified_email}
                      </span>
                      <span className="text-xs text-slate-400">
                        {session.id.slice(0, 8)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={
                          session.status === "active"
                            ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700"
                            : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600"
                        }
                      >
                        {session.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 tabular-nums">{session.orders}</td>
                    <td className="px-5 py-4 tabular-nums">
                      {session.ai_runs}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(session.expires_at)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {session.cleaned_at
                        ? "Erledigt"
                        : (session.cleanup_status ?? "—")}
                    </td>
                    <td className="px-5 py-4">
                      {session.status === "active" && (
                        <button
                          type="button"
                          disabled={endingId === session.id}
                          onClick={() => void endSession(session.id)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Sitzung beenden
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dashboard.sessions.length === 0 && (
            <p className="p-6 text-sm text-slate-500">
              Noch keine Demo-Sitzungen.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Plattformkonfiguration</h2>
              <p className="mt-2 text-sm text-slate-500">
                Limits gelten serverseitig für neue Vorgänge.
              </p>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <span>Demo freigeschaltet</span>
              <input
                type="checkbox"
                checked={settings.enabled === true}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, enabled: e.target.checked }))
                }
                className="size-5 accent-slate-900"
              />
            </label>
          </div>
          <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries(EDITABLE_SETTINGS).map(([key, range]) => (
              <label
                key={key}
                className="block text-sm font-semibold text-slate-700"
              >
                {labels[key]}
                <input
                  type="number"
                  min={range[0]}
                  max={range[1]}
                  step={1}
                  value={String(settings[key] ?? "")}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      [key]:
                        e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                  className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 font-normal outline-none focus:border-slate-900"
                />
              </label>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
            <p className="max-w-xl text-xs leading-5 text-slate-500">
              E-Mail-Limits und automatische KI-Kontingente werden nach der
              n8n-Anpassung vollständig durchgesetzt. Der Storage-Cleanup
              benötigt zusätzlich den internen Server-Timer.
            </p>
            <button
              type="button"
              onClick={() => void saveSettings()}
              disabled={busy}
              className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy ? "Speichern…" : "Änderungen speichern"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
