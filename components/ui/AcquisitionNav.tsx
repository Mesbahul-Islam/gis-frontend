"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "", label: "Overview", exact: true },
  { href: "/alkuperatiedot", label: "Origin Data" },
  { href: "/cultivation-purpose", label: "Cultivation" },
  { href: "/department", label: "Department" },
  { href: "/seed-situation", label: "Seed Situation" },
  { href: "/actions", label: "Action Log" },
  { href: "/inspections", label: "Inspections" },
  { href: "/samples", label: "Samples" },
  { href: "/identifications", label: "Identifications" },
];

export default function AcquisitionNav({ acquisitionId }: { acquisitionId: number | string }) {
  const pathname = usePathname();
  const base = `/acquisitions/${acquisitionId}`;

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
