"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Loader2, Truck } from "lucide-react";
import { getLahettajat, deleteLahettaja, getLahettajaCount } from "@/lib/api/suppliers";
import { isAuthenticated } from "@/lib/api/client";
import type { Lahettaja } from "@/lib/types";
import SearchBar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PAGE_SIZE = 25;

export default function SuppliersPage() {
  const [items, setItems] = useState<Lahettaja[]>([]);
  const [total, setTotal] = useState(0);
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
      const skip = (page - 1) * PAGE_SIZE;
      const data = await getLahettajat(skip, PAGE_SIZE, debouncedSearch || undefined);
      setItems(data);

      if (!debouncedSearch) {
        const count = await getLahettajaCount();
        setTotal(count);
      } else if (data.length < PAGE_SIZE && page === 1) {
        setTotal(data.length);
      } else {
        setTotal((prev) => Math.max(prev, skip + data.length));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load suppliers");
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
      await deleteLahettaja(id);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Truck size={22} color="var(--accent)" />
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Suppliers</h1>
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
              {total} records
            </p>
          </div>
        </div>
        <div className="page-header__actions">
          {authed && (
            <Link href="/suppliers/new" className="btn-primary">
              <Plus size={15} /> New Supplier
            </Link>
          )}
        </div>
        <div className="page-header__search">
          <SearchBar value={search} onChange={setSearch} placeholder="Search suppliers…" />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            No results found
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th style={{ width: "60px" }}>ID</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Country</th>
                  <th>Contact</th>
                  <th style={{ width: "80px" }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.lahettajanro}>
                    <td style={{ color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{s.lahettajanro}</td>
                    <td>
                      <Link
                        href={`/suppliers/${s.lahettajanro}`}
                        style={{ color: "var(--accent)", textDecoration: "none" }}
                      >
                        {s.lahettajan_nimi ?? s.hakunimi ?? `#${s.lahettajanro}`}
                      </Link>
                    </td>
                    <td style={{ color: "var(--muted)" }}>{s.lahettajatyyppi ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{s.maa ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{s.kontaktihenkilo ?? "—"}</td>
                    <td>
                      {authed && (
                        <div style={{ display: "flex", gap: "0.25rem" }}>
                          <Link href={`/suppliers/${s.lahettajanro}/edit`} className="btn-icon" title="Edit">
                            <Pencil size={14} />
                          </Link>
                          <button
                            className="btn-icon"
                            title="Delete"
                            onClick={() => handleDelete(s.lahettajanro, s.lahettajan_nimi ?? `#${s.lahettajanro}`)}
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
        <div style={{ padding: "0 0.75rem" }}>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
