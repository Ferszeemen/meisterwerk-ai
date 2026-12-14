import type { ReactNode } from "react";

import Link from "next/link";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import OrdersTable from "@/components/admin/OrdersTable";
import DemoSessionBanner from "@/components/admin/DemoSessionBanner";
import DemoLogoutForm from "@/components/admin/DemoLogoutForm";
import OrderStats from "@/components/admin/OrderStats";

import { getOrderStats } from "@/lib/server/admin/orders/get-order-stats";

import { requireAdmin } from "@/lib/auth/admin";
import { getOrders, isOrderStatus } from "@/lib/server/admin/orders/get-orders";

export const metadata = { title: "Auftragsverwaltung" };

type AdminPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
  }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const session = await requireAdmin();

  const params = await searchParams;

  const search = typeof params.q === "string" ? params.q.trim() : "";

  const status =
    typeof params.status === "string" && isOrderStatus(params.status)
      ? params.status
      : "";

  const parsedPage = Number.parseInt(params.page ?? "1", 10);

  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [{ data: orders, error, totalPages }, stats] = await Promise.all([
    getOrders({
      sessionId: session.id,
      search,
      status,
      page,
    }),
    getOrderStats(session.id),
  ]);

  if (error) {
    console.error("Admin orders loading failed:", error);
  }

  return (
    <>
      <Header />

      <main className="bg-slate-50">
        <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <div className="mb-10">
            <div className="flex items-center justify-between">
              <Link
                href="/"
                className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
              >
                ← Zurück zur Startseite
              </Link>

              <DemoLogoutForm sessionId={session.id} />
            </div>

            <DemoSessionBanner
              sessionId={session.id}
              createdAt={session.createdAt}
              expiresAt={session.expiresAt}
            />

            <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-bold tracking-tight text-slate-950">
                  Aufträge
                </h1>

                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                  Demo
                </span>
              </div>
              <Link
                href="/admin/orders/new"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                </svg>
                Auftrag erstellen
              </Link>
            </div>

            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
              Verwalten Sie eingegangene Projektanfragen.
            </p>
          </div>
          {stats && <OrderStats {...stats} />}
          <form
            action="/admin"
            method="GET"
            className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative min-w-0 flex-1 sm:max-w-xl">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />

                <path strokeLinecap="round" d="m20 20-4-4" />
              </svg>

              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder="Aufträge durchsuchen..."
                className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="relative shrink-0">
              <select
                name="status"
                defaultValue={status}
                className="h-12 w-full min-w-48 cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white pl-4 pr-11 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 sm:w-auto"
              >
                <option value="">Alle Status</option>

                <option value="in_progress">Neu</option>

                <option value="in_execution">In Bearbeitung</option>

                <option value="completed">Abgeschlossen</option>
              </select>

              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m6 8 4 4 4-4"
                />
              </svg>
            </div>

            <button
              type="submit"
              className="h-12 shrink-0 cursor-pointer rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Suchen
            </button>
          </form>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="font-semibold text-red-900">
                Aufträge konnten nicht geladen werden.
              </p>

              <p className="mt-2 text-sm text-red-700">
                Bitte versuchen Sie es später erneut.
              </p>
            </div>
          ) : orders && orders.length > 0 ? (
            <OrdersTable orders={orders} />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="font-semibold text-slate-950">
                {search || status
                  ? "Keine Aufträge gefunden"
                  : "Noch keine Aufträge"}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {search || status
                  ? "Versuchen Sie andere Such- oder Filterkriterien."
                  : "Neue Projektanfragen erscheinen hier automatisch."}
              </p>

              {(search || status) && (
                <Link
                  href="/admin"
                  className="mt-4 inline-block text-sm font-semibold text-slate-900 underline-offset-4 hover:underline"
                >
                  Filter zurücksetzen
                </Link>
              )}
            </div>
          )}

          {!error && totalPages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <PaginationLink
                page={page - 1}
                search={search}
                status={status}
                disabled={page <= 1}
              >
                ← Zurück
              </PaginationLink>

              <p className="text-sm text-slate-500">
                Seite{" "}
                <span className="font-semibold text-slate-900">{page}</span> von{" "}
                <span className="font-semibold text-slate-900">
                  {totalPages}
                </span>
              </p>

              <PaginationLink
                page={page + 1}
                search={search}
                status={status}
                disabled={page >= totalPages}
              >
                Weiter →
              </PaginationLink>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

function PaginationLink({
  page,
  search,
  status,
  disabled,
  children,
}: {
  page: number;
  search: string;
  status: string;
  disabled: boolean;
  children: ReactNode;
}) {
  if (disabled) {
    return (
      <span className="cursor-not-allowed rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-300">
        {children}
      </span>
    );
  }

  const params = new URLSearchParams();

  if (search) {
    params.set("q", search);
  }

  if (status) {
    params.set("status", status);
  }

  params.set("page", String(page));

  return (
    <Link
      href={`/admin?${params.toString()}`}
      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-950"
    >
      {children}
    </Link>
  );
}
