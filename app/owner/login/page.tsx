import Link from "next/link";
import OwnerLoginForm from "./OwnerLoginForm";

export default function OwnerLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-sm font-semibold text-slate-500 hover:text-slate-900"
        >
          ← MeisterWerk
        </Link>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Plattformverwaltung
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">
            Owner-Zugang
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Melden Sie sich mit dem persönlichen Eigentümerkonto an.
          </p>
          <OwnerLoginForm />
        </div>
      </div>
    </main>
  );
}
