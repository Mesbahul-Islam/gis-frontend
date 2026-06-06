"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { getHankinta, getAlkuperaByHankintaID, createAlkupera, updateAlkupera, getListaAlkuperatyyppi } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import type { AlkuperaaKoskevatTiedot, AlkuperaaKoskevatTiedotCreate } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";

const EMPTY_FORM: Omit<AlkuperaaKoskevatTiedotCreate, "hankintaID" | "alkupera_nro"> = {
  alkuperatyyppi: null,
  maa: null,
  maan_ISOkoodi: null,
  alue: null,
  ala_alue: null,
  kunta: null,
  kyla: null,
  latitude: null,
  longitude: null,
  grid_27_E: null,
  kasvupaikka: null,
  korkeus: null,
  keraaja: null,
  kerayspvm: null,
  keraysnumero: null,
  muita_keraystietoja: null,
  keraysretki: null,
};

export default function AlkuperatiedotPage() {
  const params = useParams();
  const id = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");

  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [existing, setExisting] = useState<AlkuperaaKoskevatTiedot | null>(null);
  const [originTypeOptions, setOriginTypeOptions] = useState<{ id: number; nimi: string }[]>([]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [acq, types] = await Promise.all([
        getHankinta(id),
        getListaAlkuperatyyppi(),
      ]);
      setAcquisitionNumber(acq.hankintanumero ?? "");
      setOriginTypeOptions(types);

      const [taksoni, alkupera] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getAlkuperaByHankintaID(id),
      ]);
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (alkupera.status === "fulfilled" && alkupera.value) {
        setExisting(alkupera.value);
        const { alkupera_nro: _nro, hankintaID: _hid, ...fields } = alkupera.value;
        setForm(fields);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value || null }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setResult("");
    try {
      const payload = {
        ...form,
        hankintaID: id,
        alkupera_nro: existing ? existing.alkupera_nro : 0
      } as AlkuperaaKoskevatTiedotCreate;
      if (existing) {
        await updateAlkupera(existing.alkupera_nro, payload);
        setResult("Updated successfully");
      } else {
        const created = await createAlkupera(payload);
        setExisting(created);
        setResult("Created successfully");
      }
    } catch (err: unknown) {
      setResult(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const textInput = (label: string, key: string) => (
    <div style={{ marginBottom: "0.5rem" }}>
      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{label}</label>
      <input
        type="text"
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
        style={{ width: "100%", boxSizing: "border-box" }}
      />
    </div>
  );

  const textareaInput = (label: string, key: string, rows = 4) => (
    <div style={{ marginBottom: "0.5rem" }}>
      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{label}</label>
      <textarea
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
        rows={rows}
        style={{ width: "100%", boxSizing: "border-box", resize: "vertical" }}
      />
    </div>
  );

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      <div className="page-header">
        <div className="page-header__title">
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>Origin Data</h1>
        </div>
      </div>
       {result && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1rem",
            backgroundColor: result.toLowerCase().includes("success") ? "#f0fdf4" : "#fef2f2",
            border: `1px solid ${result.toLowerCase().includes("success") ? "#bbf7d0" : "#fecaca"}`,
            color: result.toLowerCase().includes("success") ? "#166534" : "var(--destructive)",
            fontSize: "0.875rem",
            marginTop: "0.5rem",
          }}
        >
          {result.toLowerCase().includes("success") ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <span>{result}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: "0.5rem" }}>
        {/* Read-only acquisition fields */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>Taxon</label>
            <input type="text" value={taxonName} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
          </div>
          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>Acquisition number</label>
            <input type="text" value={acquisitionNumber} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
          </div>
        </div>

        {/* Two-column origin fields */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          {/* Left column */}
          <div>
            <div style={{ marginBottom: "0.5rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>Origin type</label>
              <select
                value={(form.alkuperatyyppi as string) ?? ""}
                onChange={(e) => set("alkuperatyyppi", e.target.value)}
                style={{ width: "100%", boxSizing: "border-box" }}
              >
                <option value=""></option>
                {originTypeOptions.map((t) => (
                  <option key={t.id} value={t.nimi}>{t.nimi}</option>
                ))}
              </select>
            </div>
            {textInput("Country ISO code", "maan_ISOkoodi")}
            {textInput("Country", "maa")}
            {textInput("Region", "alue")}
            {textInput("Sub-region", "ala_alue")}
            {textInput("Municipality", "kunta")}
            {textInput("Village", "kyla")}
            {textareaInput("Growing site", "kasvupaikka", 3)}
            {textInput("Altitude", "korkeus")}
          </div>

          {/* Right column */}
          <div>
            {textInput("Grid 27 E", "grid_27_E")}
            {textInput("Latitude", "latitude")}
            {textInput("Longitude", "longitude")}
            {textInput("Collector", "keraaja")}
            {textInput("Collection date", "kerayspvm")}
            {textInput("Collection number", "keraysnumero")}
            {textInput("Collection trip", "keraysretki")}
            {textareaInput("Other collection info", "muita_keraystietoja", 6)}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1rem", flexWrap: "wrap" }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : (existing ? "Update" : "Create")}
          </button>
          <Link href={`/acquisitions/${id}`} className="btn-secondary">Back</Link>
        </div>
      </form>
    </div>
  );
}
