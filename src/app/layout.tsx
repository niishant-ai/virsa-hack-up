import type { Metadata } from "next";
import { Instrument_Serif, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { getRuntimeMode, getGeminiMode } from "@/db";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TAANA — Made by hand. Known by name.",
  description:
    "Discover the crafts of Uttar Pradesh, trace each handmade piece back to its workshop with a Craft Passport, and source wholesale orders with real artisan capacity.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  const locale = getLocaleFromCookie();
  const runtimeMode = getRuntimeMode();
  const geminiMode = getGeminiMode();

  return (
    <html
      lang={locale}
      className={`${instrumentSerif.variable} ${manrope.variable} ${notoDevanagari.variable}`}
    >
      <body
        className={`min-h-screen flex flex-col bg-ivory text-charcoal antialiased ${
          locale === "hi" ? "font-devanagari" : "font-sans"
        }`}
      >
        <SiteHeader
          session={session}
          locale={locale}
          runtimeMode={runtimeMode}
          geminiMode={geminiMode}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
