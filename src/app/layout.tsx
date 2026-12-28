import type { Metadata } from "next";
import "./globals.css";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { getRuntimeMode, getGeminiMode } from "@/db";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "VIRSA (विरासत) — Made by hand. Known by name.",
  description:
    "Meet the workshops behind Uttar Pradesh's crafts, verify each piece's Craft Passport on Neon PostgreSQL, and plan capacity-aware wholesale orders with Gemini AI.",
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
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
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
