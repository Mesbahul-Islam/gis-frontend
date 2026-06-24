"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "", label: "Overview", exact: true },
  { href: "/properties", label: "Properties" },
  { href: "/cultivation", label: "Cultivation" },
  { href: "/global-distribution", label: "Global Dist." },
  { href: "/finland-distribution", label: "Finland Dist." },
  { href: "/original-habitat", label: "Original Habitat" },
  { href: "/finnish-habitat", label: "Finnish Habitat" },
  { href: "/planned-habitat", label: "Planned Habitat" },
  { href: "/environmental-indicator", label: "Env. Indicator" },
  { href: "/agreements", label: "Agreements" },
  { href: "/synonyms", label: "Synonyms" },
  { href: "/other-names", label: "Other Names" },
  { href: "/protections", label: "Protections" },
  { href: "/plant-uses", label: "Plant Uses" },
  { href: "/samples", label: "Samples" },
];

export default function TaxonNav({ taxonId }: { taxonId: number | string }) {
  const pathname = usePathname();
  const base = `/taxa/${taxonId}`;

  return (
    <div
      style={{
        display: "flex",
        borderBottom: "1px solid var(--border)",
        marginBottom: "1.5rem",
        overflowX: "scroll",
        overflowY: "hidden",
        WebkitOverflowScrolling: "touch",
        width: "100%",
      } as React.CSSProperties}
    >
      {tabs.map(({ href, label, exact }) => {
        const fullHref = base + href;
        const active = exact ? pathname === fullHref : pathname.startsWith(fullHref);
        return (
          <Link
            key={fullHref}
            href={fullHref}
            style={{
              flexShrink: 0,
              padding: "0.625rem 1rem",
              fontSize: "0.75rem",
              fontWeight: active ? 600 : 400,
              color: active ? "var(--accent)" : "var(--muted)",
              textDecoration: "none",
              borderTop: active ? "2px solid var(--accent)" : "2px solid transparent",
              marginBottom: "-1px",
              whiteSpace: "nowrap",
              transition: "color 0.15s",
            }}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
