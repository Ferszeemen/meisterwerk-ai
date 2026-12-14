"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import TurnstileChallenge from "@/components/demo/TurnstileChallenge";

export default function OwnerLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const captchaEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const updateCaptcha = useCallback((token: string | null) => {
    setCaptchaToken(token);
  }, []);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (captchaEnabled && !captchaToken)) return;
    setBusy(true);
    setError("");
    const client = createClient();
    try {
      const auth = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: { captchaToken: captchaToken ?? undefined },
      });
      if (auth.error) throw new Error("Unauthorized");
      const me = await fetch("/api/owner/me", { cache: "no-store" });
      if (!me.ok) {
        await client.auth.signOut();
        throw new Error("Unauthorized");
      }
      router.replace("/owner");
      router.refresh();
    } catch {
      if (captchaEnabled) {
        setCaptchaToken(null);
        setCaptchaAttempt((attempt) => attempt + 1);
      }
      setError("Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={login} className="mt-8 space-y-5">
      <label className="block text-sm font-semibold text-slate-900">
        E-Mail
        <input
          type="email"
          autoComplete="username"
          required
          maxLength={320}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-3 font-normal outline-none focus:border-slate-900"
        />
      </label>
      <label className="block text-sm font-semibold text-slate-900">
        Passwort
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-3 font-normal outline-none focus:border-slate-900"
        />
      </label>
      <TurnstileChallenge key={captchaAttempt} onChange={updateCaptcha} />
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || (captchaEnabled && !captchaToken)}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {busy ? "Anmeldung wird geprüft…" : "Sicher anmelden"}
      </button>
    </form>
  );
}
