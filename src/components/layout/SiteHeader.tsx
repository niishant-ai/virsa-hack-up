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
      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-hairline">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Original TAANA Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 group min-w-0"
            aria-label="TAANA Home"
          >
            <img
              src="/brand/taana-mark.svg"
              alt=""
              width={24}
              height={24}
              className="w-6 h-6 shrink-0"
            />
            <span className="font-serif text-xl sm:text-2xl tracking-[0.12em] text-forest group-hover:text-forest-deep transition-colors">
              TAANA
            </span>
          </Link>

          {/* Centre Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" &&
                  pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors py-1 ${
                    active
                      ? "text-forest font-semibold border-b border-brass"
                      : "text-charcoal/75 hover:text-forest"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities — engineered for zero overflow down to 360px */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {runtimeMode === "demo" && (
              <Link
                href="/demo"
                title={
                  geminiMode === "fallback"
                    ? "Local Demonstration Mode · Embedded PostgreSQL · Deterministic AI Fallback"
                    : "Local Demonstration Mode · Embedded PostgreSQL"
                }
                className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-brass/35 bg-linen/80 text-[11px] font-medium text-forest hover:bg-linen transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brass" aria-hidden="true" />
                <span>{locale === "hi" ? "डेमो मोड" : "Demo Mode"}</span>
              </Link>
            )}

            {/* Compact Bilingual Switcher */}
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
                <span className="sm:hidden">EN</span>
                <span className="hidden sm:inline">English</span>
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
                <span className="sm:hidden">हि</span>
                <span className="hidden sm:inline">हिन्दी</span>
              </button>
            </div>

            {session ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  href={workspaceHref}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-sm border border-forest/25 bg-linen/70 text-forest hover:bg-linen transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[100px] truncate">{session.name.split(" ")[0]}</span>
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
              className="relative inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-sm border border-hairline bg-white text-charcoal hover:text-forest hover:border-forest/30 transition-colors"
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
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-hairline bg-white text-charcoal hover:border-forest/30 transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-hairline bg-ivory px-4 py-4 space-y-3 shadow-sm">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" &&
                    pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`py-2.5 px-3 rounded-sm text-sm font-medium transition-colors ${
                      active
                        ? "bg-forest text-ivory"
                        : "text-charcoal hover:bg-linen"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/demo"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-3 rounded-sm text-sm font-medium text-forest bg-linen/70 hover:bg-linen flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brass" />
                  {t.nav.demo}
                </span>
                {runtimeMode === "demo" && (
                  <span className="text-[11px] text-subdued">
                    {locale === "hi" ? "स्थानीय डेमो" : "Local Demo"}
                  </span>
                )}
              </Link>
            </nav>
            <div className="pt-3 border-t border-hairline flex items-center justify-between">
              {session ? (
                <>
                  <Link
                    href={workspaceHref}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-forest underline underline-offset-4"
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
                <div className="flex gap-5">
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
