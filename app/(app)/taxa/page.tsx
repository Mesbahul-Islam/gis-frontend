"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Loader2, Leaf } from "lucide-react";
import { getTaksonit, deleteTaksoni } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { Taksoni, TaksoniPage } from "@/lib/types";
import Pagination from "@/components/ui/Pagination";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function TaxaPage() {
  const [data, setData] = useState<TaksoniPage | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getTaksonit(page, 25, debouncedSearch || undefined);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load taxa");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteTaksoni(id);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Leaf size={22} color="var(--accent)" />
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Taxa</h1>
            {data && (
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
                {data.total.toLocaleString()} records
              </p>
            )}
          </div>
        </div>
        <div className="page-header__actions">
          {authed && (
            <Link href="/taxa/new" className="btn-primary">
              <Plus size={15} /> New Taxon
            </Link>
          )}
        </div>
        <div className="page-header__search">
          <SearchBar value={search} onChange={setSearch} placeholder="Search taxa…" />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        ) : data?.items.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            No results found
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th style={{ width: "60px" }}>ID</th>
                  <th>Scientific Name</th>
                  <th>Genus</th>
                  <th>Species</th>
                  <th style={{ width: "80px" }}></th>
                </tr>
              </thead>
              <tbody>
                {data?.items.map((t: Taksoni) => (
                  <tr key={t.taksonin_nro}>
                    <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{t.taksonin_nro}</td>
                    <td>
                      <Link
                        href={`/taxa/${t.taksonin_nro}`}
                        style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic" }}
                      >
                        {t.tieteellinen_nimi}
                      </Link>
                    </td>
                    <td style={{ color: "var(--muted)" }}>{t.suku ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{t.laji ?? "—"}</td>
                    <td>
                      {authed && (
                        <div style={{ display: "flex", gap: "0.25rem" }}>
                          <Link href={`/taxa/${t.taksonin_nro}/edit`} className="btn-icon" title="Edit">
                            <Pencil size={14} />
                          </Link>
                          <button
                            className="btn-icon"
                            title="Delete"
                            onClick={() => handleDelete(t.taksonin_nro, t.tieteellinen_nimi)}
                            style={{ color: "var(--destructive)" }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <div style={{ padding: "0 0.75rem" }}>
            <Pagination page={page} pages={data.pages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
