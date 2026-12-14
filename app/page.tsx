import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DemoStartButton from "@/components/demo/DemoStartButton";

type IconName = "sparkles" | "clipboard" | "files" | "shield" | "workflow";

function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {name === "sparkles" && (
        <>
          <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
          <path d="m19 17 .8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17Z" />
        </>
      )}
      {name === "clipboard" && (
        <>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="M9 11h6M9 15h6" />
        </>
      )}
      {name === "files" && (
        <>
          <path d="M8 3H5a2 2 0 0 0-2 2v12" />
          <path d="M8 7h8l5 5v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
          <path d="M16 7v5h5M10 16h7" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "workflow" && (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <path d="M10 6.5h3a4 4 0 0 1 4 4V14M7 10v5a3 3 0 0 0 3 3h4" />
        </>
      )}
    </svg>
  );
}

const workflowSteps = [
  {
    number: "01",
    title: "Demo-Zugang öffnen",
    description:
      "Mit einem Einmalcode per E-Mail anmelden und die persönliche Testumgebung starten.",
  },
  {
    number: "02",
    title: "Anfrage erfassen",
    description:
      "Projektangaben eintragen, Beispielbilder ergänzen und die Anfrage absenden.",
  },
  {
    number: "03",
    title: "Auftrag organisieren",
    description:
      "Einträge, Status, Notizen und Dateien in der Auftragsverwaltung bearbeiten.",
  },
  {
    number: "04",
    title: "KI-Analyse anstoßen",
    description:
      "Die Auswertung bei Bedarf starten und eine unverbindliche Kosteneinschätzung ansehen.",
  },
] as const;

