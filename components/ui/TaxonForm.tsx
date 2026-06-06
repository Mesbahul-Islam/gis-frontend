"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Taksoni, TaksoniCreate } from "@/lib/types";
import SearchableSelect, { type SelectOption } from "./SearchableSelect";
import ErrorMessage from "./ErrorMessage";
import { apiFetch } from "@/lib/api/client";

interface Props {
  initial?: Partial<Taksoni>;
  onSubmit: (data: TaksoniCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function TaxonForm({ initial, onSubmit, cancelHref, submitLabel = "Save" }: Props) {
  const isEdit = !!initial?.taksonin_nro;

  const [heimoOptions, setHeimoOptions] = useState<SelectOption[]>([]);
  const [viiteOptions, setViiteOptions] = useState<SelectOption[]>([]);
  const [lookupLoading, setLookupLoading] = useState(true);

  useEffect(() => {
    async function loadLookups() {
      try {
        const [heimoRes, viiteRes] = await Promise.all([
          apiFetch<{ items: { jarjestysnumero: number; nimi: string | null }[]; total: number }>("/heimo/?page=1&page_size=1").then(
            (first) => apiFetch<{ items: { jarjestysnumero: number; nimi: string | null }[] }>(`/heimo/?page=1&page_size=${first.total}`)
          ),
          apiFetch<{ items: { viitenro: number; viitteen_lyhenne: string | null }[] }>("/viite/?page=1&page_size=200"),
        ]);
        setHeimoOptions(
          heimoRes.items
            .filter((h) => h.nimi?.trim())
            .map((h) => ({ value: h.jarjestysnumero, label: h.nimi!.trim() }))
            .sort((a, b) => a.label.localeCompare(b.label))
        );
        setViiteOptions(
          viiteRes.items
            .filter((v) => v.viitteen_lyhenne?.trim())
            .map((v) => ({ value: String(v.viitenro), label: v.viitteen_lyhenne!.trim() }))
            .sort((a, b) => a.label.localeCompare(b.label))
        );
      } finally {
        setLookupLoading(false);
      }
    }
    loadLookups();
  }, []);

  const [form, setForm] = useState({
    tieteellinen_nimi: initial?.tieteellinen_nimi ?? "",
    suku: initial?.suku ?? "",
    suvun_auktori: initial?.suvun_auktori ?? "",
    viitenro: initial?.viitenro != null ? String(initial.viitenro) : "",
    laji: initial?.laji ?? "",
    lajin_auktori: initial?.lajin_auktori ?? "",
    lajin_viite: initial?.lajin_viite ?? "",
    lajin_viite2: initial?.lajin_viite2 ?? "",
    alataso_1: initial?.alataso_1 ?? "",
    alatason_1_auktori: initial?.alatason_1_auktori ?? "",
    alatason_1_viite: initial?.alatason_1_viite != null ? String(initial.alatason_1_viite) : "",
    alataso_2: initial?.alataso_2 ?? "",
    alatason_2_auktori: initial?.alatason_2_auktori ?? "",
    alatason_2_viite: initial?.alatason_2_viite != null ? String(initial.alatason_2_viite) : "",
    alataso_3: initial?.alataso_3 ?? "",
    alatason_3_auktori: initial?.alatason_3_auktori ?? "",
    alatason_3_viite: initial?.alatason_3_viite != null ? String(initial.alatason_3_viite) : "",
    alataso_4: initial?.alataso_4 ?? "",
    alatason_4_auktori: initial?.alatason_4_auktori ?? "",
    risteymatiedot: initial?.risteymatiedot ?? "",
    risteymatietojen_auktori: initial?.risteymatietojen_auktori ?? "",
    risteymaviite: initial?.risteymaviite ?? "",
    yleis_viite: initial?.yleis_viite ?? null,
    vap_yleis_viite: initial?.vap_yleis_viite ?? "",
    muita_tietoja: initial?.muita_tietoja ?? "",
    viimeinen_paivityspvm: initial?.viimeinen_paivityspvm ?? "",
    jarjestysnumero: initial?.jarjestysnumero ?? null,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toStr(v: string): string | null {
    return v.trim() || null;
  }

  function toInt(v: string): number | null {
    const n = parseInt(v, 10);
    return isNaN(n) ? null : n;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.tieteellinen_nimi.trim()) {
      setError("Scientific name is required");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const payload: TaksoniCreate = {
        ...(isEdit && { taksonin_nro: initial!.taksonin_nro }),
        tieteellinen_nimi: form.tieteellinen_nimi.trim(),
        suku: toStr(form.suku),
        suvun_auktori: toStr(form.suvun_auktori),
        viitenro: toInt(form.viitenro),
        laji: toStr(form.laji),
        lajin_auktori: toStr(form.lajin_auktori),
        lajin_viite: toStr(form.lajin_viite),
        lajin_viite2: toStr(form.lajin_viite2),
        alataso_1: toStr(form.alataso_1),
        alatason_1_auktori: toStr(form.alatason_1_auktori),
        alatason_1_viite: toInt(form.alatason_1_viite),
        alataso_2: toStr(form.alataso_2),
        alatason_2_auktori: toStr(form.alatason_2_auktori),
        alatason_2_viite: toInt(form.alatason_2_viite),
        alataso_3: toStr(form.alataso_3),
        alatason_3_auktori: toStr(form.alatason_3_auktori),
        alatason_3_viite: toInt(form.alatason_3_viite),
        alataso_4: toStr(form.alataso_4),
        alatason_4_auktori: toStr(form.alatason_4_auktori),
        alatason_4_viite: null,
        alataso_5: null,
        alatason_5_auktori: null,
        alatason_5_viite: null,
        risteymatiedot: toStr(form.risteymatiedot),
        risteymatietojen_auktori: toStr(form.risteymatietojen_auktori),
        risteymaviite: toStr(form.risteymaviite),
        yleis_viite: form.yleis_viite != null ? String(form.yleis_viite) : null,
        vap_yleis_viite: toStr(form.vap_yleis_viite),
        muita_tietoja: toStr(form.muita_tietoja),
        viimeinen_paivityspvm: toStr(form.viimeinen_paivityspvm),
        jarjestysnumero: typeof form.jarjestysnumero === "number" ? form.jarjestysnumero : null,
        put: null,
        puttia: null,
      };
      await onSubmit(payload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  const row = (label: string, key: keyof typeof form, required = false, type: "text" | "number" = "text") => (
    <div className="form-row">
      <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>
        {label}{required && <span style={{ color: "var(--destructive)" }}> *</span>}
      </label>
      <input
        type={type}
        value={form[key] ?? ""}
        onChange={(e) => set(key, e.target.value)}
        required={required}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}

      {/* Core identity */}
      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Taxon identity</h2>
        {row("Scientific name", "tieteellinen_nimi", true)}
        {isEdit && (
          <div className="form-row">
            <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Taxon number</label>
            <input type="number" value={initial?.taksonin_nro ?? ""} disabled style={{ opacity: 0.6 }} />
          </div>
        )}
        {row("Genus", "suku")}
        {row("Genus author", "suvun_auktori")}
        {row("Genus reference", "viitenro", false, "number")}
      </div>

      {/* Species */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Species</h2>
        {row("Species", "laji")}
        {row("Species author", "lajin_auktori")}
        {row("Species reference", "lajin_viite")}
        {row("Species reference 2", "lajin_viite2")}
      </div>

      {/* Subtaxa */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Subtaxa</h2>
        {row("Subtaxon 1", "alataso_1")}
        {row("Subtaxon 1 author", "alatason_1_auktori")}
        {row("Subtaxon 1 reference", "alatason_1_viite", false, "number")}
        {row("Subtaxon 2", "alataso_2")}
        {row("Subtaxon 2 author", "alatason_2_auktori")}
        {row("Subtaxon 2 reference", "alatason_2_viite", false, "number")}
        {row("Subtaxon 3", "alataso_3")}
        {row("Subtaxon 3 author", "alatason_3_auktori")}
        {row("Subtaxon 3 reference", "alatason_3_viite", false, "number")}
        {row("Subtaxon 4", "alataso_4")}
        {row("Subtaxon 4 author", "alatason_4_auktori")}
      </div>

      {/* Hybridization */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Hybridization</h2>
        {row("Hybridization", "risteymatiedot")}
        {row("Hybridization author", "risteymatietojen_auktori")}
        {row("Hybridization reference", "risteymaviite")}
      </div>

      {/* Family */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>Family</h2>
        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>Family (Heimo)</label>
          <SearchableSelect
            value={form.jarjestysnumero}
            onChange={(v) => setForm((f) => ({ ...f, jarjestysnumero: v as number | null }))}
            options={heimoOptions}
            placeholder="Search family name…"
            loading={lookupLoading}
          />
        </div>
      </div>

      {/* References & Notes */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>References & Notes</h2>
        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>General reference</label>
          <SearchableSelect
            value={form.yleis_viite}
            onChange={(v) => setForm((f) => ({ ...f, yleis_viite: v as string | null }))}
            options={viiteOptions}
            placeholder="Search reference…"
            loading={lookupLoading}
          />
        </div>
        {row("Free general reference", "vap_yleis_viite")}
        {row("Last updated", "viimeinen_paivityspvm")}
        <div className="form-row form-row--textarea">
          <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>Notes</label>
          <textarea
            value={form.muita_tietoja}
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
