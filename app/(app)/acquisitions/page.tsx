"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Loader2, Package, Plus } from "lucide-react";
import { getHankintatiedotPage } from "@/lib/api/acquisitions";
import { isAuthenticated } from "@/lib/api/client";
import type { HankintatiedotPage } from "@/lib/types";
import Pagination from "@/components/ui/Pagination";
import SearchBar from "@/components/ui/SearchBar";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PAGE_SIZE = 100;

export default function AcquisitionsPage() {
  const [data, setData] = useState<HankintatiedotPage | null>(null);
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

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getHankintatiedotPage(page, PAGE_SIZE);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load acquisitions");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = data
    ? debouncedSearch
      ? data.items.filter((a) => {
          const q = debouncedSearch.toLowerCase();
          return (
            (a.hankintanimi ?? "").toLowerCase().includes(q) ||
            (a.hankintanumero ?? "").toLowerCase().includes(q) ||
            String(a.hankintaID).includes(q) ||
            String(a.taksonin_nro).includes(q)
          );
        })
      : data.items
    : [];

  const pages = data?.pages ?? 1;

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Package size={22} color="var(--accent)" />
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Acquisitions</h1>
            {data && (
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
                {filtered.length} records on page {page}
              </p>
            )}
          </div>
        </div>
        <div className="page-header__actions">
          {authed && (
            <Link href="/acquisitions/new" className="btn-primary">
              <Plus size={15} /> New Acquisition
            </Link>
          )}
        </div>
        <div className="page-header__search">
          <SearchBar value={search} onChange={setSearch} placeholder="Search acquisitions…" />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            No results found
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Acquisition №</th>
                  <th>Name</th>
                  <th>Taxon №</th>
                  <th>Supplier №</th>
                  <th>Arrival date</th>
                  <th>Year</th>
                  <th>Family</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.hankintaID}>
                    <td>
                      <Link
                        href={`/acquisitions/${a.hankintaID}`}
                        style={{ color: "var(--accent)", textDecoration: "none" }}
                      >
                        {a.hankintanumero ?? `#${a.hankintaID}`}
                      </Link>
                    </td>
                    <td>{a.hankintanimi ?? a.hankintanumero ?? "—"}</td>
                    <td>
                      <Link href={`/taxa/${a.taksonin_nro}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                        {a.taksonin_nro}
                      </Link>
                    </td>
                    <td>
                      <Link href={`/suppliers/${a.lahettajanro}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                        {a.lahettajanro}
                      </Link>
                    </td>
                    <td style={{ color: "var(--muted)" }}>{a.saapumispvm ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{a.vuosi ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{a.heimo ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
