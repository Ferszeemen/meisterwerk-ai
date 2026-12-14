import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Header />

      <main className="flex min-h-[65vh] flex-1 items-center bg-slate-50 px-6 py-20 sm:py-28">
        <div className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white px-7 py-14 text-center shadow-sm sm:px-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
            MeisterWerk · Portfolio-Demo
          </p>
          <p className="mt-6 text-7xl font-bold tracking-tight text-slate-950 sm:text-8xl">
            404
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Seite nicht gefunden
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-8 text-slate-600">
            Die angeforderte Seite existiert nicht oder ist nicht mehr
            verfügbar. Kehren Sie zur Startseite zurück oder entdecken Sie
            unsere interaktive Demo.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              Zur Startseite
            </Link>
            <Link
              href="/demo/login"
              className="rounded-lg border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-900 transition hover:bg-slate-50"
            >
              Live-Demo öffnen
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
