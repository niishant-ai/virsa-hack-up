"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, QrCode, ExternalLink, Loader2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export interface HomeProductItem {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  imageUrl: string;
  workshopName: string;
  districtName: string;
  verificationState: string;
  retailPriceInr: number;
  wholesalePriceInr: number;
  passportPublicId: string | null;
}

export interface HomeDistrictItem {
  slug: string;
  nameEn: string;
  nameHi: string;
  primaryCraft: string;
  tagline: string;
}

interface VirsaHomeExperienceProps {
  locale: "en" | "hi";
  products: HomeProductItem[];
  districts: HomeDistrictItem[];
  totalProductCount: number;
}

interface PassportVerifyResult {
  found: boolean;
  publicId: string;
  label: string;
  summary: string;
  workshopName?: string;
  districtName?: string;
  eventCount?: number;
  source: "live" | "fallback";
}

const SAMPLE_PASSPORT_IDS = [
  "LKO-CHK-2026-0042",
  "LKO-CHK-2026-0099",
  "LKO-CHK-2026-0050",
  "LKO-CHK-2026-0046",
  "FAKE-ID-9999",
];

const WORKSHOPS_PLANNER = [
  { name: "Nazaakat Chikankari Collective", weeklyCap: 10, unitPrice: 2150 },
  { name: "Amina Zardozi & Chikan Atelier", weeklyCap: 8, unitPrice: 2200 },
  { name: "Gomti Heritage Handwork Guild", weeklyCap: 6, unitPrice: 2300 },
  { name: "Chowk Fine Mulmul Artisans", weeklyCap: 4, unitPrice: 2450 },
];

const QUICK_AI_PROMPTS = [
  "90 Lucknow chikankari kurtas in 35 days under ₹2350",
  "120 pure silk stoles in 45 days under ₹2500",
];

const COLLAGE_COL_1 = [
  {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Chikan_embroidery,_Lucknow.jpg?width=800",
    fallback: "/images/lucknow-chikankari-kurta.webp",
    alt: "Chikan embroidery detail, Lucknow",
  },
  {
    src: "/images/hero-chikankari.webp",
    fallback: "/images/hero-chikankari.webp",
    alt: "Lucknow chikankari artisan stitching",
  },
  {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Chikan_embroidery_on_a_saree_pallu.jpg?width=800",
    fallback: "/images/varanasi-banarasi-silk.webp",
    alt: "Chikan embroidery on saree pallu",
  },
];

const COLLAGE_COL_2 = [
  {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Chikankari_of_lucknow.jpg?width=800",
    fallback: "/images/lucknow-chikankari-kurta.webp",
    alt: "Chikankari motifs of Lucknow",
  },
  {
    src: "/images/varanasi-banarasi-silk.webp",
    fallback: "/images/varanasi-banarasi-silk.webp",
    alt: "Banarasi silk brocade from Varanasi",
  },
  {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Chikan_embroidery_pink_and_green.jpg?width=800",
    fallback: "/images/bhadohi-carpet.webp",
    alt: "Pink and green chikankari work",
  },
];

const COLLAGE_COL_3 = [
  {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Chikan_embroidery_from_the_back,_Lucknow.jpg?width=800",
    fallback: "/images/moradabad-metal-craft.webp",
    alt: "Reverse side of bakhiya shadow work",
  },
  {
    src: "/images/moradabad-metal-craft.webp",
    fallback: "/images/moradabad-metal-craft.webp",
    alt: "Moradabad hand-chased brass urli",
  },
  {
    src: "/images/lucknow-chikankari-kurta.webp",
    fallback: "/images/lucknow-chikankari-kurta.webp",
    alt: "Bakhiya and phanda mulmul kurta",
  },
];

function formatStateLabel(state?: string): { label: string; summary: string } {
  switch (state) {
    case "INTEGRITY_WARNING":
      return { label: "Verification failed", summary: "The signed history could not be verified. Do not rely on this passport." };
    case "INDEPENDENTLY_VERIFIED":
    case "VERIFIED":
      return { label: "Verified", summary: "An independent reviewer checked this piece and its signed record is intact." };
    case "COOPERATIVE_REVIEWED":
      return { label: "Cooperative Reviewed", summary: "Audited and endorsed by the district craft cooperative." };
    case "REVOKED":
      return { label: "Revoked", summary: "Withdrawn. Do not rely on this passport." };
    case "UNDER_REVIEW":
    case "PENDING_VERIFICATION":
      return { label: "Under review", summary: "Verification checks are still in progress." };
    case "SELF_DECLARED":
      return { label: "Self-declared", summary: "The maker's own claim, not yet independently audited." };
    default:
      return { label: "Unknown", summary: "No Craft Passport matches this ID in the ledger." };
  }
}

