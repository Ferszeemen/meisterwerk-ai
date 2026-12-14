import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description:
    "Informationen zur Verarbeitung personenbezogener Daten in der MeisterWerk-Software-Demonstration.",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 border-b border-slate-100 pb-9 last:border-b-0 last:pb-0">
      <h2 className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
        {title}
      </h2>
      <div className="space-y-4 leading-7 text-slate-700">{children}</div>
    </section>
  );
}

export default function DatenschutzPage() {
  return (
    <>
      <Header />

      <main className="flex-1 bg-slate-50 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
            Rechtliches
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Datenschutzerklärung
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
            Wie wir personenbezogene Daten bei der Nutzung der
            MeisterWerk-Demoplattform verarbeiten.
          </p>
          <p className="mt-3 text-sm text-slate-500">Stand: 4. Dezember 2026</p>

          <div className="mt-10 space-y-9 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <Section title="1. Verantwortlicher">
              <p>
                Matvii Dudkin
                <span className="block">MeisterWerk – Software-Demonstration</span>
                <span className="block">Mühlenstraße 11</span>
                <span className="block">47137 Duisburg</span>
                <span className="block">Deutschland</span>
                E-Mail: {" "}
                <a
                  href="mailto:ferszeemen@gmail.com"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  ferszeemen@gmail.com
                </a>
              </p>
            </Section>

            <Section title="2. Zweck der Website">
              <p>
                MeisterWerk ist eine Software-Demonstration für die Verwaltung
                von Projektanfragen, Dateien, Demo-Sitzungen und
                KI-gestützten Kosteneinschätzungen. Es werden keine realen
                Handwerksleistungen angeboten oder vermittelt.
              </p>
              <p>
                Für die Nutzung der Plattform werden nur diejenigen Daten
                verarbeitet, die zur Bereitstellung der angeforderten
                Funktionen, zur technischen Sicherheit und zur Verhinderung
                missbräuchlicher Nutzung benötigt werden. Bitte verwenden Sie
                nach Möglichkeit fiktive Testdaten und laden Sie keine
                vertraulichen Unterlagen oder Bilder unbeteiligter Personen hoch.
              </p>
            </Section>

            <Section title="3. Hosting und Serverprotokolle">
              <p>
                Die Next.js-Anwendung mit ihren API-Schnittstellen sowie die
                n8n-Automatisierung werden nach Angaben des Betreibers auf
                einem eigenen Server bei <strong>Contabo</strong> in einer
                <strong> EU-Region</strong> betrieben. Die Datenbank,
                Authentifizierung und Dateispeicherung erfolgen über
                <strong> Supabase Cloud</strong> in der gewählten Region
                <strong> London (Vereinigtes Königreich)</strong>.
              </p>
              <p>
                Beim Aufruf der Website fallen technisch notwendige
                Verbindungsdaten an, insbesondere IP-Adresse, Zeitpunkt,
                angefragte Seite, Browser- und Geräteinformationen sowie
                gegebenenfalls Fehler- und Statuscodes. Diese Daten dienen
                der Auslieferung, Fehleranalyse und Absicherung des Dienstes.
                Serverprotokolle werden nur so lange aufbewahrt, wie sie für
                diese Zwecke oder die Abwehr konkreter Sicherheitsvorfälle
                benötigt werden.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (sicherer und
                zuverlässiger Betrieb der Website).
              </p>
            </Section>

            <Section title="4. Anmeldung und Authentifizierung">
              <p>
                Für den Demo-Zugang wird eine E-Mail-Adresse benötigt. Über
                Supabase Auth wird ein sechsstelliger Einmalcode versendet
                und überprüft. Dabei werden die E-Mail-Adresse, eine
                Benutzerkennung, Authentifizierungsstatus und technische
                Sitzungsinformationen verarbeitet. Zur Aufrechterhaltung
                des Logins setzt die Anwendung technisch erforderliche
                Authentifizierungs-Cookies ein.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die
                Verarbeitung zur Bereitstellung der angeforderten Demo-Nutzung
                erforderlich ist, und Art. 6 Abs. 1 lit. f DSGVO für die
                Absicherung gegen unbefugte Zugriffe.
              </p>
            </Section>

            <Section title="5. Cloudflare (DNS und Turnstile)">
              <p>
                Cloudflare wird für die DNS-Verwaltung der Domain eingesetzt,
                einschließlich der für den E-Mail-Versand erforderlichen
                DNS-Einträge. Die Website wird derzeit ohne Cloudflare-Reverse-Proxy
                (DNS only) direkt über den eigenen Server ausgeliefert.
              </p>
              <p>
                Bei der Demo- und Betreiber-Anmeldung wird Cloudflare
                Turnstile zum Schutz vor automatisierten Anfragen verwendet.
                Hierzu wird ein Skript von challenges.cloudflare.com geladen.
                Cloudflare kann technische Informationen über die Verbindung,
                den Browser und dessen Umgebung verarbeiten. Der erzeugte
                Prüftoken wird zur Validierung an Supabase Auth weitergegeben.
                Der Dienst dient ausschließlich dem Bot- und Missbrauchsschutz.
              </p>
              <p>
                Rechtsgrundlage für die personenbezogene Verarbeitung ist
                Art. 6 Abs. 1 lit. f DSGVO. Für die Speicherung von oder den
                Zugriff auf Informationen auf Endgeräten gilt ergänzend § 25
                TDDDG. Weitere Informationen bietet die {" "}
                <a
                  href="https://developers.cloudflare.com/turnstile/"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  Turnstile-Dokumentation
                </a>
                {" "}und der{" "}
                <a
                  href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  Turnstile-Datenschutzhinweis
                </a>
                .
              </p>
            </Section>

            <Section title="6. Demo-Sitzungen und Nutzungsgrenzen">
              <p>
                Eine Demo-Sitzung ist grundsätzlich für 24 Stunden vorgesehen.
                Für die Verwaltung werden Benutzer- und Sitzungskennung,
                bestätigte E-Mail-Adresse, Beginn, Ablauf, Sitzungsstatus
                sowie technische Nutzungs- und Kontingentereignisse verarbeitet.
                Zur Erkennung missbräuchlicher Nutzung wird die vom
                vertrauenswürdigen Reverse Proxy übermittelte IP-Adresse
                mittels eines geheimen Schlüssels in einen pseudonymisierten
                HMAC-Wert umgewandelt. Dieser Wert dient unter anderem der
                Begrenzung von Demo-Sitzungen und Aktionen.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (Sicherheit,
                Missbrauchsschutz und fairer Testbetrieb). Die geschützte
                Betreiberansicht sieht die Anzeige von Sitzungsmetadaten und
                Nutzungszahlen vor, nicht die reguläre Einsicht in persönliche
                Demo-Auftragsinhalte.
              </p>
            </Section>

            <Section title="7. Projektanfragen, Fotos und Dokumente">
              <p>
                Bei einer Demo-Projektanfrage werden die eingegebenen Angaben
                verarbeitet: Name, Telefonnummer, bestätigte E-Mail-Adresse,
                Postleitzahl, Ort, Projektbeschreibung und gegebenenfalls
                hochgeladene Fotos und Dokumente. Hinzu kommen technische
                Auftragsdaten, Dateinamen, Dateitypen, Dateigrößen,
                Bearbeitungsstatus und erzeugte Vorschaubilder.
              </p>
              <p>
                Die Daten werden in der Supabase-Datenbank und in privaten
                Supabase-Storage-Buckets gespeichert, um die Demo-Funktionen
                bereitzustellen. Zusätzlich werden fiktive Beispielaufträge
                angelegt, die keine Daten realer Kunden enthalten.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die
                Daten für die ausdrücklich angeforderte Funktion erforderlich
                sind, ansonsten Art. 6 Abs. 1 lit. f DSGVO. Echte
                personenbezogene Projektangaben sind für das Testen nicht nötig.
              </p>
              <p>
                Die Auftragsverwaltung bietet bei hinterlegtem Standort einen
                externen Link zu Google Maps an. Erst beim Aufruf dieses Links
                werden die Postleitzahl und der Ort als Suchparameter an Google
                übermittelt. Eine Karte wird nicht automatisch eingebettet.
              </p>
            </Section>

            <Section title="8. KI-Auswertung mit OpenAI und n8n">
              <p>
                Bei Nutzung der KI-Funktionen können Projektbeschreibungen,
                ausgewählte Bilder und erforderliche technische Kontextdaten
                durch die auf dem Contabo-Server betriebene n8n-Automatisierung
                an die <strong>OpenAI API</strong> übermittelt werden. Die
                zurückgegebenen Analysen und beispielhaften Kostenschätzungen
                werden dem jeweiligen Demo-Auftrag zugeordnet.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die
                Auswertung ausdrücklich angefordert wird, sonst Art. 6 Abs. 1
                lit. f DSGVO. Bitte übermitteln Sie keine vertraulichen oder
                sensiblen Inhalte. KI-Ausgaben sind unverbindlich und haben
                keine rechtliche oder vergleichbar erhebliche Wirkung im
                Sinne des Art. 22 DSGVO.
              </p>
              <p>
                Weitere Hinweise: {" "}
                <a
                  href="https://developers.openai.com/api/docs/guides/your-data"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  OpenAI API – Datenverarbeitung
                </a>
                .
              </p>
            </Section>

            <Section title="9. E-Mail-Versand">
              <p>
                Zur Zustellung von Anmeldecodes und – soweit die entsprechende
                Funktion verwendet wird – von Demo-Ergebnissen werden die
                verifizierte Empfängeradresse, Nachrichteninhalte und
                Zustellinformationen verarbeitet. Hierfür wird <strong>Resend</strong> mit der
                Versandregion Irland (EU, eu-west-1) eingesetzt. Die
                Versandregion bestimmt nicht den Speicherort aller Daten:
                Resend speichert nach eigenen Angaben Kundendaten in den USA
                und stellt Standardvertragsklauseln für internationale
                Datenübermittlungen bereit.
              </p>
              <p>
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO für angeforderte
                Systemnachrichten und Art. 6 Abs. 1 lit. f DSGVO für sichere
                Zustellung und Fehlerbehebung. Informationen zu Aufbewahrung
                und internationalen Übermittlungen finden Sie bei {" "}
                <a
                  href="https://resend.com/security/gdpr"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  Resend
                </a>
                .
              </p>
            </Section>

            <Section title="10. Cookies und lokaler Browserspeicher">
              <p>
                Zur Authentifizierung werden technisch erforderliche Cookies
                beziehungsweise vergleichbare Speichermechanismen verwendet.
                Zusätzlich speichert die Anwendung automatisch einen
                Formularentwurf im lokalen Browserspeicher (localStorage).
                Dieser kann Name, Telefonnummer, E-Mail-Adresse, Postleitzahl,
                Ort und Projektbeschreibung sowie technische Kennzeichen zur
                Wiederaufnahme einer unterbrochenen Anfrage enthalten.
              </p>
              <p>
                Der lokal gespeicherte Entwurf wird nicht allein durch das
                Zwischenspeichern an unseren Server übertragen. Er wird bei
                bestimmten Abschluss-, Abmelde- oder Zurücksetzen-Aktionen
                gelöscht; ein serverseitiger Sitzungsablauf entfernt ihn nicht
                in jedem Fall automatisch. Sie können diese Daten jederzeit
                durch Löschen der Website-Daten im Browser entfernen. Für
                Zugriffe auf den Endgerätespeicher gelten die Anforderungen
                des § 25 TDDDG.
              </p>
              <p>
                Im gegenwärtigen Anwendungscode sind keine eigenen
                Werbe- oder Reichweitenanalyse-Dienste eingebunden.
              </p>
            </Section>

            <Section title="11. Speicherdauer und Löschung">
              <p>
                Nach regulär 24 Stunden oder einer vorzeitigen Beendigung
                endet der Zugriff auf die Demo-Sitzung. Die Löschung der
                zugehörigen Aufträge und privaten Dateien erfolgt zeitlich
                versetzt, damit zuvor ausgestellte Upload-Tokens auslaufen:
                normalerweise frühestens nach etwa 130 Minuten, bei
                unvollständigen fortsetzbaren TUS-Uploads frühestens nach
                etwa 25 Stunden. Bei technischen Fehlern wird die Bereinigung
                erneut versucht, sodass sich die Löschung verzögern kann.
              </p>
              <p>
                Sitzungs-, Nutzungs- und Audit-Metadaten werden nach
                erfolgreicher Bereinigung anhand einer konfigurierbaren
                Aufbewahrungsfrist entfernt; die Voreinstellung beträgt
                30 Tage. Das Ende einer Demo-Sitzung löscht nicht automatisch
                das zugehörige Supabase-Auth-Konto. Für Kontolöschungen
                können Sie sich an die oben genannte E-Mail-Adresse wenden.
                Gesetzlich erforderliche oder zur Behandlung konkreter
                Sicherheitsvorfälle notwendige Aufbewahrung bleibt unberührt.
              </p>
              <p>
                Zur Wiederherstellung der Automatisierungsumgebung werden
                verschlüsselte n8n-Sicherungen lokal und bei Google Drive
                aufbewahrt (regulär bis zu 7 bzw. 30 Tage). Soweit diese
                Sicherungen personenbezogene Daten enthalten, können diese
                bis zum Ablauf der jeweiligen Sicherungsfrist erhalten bleiben.
                Die Sicherungen dienen der Wiederherstellung des Betriebs,
                nicht der regulären Nutzung von Demo-Auftragsdaten.
              </p>
            </Section>

            <Section title="12. Dienstleister und internationale Datenübermittlungen">
              <p>
                Für die Bereitstellung der Plattform werden insbesondere
                Contabo (Anwendung und n8n in einer EU-Region), Supabase Cloud
                (Datenbank, Authentifizierung und Storage in London),
                Cloudflare (DNS und Turnstile), OpenAI (KI-Analyse),
                Resend (E-Mail-Versand aus Irland) und Google Drive
                (verschlüsselte Sicherungen der Automatisierung) eingesetzt.
              </p>
              <p>
                Das Vereinigte Königreich gehört nicht zur EU bzw. zum EWR.
                Für Datenübermittlungen dorthin besteht ein
                Angemessenheitsbeschluss der Europäischen Kommission nach
                Art. 45 DSGVO. Einzelne weitere Anbieter können Daten auch
                in den USA verarbeiten. Solche Übermittlungen erfordern eine
                jeweils anwendbare datenschutzrechtliche Grundlage, etwa einen
                Angemessenheitsbeschluss oder geeignete Garantien wie
                EU-Standardvertragsklauseln nach Art. 46 DSGVO. Informationen
                zu den konkret geltenden Garantien können Sie über die
                Kontaktadresse des Verantwortlichen anfordern.
              </p>
            </Section>

            <Section title="13. Rechte betroffener Personen">
              <p>
                Nach Maßgabe der DSGVO haben Sie das Recht auf Auskunft
                (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17),
                Einschränkung der Verarbeitung (Art. 18), gegebenenfalls
                Datenübertragbarkeit (Art. 20) sowie Widerspruch gegen
                Verarbeitungen auf Grundlage berechtigter Interessen
                (Art. 21). Soweit eine Verarbeitung auf einer Einwilligung
                beruht, können Sie diese jederzeit mit Wirkung für die
                Zukunft widerrufen (Art. 7 Abs. 3).
              </p>
              <p>
                Sie können sich zudem bei einer Datenschutzaufsichtsbehörde
                beschweren (Art. 77 DSGVO). Zur Wahrnehmung Ihrer Rechte
                schreiben Sie an {" "}
                <a
                  href="mailto:ferszeemen@gmail.com"
                  className="font-medium text-slate-950 underline underline-offset-4"
                >
                  ferszeemen@gmail.com
                </a>
                .
              </p>
            </Section>

            <Section title="14. Erforderlichkeit der Angaben">
              <p>
                Allgemeine Informationsseiten können ohne Anmeldung besucht
                werden. Für den geschützten Demo-Zugang ist eine bestätigte
                E-Mail-Adresse erforderlich. Weitere Angaben und Dateien
                werden nur für die jeweils ausgewählte Funktion benötigt.
                Es besteht keine gesetzliche Pflicht, die Demo zu verwenden
                oder echte Kundendaten einzugeben. Ohne bestimmte Angaben
                oder Sicherheitsprüfungen können einzelne Funktionen
                nicht bereitgestellt werden.
              </p>
            </Section>

            <Section title="15. Änderungen dieser Erklärung">
              <p>
                Diese Datenschutzerklärung wird angepasst, wenn sich die
                tatsächlich eingesetzten Dienste, Datenverarbeitungen oder
                rechtlichen Anforderungen ändern.
              </p>
            </Section>
          </div>

          <nav
            aria-label="Rechtliche Informationen"
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600"
          >
            <Link href="/" className="hover:text-slate-950">
              Startseite
            </Link>
            <Link href="/impressum" className="hover:text-slate-950">
              Impressum
            </Link>
          </nav>
        </div>
      </main>
    </>
  );
}
