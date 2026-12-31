import React from "react";
import { ShieldCheck, CheckCircle2, FileText, Clock, AlertTriangle, HelpCircle } from "lucide-react";

const STATUS_STYLES: Record<
  string,
  { label: string; labelHi: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  INTEGRITY_WARNING: {
    label: "Verification failed",
    labelHi: "सत्यापन विफल",
    className: "bg-red-50 text-red-900 border-red-300",
    icon: AlertTriangle,
  },
  INDEPENDENTLY_VERIFIED: {
    label: "Independently verified",
    labelHi: "स्वतंत्र रूप से सत्यापित",
    className: "bg-forest/10 text-forest border-forest/25",
    icon: ShieldCheck,
  },
  COOPERATIVE_REVIEWED: {
    label: "Cooperative reviewed",
    labelHi: "सहकारी समिति द्वारा समीक्षित",
    className: "bg-brass/15 text-forest-deep border-brass/35",
    icon: CheckCircle2,
  },
  SELF_DECLARED: {
    label: "Self-declared",
    labelHi: "स्व-घोषित",
    className: "bg-linen text-charcoal border-hairline",
    icon: FileText,
  },
  UNDER_REVIEW: {
    label: "Under review",
    labelHi: "समीक्षाधीन",
    className: "bg-amber-50 text-amber-900 border-amber-200",
    icon: Clock,
  },
  REVOKED: {
    label: "Revoked",
    labelHi: "निरस्त (Revoked)",
    className: "bg-terracotta/12 text-terracotta-dark border-terracotta/30",
    icon: AlertTriangle,
  },
  UNKNOWN_IDENTIFIER: {
    label: "Unknown identifier",
    labelHi: "अज्ञात पहचान संख्या",
    className: "bg-red-50 text-red-900 border-red-200",
    icon: HelpCircle,
  },
};

export function TrustBadge({
  status,
  locale = "en",
}: {
  status: string;
  locale?: "en" | "hi";
}) {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.SELF_DECLARED!;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs font-medium ${cfg.className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{locale === "hi" ? cfg.labelHi : cfg.label}</span>
    </span>
  );
}
