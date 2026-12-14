"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  clearAnfrageStorage,
  setAnfrageStorageSession,
} from "@/lib/anfrage/storage";

export default function DemoSessionBanner({
  sessionId,
  createdAt,
  expiresAt,
}: {
  sessionId: string;
  createdAt: string;
  expiresAt: string;
}) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const ending = useRef(false);
  const checking = useRef(false);
  const end = new Date(expiresAt).getTime();
  const beginning = new Date(createdAt).getTime();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const checkSession = useCallback(async () => {
    if (checking.current || ending.current) return;
    checking.current = true;
    try {
      const response = await fetch("/api/demo/session", { cache: "no-store" });
      if (response.status >= 500) return;
      const result = await response.json();
      const inactive =
        (result.ok === true &&
          (result.active === false || result.session?.id !== sessionId)) ||
        response.status === 403 ||
        response.status === 401 ||
        Date.now() >= end;
      if (!inactive) return;
      ending.current = true;
      setAnfrageStorageSession(sessionId);
      clearAnfrageStorage();
      await createClient().auth.signOut();
      router.replace("/demo/login");
      router.refresh();
    } catch {
    } finally {
      checking.current = false;
    }
  }, [sessionId, end, router]);

  useEffect(() => {
    const timer = window.setInterval(() => void checkSession(), 30000);
    const onFocus = () => void checkSession();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [checkSession]);

  useEffect(() => {
    if (now >= end) void checkSession();
  }, [now, end, checkSession]);

  const remaining = Math.max(0, Math.ceil((end - now) / 1000));
  const duration = Math.max(1, end - beginning);
  const progress = Math.min(100, Math.max(0, ((end - now) / duration) * 100));
  const formattedTime = [
    Math.floor(remaining / 3600),
    Math.floor((remaining % 3600) / 60),
    remaining % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

  return (
    <section
      className="mt-8 rounded-xl border border-slate-200 bg-white p-5"
      aria-label="Demo-Sitzung"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`size-2.5 rounded-full ${remaining > 0 ? "bg-emerald-500" : "bg-red-500"}`}
          />
          <p className="text-sm font-semibold text-slate-900">
            Ihre Demo-Sitzung
          </p>
        </div>
        <span className="rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-slate-700">
          {formattedTime}
        </span>
      </div>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-slate-500 transition-[width] duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Nur Ihre Aufträge sind sichtbar. Nach Ablauf wird der Zugang automatisch
        gesperrt und die Testdaten werden gelöscht.
      </p>
    </section>
  );
}
