"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Loader2, Package, Plus, ArrowUpDown } from "lucide-react";
import { getHankintaCountForTaksoni, getHankintatiedotPage } from "@/lib/api/acquisitions";
import { getTaksonit } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { Taksoni, TaksoniPage } from "@/lib/types";
import Pagination from "@/components/ui/Pagination";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PAGE_SIZE = 25;
type SortOrder = "default" | "acquisitions-desc" | "acquisitions-asc";

let sessionDataCache: {
  search: string;
  taxa: Taksoni[];
  counts: Record<number, number>;
} | null = null;

export default function AcquisitionsPage() {
  const [taxonData, setTaxonData] = useState<TaksoniPage | null>(null);
  const [acqCounts, setAcqCounts] = useState<Record<number, number>>({});
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);



  useEffect(() => {
    setAuthed(isAuthenticated());
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [sortOrder]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (sortOrder === "default") {
        // 1. Fetch current page of Taxa based on search parameters
        const taxaResult = await getTaksonit(page, PAGE_SIZE, debouncedSearch || undefined);
        setTaxonData(taxaResult);

        // 2. Fetch counts for the current page of taxa
        const counts: Record<number, number> = {};
        if (taxaResult.items.length > 0) {
          await Promise.all(
            taxaResult.items.map(async (t) => {
              counts[t.taksonin_nro] = await getHankintaCountForTaksoni(t.taksonin_nro);
            })
          );
        }
        setAcqCounts(counts);
      } else {
        let taxa: Taksoni[];
        let counts: Record<number, number>;

        if (
          sessionDataCache &&
          sessionDataCache.search === debouncedSearch
        ) {
          taxa = sessionDataCache.taxa;
          counts = sessionDataCache.counts;
        } else {
          const [taxaResult, allAcqResult] = await Promise.all([
            getTaksonit(1, 100000, debouncedSearch || undefined),
            getHankintatiedotPage(1, 100000)
          ]);

          counts = {};
          allAcqResult.items.forEach(a => {
            if (a.taksonin_nro) {
               counts[a.taksonin_nro] = (counts[a.taksonin_nro] || 0) + 1;
            }
          });
          taxa = taxaResult.items;

          sessionDataCache = {
            search: debouncedSearch,
            taxa,
            counts
          };
        }

        setAcqCounts(counts);

        const sorted = [...taxa].sort((a, b) => {
          const countA = counts[a.taksonin_nro] || 0;
          const countB = counts[b.taksonin_nro] || 0;
          if (sortOrder === "acquisitions-desc") return countB - countA;
          if (sortOrder === "acquisitions-asc") return countA - countB;
          return 0;
        });

        const startIndex = (page - 1) * PAGE_SIZE;
        const pageItems = sorted.slice(startIndex, startIndex + PAGE_SIZE);

        setTaxonData({
          items: pageItems,
          total: taxa.length,
          page: page,
          page_size: PAGE_SIZE,
          pages: Math.ceil(taxa.length / PAGE_SIZE)
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load aggregated data");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, sortOrder]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = taxonData?.pages ?? 1;
  const items = taxonData?.items ?? [];

  const sortedItems = items;

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Package size={22} color="var(--accent)" />
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Acquisitions by Taxonomy</h1>
            {taxonData && (
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
                Showing {items.length} taxonomies on page {page} ({taxonData.total} total records)
              </p>
            )}
          </div>
        </div>
        <div className="page-header__actions">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <label htmlFor="sort-select" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--muted)" }}>
              Sort page by:
            </label>
            <select
              id="sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              style={{ width: "auto", minWidth: "180px" }}
            >
              <option value="default">Default (Taxon ID)</option>
              <option value="acquisitions-desc">Most Acquisitions First</option>
              <option value="acquisitions-asc">Least Acquisitions First</option>
            </select>
          </div>

          {authed && (
            <Link href="/acquisitions/new" className="btn-primary">
              <Plus size={15} /> New Acquisition
            </Link>
          )}
        </div>
        <div className="page-header__search">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by scientific name, genus, or species…" />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        ) : sortedItems.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            No taxonomies found matching your criteria
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>Taxon №</th>
                  <th>Scientific Name</th>
                  <th>Genus (Suku)</th>
                  <th>Species (Laji)</th>
                  <th style={{ width: "180px", textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem" }}>
                      Acquisitions Count
                      <ArrowUpDown size={12} style={{ color: "var(--muted)" }} />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedItems.map((t: Taksoni) => {
                  const count = acqCounts[t.taksonin_nro] || 0;
                  return (
                    <tr key={t.taksonin_nro}>
                      <td style={{ color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>
                        {t.taksonin_nro}
                      </td>
                      <td>
                        <Link
                          href={`/taxa/${t.taksonin_nro}`}
                          style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic", fontWeight: 500 }}
                        >
                          {t.tieteellinen_nimi}
                        </Link>
                      </td>
                      <td style={{ color: "var(--muted)" }}>{t.suku ?? "—"}</td>
                      <td style={{ color: "var(--muted)" }}>{t.laji ?? "—"}</td>
                      <td style={{ textAlign: "center" }}>
                        {count > 0 ? (
                          <span 
                            style={{ 
                              background: "var(--background)", 
                              color: "var(--foreground)", 
                              padding: "0.25rem 0.625rem", 
                              fontSize: "0.8125rem", 
                              fontWeight: 600,
                              border: "1px solid var(--border)"
                            }}
                          >
                            {count}
                          </span>
                        ) : (
                          <span style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>0</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {taxonData && (
          <div style={{ padding: "0 0.75rem" }}>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}