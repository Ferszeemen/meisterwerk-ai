import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Impressum",
  description:
    "Anbieterinformationen und Kontakt zum Software-Demonstrationsprojekt MeisterWerk.",
};

export default function ImpressumPage() {
  return (
    <>
      <Header />

      <main className="flex-1 bg-slate-50 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
            Rechtliches
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Impressum
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
            Angaben zum Betreiber der Software-Demonstration MeisterWerk.
          </p>

          <div className="mt-10 space-y-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <section aria-labelledby="anbieter">
              <h2
                id="anbieter"
                className="text-xl font-semibold tracking-tight text-slate-950"
              >
                Anbieter
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                <strong className="font-semibold text-slate-950">
                  Matvii Dudkin
                </strong>
                <span className="block">MeisterWerk – Software-Demonstration</span>
                <span className="block">Mühlenstraße 11</span>
                <span className="block">47137 Duisburg</span>
                <span className="block">Deutschland</span>
              </p>
            </section>

            <section aria-labelledby="kontakt">
              <h2
                id="kontakt"
                className="text-xl font-semibold tracking-tight text-slate-950"
              >
                Kontakt
              </h2>
              <p className="mt-4 leading-7 text-slate-700">
                E-Mail: {" "}
                <a
                  href="mailto:ferszeemen@gmail.com"
                  className="font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
                >
                  ferszeemen@gmail.com
                </a>
              </p>
            </section>

            <section aria-labelledby="projekt">
              <h2
                id="projekt"
                className="text-xl font-semibold tracking-tight text-slate-950"
              >
                Hinweis zum Projekt
              </h2>
              <div className="mt-4 space-y-4 leading-7 text-slate-700">
                <p>
                  MeisterWerk ist ein Demonstrationsprojekt für eine digitale
                  Auftragsverwaltung mit zeitlich begrenzten Testsitzungen und
                  KI-gestützten Kosteneinschätzungen.
                </p>
                <p>
                  Über diese Website werden keine Handwerksleistungen angeboten,
                  vermittelt oder ausgeführt. Demo-Anfragen führen nicht zum
                  Abschluss eines Auftrags. Angezeigte Beispielpreise und
                  automatisch erstellte Einschätzungen sind ausschließlich
                  unverbindliche Testausgaben.
                </p>
                <p>
                  Quellcode: {" "}
                  <a
                    href="https://github.com/Ferszeemen/meisterwerk-ai"
                    className="font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
                  >
                    MeisterWerk auf GitHub
                  </a>
                </p>
              </div>
            </section>
          </div>

          <nav
            aria-label="Rechtliche Informationen"
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600"
          >
            <Link href="/" className="hover:text-slate-950">
              Startseite
            </Link>
            <Link href="/datenschutz" className="hover:text-slate-950">
              Datenschutzerklärung
            </Link>
          </nav>
        </div>
      </main>
    </>
  );
}
