"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Loader2, Truck } from "lucide-react";
import { getLahettajat, deleteLahettaja } from "@/lib/api/suppliers";
import { isAuthenticated } from "@/lib/api/client";
import type { Lahettaja } from "@/lib/types";
import SearchBar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

const PAGE_SIZE = 25;

export default function SuppliersPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<Lahettaja[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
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
    const time = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(time);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getLahettajat(page, PAGE_SIZE, debouncedSearch || undefined);
      setItems(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, t]);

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

  return (
    <div >

      <div className="page-header mb-12">
        <div className="">
          <div className="flex gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.suppliers")}</h1>
            <Truck size={22} color="var(--accent)" />
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
            {total} {t("data.records")}
          </p>
        </div>
        <div className="page-header__actions">
          {authed && (
            <Link href="/suppliers/new" className="btn-primary">
              <Plus size={15} /> {t("data.newSupplier")}
            </Link>
          )}
        </div>

      </div>
      <div className="page-header__search mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder={t("data.searchSuppliers")} />
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="" style={{ padding: 0 }}>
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
            <div className="table-scroll overflow-x-auto">
              <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", }}>{t("data.id")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.name")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.type")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.country")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.contact")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", }}></th>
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
                          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
                            <Link href={`/suppliers/${s.lahettajanro}/edit`} className=" btn-sm">
                              <Pencil size={14} />
                            </Link>
                            <button
                              className=" btn-sm"
                              onClick={() => handleDelete(s.lahettajanro, s.lahettajan_nimi ?? `#${s.lahettajanro}`)}
                            >
                              <Trash2 size={14} className="text-red-600" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <div style={{ padding: "0 0.75rem" }}>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
