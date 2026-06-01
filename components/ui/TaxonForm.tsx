"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Taksoni, TaksoniCreate } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";

interface Props {
  initial?: Partial<Taksoni>;
  onSubmit: (data: TaksoniCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function TaxonForm({ initial, onSubmit, cancelHref, submitLabel = "Save" }: Props) {
  const [form, setForm] = useState<Partial<TaksoniCreate>>({
    tieteellinen_nimi: initial?.tieteellinen_nimi ?? "",
    suku: initial?.suku ?? "",
    suvun_auktori: initial?.suvun_auktori ?? "",
    laji: initial?.laji ?? "",
    lajin_auktori: initial?.lajin_auktori ?? "",
    alataso_1: initial?.alataso_1 ?? "",
    alatason_1_auktori: initial?.alatason_1_auktori ?? "",
    alataso_2: initial?.alataso_2 ?? "",
    alatason_2_auktori: initial?.alatason_2_auktori ?? "",
    alataso_3: initial?.alataso_3 ?? "",
    alatason_3_auktori: initial?.alatason_3_auktori ?? "",
    risteymatiedot: initial?.risteymatiedot ?? "",
    risteymatietojen_auktori: initial?.risteymatietojen_auktori ?? "",
    muita_tietoja: initial?.muita_tietoja ?? "",
    lajin_viite: initial?.lajin_viite ?? "",
    yleis_viite: initial?.yleis_viite ?? "",
    viimeinen_paivityspvm: initial?.viimeinen_paivityspvm ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof TaksoniCreate, value: string) {
    setForm((f) => ({ ...f, [key]: value || null }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.tieteellinen_nimi) {
      setError("Scientific name is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit(form as TaksoniCreate);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  const inputRow = (label: string, key: keyof TaksoniCreate, required = false) => (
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

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Identity</h2>
        {inputRow("Scientific name", "tieteellinen_nimi", true)}
        {inputRow("Genus (Suku)", "suku")}
        {inputRow("Genus author", "suvun_auktori")}
        {inputRow("Species (Laji)", "laji")}
        {inputRow("Species author", "lajin_auktori")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Subtaxa</h2>
        {inputRow("Subtaxon 1", "alataso_1")}
        {inputRow("Subtaxon 1 author", "alatason_1_auktori")}
        {inputRow("Subtaxon 2", "alataso_2")}
        {inputRow("Subtaxon 2 author", "alatason_2_auktori")}
        {inputRow("Subtaxon 3", "alataso_3")}
        {inputRow("Subtaxon 3 author", "alatason_3_auktori")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Hybridization</h2>
        {inputRow("Hybridization info", "risteymatiedot")}
        {inputRow("Hybridization author", "risteymatietojen_auktori")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>References & Notes</h2>
        {inputRow("Species reference", "lajin_viite")}
        {inputRow("General reference", "yleis_viite")}
        {inputRow("Last updated", "viimeinen_paivityspvm")}
        <div className="form-row form-row--textarea">
          <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>Notes</label>
          <textarea
            value={(form.muita_tietoja as string) ?? ""}
            onChange={(e) => set("muita_tietoja", e.target.value)}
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
