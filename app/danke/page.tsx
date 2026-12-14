import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function DankePage() {
  return (
    <>
      <Header />

      <main className="bg-slate-50">
        <section className="mx-auto flex min-h-[70vh] max-w-4xl items-center px-6 py-16">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-8 w-8 text-green-700"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m5 12 4 4L19 6"
                />
              </svg>
            </div>

            <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Anfrage erfolgreich gesendet
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Vielen Dank für Ihre Anfrage!
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Ihre Projektanfrage wurde in Ihrer persönlichen Demo-Umgebung gespeichert.
            </p>

            <div className="mx-auto mt-10 max-w-xl text-left">
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                    1
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Anfrage eingegangen
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Ihre Projektdaten wurden erfolgreich übermittelt.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700">
                    2
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Automatische KI-Einschätzung
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Die KI kann Ihre Beschreibung und gegebenenfalls hochgeladene Fotos auswerten, sofern die Demo-Limits dies erlauben.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-700">
                    3
                  </div>

                  <div>
                    <h2 className="font-semibold text-slate-900">
                      Ergebnis in der Demo
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Den Auftrag und eine gegebenenfalls verfügbare Einschätzung finden Sie in der Demo-Auftragsverwaltung. Es erfolgt keine Vermittlung realer Handwerksleistungen.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mx-auto mt-10 max-w-xl rounded-xl border border-slate-200 bg-slate-50 p-5 text-left">
              <p className="text-sm leading-6 text-slate-600">
                <span className="font-semibold text-slate-900">
                  Bitte beachten:
                </span>{" "}
                Eine mögliche Kosteneinschätzung dient ausschließlich als
                unverbindliche Orientierung und stellt kein verbindliches
                Angebot dar.
              </p>
            </div>

            <div className="mt-10">
              <Link
                href="/"
                className="inline-flex rounded-lg bg-slate-900 px-6 py-3.5 font-semibold text-white transition hover:bg-slate-700"
              >
                Zurück zur Startseite
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
