"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShoppingBag, LogOut, User } from "lucide-react";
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
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const [switchingLocale, setSwitchingLocale] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  const t = locale === "hi" ? hiMessages : enMessages;

  // Hide floating pill header smoothly when scrolling down for full-screen feel
  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      if (mobileOpen) {
        setHidden(false);
        lastScrollY.current = y;
        return;
      }
      setHidden(y > lastScrollY.current && y > 64);
      lastScrollY.current = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
    { href: "/marketplace", label: locale === "hi" ? "शिल्प" : "Crafts" },
    { href: "/districts", label: locale === "hi" ? "जिले" : "Districts" },
    { href: "/verify", label: locale === "hi" ? "पासपोर्ट" : "Passport" },
    { href: "/demo", label: locale === "hi" ? "पोर्टल" : "Portals" },
  ];

  const isHome = pathname === "/";

  return (
    <>
      <header className={`virsa-pill-header ${hidden ? "is-hidden" : ""}`}>
        <div className="flex items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-5 py-2">
          {/* Left: VIRSA विरासत Wordmark */}
          <Link
            href="/"
            className="flex items-baseline gap-2 shrink-0 group min-w-0"
            aria-label="VIRSA Home"
          >
            <span className="virsa-disp text-[1.35rem] tracking-[-0.04em] text-charcoal group-hover:text-forest transition-colors">
              VIRSA
            </span>
            <span className="font-devanagari text-xs font-semibold text-forest/85 hidden xs:inline sm:inline">
              विरासत
            </span>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-[0.92rem]" aria-label="Primary">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap transition-colors ${
                    active
                      ? "text-forest font-semibold"
                      : "text-charcoal/80 hover:text-forest"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Bilingual Switcher */}
            <div
              className="hidden sm:inline-flex items-center border border-hairline rounded-full bg-paper p-0.5 text-[11px]"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => toggleLocale("en")}
                disabled={switchingLocale}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  locale === "en"
                    ? "bg-forest text-paper font-semibold"
                    : "text-subdued hover:text-charcoal"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => toggleLocale("hi")}
                disabled={switchingLocale}
                className={`px-2 py-0.5 rounded-full font-devanagari transition-colors ${
                  locale === "hi"
                    ? "bg-forest text-paper font-semibold"
                    : "text-subdued hover:text-charcoal"
                }`}
              >
                हि
              </button>
            </div>

            {session ? (
              <div className="hidden lg:flex items-center gap-1">
                <Link
                  href={workspaceHref}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-linen text-charcoal hover:bg-forest hover:text-paper transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[84px] truncate">{session.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign Out"
                  className="p-1.5 text-subdued hover:text-terracotta transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center text-xs font-semibold text-charcoal/80 hover:text-forest transition-colors px-2 py-1"
              >
                {t.nav.signIn}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline bg-paper text-charcoal hover:text-forest hover:border-forest/40 transition-colors"
              aria-label={t.nav.bag}
            >
              <ShoppingBag className="w-4 h-4" />
              {bagCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-charcoal text-[10px] font-bold tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>

            <Link
              href="/wholesale"
              className="virsa-btn text-xs sm:text-[0.88rem] !py-2 !px-3.5 sm:!px-4"
            >
              {locale === "hi" ? "थोक ऑर्डर" : "Plan an order"}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-hairline bg-paper text-charcoal hover:border-forest/40 transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-hairline/70 px-5 py-4 space-y-3 rounded-b-[28px] bg-paper/95">
            <nav className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2.5 rounded-full bg-linen/70 text-sm font-semibold text-charcoal hover:bg-forest hover:text-paper transition-colors text-center"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center justify-between pt-2 border-t border-hairline/60">
              <div className="inline-flex items-center border border-hairline rounded-full bg-ivory p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => toggleLocale("en")}
                  className={`px-2.5 py-1 rounded-full ${
                    locale === "en" ? "bg-forest text-paper font-semibold" : "text-subdued"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => toggleLocale("hi")}
                  className={`px-2.5 py-1 rounded-full font-devanagari ${
                    locale === "hi" ? "bg-forest text-paper font-semibold" : "text-subdued"
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              {session ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={workspaceHref}
                    className="px-3 py-1.5 rounded-full bg-forest text-paper text-xs font-semibold"
                  >
                    {session.name.split(" ")[0]}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs font-semibold text-terracotta px-2 py-1"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-full bg-linen text-charcoal text-xs font-semibold"
                >
                  {t.nav.signIn}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Top clearance spacer on non-home routes so fixed pill header never overlaps headings */}
      {!isHome && <div className="h-20 sm:h-24" aria-hidden="true" />}

      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
    </>
  );
}
