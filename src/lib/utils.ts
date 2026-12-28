import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format integer minor units (paise) into Indian Rupee display string.
 * Uses exact integer division to avoid floating-point drift.
 */
export function formatInr(paise: number): string {
  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/**
 * Indicative static reference conversion rates for international display ONLY.
 * Always accompanied by a disclosure that rates are indicative estimates, not live FX.
 */
export const INDICATIVE_FX_RATES: Record<string, { symbol: string; perInr: number; label: string }> = {
  INR: { symbol: "₹", perInr: 1, label: "INR (₹)" },
  GBP: { symbol: "£", perInr: 0.0094, label: "GBP (£ est.)" },
  USD: { symbol: "$", perInr: 0.0119, label: "USD ($ est.)" },
  EUR: { symbol: "€", perInr: 0.011, label: "EUR (€ est.)" },
};

export function formatIndicativeCurrency(paise: number, currencyCode: string): string {
  const code = currencyCode.toUpperCase();
  if (code === "INR" || !INDICATIVE_FX_RATES[code]) {
    return formatInr(paise);
  }
  const rate = INDICATIVE_FX_RATES[code]!;
  const converted = Math.round((paise / 100) * rate.perInr);
  return `${rate.symbol}${converted.toLocaleString("en-GB")} (est.)`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatReadableDate(iso: string | Date, locale: "en" | "hi" = "en"): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
