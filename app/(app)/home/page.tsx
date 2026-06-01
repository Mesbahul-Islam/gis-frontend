"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Leaf, Truck, LogIn } from "lucide-react";
import { apiFetch, isAuthenticated } from "@/lib/api/client";
import { getLahettajaCount } from "@/lib/api/suppliers";
import type { Lahettaja, TaksoniPage } from "@/lib/types";

interface Stats {
  taxa: number;
  suppliers: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    async function load() {
      try {
        const [taxaPage, suppliers] = await Promise.allSettled([
          apiFetch<TaksoniPage>("/taksoni/?page=1&page_size=1"),
          apiFetch<Lahettaja[]>("/lahettaja/?skip=0&limit=1"),
        ]);

        const taxaData = taxaPage.status === "fulfilled" ? taxaPage.value : null;
        const suppliersData = suppliers.status === "fulfilled" ? suppliers.value : [];

        let supplierCount = 0;
        try {
          supplierCount = await getLahettajaCount();
        } catch {
          supplierCount = Array.isArray(suppliersData) ? suppliersData.length : 0;
        }

        setStats({
          taxa: taxaData?.total ?? 0,
          suppliers: supplierCount,
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Dashboard</h1>
          <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.25rem 0 0" }}>
            Garden Information System overview
          </p>
        </div>
        {!authed && (
          <div className="page-header__actions">
            <Link href="/login" className="btn-primary">
              <LogIn size={15} /> Login
            </Link>
          </div>
        )}
      </div>

      {/* Stats cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
        <StatCard
          label="Taxa"
          value={stats?.taxa}
          icon={<Leaf size={20} color="var(--accent)" />}
          href="/taxa"
          loading={loading}
        />
        <StatCard
          label="Suppliers"
          value={stats?.suppliers}
          icon={<Truck size={20} color="var(--accent)" />}
          href="/suppliers"
          loading={loading}
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  href,
  loading,
}: {
  label: string;
  value: number | undefined;
  icon: React.ReactNode;
  href: string;
  loading: boolean;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div
        className="card"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          cursor: "pointer",
          transition: "border-color 0.15s",
        }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent)")}
        onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)")}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {label}
          </span>
          {icon}
        </div>
        <div style={{ fontSize: "1.875rem", fontWeight: 700, color: "var(--foreground)" }}>
          {loading ? "—" : (value ?? 0).toLocaleString()}
        </div>
      </div>
    </Link>
  );
}
