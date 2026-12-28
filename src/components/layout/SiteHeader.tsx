"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShoppingBag, ShieldCheck, LogOut, User } from "lucide-react";
import type { SessionUser } from "@/server/auth";
import enMessages from "@/i18n/messages/en.json";
import hiMessages from "@/i18n/messages/hi.json";
import { BagDrawer } from "@/components/ui/BagDrawer";

interface SiteHeaderProps {
  session: SessionUser | null;
  locale: "en" | "hi";
  runtimeMode: "connected" | "demo";
  geminiMode: "connected" | "fallback";
}

export function SiteHeader({
  session,
  locale,
  runtimeMode,
  geminiMode,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const [switchingLocale, setSwitchingLocale] = useState(false);

  const t = locale === "hi" ? hiMessages : enMessages;

  useEffect(() => {
    if (!session) {
      setBagCount(0);
      return;
    }
    fetch("/api/cart")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        const total = (d.items || []).reduce(
          (sum: number, it: { quantity: number }) => sum + it.quantity,
          0
        );
        setBagCount(total);
      })
      .catch(() => {});
  }, [session, pathname, bagOpen]);

  async function toggleLocale(next: "en" | "hi") {
    if (next === locale || switchingLocale) return;
    setSwitchingLocale(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      router.refresh();
    } finally {
      setSwitchingLocale(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const workspaceHref =
    session?.role === "ARTISAN"
      ? "/artisan"
      : session?.role === "COOPERATIVE"
        ? "/cooperative"
        : session?.role === "REVIEWER"
          ? "/admin/verifications"
          : session?.role === "ADMIN"
            ? "/admin"
            : "/buyer";

  const navItems = [
    { href: "/marketplace", label: t.nav.explore },
    { href: "/districts", label: t.nav.districts },
    { href: "/artisans/shabana-begum", label: t.nav.artisans },
    { href: "/wholesale", label: t.nav.wholesale },
    { href: "/verify", label: t.nav.verify },
  ];

  return (
    <>
      {runtimeMode === "demo" && (
        <div className="bg-forest-deep text-ivory/90 text-xs border-b border-forest/60">
          <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-brass" aria-hidden="true" />
              <span>
                {locale === "hi"
                  ? "स्थानीय प्रदर्शन मोड · स्थानीय PostgreSQL · प्रदर्शनात्मक डेटासेट"
                  : "Local Demonstration Mode · Embedded PostgreSQL · Sample ODOP Dataset"}
              </span>
              {geminiMode === "fallback" && (
                <span className="hidden sm:inline text-ivory/65">
                  · AI fallback active (set GEMINI_API_KEY for live Gemini)
                </span>
              )}
            </div>
            <Link
              href="/demo"
              className="underline underline-offset-4 text-ivory hover:text-brass transition-colors font-medium"
            >
              {locale === "hi" ? "डेमो भूमिका बदलें" : "Switch Demo Role"}
            </Link>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          {/* Left: Original TAANA Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            aria-label="TAANA Home"
          >
            <img
              src="/brand/taana-mark.svg"
              alt=""
              width={26}
              height={26}
              className="w-6 h-6"
            />
            <span className="font-serif text-2xl tracking-[0.14em] text-forest group-hover:text-forest-deep transition-colors">
              TAANA
            </span>
          </Link>

          {/* Centre Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors ${
                    active
                      ? "text-forest font-semibold underline underline-offset-8 decoration-brass"
                      : "text-charcoal/80 hover:text-forest"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div
              className="inline-flex items-center border border-hairline rounded-sm bg-white p-0.5 text-xs"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => toggleLocale("en")}
                disabled={switchingLocale}
                className={`px-2 py-1 rounded-[4px] transition-colors ${
                  locale === "en"
                    ? "bg-forest text-ivory font-medium"
                    : "text-subdued hover:text-charcoal"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => toggleLocale("hi")}
                disabled={switchingLocale}
                className={`px-2 py-1 rounded-[4px] font-devanagari transition-colors ${
                  locale === "hi"
                    ? "bg-forest text-ivory font-medium"
                    : "text-subdued hover:text-charcoal"
                }`}
              >
                हिन्दी
              </button>
            </div>

            {session ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={workspaceHref}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-sm border border-forest/25 bg-linen/70 text-forest hover:bg-linen transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[120px] truncate">{session.name.split(" ")[0]}</span>
                  <span className="text-[10px] text-subdued">({session.role})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign Out"
                  className="p-1.5 text-subdued hover:text-terracotta transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center text-sm font-medium text-forest hover:text-terracotta transition-colors px-2 py-1"
              >
                {t.nav.signIn}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative inline-flex items-center gap-1.5 text-sm text-charcoal hover:text-forest px-2.5 py-1.5 rounded-sm border border-hairline bg-white transition-colors"
              aria-label={t.nav.bag}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline text-xs font-medium">{t.nav.bag}</span>
              {bagCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-terracotta text-white text-[11px] font-semibold tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-sm border border-hairline bg-white text-charcoal"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-hairline bg-ivory px-4 py-4 space-y-3">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-3 rounded-sm text-sm font-medium text-charcoal hover:bg-linen"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/demo"
                onClick={() => setMobileOpen(false)}
                className="py-2 px-3 rounded-sm text-sm font-medium text-forest hover:bg-linen flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {t.nav.demo}
              </Link>
            </nav>
            <div className="pt-2 border-t border-hairline flex items-center justify-between">
              {session ? (
                <>
                  <Link
                    href={workspaceHref}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-forest underline"
                  >
                    {session.name} ({session.role})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="text-sm text-terracotta font-medium"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-forest"
                  >
                    {t.nav.signIn}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm text-subdued"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
    </>
  );
}