const technologies = [
  {
    name: "Next.js & TypeScript",
    role: "Frontend & API",
    description: "Responsives Interface und serverseitige Anwendungslogik.",
  },
  {
    name: "Supabase",
    role: "Auth, Daten & Storage",
    description: "E-Mail-Login, Datenbank und geschützte Dateiablage.",
  },
  {
    name: "n8n",
    role: "Automatisierung",
    description: "Verbindung der Anwendung mit den KI-Workflows.",
  },
  {
    name: "OpenAI API",
    role: "KI-Analyse",
    description: "Unterstützung bei Analyse und beispielhafter Kalkulation.",
  },
] as const;

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-slate-200/70 via-white/20 to-emerald-100/60 blur-2xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_28px_70px_-35px_rgba(15,23,42,0.4)] sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 bg-slate-950 px-4 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white/10">
              <span className="text-sm font-bold">M</span>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">MeisterWerk</p>
              <p className="text-[11px] text-slate-400">Auftragsverwaltung</p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-200">
            DEMO
          </span>
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Übersicht</p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                Projekte im Blick
              </h2>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-500">
              Beispieldaten
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["03", "Aufträge"],
              ["01", "KI-Auswertung"],
              ["24 h", "Demo-Zugang"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-3 sm:px-3.5 sm:py-4"
              >
                <p className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  {value}
                </p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-3 sm:px-4">
              <p className="text-xs font-semibold text-slate-900 sm:text-sm">
                Aktuelle Aufträge
              </p>
              <span className="text-[11px] text-slate-400">Vorschau</span>
            </div>
            {[
              { title: "Badmodernisierung", detail: "Projekt #001", status: "KI bereit", tone: "emerald" },
              { title: "Küchenrenovierung", detail: "Projekt #002", status: "In Bearbeitung", tone: "amber" },
              { title: "Innenanstrich", detail: "Projekt #003", status: "Neu", tone: "slate" },
            ].map((order) => (
              <div
                key={order.title}
                className="flex items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-3 last:border-b-0 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                    {order.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{order.detail}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium sm:px-2.5 sm:text-[11px] ${
                    order.tone === "emerald"
                      ? "bg-emerald-50 text-emerald-800"
                      : order.tone === "amber"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {order.status}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl bg-slate-950 p-4 text-white">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-300">
              <Icon name="sparkles" className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold sm:text-sm">KI-Analyse</p>
                <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  Bereit
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-slate-300 sm:text-xs">
                Beispielhafte Auswertung und Kosteneinschätzung direkt beim Auftrag.
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="relative mt-4 text-center text-xs text-slate-500">
        Illustrative Oberfläche mit fiktiven Beispieldaten
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Header />

      <main className="overflow-hidden bg-white">
        <section className="relative border-b border-slate-200 bg-slate-50">
          <div className="pointer-events-none absolute -right-28 top-12 size-80 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="pointer-events-none absolute -left-48 bottom-0 size-80 rounded-full bg-slate-200/60 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-[0.93fr_1.07fr] lg:gap-16 lg:py-24 xl:py-28">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold tracking-wide text-slate-600 shadow-sm">
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                INTERAKTIVES PORTFOLIO-PROJEKT
              </div>

              <h1 className="mt-7 text-4xl font-bold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
                Handwerksprojekte.
                <span className="mt-2 block text-slate-500">
                  Klar organisiert.
                </span>
                <span className="mt-2 block">Mit KI unterstützt.</span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                Von der ersten Projektanfrage bis zur KI-gestützten
                Kosteneinschätzung: MeisterWerk demonstriert, wie eine moderne
                Plattform Aufträge, Dokumente und automatisierte Abläufe
                zusammenbringt.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <DemoStartButton
                  label="Live-Demo starten"
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                />
                <Link
                  href="#ablauf"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  So funktioniert&apos;s <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-6-6 6 6 6-6" /></svg>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
                <span>✓ Kostenlos testen</span>
                <span>✓ 24 Stunden Demo-Zugang</span>
                <span>✓ Isolierte Testumgebung</span>
              </div>

              <p className="mt-7 border-l-2 border-slate-300 pl-4 text-sm leading-6 text-slate-500">
                Entwickelt von <span className="font-semibold text-slate-700">Matvii Dudkin</span>.
                Ein Software-Demoprojekt – keine Vermittlung realer Handwerksleistungen.
              </p>
            </div>

            <DashboardPreview />
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white py-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 md:flex-row md:items-center md:justify-between md:gap-8">
            <p className="text-sm font-semibold text-slate-800">
              Ein Projekt. Mehrere echte Workflows.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "Auftragsverwaltung",
                "E-Mail-Authentifizierung",
                "Private Dateien",
                "KI-Automatisierung",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="leistungen" className="scroll-mt-8 bg-white px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Funktionen
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Mehr als ein Anfrageformular.
              </h2>
              <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
                MeisterWerk verbindet die wichtigsten Schritte eines digitalen
                Handwerks-Workflows in einer Anwendung. Die Funktionen lassen
                sich in einer persönlichen Demo-Umgebung ausprobieren.
              </p>
            </div>

            <div className="mt-11 grid gap-5 lg:grid-cols-12">
              <article className="relative overflow-hidden rounded-2xl bg-slate-950 p-7 text-white sm:p-9 lg:col-span-7">
                <div className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-emerald-400/10 blur-3xl" />
                <div className="relative">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-emerald-300">
                    <Icon name="sparkles" />
                  </div>
                  <p className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
                    KI-gestützte Analyse
                  </p>
                  <h3 className="mt-2 max-w-md text-2xl font-bold tracking-tight sm:text-3xl">
                    Aus Projektdaten werden hilfreiche Einschätzungen.
                  </h3>
                  <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                    Projektbeschreibungen und ausgewählte Dateien können auf
                    Wunsch an einen automatisierten KI-Workflow übergeben
                    werden. Das Ergebnis unterstützt die erste Einordnung
                    und liefert eine unverbindliche Kosteneinschätzung.
                  </p>

                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4">
                      <p className="text-sm font-semibold text-white">Kontextbezogene Analyse</p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Angaben und Dokumente gemeinsam betrachten.
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-4">
                      <p className="text-sm font-semibold text-white">Transparenter Demo-Ablauf</p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Auswertung bewusst starten und Ergebnis prüfen.
                      </p>
                    </div>
                  </div>
                </div>
              </article>

              <article className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9 lg:col-span-5">
                <div className="flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800">
                  <Icon name="clipboard" />
                </div>
                <h3 className="mt-7 text-2xl font-bold tracking-tight text-slate-950">
                  Alle Aufträge im Blick.
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  Anfragen erfassen, Status nachverfolgen, Projektdaten
                  aktualisieren und interne Notizen verwalten. So wird aus
                  einer einfachen Anfrage ein nachvollziehbarer Arbeitsablauf.
                </p>
                <div className="mt-auto pt-8">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700">Auftragsstatus</span>
                      <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    </div>
                    <div className="mt-4 flex gap-1.5">
                      <span className="h-2 flex-1 rounded-full bg-slate-900" />
                      <span className="h-2 flex-1 rounded-full bg-slate-900" />
                      <span className="h-2 flex-1 rounded-full bg-slate-200" />
                      <span className="h-2 flex-1 rounded-full bg-slate-200" />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Beispielhafte Prozessdarstellung</p>
                  </div>
                </div>
              </article>

              {[
                {
                  icon: "files" as const,
                  title: "Fotos & Dokumente",
                  description:
                    "Dateien zur Anfrage hochladen, geschützt ablegen und direkt im jeweiligen Auftrag wiederfinden.",
                },
                {
                  icon: "shield" as const,
                  title: "Private Demo-Sitzungen",
                  description:
                    "Per E-Mail-Code anmelden und in einer zeitlich begrenzten, isolierten Testumgebung arbeiten.",
                },
                {
                  icon: "workflow" as const,
                  title: "Automatisierte Abläufe",
                  description:
                    "API-Endpunkte und n8n-Workflows verbinden Auftragsverwaltung mit der KI-Verarbeitung.",
                },
              ].map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 transition-shadow hover:shadow-md lg:col-span-4"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                    <Icon name={feature.icon} />
                  </div>
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-slate-950">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="ablauf" className="scroll-mt-8 border-y border-slate-200 bg-slate-50 px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  So funktioniert&apos;s
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  Vom ersten Klick bis zur Auswertung.
                </h2>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  Keine statische Präsentation: Die wichtigsten Schritte
                  können direkt in der Live-Demo getestet werden.
                </p>
              </div>
              <Link
                href="/anfrage"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-800 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-500"
              >
                Zur Projektanfrage <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="mt-11 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step) => (
                <article
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-7 text-lg font-bold tracking-tight text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm text-slate-500">
              Hinweis: Alle Anfragen und Kosteneinschätzungen dienen ausschließlich
              dem Ausprobieren der Software. Bitte fiktive Daten verwenden.
            </p>
          </div>
        </section>

        <section className="bg-white px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  Hinter den Kulissen
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  Moderne Technik. Sinnvoll kombiniert.
                </h2>
                <p className="mt-5 text-base leading-8 text-slate-600">
                  MeisterWerk ist als Full-Stack-Demoprojekt entstanden: mit
                  Benutzeranmeldung, serverseitigen APIs, geschützter
                  Datenhaltung und einer angebundenen KI-Automatisierung.
                </p>
                <div className="mt-7 flex flex-wrap gap-2">
                  {[
                    "Full-Stack",
                    "TypeScript",
                    "Geschützte Daten",
                    "Workflow-Automatisierung",
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {technologies.map((technology) => (
                  <article
                    key={technology.name}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                      {technology.role}
                    </p>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-slate-950">
                      {technology.name}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {technology.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-6 pb-20 sm:pb-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-7 py-14 text-center text-white sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-emerald-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-44 -left-24 size-80 rounded-full bg-slate-500/15 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                Jetzt ausprobieren
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Entdecken Sie MeisterWerk in Aktion.
              </h2>
              <p className="mt-5 text-base leading-8 text-slate-300">
                Öffnen Sie Ihre eigene Demo-Sitzung, erkunden Sie die
                Auftragsverwaltung und probieren Sie die Funktionen mit
                Beispieldaten aus.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <DemoStartButton
                  label="Live-Demo starten"
                  className="inline-flex w-full items-center justify-center rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
                />
                <Link
                  href="/anfrage"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
                >
                  Projektanfrage starten
                </Link>
              </div>
              <p className="mt-6 text-xs text-slate-400">
                Portfolio-Demo · Keine echten Handwerksleistungen oder verbindlichen Angebote
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
