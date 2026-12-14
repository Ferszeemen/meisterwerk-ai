import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DemoOtpForm from "./DemoOtpForm";

export const metadata = { title: "Demo-Zugang" };

export default async function DemoLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const destination = (await searchParams).next === "anfrage" ? "/anfrage" : null;
  return (
    <>
      <Header />
      <main className="min-h-[65vh] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-lg">
          <h1 className="mb-3 text-3xl font-bold text-slate-950">
            Demo-Zugang
          </h1>
          <DemoOtpForm destination={destination} />
        </div>
      </main>
      <Footer />
    </>
  );
}
