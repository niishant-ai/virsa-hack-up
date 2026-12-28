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

export function SiteHeader({ session, locale }: SiteHeaderProps) {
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
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 h-[52px]">
          {/* Left: VIRSA Wordmark */}
          <Link
            href="/"
            className="flex items-baseline gap-1.5 pl-1 shrink-0 group"
            aria-label="VIRSA Home"
          >
            <span className="virsa-disp text-[1.28rem] sm:text-[1.35rem] tracking-[-0.04em] text-[#2b251f] leading-none">
              VIRSA
            </span>
            <span className="font-devanagari text-[11px] font-semibold text-[#8a6532] hidden sm:inline leading-none">
              विरासत
            </span>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-6 text-[0.9rem] font-medium"
            aria-label="Primary"
          >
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
                      ? "text-[#2b251f] font-semibold underline decoration-[#eaa92f] decoration-2 underline-offset-4"
                      : "text-[#6a6055] hover:text-[#2b251f]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls — strictly h-9 aligned on single centerline */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Compact Always-Visible Bilingual Switcher (Mobile + Desktop) */}
            <div
              className="inline-flex items-center h-9 p-0.5 rounded-full border border-[#ddcfa9] bg-[#fbf6e9] text-[11px] font-semibold"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => toggleLocale("en")}
                disabled={switchingLocale}
                className={`h-full px-2 rounded-full transition-colors ${
                  locale === "en"
                    ? "bg-[#2b251f] text-[#fffdf6]"
                    : "text-[#6a6055] hover:text-[#2b251f]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => toggleLocale("hi")}
                disabled={switchingLocale}
                className={`h-full px-2.5 pt-[1px] rounded-full font-devanagari leading-none transition-colors ${
                  locale === "hi"
                    ? "bg-[#2b251f] text-[#fffdf6]"
                    : "text-[#6a6055] hover:text-[#2b251f]"
                }`}
              >
                हि
              </button>
            </div>

            {session ? (
              <div className="hidden lg:flex items-center gap-1">
                <Link
                  href={workspaceHref}
                  className="inline-flex items-center gap-1.5 h-9 text-xs font-semibold px-3 rounded-full bg-[#f3e9cf] text-[#2b251f] hover:bg-[#2b251f] hover:text-[#fffdf6] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[78px] truncate">{session.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign Out"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#6a6055] hover:text-[#a44832] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center h-9 text-xs font-semibold text-[#6a6055] hover:text-[#2b251f] transition-colors px-2"
              >
                {t.nav.signIn}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#ddcfa9] bg-[#fffdf6] text-[#2b251f] hover:border-[#2b251f] transition-colors"
              aria-label={t.nav.bag}
            >
              <ShoppingBag className="w-4 h-4" />
              {bagCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#eaa92f] text-[#2b251f] text-[10px] font-bold tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>

            <Link
              href="/wholesale"
              className="inline-flex items-center justify-center h-9 px-3.5 sm:px-4 rounded-full bg-[#14594a] hover:bg-[#2b251f] text-[#fffdf6] text-xs sm:text-[0.86rem] font-semibold whitespace-nowrap transition-colors"
            >
              <span className="sm:hidden">{locale === "hi" ? "ऑर्डर" : "Order"}</span>
              <span className="hidden sm:inline">
                {locale === "hi" ? "थोक ऑर्डर" : "Plan an order"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#ddcfa9] bg-[#fffdf6] text-[#2b251f] hover:border-[#2b251f] transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#ddcfa9]/80 px-4 py-4 space-y-3 rounded-b-[28px] bg-[#fffdf6]/95">
            <nav className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2.5 rounded-full bg-[#f3e9cf]/80 text-sm font-semibold text-[#2b251f] hover:bg-[#2b251f] hover:text-[#fffdf6] transition-colors text-center"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center justify-between pt-2 border-t border-[#ddcfa9]/60">
              <span className="text-xs font-medium text-[#6a6055]">
                {locale === "hi" ? "खाता और पोर्टल" : "Account & Portals"}
              </span>
              {session ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={workspaceHref}
                    className="px-3.5 py-1.5 rounded-full bg-[#14594a] text-[#fffdf6] text-xs font-semibold"
                  >
                    {session.name.split(" ")[0]}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs font-semibold text-[#a44832] px-2 py-1"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-full bg-[#f3e9cf] text-[#2b251f] text-xs font-semibold"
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
