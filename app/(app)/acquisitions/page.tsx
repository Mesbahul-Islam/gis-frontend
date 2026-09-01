"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Loader2, Package, Plus } from "lucide-react";
import { getTaksoninHankintatiedotYhteenvetoPage, type TaksoninHankintatiedotYhteenveto } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

const PAGE_SIZE = 50;
type SortOrder = "default" | "acquisitions-desc" | "acquisitions-asc";

export default function AcquisitionsPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<TaksoninHankintatiedotYhteenveto[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  const currentPageRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLTableRowElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchPage = useCallback(async (pageNum: number): Promise<void> => {
    try {
      const result = await getTaksoninHankintatiedotYhteenvetoPage(pageNum, PAGE_SIZE, debouncedSearch || undefined, sortOrder);
      setTotal(result.total);
      setItems(prev => pageNum === 1 ? result.items : [...prev, ...result.items]);
      currentPageRef.current = pageNum;
      setHasMore(pageNum < result.pages);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.error"));
    }
  }, [debouncedSearch, sortOrder, t]);

  // Reset and reload from page 1 whenever search or sort changes
  useEffect(() => {
    setItems([]);
    setTotal(null);
    setHasMore(false);
    setError("");
    currentPageRef.current = 0;
    setLoading(true);
    fetchPage(1).finally(() => setLoading(false));
  }, [fetchPage]);

  // Infinite scroll via IntersectionObserver on the sentinel row
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const container = tableScrollRef.current;
    if (!sentinel || !container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMoreRef.current) {
          loadingMoreRef.current = true;
          setLoadingMore(true);
          fetchPage(currentPageRef.current + 1).finally(() => {
            loadingMoreRef.current = false;
            setLoadingMore(false);
          });
        }
      },
      { root: container, threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, fetchPage]);

  return (
    <div>
      <div className="page-header mb-12">
        <div>
          <div className="flex gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.acquisitions")}</h1>
            <Package size={24} color="var(--accent)" />
          </div>
          {total !== null && (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
              {total.toLocaleString()} {t("data.records")}
            </p>
          )}
        </div>
        {authed && (
          <Link href="/acquisitions/new" className="btn-primary">
            <Plus size={15} /> {t("data.newAcquisition")}
          </Link>
        )}
      </div>

      <div className="flex gap-4 mb-4 items-center justify-between">
        <div className="flex-1 flex justify-end">
          <SearchBar value={search} onChange={setSearch} placeholder={t("data.searchAcquisitions")} />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--muted)" }}>
            {t("data.sortBy")}
          </label>
          <select
            id="sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            style={{ width: "auto" }}
          >
            <option value="default">{t("data.sortDefault")}</option>
            <option value="acquisitions-desc">{t("data.sortDesc")}</option>
            <option value="acquisitions-asc">{t("data.sortAsc")}</option>
          </select>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> {t("data.loading")}
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            {t("data.noTaxaFound")}
          </div>
        ) : (
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
            <div className="table-scroll" ref={tableScrollRef}>
              <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.taxonNumber")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.scientificName")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.genus")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.species")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.acquisitionNumbers")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", textAlign: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem" }}>
                        {t("data.acquisitionsCount")}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((tItem) => {
                    const count = tItem.hankinnat_lkm;
                    return (
                      <tr key={tItem.taksonin_nro}>
                        <td style={{ color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>
                          {tItem.taksonin_nro}
                        </td>
                        <td>
                          <Link
                            href={`/taxa/${tItem.taksonin_nro}`}
                            style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic", fontWeight: 500 }}
                          >
                            {tItem.tieteellinen_nimi}
                          </Link>
                        </td>
                        <td style={{ color: "var(--muted)" }}>{tItem.suku || "—"}</td>
                        <td style={{ color: "var(--muted)" }}>{tItem.laji || "—"}</td>
                        <td style={{ color: "var(--muted)" }}>{tItem.hankintanumerot || "—"}</td>
                        <td style={{ textAlign: "center" }}>
                          {count > 0 ? (
                            <span style={{ color: "var(--foreground)", padding: "0.25rem 0.625rem", fontSize: "0.8125rem", fontWeight: 600 }}>
                              {count}
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Sentinel row — when visible inside the scroll container, loads the next page */}
                  <tr ref={sentinelRef}>
                    <td colSpan={6} style={{ padding: "0.75rem", textAlign: "center", borderBottom: "none" }}>
                      {loadingMore && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--muted)", fontSize: "0.8125rem" }}>
                          <Loader2 size={14} className="animate-spin" /> {t("data.loading")}
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
