import Link from "next/link";

import AnfrageForm from "@/components/anfrage/AnfrageForm";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata = { title: "Projektanfrage" };

export default async function AnfragePage() {
  const session = await requireAdmin("/anfrage");
  return (
    <>
      <Header />

      <main className="bg-slate-50">
        <section className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
          <div className="mb-10">
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              ← Zurück zur Startseite
            </Link>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-950">
              Projekt anfragen
            </h1>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
              Beschreiben Sie Ihr Projekt möglichst genau und laden Sie Fotos
              sowie bei Bedarf Dokumente hoch. So können wir Ihr Vorhaben besser
              einschätzen.
            </p>
          </div>

          <AnfrageForm
            verifiedEmail={session.verifiedEmail}
            sessionId={session.id}
          />
        </section>
      </main>

      <Footer />
    </>
  );
}
