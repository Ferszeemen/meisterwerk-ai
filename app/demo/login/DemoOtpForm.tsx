"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TurnstileChallenge from "@/components/demo/TurnstileChallenge";
import {
  clearAnfrageStorage,
  setAnfrageStorageSession,
} from "@/lib/anfrage/storage";
import { useCallback } from "react";

type Session = { id: string; email: string; expiresAt: string };
type SessionResponse = {
  ok: boolean;
  active?: boolean;
  reason?: string;
  session?: Session;
};

function messageFor(reason?: string): string {
  switch (reason) {
    case "user_session_limit":
      return "Sie haben Ihr Tageslimit für Demo-Sitzungen erreicht.";
    case "ip_session_limit":
      return "Zu viele Demo-Sitzungen aus diesem Netzwerk. Versuchen Sie es später erneut.";
    case "owner_account":
      return "Für dieses Konto verwenden Sie bitte den Eigentümer-Zugang.";
    case "demo_disabled":
      return "Die Demo ist momentan deaktiviert.";
    case "demo_not_configured":
      return "Die Demo-IP-Konfiguration fehlt. Bitte kontaktieren Sie den Betreiber.";
    case "email_changed":
      return "Die bestätigte E-Mail-Adresse stimmt nicht mehr überein.";
    case "session_creation_failed":
      return "Die Demo konnte nicht gestartet werden. Bitte versuchen Sie es später erneut.";
    default:
      return "Die Anfrage konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.";
  }
}

export default function DemoOtpForm({ destination = null }: { destination?: "/anfrage" | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "ready">("email");
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [lastSentAt, setLastSentAt] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const updateCaptcha = useCallback(
    (token: string | null) => setCaptchaToken(token),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/demo/session", {
          cache: "no-store",
        });
        const result = (await response.json()) as SessionResponse;
        if (!cancelled && response.ok && result.active && result.session) {
          setSession(result.session);
          setStep("ready");
          if (destination) router.replace(destination);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [destination, router]);

  async function requestCode() {
    if (
      busy ||
      Date.now() - lastSentAt < 60_000 ||
      (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken)
    )
      return;
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: true,
          captchaToken: captchaToken ?? undefined,
        },
      });
      if (otpError) {
        setError(
          "Der Code konnte nicht gesendet werden. Bitte prüfen Sie die E-Mail-Adresse oder versuchen Sie es später erneut.",
        );
        return;
      }
      setEmail(normalizedEmail);
      setLastSentAt(Date.now());
      setStep("code");
      setInfo("Ein Bestätigungscode wurde an Ihre E-Mail-Adresse gesendet.");
    } catch {
      setError("Der E-Mail-Dienst ist momentan nicht erreichbar.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (busy || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email",
      });
      if (verifyError) {
        setError("Der Code ist ungültig oder abgelaufen.");
        return;
      }
      const response = await fetch("/api/demo/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const result = (await response.json()) as SessionResponse;
      if (!response.ok || !result.ok || !result.session) {
        setError(messageFor(result.reason));
        return;
      }
      setSession(result.session);
      setStep("ready");
      if (destination) router.replace(destination);
    } catch {
      setError("Die Anmeldung konnte nicht abgeschlossen werden.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) throw signOutError;
      if (session) {
        setAnfrageStorageSession(session.id);
        clearAnfrageStorage();
      }
      setSession(null);
      setCode("");
      setStep("email");
      setInfo("");
    } catch {
      setError("Abmelden fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {step === "ready" && session ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-950">
            E-Mail bestätigt
          </h2>
          <p className="text-sm text-slate-600">
            Angemeldet als <strong>{session.email}</strong>.
          </p>
          <p className="text-sm text-slate-600">
            Demo-Zugang gültig bis:{" "}
            <strong>
              {new Date(session.expiresAt).toLocaleString("de-DE")}
            </strong>
            .
          </p>
          <Link
            href="/admin"
            className="block rounded-lg bg-slate-900 px-5 py-3 text-center font-semibold text-white hover:bg-slate-800"
          >
            Zur Demo-Auftragsverwaltung →
          </Link>
          <Link
            href="/anfrage"
            className="block rounded-lg border border-slate-200 px-5 py-3 text-center font-semibold text-slate-900 hover:bg-slate-50"
          >
            Projektanfrage erstellen
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={busy}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            Abmelden
          </button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void (step === "email" ? requestCode() : verifyCode());
          }}
          className="space-y-5"
        >
          <p className="text-sm leading-6 text-slate-600">
            {destination ? "Bestätigen Sie Ihre E-Mail-Adresse, um Ihre Projektanfrage zu starten." : "Bestätigen Sie Ihre E-Mail-Adresse mit einem sechsstelligen Code."} Ihre Demo läuft 24 Stunden.
          </p>
          <div>
            <label
              htmlFor="demo-email"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              E-Mail-Adresse
            </label>
            <input
              id="demo-email"
              type="email"
              autoComplete="email"
              required
              maxLength={320}
              disabled={busy || step === "code"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-950 disabled:bg-slate-100"
            />
          </div>
          {step === "code" && (
            <div>
              <label
                htmlFor="demo-code"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Bestätigungscode
              </label>
              <input
                id="demo-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                disabled={busy}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-3 font-mono tracking-widest text-slate-950"
                placeholder="123456"
              />
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Noch keine E-Mail erhalten? Bitte prüfen Sie auch Ihren Spam- oder Junk-Ordner.
              </p>
            </div>
          )}
          {step === "email" && <TurnstileChallenge onChange={updateCaptcha} />}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}
          {info && (
            <p
              role="status"
              className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700"
            >
              {info}
            </p>
          )}
          <button
            type="submit"
            disabled={
              busy ||
              (step === "code" && code.length !== 6) ||
              (step === "email" &&
                Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) &&
                !captchaToken)
            }
            className="w-full rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {busy
              ? "Bitte warten…"
              : step === "email"
                ? "Code per E-Mail erhalten"
                : destination ? "Code bestätigen und Projektanfrage starten" : "Code bestätigen und Demo starten"}
          </button>
          {step === "code" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setStep("email");
                setCode("");
                setInfo("");
                setError("");
              }}
              className="w-full text-sm font-medium text-slate-600 underline"
            >
              Andere E-Mail-Adresse verwenden
            </button>
          )}
        </form>
      )}
    </div>
  );
}
