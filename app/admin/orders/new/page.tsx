import Link from "next/link";

import AdminCreateOrderForm from "@/components/admin/order/create/AdminCreateOrderForm";
import { requireAdmin } from "@/lib/auth/admin";

export default async function NewAdminOrderPage() {
  const session = await requireAdmin();

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/admin"
          className="text-sm font-semibold text-slate-600 transition hover:text-slate-950"
        >
          ← Zurück zur Übersicht
        </Link>

        <div className="mt-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Neuen Auftrag erstellen
          </h1>

          <p className="mt-2 text-slate-600">
            Auftrag manuell in der Administration anlegen.
          </p>
        </div>

        <div className="mt-8">
          <AdminCreateOrderForm verifiedEmail={session.verifiedEmail} />
        </div>
      </div>
    </main>
  );
}
