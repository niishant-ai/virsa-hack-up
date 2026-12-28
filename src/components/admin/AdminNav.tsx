import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifications" },
  { href: "/admin/products", label: "Catalog Audit" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/reports", label: "Reports" },
];

export function AdminNav({ activeHref }: { activeHref: string }) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-hairline pb-3" aria-label="Admin Workspace">
      {LINKS.map((item) => {
        const active = activeHref === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-sm text-sm font-medium transition-colors ${
              active
                ? "bg-forest text-ivory"
                : "bg-white border border-hairline text-charcoal hover:border-forest/40"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
