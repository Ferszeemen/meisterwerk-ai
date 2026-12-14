import Link from "next/link";

import { isAdmin } from "@/lib/auth/admin";
import DemoStartButton from "@/components/demo/DemoStartButton";

export default async function Header() {
  const admin = await isAdmin();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link
          href="/"
          className="w-fit text-xl font-bold tracking-tight text-slate-900"
        >
          MeisterWerk
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          <Link
            href="/#leistungen"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Leistungen
          </Link>

          <Link
            href="/#ablauf"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            So funktioniert&apos;s
          </Link>

          <Link
            href="/#kontakt"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            Kontakt
          </Link>
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {admin && (
            <Link
              href="/admin"
              className="rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Demo-Administration
            </Link>
          )}

          <DemoStartButton />

          <Link
            href="/anfrage"
            className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Projekt anfragen
          </Link>
        </div>
      </div>
    </header>
  );
}
