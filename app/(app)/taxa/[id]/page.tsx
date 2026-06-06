"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Leaf, Trash2, Loader2 } from "lucide-react";
import { getTaksoni, deleteTaksoni } from "@/lib/api/taxa";
import { getHankintatiedotByTaksoni, deleteHankinta } from "@/lib/api/acquisitions";
import { isAuthenticated } from "@/lib/api/client";
import type { Taksoni, Hankintatiedot } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
      <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{label}</dt>
      <dd style={{ fontSize: "0.875rem", margin: 0 }}>{String(value)}</dd>
    </div>
  );
}

export default function TaxonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [taxon, setTaxon] = useState<Taksoni | null>(null);
  const [acquisitions, setAcquisitions] = useState<Hankintatiedot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    async function load() {
      try {
        const [t, acqs] = await Promise.all([
          getTaksoni(id),
          getHankintatiedotByTaksoni(id),
        ]);
        setTaxon(t);
        setAcquisitions(acqs);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load taxon");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleDeleteTaxon() {
    if (!taxon) return;
    if (!confirm(`Delete "${taxon.tieteellinen_nimi}"? This cannot be undone.`)) return;
    try {
      await deleteTaksoni(id);
      router.push("/taxa");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function handleDeleteAcquisition(acqId: number) {
    if (!confirm("Delete this acquisition?")) return;
    try {
      await deleteHankinta(acqId);
      setAcquisitions((prev) => prev.filter((a) => a.hankintaID !== acqId));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading taxon…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!taxon) return <ErrorMessage message="Taxon not found" />;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header__title">
          <Link href="/taxa" className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <Leaf size={22} color="var(--accent)" />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0, fontStyle: "italic" }}>
            {taxon.tieteellinen_nimi}
          </h1>
        </div>
        {authed && (
          <div className="page-header__actions">
            <Link href={`/taxa/${id}/edit`} className="btn-secondary">
              <Pencil size={14} /> Edit
            </Link>
            <button className="btn-destructive" onClick={handleDeleteTaxon}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Taxonomy</h2>
        <dl style={{ margin: 0 }}>
          <Field label="Taxon №" value={taxon.taksonin_nro} />
          <Field label="Scientific name" value={taxon.tieteellinen_nimi} />
          <Field label="Genus (Suku)" value={taxon.suku} />
          <Field label="Genus author" value={taxon.suvun_auktori} />
          <Field label="Species (Laji)" value={taxon.laji} />
          <Field label="Species author" value={taxon.lajin_auktori} />
          <Field label="Subtaxon 1" value={taxon.alataso_1} />
          <Field label="Subtaxon 2" value={taxon.alataso_2} />
          <Field label="Subtaxon 3" value={taxon.alataso_3} />
          <Field label="Hybridization" value={taxon.risteymatiedot} />
          <Field label="Hybridization author" value={taxon.risteymatietojen_auktori} />
          <Field label="Last updated" value={taxon.viimeinen_paivityspvm} />
          <Field label="Notes" value={taxon.muita_tietoja} />
          <Field label="Species reference" value={taxon.lajin_viite} />
          <Field label="General reference" value={taxon.yleis_viite} />
        </dl>
      </div>

      {/* Acquisitions */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>
            Acquisitions ({acquisitions.length})
          </h2>
          {authed && (
            <Link href={`/taxa/${id}/acquisitions/new`} className="btn-primary" style={{ fontSize: "0.8125rem", padding: "0.375rem 0.625rem" }}>
              <Plus size={13} /> Add Acquisition
            </Link>
          )}
        </div>
        {acquisitions.length === 0 ? (
          <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            No acquisitions recorded
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Supplier №</th>
                  <th>Arrival</th>
                  <th>Year</th>
                  <th style={{ width: "80px" }}></th>
                </tr>
              </thead>
              <tbody>
                {acquisitions.map((a) => (
                  <tr key={a.hankintaID}>
                    <td>
                      <Link href={`/acquisitions/${a.hankintaID}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                        #{a.hankintaID}
                      </Link>
                    </td>
                    <td>{a.hankintanimi ?? "—"}</td>
                    <td>{a.lahettajanro}</td>
                    <td style={{ color: "var(--muted)" }}>{a.saapumispvm ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{a.vuosiluku ?? a.vuosi ?? "—"}</td>
                    <td>
                      {authed && (
                        <div style={{ display: "flex", gap: "0.25rem" }}>
                          <Link href={`/taxa/${id}/acquisitions/${a.hankintaID}/edit`} className="btn-icon" title="Edit">
                            <Pencil size={14} />
                          </Link>
                          <button
                            className="btn-icon"
                            title="Delete"
                            onClick={() => handleDeleteAcquisition(a.hankintaID)}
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
      </div>
    </div>
  );
}
