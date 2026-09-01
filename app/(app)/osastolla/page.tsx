"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Loader2, Leaf } from "lucide-react";
import { getOsastolla, type OsastollaPage } from "@/lib/api/osastolla";
import Pagination from "@/components/ui/Pagination";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

const PAGE_SIZE = 25;

export default function OsastollaPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<OsastollaPage | null>(null);
  const [sortOrder, setSortOrder] = useState<string>("sijoituspaikan_nimi");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const time = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(time);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [sortOrder]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getOsastolla(page, PAGE_SIZE, debouncedSearch || undefined, sortOrder);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, sortOrder, t]);

  useEffect(() => {
    load();
  }, [load]);

  const total = data?.total || 0;
  const pages = data?.pages || 1;
  const sortedItems = data?.items || [];

  return (
    <div >
      <div className="page-header mb-12">
        <div className="">
          <div className="flex gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.placements")}</h1>
            <Leaf size={24} color="var(--accent)" />
          </div>
          {data && (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
              {total.toLocaleString()} {t("data.records")}
            </p>
          )}
        </div>
      </div>

      <div className=" flex gap-4 mb-4 items-center justify-between">
        <div className="flex-1 flex justify-end">
          <SearchBar value={search} onChange={setSearch} placeholder={t("common.search")} />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--muted)" }}>
            {t("data.sortBy")}
          </label>
          <select
            id="sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="sijoituspaikan_nimi">A-Z ({t("data.location")})</option>
            <option value="-sijoituspaikan_nimi">Z-A ({t("data.location")})</option>
            <option value="osaston_nimi">A-Z ({t("data.department")})</option>
            <option value="-osaston_nimi">Z-A ({t("data.department")})</option>
            <option value="tieteellinen_nimi">A-Z ({t("data.scientificName")})</option>
            <option value="-tieteellinen_nimi">Z-A ({t("data.scientificName")})</option>
            <option value="hankintanumero">A-Z ({t("data.acquisitionNumbers")})</option>
            <option value="-hankintanumero">Z-A ({t("data.acquisitionNumbers")})</option>
          </select>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> {t("data.loading")}
          </div>
        ) : sortedItems.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            {t("data.noResults")}
          </div>
        ) : (
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
            <div className="table-scroll overflow-x-auto">
              <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.location")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.department")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.scientificName")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.author")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.acquisitionNumbers")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedItems.map((item) => (
                    <tr key={`${item.sijoituspaikan_nro}-${item.hankintaID}`}>
                      <td style={{ color: "var(--foreground)", fontWeight: 500 }}>
                        {item.sijoituspaikan_nimi || "—"}
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {item.osaston_nimi || "—"}
                      </td>
                      <td>
                        {item.hankintaID ? (
                          <Link
                            href={`/acquisitions/${item.hankintaID}`}
                            style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic", fontWeight: 500 }}
                          >
                            {item.tieteellinen_nimi || "—"}
                          </Link>
                        ) : (
                          <span style={{ color: "var(--muted)", fontStyle: "italic" }}>
                            {item.tieteellinen_nimi || "—"}
                          </span>
                        )}
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {item.auktori || "—"}
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {item.hankintanumero || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {data && (
          <div style={{ padding: "0 0.75rem" }}>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
