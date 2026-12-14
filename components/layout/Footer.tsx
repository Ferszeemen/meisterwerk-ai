import Link from "next/link";

export default function Footer() {
  return (
    <footer id="kontakt" className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-slate-900">MeisterWerk</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
            Interaktives Software-Demoprojekt aus dem Entwickler-Portfolio von
            Matvii Dudkin. Es werden keine echten Handwerksleistungen angeboten.
          </p>
        </div>

        <div>
          <p className="font-semibold text-slate-900">Kontakt</p>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <p>Matvii Dudkin</p>
            <a
              href="mailto:ferszeemen@gmail.com"
              className="inline-block underline underline-offset-4 transition hover:text-slate-900"
            >
              ferszeemen@gmail.com
            </a>
          </div>
        </div>

        <div>
          <p className="font-semibold text-slate-900">Rechtliches</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
            <Link href="/impressum" className="hover:text-slate-900">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-slate-900">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-5 text-sm text-slate-500">
          © {new Date().getFullYear()} Matvii Dudkin · MeisterWerk Demo
        </div>
      </div>
    </footer>
  );
}
