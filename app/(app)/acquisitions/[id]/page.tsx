"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package, Loader2, Trash2, Pencil } from "lucide-react";
import { getHankinta, deleteHankinta } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { getLahettaja } from "@/lib/api/suppliers";
import { isAuthenticated } from "@/lib/api/client";
import type { Hankintatiedot, Taksoni, Lahettaja } from "@/lib/types";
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

export default function AcquisitionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [acquisition, setAcquisition] = useState<Hankintatiedot | null>(null);
  const [taxon, setTaxon] = useState<Taksoni | null>(null);
  const [supplier, setSupplier] = useState<Lahettaja | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    getHankinta(id)
      .then(async (acq) => {
        setAcquisition(acq);
        const [t, s] = await Promise.allSettled([
          getTaksoni(acq.taksonin_nro),
          getLahettaja(acq.lahettajanro),
        ]);
        if (t.status === "fulfilled") setTaxon(t.value);
        if (s.status === "fulfilled") setSupplier(s.value);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm(`Delete acquisition #${id}?`)) return;
    try {
      await deleteHankinta(id);
      router.push("/acquisitions");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading acquisition…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!acquisition) return <ErrorMessage message="Acquisition not found" />;

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Link href="/acquisitions" className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <Package size={22} color="var(--accent)" />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
            Acquisition #{id}
          </h1>
        </div>
        {authed && (
          <div className="page-header__actions">
            <Link
              href={`/taxa/${acquisition.taksonin_nro}/acquisitions/${id}/edit`}
              className="btn-secondary"
            >
              <Pencil size={14} /> Edit
            </Link>
            <button className="btn-destructive" onClick={handleDelete}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="detail-grid">
        <div className="card">
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Identity</h2>
          <dl style={{ margin: 0 }}>
            <Field label="Acquisition ID" value={acquisition.hankintaID} />
            <Field label="Acquisition number" value={acquisition.hankintanumero} />
            <Field label="Acquisition name" value={acquisition.hankintanimi} />
            <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
              <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>Taxon</dt>
              <dd style={{ fontSize: "0.875rem", margin: 0 }}>
                <Link href={`/taxa/${acquisition.taksonin_nro}`} style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic" }}>
                  {taxon?.tieteellinen_nimi ?? `#${acquisition.taksonin_nro}`}
                </Link>
              </dd>
            </div>
            <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
              <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>Supplier</dt>
              <dd style={{ fontSize: "0.875rem", margin: 0 }}>
                <Link href={`/suppliers/${acquisition.lahettajanro}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                  {supplier ? (supplier.lahettajan_nimi ?? supplier.hakunimi ?? `#${acquisition.lahettajanro}`) : `#${acquisition.lahettajanro}`}
                </Link>
              </dd>
            </div>
            <Field label="Family (Heimo)" value={acquisition.heimo} />
          </dl>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Dates & Origin</h2>
          <dl style={{ margin: 0 }}>
            <Field label="Arrival date" value={acquisition.saapumispvm} />
            <Field label="Year" value={acquisition.vuosiluku ?? acquisition.vuosi} />
            <Field label="Last updated" value={acquisition.lisaysPVM} />
            <Field label="How received" value={acquisition.millaisena_saatu} />
            <Field label="Special collection" value={acquisition.erikoiskokoelma_oma_puutarha} />
            <Field label="Material value" value={acquisition.materiaalin_arvo} />
          </dl>
        </div>
      </div>

      {(acquisition.lisatiedot || acquisition.kasvin_huomautuksia || acquisition.hankintahistoria || acquisition.lisayshistoria) && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Notes & History</h2>
          <dl style={{ margin: 0 }}>
            <Field label="Additional info" value={acquisition.lisatiedot} />
            <Field label="Remarks" value={acquisition.kasvin_huomautuksia} />
            <Field label="Acquisition history" value={acquisition.hankintahistoria} />
            <Field label="Addition history" value={acquisition.lisayshistoria} />
          </dl>
        </div>
      )}
    </div>
  );
}
