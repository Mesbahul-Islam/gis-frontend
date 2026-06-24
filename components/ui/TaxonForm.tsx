"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Taksoni, TaksoniCreate } from "@/lib/types";
import SearchableSelect, { type SelectOption } from "./SearchableSelect";
import ErrorMessage from "./ErrorMessage";
import { apiFetch } from "@/lib/api/client";

import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  initial?: Partial<Taksoni>;
  onSubmit: (data: TaksoniCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function TaxonForm({ initial, onSubmit, cancelHref, submitLabel }: Props) {
  const { t } = useLanguage();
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
      setError(t("common.error"));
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
      setError(err instanceof Error ? err.message : t("common.saveFailed"));
    } finally {
      setLoading(false);
    }
  }

  const row = (label: string, key: keyof typeof form, required = false, type: "text" | "number" | "date" = "text") => (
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

      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.identity")}</h2>
        {row(t("taxa.scientificName"), "tieteellinen_nimi", true)}
        {isEdit && (
          <div className="form-row">
            <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{t("taxa.taxonNumber")}</label>
            <input type="number" value={initial?.taksonin_nro ?? ""} disabled style={{ opacity: 0.6 }} />
          </div>
        )}
        {row(t("taxa.genus"), "suku")}
        {row(t("taxa.genusAuthor"), "suvun_auktori")}
        {row(t("taxa.referenceDist", "Reference"), "viitenro", false, "number")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.species")}</h2>
        {row(t("taxa.species"), "laji")}
        {row(t("taxa.speciesAuthor"), "lajin_auktori")}
        {row(t("taxa.speciesReference"), "lajin_viite")}
        {row(t("taxa.speciesReference2"), "lajin_viite2")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.subtaxa")}</h2>
        {row(t("taxa.subLevel1"), "alataso_1")}
        {row(t("taxa.subLevel1Author"), "alatason_1_auktori")}
        {row(t("taxa.subLevel1Reference"), "alatason_1_viite", false, "number")}
        {row(t("taxa.subLevel2"), "alataso_2")}
        {row(t("taxa.subLevel2Author"), "alatason_2_auktori")}
        {row(t("taxa.subLevel2Reference"), "alatason_2_viite", false, "number")}
        {row(t("taxa.subLevel3"), "alataso_3")}
        {row(t("taxa.subLevel3Author"), "alatason_3_auktori")}
        {row(t("taxa.subLevel3Reference"), "alatason_3_viite", false, "number")}
        {row(t("taxa.subLevel4"), "alataso_4")}
        {row(t("taxa.subLevel4Author"), "alatason_4_auktori")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.hybridInformation")}</h2>
        {row(t("taxa.hybridInformation"), "risteymatiedot")}
        {row(t("taxa.hybridInformationAuthor"), "risteymatietojen_auktori")}
        {row(t("taxa.hybridInformationReference"), "risteymaviite")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.family", "Family")}</h2>
        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{t("taxa.family", "Family (Heimo)")}</label>
          <SearchableSelect
            value={form.jarjestysnumero}
            onChange={(v) => setForm((f) => ({ ...f, jarjestysnumero: v as number | null }))}
            options={heimoOptions}
            placeholder={t("taxa.searchFamily", "Search family name…")}
            loading={lookupLoading}
          />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("taxa.referencesAndNotes", "References & Notes")}</h2>
        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{t("taxa.generalReference")}</label>
          <SearchableSelect
            value={form.yleis_viite}
            onChange={(v) => setForm((f) => ({ ...f, yleis_viite: v as string | null }))}
            options={viiteOptions}
            placeholder={t("taxa.searchReference", "Search reference…")}
            loading={lookupLoading}
          />
        </div>
        {row(t("taxa.freeReference", "Free Reference"), "vap_yleis_viite")}
        {row(t("taxa.lastUpdated"), "viimeinen_paivityspvm", false, "date")}
        <div className="form-row form-row--textarea">
          <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>{t("taxa.otherInformation")}</label>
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
          {loading ? <><Loader2 size={14} className="animate-spin" /> {t("common.saving")}</> : (submitLabel || t("common.save"))}
        </button>
        <Link href={cancelHref} className="btn-secondary">{t("common.cancel")}</Link>
      </div>
    </form>
  );
}
