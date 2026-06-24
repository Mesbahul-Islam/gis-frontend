"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Leaf, Truck, LogIn } from "lucide-react";
import { apiFetch, isAuthenticated } from "@/lib/api/client";
import { getLahettajaCount } from "@/lib/api/suppliers";
import type { TaksoniPage } from "@/lib/types";
import { RecentChangesTable } from "@/components/RecentChangesTable";
import { useLanguage } from "@/contexts/LanguageContext";

interface Stats {
  taxa: number;
  suppliers: number;
}

export default function HomePage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    async function load() {
      try {
        const [taxaPage, supplierCount] = await Promise.allSettled([
          apiFetch<TaksoniPage>("/taksoni/?page=1&page_size=1"),
          getLahettajaCount(),
        ]);

        setStats({
          taxa: taxaPage.status === "fulfilled" ? (taxaPage.value?.total ?? 0) : 0,
          suppliers: supplierCount.status === "fulfilled" ? supplierCount.value : 0,
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className=" bg-gray-50 h-full">
      <div className="page-header">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.dashboard")}</h1>
          <p className="text-muted-foreground text-sm md:text-lg">
            {t("home.overview")}
          </p>
        </div>
        {!authed && (
          <div className="page-header__actions">
            <Link href="/login" className="btn-primary">
              <LogIn size={15} /> {t("sidebar.login")}
            </Link>
          </div>
        )}
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-1">
        <StatCard
          label={t("sidebar.taxa")}
          value={stats?.taxa}
          icon={<Leaf size={20} color="var(--accent)" />}
          href="/taxa"
          loading={loading}
        />
        <StatCard
          label={t("sidebar.suppliers")}
          value={stats?.suppliers}
          icon={<Truck size={20} color="var(--accent)" />}
          href="/suppliers"
          loading={loading}
        />
      </div>

      <RecentChangesTable />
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
