"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Loader2, Leaf } from "lucide-react";
import { getTaksonit, deleteTaksoni } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { Taksoni } from "@/lib/types";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

const PAGE_SIZE = 50;

export default function TaxaPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<Taksoni[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);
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
      const result = await getTaksonit(pageNum, PAGE_SIZE, debouncedSearch || undefined);
      setTotal(result.total);
      setItems(prev => pageNum === 1 ? result.items : [...prev, ...result.items]);
      currentPageRef.current = pageNum;
      setHasMore(pageNum < result.pages);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.error"));
    }
  }, [debouncedSearch, t]);

  // Reset and reload from page 1 whenever search changes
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

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteTaksoni(id);
      setItems([]);
      currentPageRef.current = 0;
      setLoading(true);
      fetchPage(1).finally(() => setLoading(false));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div>
      <div className="page-header mb-12">
        <div>
          <div className="flex gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.taxa")}</h1>
            <Leaf size={22} color="var(--accent)" />
          </div>
          {total !== null && (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
              {total.toLocaleString()} {t("data.records")}
            </p>
          )}
        </div>
        <div className="page-header__actions">
          {authed && (
            <Link href="/taxa/new" className="btn-primary">
              <Plus size={15} /> {t("data.newTaxon")}
            </Link>
          )}
        </div>
      </div>

      <div className="mb-4 justify-end flex">
        <SearchBar value={search} onChange={setSearch} placeholder={t("data.searchTaxa")} />
      </div>

      {error && <ErrorMessage message={error} />}

      <div style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> {t("data.loading")}
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            {t("data.noResults")}
          </div>
        ) : (
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
            <div className="table-scroll" ref={tableScrollRef}>
              <table className="table w-full" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.scientificName")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.author")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.genus")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.species")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((tItem: Taksoni) => (
                    <tr key={tItem.taksonin_nro}>
                      <td>
                        <Link
                          href={`/taxa/${tItem.taksonin_nro}`}
                          style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic" }}
                        >
                          {tItem.tieteellinen_nimi}
                        </Link>
                      </td>
                      <td style={{ color: "var(--muted)" }}>{tItem.lajin_auktori ?? "—"}</td>
                      <td style={{ color: "var(--muted)" }}>{tItem.suku ?? "—"}</td>
                      <td style={{ color: "var(--muted)" }}>{tItem.laji ?? "—"}</td>
                      <td>
                        {authed && (
                          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
                            <Link href={`/taxa/${tItem.taksonin_nro}/edit`} className="btn-sm">
                              <Pencil size={14} />
                            </Link>
                            <button
                              className="btn-sm"
                              onClick={() => handleDelete(tItem.taksonin_nro, tItem.tieteellinen_nimi)}
                            >
                              <Trash2 size={14} className="text-red-600" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {/* Sentinel row — when visible inside the scroll container, loads the next page */}
                  <tr ref={sentinelRef}>
                    <td colSpan={5} style={{ padding: "0.75rem", textAlign: "center", borderBottom: "none" }}>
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
