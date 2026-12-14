import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PortfolioDemoNotice from "@/components/demo/PortfolioDemoNotice";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MeisterWerk – Handwerker AI Demo",
    template: "%s | MeisterWerk",
  },
  description:
    "Interaktive Demonstration einer digitalen Handwerker-Auftragsverwaltung mit KI-gestützter Kostenschätzung. Keine echten Handwerkerleistungen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <PortfolioDemoNotice />
      </body>
    </html>
  );
}
