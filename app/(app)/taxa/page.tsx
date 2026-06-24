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
import { useLanguage } from "@/contexts/LanguageContext";

export default function TaxaPage() {
  const { t } = useLanguage();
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
      const result = await getTaksonit(page, 25, debouncedSearch || undefined);
      setData(result);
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
      await deleteTaksoni(id);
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
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.taxa")}</h1>
            <Leaf size={22} color="var(--accent)" />
          </div>
          {data && (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.125rem 0 0" }}>
              {data.total.toLocaleString()} {t("data.records")}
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


      <div className=" mb-4  justify-end flex">
        <SearchBar value={search} onChange={setSearch} placeholder={t("data.searchTaxa")} />
      </div>

      {error && <ErrorMessage message={error} />}

      {/* Table */}

      <div className="" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Loader2 size={16} className="animate-spin" /> {t("data.loading")}
          </div>
        ) : data?.items.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            {t("data.noResults")}
          </div>
        ) : (
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
            <div className="table-scroll overflow-x-auto">
              <table className="table w-full" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.id")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.scientificName")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.author")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.genus")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t("data.species")}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.items.map((tItem: Taksoni) => (
                    <tr key={tItem.taksonin_nro}>
                      <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{tItem.taksonin_nro}</td>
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
                            <Link href={`/taxa/${tItem.taksonin_nro}/edit`} className=" btn-sm">
                              <Pencil size={14} />
                            </Link>
                            <button
                              className=" btn-sm"
                              onClick={() => handleDelete(tItem.taksonin_nro, tItem.tieteellinen_nimi)}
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

        {data && (
          <div style={{ padding: "0 0.75rem" }}>
            <Pagination page={page} pages={data.pages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}
