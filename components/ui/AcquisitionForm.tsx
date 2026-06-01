"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Hankintatiedot, HankintatiedotCreate } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";

interface Props {
  initial?: Partial<Hankintatiedot>;
  fixedTaksoninNro?: number;
  onSubmit: (data: HankintatiedotCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function AcquisitionForm({ initial, fixedTaksoninNro, onSubmit, cancelHref, submitLabel = "Save" }: Props) {
  const [form, setForm] = useState<Partial<HankintatiedotCreate>>({
    taksonin_nro: fixedTaksoninNro ?? initial?.taksonin_nro ?? 0,
    lahettajanro: initial?.lahettajanro ?? 0,
    hankintanumero: initial?.hankintanumero ?? "",
    saapumispvm: initial?.saapumispvm ?? "",
    hankintanimi: initial?.hankintanimi ?? "",
    millaisena_saatu: initial?.millaisena_saatu ?? "",
    erikoiskokoelma_oma_puutarha: initial?.erikoiskokoelma_oma_puutarha ?? "",
    materiaalin_arvo: initial?.materiaalin_arvo ?? "",
    lisatiedot: initial?.lisatiedot ?? "",
    vuosi: initial?.vuosi ?? "",
    kasvin_huomautuksia: initial?.kasvin_huomautuksia ?? "",
    hankintahistoria: initial?.hankintahistoria ?? "",
    heimo: initial?.heimo ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof HankintatiedotCreate, value: string | number) {
    setForm((f) => ({ ...f, [key]: value === "" ? null : value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.taksonin_nro) { setError("Taxon number is required"); return; }
    if (!form.lahettajanro) { setError("Supplier number is required"); return; }
    setError("");
    setLoading(true);
    try {
      await onSubmit(form as HankintatiedotCreate);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  const textRow = (label: string, key: keyof HankintatiedotCreate, required = false) => (
    <div className="form-row">
      <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>
        {label}{required && <span style={{ color: "var(--destructive)" }}> *</span>}
      </label>
      <input
        type="text"
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
        required={required}
      />
    </div>
  );

  const numRow = (label: string, key: keyof HankintatiedotCreate, required = false) => (
    <div className="form-row">
      <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>
        {label}{required && <span style={{ color: "var(--destructive)" }}> *</span>}
      </label>
      <input
        type="number"
        value={(form[key] as number) ?? ""}
        onChange={(e) => set(key, e.target.value === "" ? 0 : Number(e.target.value))}
        required={required}
        readOnly={key === "taksonin_nro" && !!fixedTaksoninNro}
        style={{ background: key === "taksonin_nro" && fixedTaksoninNro ? "var(--background)" : undefined }}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Identifiers</h2>
        {numRow("Taxon №", "taksonin_nro", true)}
        {numRow("Supplier №", "lahettajanro", true)}
        {textRow("Acquisition number", "hankintanumero")}
        {textRow("Acquisition name", "hankintanimi")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Dates & Origin</h2>
        {textRow("Arrival date", "saapumispvm")}
        {textRow("Year", "vuosi")}
        {textRow("How received", "millaisena_saatu")}
        {textRow("Special collection", "erikoiskokoelma_oma_puutarha")}
        {textRow("Material value", "materiaalin_arvo")}
        {textRow("Family (Heimo)", "heimo")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Notes</h2>
        {textRow("Additional info", "lisatiedot")}
        {textRow("Plant remarks", "kasvin_huomautuksia")}
        <div className="form-row form-row--textarea">
          <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>Acquisition history</label>
          <textarea
            value={(form.hankintahistoria as string) ?? ""}
            onChange={(e) => set("hankintahistoria", e.target.value)}
            rows={3}
            style={{ resize: "vertical" }}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : submitLabel}
        </button>
        <Link href={cancelHref} className="btn-secondary">Cancel</Link>
      </div>
    </form>
  );
}
