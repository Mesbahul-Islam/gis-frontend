"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Truck, Trash2, Loader2 } from "lucide-react";
import { getLahettaja, deleteLahettaja } from "@/lib/api/suppliers";
import { isAuthenticated } from "@/lib/api/client";
import type { Lahettaja } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
      <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{label}</dt>
      <dd style={{ fontSize: "0.875rem", margin: 0 }}>{value}</dd>
    </div>
  );
}

export default function SupplierDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [supplier, setSupplier] = useState<Lahettaja | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    getLahettaja(id)
      .then(setSupplier)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!supplier) return;
    if (!confirm(`Delete "${supplier.lahettajan_nimi ?? `#${id}`}"?`)) return;
    try {
      await deleteLahettaja(id);
      router.push("/suppliers");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading supplier…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!supplier) return <ErrorMessage message="Supplier not found" />;

  const name = supplier.lahettajan_nimi ?? supplier.hakunimi ?? `Supplier #${id}`;

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <Link href="/suppliers" className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <Truck size={22} color="var(--accent)" />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>{name}</h1>
        </div>
        {authed && (
          <div className="page-header__actions">
            <Link href={`/suppliers/${id}/edit`} className="btn-secondary">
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
            <Field label="Supplier №" value={String(supplier.lahettajanro)} />
            <Field label="Name" value={supplier.lahettajan_nimi} />
            <Field label="Search name" value={supplier.hakunimi} />
            <Field label="Type" value={supplier.lahettajatyyppi} />
            <Field label="Garden ID" value={supplier.lahettajan_tunnus_puutarha} />
            <Field label="International ID" value={supplier.lahettajan_tunnus_kansainvalinen} />
            <Field label="Rio agreement" value={supplier.Rion_sopimus} />
          </dl>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Address & Contact</h2>
          <dl style={{ margin: 0 }}>
            <Field label="Street address" value={supplier.lahiosoite} />
            <Field label="Post box" value={supplier.postilokero} />
            <Field label="Postal code" value={supplier.postinumero} />
            <Field label="Postal place" value={supplier.postitoimipaikka} />
            <Field label="City" value={supplier.kaupunki} />
            <Field label="State / Province" value={supplier.osavaltio} />
            <Field label="Country" value={supplier.maa} />
            <Field label="Contact person" value={supplier.kontaktihenkilo} />
            <Field label="Email" value={supplier.e_mail} />
            <Field label="Website" value={supplier.web_sivut} />
          </dl>
        </div>
      </div>

      {supplier.lahettajan_lisatiedot && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 0.75rem" }}>Additional Information</h2>
          <p style={{ fontSize: "0.875rem", margin: 0, whiteSpace: "pre-wrap" }}>{supplier.lahettajan_lisatiedot}</p>
        </div>
      )}
    </div>
  );
}