export function VirsaHomeExperience({
  locale,
  products,
  districts,
  totalProductCount,
}: VirsaHomeExperienceProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const threadRef = useRef<SVGSVGElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const statusDispRef = useRef<HTMLDivElement | null>(null);

  // Live Craft Passport verifier state
  const [passportInput, setPassportInput] = useState("LKO-CHK-2026-0042");
  const [verifying, setVerifying] = useState(false);
  const [passportResult, setPassportResult] = useState<PassportVerifyResult>({
    found: false,
    publicId: "LKO-CHK-2026-0042",
    label: "Checking...",
    summary: "Waiting for the passport history.",
    source: "live",
  });

  // Wholesale capacity planner sliders + direct editable values + Gemini AI brief
  const [qty, setQty] = useState(60);
  const [days, setDays] = useState(30);
  const [maxPrice, setMaxPrice] = useState(2500);
  const [aiBrief, setAiBrief] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  // Live role switcher state
  const [launchingRole, setLaunchingRole] = useState<string | null>(null);

  const manifestoText =
    locale === "hi"
      ? "हर कृति का एक निर्माता है। विरासत नाम, कारखाना और इतिहास को पहली सिलाई से आपके द्वार तक साथ रखती है।"
      : "Every piece has a maker. VIRSA keeps the name, the workshop and the history together, from the first stitch to your door.";
  const manifestoWords = manifestoText.split(" ");

  // GSAP + ScrollTrigger + Lenis smooth scroll & kinetic editorial animations (matching GitHub Pages)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function updateThread() {
      if (!threadRef.current) return;
      const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      threadRef.current.style.clipPath = `inset(0 0 ${100 - pct}% 0)`;
    }
    updateThread();
    window.addEventListener("scroll", updateThread, { passive: true });

    if (prefersReduced || !rootRef.current) {
      return () => window.removeEventListener("scroll", updateThread);
    }

    gsap.registerPlugin(ScrollTrigger);

    // Smooth Lenis scroll synced to GSAP ticker
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    lenis.on("scroll", () => {
      ScrollTrigger.update();
      updateThread();
    });
    const rafFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. Hero headline kinetic line reveal
      gsap.from(".virsa-ln span", {
        yPercent: 115,
        rotate: 3,
        duration: 1.25,
        stagger: 0.14,
        ease: "expo.out",
      });

      // 2. Hero subcopy & buttons rise
      gsap.from(".virsa-hero-fade", {
        y: 24,
        opacity: 0,
        delay: 0.42,
        duration: 0.95,
        stagger: 0.1,
        ease: "expo.out",
      });

      // 3. Expanding hero photo arch clip-path & image parallax
      gsap.fromTo(
        ".virsa-expand",
        { clipPath: "inset(0% 10% 6% 10% round 160px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          ease: "none",
          scrollTrigger: {
            trigger: ".virsa-expand",
            start: "top 80%",
            end: "top 15%",
            scrub: true,
          },
        }
      );
      gsap.fromTo(
        ".virsa-expand img",
        { yPercent: -10, scale: 1.08 },
        {
          yPercent: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".virsa-expand",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      // 4. Manifesto word-by-word scroll-scrubbed reveal
      gsap.from(".virsa-say-word", {
        opacity: 0.14,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: "#virsa-say",
          start: "top 85%",
          end: "bottom 45%",
          scrub: true,
        },
      });

      // 5. Scroll-scrubbed craft marquee
      gsap.fromTo(
        "#virsa-mq-track",
        { xPercent: 0 },
        {
          xPercent: -35,
          ease: "none",
          scrollTrigger: {
            trigger: ".virsa-mq",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        }
      );

      // 6. Squarish 1:1 3-column collage scroll parallax
      gsap.utils.toArray<HTMLElement>(".virsa-col-parallax").forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: i % 2 ? -110 : 20 },
          {
            y: i % 2 ? 20 : -120,
            ease: "none",
            scrollTrigger: {
              trigger: ".virsa-cols",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          }
        );
      });

      // 7. Order progress bar fill on scroll
      gsap.from(".virsa-bar-big i", {
        width: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".virsa-bar-big",
          start: "top 90%",
          end: "top 45%",
          scrub: true,
        },
      });

      // 8. Editorial section heading reveals
      gsap.utils.toArray<HTMLElement>(".virsa-reveal-h2").forEach((h) => {
        gsap.from(h, {
          y: 36,
          opacity: 0,
          duration: 0.95,
          ease: "expo.out",
          scrollTrigger: {
            trigger: h,
            start: "top 88%",
          },
        });
      });

      // 9. Giant footer VIRSA wordmark parallax rise
      const footerDisp = document.querySelector("footer .virsa-disp");
      if (footerDisp) {
        gsap.fromTo(
          footerDisp,
          { yPercent: 45 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "footer",
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    }, rootRef);

    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 300);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener("scroll", updateThread);
      gsap.ticker.remove(rafFn);
      lenis.destroy();
      ctx.revert();
    };
  }, [locale]);

  // Live Neon PostgreSQL Craft Passport lookup
  async function runPassportVerify(rawId?: string) {
    const id = (rawId ?? passportInput).trim().toUpperCase();
    if (!id) return;
    setPassportInput(id);
    setVerifying(true);
    try {
      const res = await fetch(`/api/passports/${encodeURIComponent(id)}`);
      if (!res.ok) {
        setPassportResult({
          found: false,
          publicId: id,
          label: "Unknown",
          summary: "No Craft Passport matches this ID in the live ledger.",
          source: "live",
        });
        return;
      }
      const data = await res.json();
      const passport = data.passport ?? data;
      const state =
        passport?.trustStatus ??
        passport?.verificationState ??
        data?.trustStatus ??
        data?.verificationState;
      const mapped = formatStateLabel(state);
      setPassportResult({
        found: true,
        publicId: passport?.publicId ?? id,
        label: mapped.label,
        summary: mapped.summary,
        workshopName: data.workshop?.name ?? data.product?.workshopName,
        districtName: data.district?.name ?? data.district?.nameEn,
        eventCount: Array.isArray(data.events) ? data.events.length : undefined,
        source: "live",
      });
      if (statusDispRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(
          statusDispRef.current,
          { scale: 1.35, rotate: -5, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.55, ease: "expo.out" }
        );
      }
    } catch {
      setPassportResult({
        found: false,
        publicId: id,
        label: "Unknown",
        summary: "Unable to reach verification service.",
        source: "fallback",
      });
    } finally {
      setVerifying(false);
    }
  }

  useEffect(() => {
    runPassportVerify("LKO-CHK-2026-0042");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live Gemini wholesale brief parser
  async function runAiParse(briefText: string) {
    const queryText = briefText.trim() || QUICK_AI_PROMPTS[0] || "";
    if (queryText.length < 3 || aiLoading) return;
    setAiBrief(queryText);
    setAiLoading(true);
    setAiNote(null);
    try {
      const res = await fetch("/api/ai/wholesale-interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: queryText }),
      });
      const json = await res.json();
      if (json.ok && json.data) {
        if (typeof json.data.requestedQuantity === "number") {
          setQty(Math.min(200, Math.max(10, json.data.requestedQuantity)));
        }
        if (typeof json.data.deliveryWindowDays === "number") {
          setDays(Math.min(90, Math.max(10, json.data.deliveryWindowDays)));
        }
        if (typeof json.data.maxUnitBudgetInr === "number") {
          setMaxPrice(Math.min(5000, Math.max(1500, json.data.maxUnitBudgetInr)));
        }
        setAiNote(
          `Parsed with Gemini: ${json.data.title || json.data.craftKeyword}`
        );
      } else {
        setAiNote("Could not parse brief — edit the numbers directly or adjust the sliders.");
      }
    } catch {
      setAiNote("Network error reaching Gemini AI.");
    } finally {
      setAiLoading(false);
    }
  }

  // Deterministic workshop allocation calculation
  const allocationRows = (() => {
    let left = qty;
    let sum = 0;
    const rows = WORKSHOPS_PLANNER.map((w) => {
      const cap = w.unitPrice <= maxPrice ? Math.floor((w.weeklyCap * Math.max(0, days - 5)) / 7) : 0;
      const assigned = Math.min(cap, left);
      left -= assigned;
      sum += assigned * w.unitPrice;
      const pct = cap > 0 ? Math.round((assigned / cap) * 100) : 0;
      return { ...w, cap, assigned, pct };
    });
    return { rows, left, sum };
  })();

  // One-click live demo role login (real Neon DB session)
  async function launchRole(roleKey: "buyer" | "artisan" | "cooperative" | "reviewer") {
    setLaunchingRole(roleKey);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleKey }),
      });
      const json = await res.json();
      if (json.ok && json.redirectPath) {
        router.push(json.redirectPath);
        router.refresh();
      }
    } finally {
      setLaunchingRole(null);
    }
  }

  function handleCardMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const rx = (0.5 - (e.clientY - r.top) / r.height) * 8;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
    cardRef.current.style.transform = `perspective(900px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  }

  function handleCardLeave() {
    if (cardRef.current) cardRef.current.style.transform = "";
  }

  return (
    <div ref={rootRef} className="bg-[#fbf6e9] text-[#2b251f] overflow-x-clip">
      {/* Golden stitched scroll thread (desktop wide screens) */}
      <svg
        ref={threadRef}
        id="thread"
        viewBox="0 0 24 900"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="hidden 2xl:block fixed left-1 top-0 w-6 h-screen pointer-events-none z-20"
        style={{ clipPath: "inset(0 0 100% 0)" }}
      >
        <path
          fill="none"
          stroke="#c28a22"
          strokeWidth="2.5"
          strokeDasharray="11 7"
          d="M12 0Q24 75 12 150T12 300T12 450T12 600T12 750T12 900"
        />
      </svg>

      {/* 1. HERO SECTION */}
      <section className="virsa-pat p-booti pt-28 sm:pt-36 pb-10 sm:pb-12 text-center">
        <div className="virsa-w">
          <p className={`virsa-hero-fade text-xs font-semibold text-[#8a6532] mb-4 ${locale === "hi" ? "tracking-normal" : "uppercase tracking-[0.2em]"}`}>
            {locale === "hi"
              ? "विरासत · उत्तर प्रदेश एक जिला एक उत्पाद (ODOP)"
              : "VIRSA विरासत · Uttar Pradesh One District One Product"}
          </p>
          <h1
            className="virsa-disp text-[#2b251f] mx-auto"
            style={{ fontSize: locale === "hi" ? "clamp(2.55rem, 9.2vw, 7.2rem)" : "clamp(3.1rem, 11vw, 9rem)", lineHeight: locale === "hi" ? 1.24 : 0.96 }}
          >
            <span className="virsa-ln">
              <span>{locale === "hi" ? "हाथ से बना।" : "Made by hand."}</span>
            </span>
            <span className="virsa-ln">
              <span>{locale === "hi" ? "नाम से पहचाना।" : "Known by name."}</span>
            </span>
          </h1>
          <p className="virsa-hero-fade mx-auto mt-6 mb-7 text-base sm:text-lg text-[#6a6055] max-w-[54ch] leading-relaxed">
            {locale === "hi"
              ? "उत्तर प्रदेश के शिल्प कारखानों से मिलें, हर कृति का क्राफ्ट पासपोर्ट सत्यापित करें और वास्तविक कारीगर क्षमता के अनुसार थोक ऑर्डर करें।"
              : "Meet the workshops behind Uttar Pradesh’s crafts, check each piece’s live Craft Passport and order what artisans can really make."}
          </p>
          <div className="virsa-hero-fade flex flex-wrap items-center justify-center gap-3">
            <Link href="/marketplace" className="virsa-btn">
              {locale === "hi" ? "शिल्प देखें" : "Explore crafts"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#verify" className="virsa-btn virsa-btn-alt">
              {locale === "hi" ? "पासपोर्ट जाँचें" : "Verify a product"}
            </a>
          </div>
        </div>
      </section>

      {/* FULL-BLEED EXPANDING HERO PHOTO */}
      <div className="virsa-w">
        <div className="virsa-expand relative h-[48vh] sm:h-[70vh] lg:h-[82vh] max-h-[820px] rounded-[28px] overflow-hidden bg-[#f3e9cf]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-chikankari.webp"
            alt="Lucknow artisan embroidering white chikankari on sage-green cotton"
            className="w-full h-[116%] object-cover"
          />
        </div>
      </div>

      {/* 2. EDITORIAL MANIFESTO — WORD-BY-WORD SCROLL REVEAL */}
      <section className="virsa-pat p-jaali py-20 sm:py-28">
        <div className="virsa-w">
          <h2
            id="virsa-say"
            className="virsa-disp text-center mx-auto text-[#2b251f]"
            style={{ fontSize: "clamp(1.95rem, 5vw, 4rem)", lineHeight: 1.15, maxWidth: "22ch" }}
          >
            {manifestoWords.map((word, idx) => (
              <span key={idx} className="virsa-say-word inline-block mr-[0.26em]">
                {word}
              </span>
            ))}
          </h2>
        </div>
      </section>

      {/* SCROLL-SCRUBBED CRAFT MARQUEE */}
      <div className="virsa-mq virsa-disp" aria-hidden="true">
        <div id="virsa-mq-track" className="inline-block will-change-transform">
          Chikankari, Banarasi silk, brass, carpets, glass, attar, wood carving, terracotta, chikankari, Banarasi silk, brass, carpets
        </div>
      </div>

      {/* 3. FROM THE WORKSHOP FLOOR — LIVE NEON POSTGRESQL PRODUCTS */}
      <section id="crafts" className="virsa-pat p-weave py-20 sm:py-24 overflow-hidden">
        <div className="virsa-w flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
              style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
            >
              {locale === "hi" ? "कारखाने से सीधे" : "From the workshop floor"}
            </h2>
            <p className="text-[#6a6055] max-w-[52ch]">
              {locale === "hi"
                ? `हर कृति पर उसके निर्माता का नाम, खुदरा मूल्य और थोक मूल्य दर्ज है (${totalProductCount} शिल्प)।`
                : `Each piece carries its maker’s name, a verified Craft Passport, a retail price and a wholesale price (${totalProductCount} live catalog pieces).`}
            </p>
          </div>
          <Link href="/marketplace" className="virsa-btn virsa-btn-alt shrink-0">
            {locale === "hi" ? `सभी ${totalProductCount} शिल्प देखें` : `Browse all ${totalProductCount} crafts`}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:px-[max(1.2rem,calc((100vw-1240px)/2))] pb-4">
          {products.map((p) => (
            <article
              key={p.id}
              className="flex-none w-[84vw] sm:w-[440px] lg:w-[500px] snap-center bg-[#fffdf6] rounded-[28px] p-3 pb-5 border border-[#ddcfa9]/75 shadow-sm group flex flex-col justify-between"
            >
              <div>
                <Link
                  href={`/products/${p.slug}`}
                  className="block h-[260px] sm:h-[320px] rounded-[20px] overflow-hidden mb-4 bg-[#f3e9cf]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.imageUrl}
                    alt={p.titleEn}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <div className="px-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1.5">
                    <span className="text-[#8a6532] uppercase tracking-wider">{p.districtName}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f3e9cf] text-[#2b251f]">
                      {formatStateLabel(p.verificationState).label}
                    </span>
                  </div>
                  <Link href={`/products/${p.slug}`}>
                    <h3 className="virsa-disp text-2xl text-[#2b251f] group-hover:text-[#14594a] transition-colors mb-1.5">
                      {locale === "hi" ? p.titleHi : p.titleEn}
                    </h3>
                  </Link>
                  <p className="text-sm text-[#6a6055]">{p.workshopName}</p>
                </div>
              </div>

              <div className="px-2 pt-4 mt-3 border-t border-[#ddcfa9]/50 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#2b251f] tabular-nums">
                  ₹{p.retailPriceInr.toLocaleString("en-IN")}{" "}
                  <span className="text-[#6a6055] font-normal">
                    · wholesale ₹{p.wholesalePriceInr.toLocaleString("en-IN")}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  {p.passportPublicId && (
                    <Link
                      href={`/passport/${p.passportPublicId}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#f3e9cf] text-[#2b251f] hover:bg-[#2b251f] hover:text-[#fffdf6] transition-colors"
                    >
                      Passport
                    </Link>
                  )}
                  <Link
                    href={`/products/${p.slug}`}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#14594a] text-[#fffdf6] hover:bg-[#2b251f] transition-colors"
                  >
                    View
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. INSIDE LUCKNOW CHIKANKARI — SQUARISH 1:1 TOP/BOTTOM-FADED SCROLL PARALLAX COLLAGE */}
      <section className="virsa-pat p-jaali py-20 sm:py-24">
        <div className="virsa-w">
          <h2
            className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
            style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
          >
            {locale === "hi" ? "लखनऊ चिकनकारी के भीतर" : "Inside Lucknow chikankari"}
          </h2>
          <p className="text-[#6a6055] max-w-[56ch]">
            Bakhiya works from the reverse to leave a soft shadow, phanda builds small raised knots, and jaali opens the weave into a lattice.
          </p>

          <div className="virsa-cols" aria-label="Lucknow chikankari and Uttar Pradesh craft visual gallery">
            {[COLLAGE_COL_1, COLLAGE_COL_2, COLLAGE_COL_3].map((items, colIdx) => (
              <div key={colIdx} className="virsa-col-parallax flex flex-col gap-2 sm:gap-5 will-change-transform">
                {[...items, ...items].map((img, idx) => (
                  <figure key={`${colIdx}-${idx}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== window.location.origin + img.fallback) {
                          target.src = img.fallback;
                        }
                      }}
                    />
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EIGHT DISTRICTS, EIGHT CRAFTS — LIVE NEON DISTRICTS */}
      <section id="atlas" className="virsa-pat p-brocade py-20 sm:py-24">
        <div className="virsa-w">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <h2
              className="virsa-disp virsa-reveal-h2 text-[#2b251f]"
              style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
            >
              {locale === "hi" ? "आठ जिले, आठ शिल्प" : "Eight districts, eight crafts"}
            </h2>
            <Link href="/districts" className="text-sm font-semibold text-[#8a6532] hover:text-[#2b251f] transition-colors">
              Explore district atlas →
            </Link>
          </div>
          <div>
            {districts.map((d) => (
              <Link key={d.slug} href={`/districts/${d.slug}`} className="virsa-row">
                <b
                  className="virsa-disp text-[#2b251f]"
                  style={{ fontSize: "clamp(1.85rem, 5.2vw, 4rem)" }}
                >
                  {locale === "hi" ? d.nameHi : d.nameEn}
                </b>
                <span className="text-sm sm:text-base text-[#6a6055]">
                  {d.primaryCraft} · {d.tagline}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHO MADE THIS? — LIVE CRAFT PASSPORT VERIFIER + LIVE QR */}
      <section id="verify" className="virsa-pat p-rings py-20 sm:py-24">
        <div className="virsa-w grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div>
            <h2
              className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
              style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
            >
              {locale === "hi" ? "इसे किसने बनाया?" : "Who made this?"}
            </h2>
            <p className="text-[#6a6055] max-w-[50ch]">
              Enter any Craft Passport ID to query its live trust state on Neon PostgreSQL. Public checks hide phone numbers and home addresses.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runPassportVerify();
              }}
              className="mt-6 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={passportInput}
                onChange={(e) => setPassportInput(e.target.value)}
                aria-label="Passport ID"
                placeholder="LKO-CHK-2026-0042"
                className="flex-1 px-5 py-3.5 rounded-full border border-[#ddcfa9] bg-[#fffdf6] text-[#2b251f] text-sm font-medium focus:outline-none focus:border-[#2b251f]"
              />
              <button type="submit" disabled={verifying} className="virsa-btn">
                {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                Verify passport
              </button>
            </form>

            <div className="flex flex-wrap gap-2 mt-4">
              {SAMPLE_PASSPORT_IDS.map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => runPassportVerify(pid)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    passportInput === pid
                      ? "bg-[#2b251f] text-[#fffdf6]"
                      : "bg-[#f3e9cf] text-[#2b251f] hover:bg-[#2b251f] hover:text-[#fffdf6]"
                  }`}
                >
                  {pid}
                </button>
              ))}
            </div>
          </div>

          {/* Forest-green 3D tilt Passport Card */}
          <div
            ref={cardRef}
            onPointerMove={handleCardMove}
            onPointerLeave={handleCardLeave}
            className="virsa-card"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#d9e8df]">
                  Live Craft Passport
                </p>
                <div
                  ref={statusDispRef}
                  className="virsa-disp text-[#eaa92f] mt-3"
                  style={{ fontSize: "clamp(2.2rem, 5vw, 3.8rem)" }}
                >
                  {verifying ? "Checking..." : passportResult.label}
                </div>
              </div>

              {passportResult.found && (
                <div className="bg-[#fffdf6] p-2 rounded-2xl shrink-0 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/passports/${encodeURIComponent(passportResult.publicId)}/qr`}
                    alt={`QR code for ${passportResult.publicId}`}
                    width={84}
                    height={84}
                    className="w-[84px] h-[84px] rounded-lg"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 space-y-2">
              <p className="text-sm sm:text-base text-[#e9f2ec]">{passportResult.summary}</p>
              {passportResult.workshopName && (
                <p className="text-xs text-[#c7ddd0]">
                  Workshop: <strong className="text-[#fffdf6]">{passportResult.workshopName}</strong>
                  {passportResult.districtName ? ` · ${passportResult.districtName}` : ""}
                  {typeof passportResult.eventCount === "number"
                    ? ` · ${passportResult.eventCount} signed events`
                    : ""}
                </p>
              )}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#fffdf6]/15">
                <span className="font-mono text-xs text-[#eaa92f]">{passportResult.publicId}</span>
                {passportResult.found && (
                  <Link
                    href={`/passport/${encodeURIComponent(passportResult.publicId)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#fffdf6] text-[#2b251f] hover:bg-[#eaa92f] transition-colors"
                  >
                    Open full ledger
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ORDER WHAT CAN BE MADE — DIRECT EDITABLE INPUTS + SLIDERS + GEMINI AI */}
      <section id="wholesale" className="virsa-band virsa-pat p-booti py-16 sm:py-24 px-4 sm:px-10">
        <div className="virsa-w grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          <div>
            <h2
              className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
              style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.2rem)" }}
            >
              {locale === "hi" ? "उतना ऑर्डर करें जितना बन सके" : "Order what can be made"}
            </h2>
            <p className="text-[#6a6055] max-w-[52ch]">
              Five days are reserved for finishing and quality checks. Type any numbers directly, drag the sliders, or describe your order to Gemini AI.
            </p>

            {/* Upgraded Gemini Brief Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAiParse(aiBrief);
              }}
              className="mt-6 p-4 sm:p-5 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9] shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8a6532] uppercase tracking-[0.12em]">
                  <Sparkles className="w-3.5 h-3.5 text-[#eaa92f]" />
                  Gemini AI · Wholesale Brief Parser
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f3e9cf] text-[#6a6055]">
                  Live
                </span>
              </div>

              <textarea
                rows={2}
                value={aiBrief}
                onChange={(e) => setAiBrief(e.target.value)}
                placeholder="Describe your bulk order, e.g. 90 Lucknow chikankari kurtas in 35 days under ₹2350 each..."
                className="w-full px-4 py-3 rounded-[18px] border border-[#ddcfa9] bg-[#fbf6e9] text-sm text-[#2b251f] placeholder:text-[#6a6055]/75 resize-none focus:outline-none focus:border-[#2b251f]"
              />

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_AI_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => runAiParse(sample)}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#f3e9cf]/80 text-[#6a6055] hover:bg-[#2b251f] hover:text-[#fffdf6] transition-colors"
                    >
                      {sample.slice(0, 32)}…
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="virsa-btn text-xs !py-2 !px-4 w-full sm:w-auto disabled:opacity-60"
                >
                  {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Ask Gemini
                </button>
              </div>
              {aiNote && <p className="text-xs text-[#8a6532] font-semibold mt-2.5">{aiNote}</p>}
            </form>

            {/* Directly Editable Numeric Inputs + Synced Sliders */}
            <div className="mt-6 space-y-5">
              {/* Quantity */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label htmlFor="qty-input" className="text-sm font-medium text-[#2b251f]">
                    Quantity
                  </label>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffdf6] border border-[#ddcfa9] focus-within:border-[#2b251f]">
                    <input
                      id="qty-input"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={500}
                      value={qty}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) setQty(Math.max(1, Math.min(500, val)));
                      }}
                      className="w-14 bg-transparent text-right text-sm font-bold text-[#2b251f] tabular-nums focus:outline-none"
                    />
                    <span className="text-xs font-medium text-[#6a6055]">pieces</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={10}
                  max={150}
                  value={Math.min(150, Math.max(10, qty))}
                  onChange={(e) => setQty(Number(e.target.value))}
                  aria-label="Quantity slider"
                  className="w-full accent-[#14594a]"
                />
              </div>

              {/* Delivery window */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label htmlFor="days-input" className="text-sm font-medium text-[#2b251f]">
                    Delivery window
                  </label>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffdf6] border border-[#ddcfa9] focus-within:border-[#2b251f]">
                    <input
                      id="days-input"
                      type="number"
                      inputMode="numeric"
                      min={7}
                      max={180}
                      value={days}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) setDays(Math.max(7, Math.min(180, val)));
                      }}
                      className="w-14 bg-transparent text-right text-sm font-bold text-[#2b251f] tabular-nums focus:outline-none"
                    />
                    <span className="text-xs font-medium text-[#6a6055]">days</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={10}
                  max={60}
                  value={Math.min(60, Math.max(10, days))}
                  onChange={(e) => setDays(Number(e.target.value))}
                  aria-label="Delivery window slider"
                  className="w-full accent-[#14594a]"
                />
              </div>

              {/* Maximum unit price */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label htmlFor="price-input" className="text-sm font-medium text-[#2b251f]">
                    Maximum unit price
                  </label>
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#fffdf6] border border-[#ddcfa9] focus-within:border-[#2b251f]">
                    <span className="text-xs font-semibold text-[#6a6055]">₹</span>
                    <input
                      id="price-input"
                      type="number"
                      inputMode="numeric"
                      min={500}
                      max={25000}
                      step={50}
                      value={maxPrice}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) setMaxPrice(Math.max(500, Math.min(25000, val)));
                      }}
                      className="w-16 bg-transparent text-right text-sm font-bold text-[#2b251f] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min={2100}
                  max={2600}
                  step={50}
                  value={Math.min(2600, Math.max(2100, maxPrice))}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label="Maximum unit price slider"
                  className="w-full accent-[#14594a]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {allocationRows.rows.map((w) => (
              <div key={w.name} className="bg-[#fffdf6] rounded-[18px] p-4 border border-[#ddcfa9]/70">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-[#2b251f]">{w.name}</span>
                  <span className="font-bold text-[#2b251f] tabular-nums whitespace-nowrap shrink-0">
                    {w.assigned} <span className="text-[#6a6055] font-normal">/ {w.cap} pcs</span>
                  </span>
                </div>
                <div className="virsa-bar">
                  <i style={{ width: `${w.pct}%` }} />
                </div>
              </div>
            ))}

            <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="virsa-disp text-2xl text-[#2b251f] tabular-nums" aria-live="polite">
                {allocationRows.left > 0
                  ? `${allocationRows.left} pieces short. Add days or raise the price.`
                  : `All ${qty} allocated for ₹${allocationRows.sum.toLocaleString("en-IN")}`}
              </h3>
              <Link href="/wholesale" className="virsa-btn shrink-0 text-sm">
                Full Wholesale Engine
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. ONE ORDER, FOUR WORKSHOPS */}
      <section id="order" className="virsa-pat p-waves py-20 sm:py-24">
        <div className="virsa-w">
          <h2
            className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
            style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
          >
            One order, four workshops
          </h2>
          <p className="text-[#6a6055] max-w-[56ch]">
            VRS-2026-1001: 60 chikankari kurtas for Mayfair Atelier, London. Invoice value ₹1,45,300.
          </p>
          <div className="virsa-bar virsa-bar-big">
            <i style={{ width: "70%" }} />
            <i style={{ width: "20%" }} />
            <i style={{ width: "10%" }} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-[#6a6055] font-medium">
              42 completed · 12 in quality check · 6 in production
            </p>
            <button
              type="button"
              onClick={() => launchRole("buyer")}
              className="text-sm font-semibold text-[#8a6532] hover:text-[#2b251f] transition-colors"
            >
              Inspect live order in Buyer Portal →
            </button>
          </div>
        </div>
      </section>

      {/* 9. FROM WORKSHOP TO YOUR DOOR — STICKY EDITORIAL STACK */}
      <section className="virsa-pat p-weave py-20 sm:py-24">
        <div className="virsa-w virsa-stack">
          <h2
            className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-8"
            style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.4rem)" }}
          >
            From workshop to your door
          </h2>
          {[
            {
              title: "Listed",
              desc: "A workshop adds a piece, its materials, and its honest weekly capacity — in Hindi or English.",
            },
            {
              title: "Recorded",
              desc: "Each craft milestone joins the passport’s append-only HMAC-signed provenance chain on Neon PostgreSQL.",
            },
            {
              title: "Allocated",
              desc: "Bulk orders are deterministically split across workshops that actually have uncommitted room.",
            },
            {
              title: "Checked and sent",
              desc: "Every batch passes cooperative quality inspection and prints scannable QR labels before dispatch.",
            },
          ].map((step) => (
            <article key={step.title}>
              <h3
                className="virsa-disp text-[#2b251f] mb-3"
                style={{ fontSize: "clamp(1.9rem, 4vw, 3.1rem)" }}
              >
                {step.title}
              </h3>
              <p className="text-[#6a6055] text-base sm:text-lg max-w-[54ch]">{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 10. RUN FROM THE ARTISAN'S PHONE + ONE-CLICK LIVE ROLE PORTALS */}
      <section className="virsa-band py-16 sm:py-24 px-5 sm:px-10">
        <div className="virsa-w">
          <h2
            className="virsa-disp virsa-reveal-h2 text-[#2b251f] mb-3"
            style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.2rem)" }}
          >
            Run from the artisan’s phone
          </h2>
          <p className="text-[#6a6055] max-w-[58ch] mb-8">
            Master artisans such as Shabana Begum manage weekly capacity, answer wholesale offers and print passport QR labels in Hindi or English. Launch any live role workspace right now:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                roleKey: "artisan" as const,
                title: "Artisan Phone Workspace",
                subtitle: "Shabana Begum · हिन्दी / EN · Capacity, QR Labels & Gemini Listing Assist",
                cta: "Enter as Artisan",
              },
              {
                roleKey: "buyer" as const,
                title: "Buyer & Wholesale Portal",
                subtitle: "Mayfair Atelier · Saved Crafts, Cart, Quotes & Multi-Workshop Order Tracking",
                cta: "Enter as Buyer",
              },
              {
                roleKey: "cooperative" as const,
                title: "Cooperative Allocation Hub",
                subtitle: "Lucknow Craft Cooperative · Split Orders, Capacity Audits & Artisan Roster",
                cta: "Enter as Cooperative",
              },
              {
                roleKey: "reviewer" as const,
                title: "Craft Reviewer & Admin",
                subtitle: "Dr. Meera Verma · Independent Verification Queue, Approvals & Audit Reports",
                cta: "Enter as Reviewer",
              },
            ].map((portal) => (
              <div
                key={portal.roleKey}
                className="bg-[#fffdf6] rounded-[24px] p-5 border border-[#ddcfa9]/80 flex flex-col justify-between gap-5"
              >
                <div>
                  <h3 className="virsa-disp text-xl text-[#2b251f] mb-2">{portal.title}</h3>
                  <p className="text-xs sm:text-sm text-[#6a6055] leading-relaxed">{portal.subtitle}</p>
                </div>
                <button
                  type="button"
                  disabled={launchingRole !== null}
                  onClick={() => launchRole(portal.roleKey)}
                  className="virsa-btn text-xs w-full"
                >
                  {launchingRole === portal.roleKey ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" />
                  )}
                  {portal.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. COMMON QUESTIONS */}
      <section className="virsa-pat p-brocade py-20 sm:py-24">
        <div className="virsa-w grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-start">
          <div>
            <h2
              className="virsa-disp virsa-reveal-h2 text-[#2b251f]"
              style={{ fontSize: "clamp(2.1rem, 5.5vw, 4.2rem)" }}
            >
              Common questions
            </h2>
          </div>
          <div className="virsa-faq">
            <details open>
              <summary>What is a Craft Passport?</summary>
              <p className="mt-2 text-sm sm:text-base text-[#6a6055]">
                A cryptographic provenance record of a piece’s maker, workshop, district and audit history with a trust state anyone can verify via QR code.
              </p>
            </details>
            <details>
              <summary>Is Verified the same as Self-declared?</summary>
              <p className="mt-2 text-sm sm:text-base text-[#6a6055]">
                No. Independently Verified pieces have passed an external review by a district reviewer. Self-declared reflects the maker’s own claim prior to audit.
              </p>
            </details>
            <details>
              <summary>Can a bulk order overbook a workshop?</summary>
              <p className="mt-2 text-sm sm:text-base text-[#6a6055]">
                No. The deterministic TypeScript allocation engine reads uncommitted weekly capacity from Neon PostgreSQL and reserves a 5-day finishing buffer.
              </p>
            </details>
            <details>
              <summary>Do artisans need a computer?</summary>
              <p className="mt-2 text-sm sm:text-base text-[#6a6055]">
                No. The Artisan Workspace is built mobile-first in Hindi and English, with Gemini AI assisting in bilingual listing creation and buyer message translation.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
