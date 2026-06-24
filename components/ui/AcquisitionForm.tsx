"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Hankintatiedot, HankintatiedotCreate } from "@/lib/types";
import SearchableSelect, { type SelectOption } from "./SearchableSelect";
import ErrorMessage from "./ErrorMessage";
import { apiFetch } from "@/lib/api/client";
import { getLahettajat } from "@/lib/api/suppliers";

import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  initial?: Partial<Hankintatiedot>;
  fixedTaksoninNro?: number;
  onSubmit: (data: HankintatiedotCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function AcquisitionForm({ initial, fixedTaksoninNro, onSubmit, cancelHref, submitLabel }: Props) {
  const { t } = useLanguage();
  const [heimoOptions, setHeimoOptions] = useState<SelectOption[]>([]);
  const [supplierOptions, setSupplierOptions] = useState<SelectOption[]>([]);
  const [lookupLoading, setLookupLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [heimoFirst, suppliersPage] = await Promise.all([
          apiFetch<{ items: { jarjestysnumero: number; nimi: string | null }[]; total: number }>("/heimo/?page=1&page_size=1"),
          getLahettajat(1, 2000),
        ]);
        const heimoAll = await apiFetch<{ items: { jarjestysnumero: number; nimi: string | null }[] }>(
          `/heimo/?page=1&page_size=${heimoFirst.total}`
        );
        setHeimoOptions(
          heimoAll.items
            .filter((h) => h.nimi?.trim())
            .map((h) => ({ value: h.nimi!.trim(), label: h.nimi!.trim() }))
            .sort((a, b) => a.label.localeCompare(b.label))
        );
        setSupplierOptions(
          suppliersPage.items
            .filter((s) => s.lahettajan_nimi?.trim() || s.hakunimi?.trim())
            .map((s) => ({
              value: s.lahettajanro,
              label: [s.lahettajan_nimi, s.hakunimi].filter(Boolean).join(" / "),
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
        );
      } finally {
        setLookupLoading(false);
      }
    }
    load();
  }, []);

  const searchTaxa = useCallback(async (query: string): Promise<SelectOption[]> => {
    if (!query.trim()) return [];
    const data = await apiFetch<{ items: { taksonin_nro: number; tieteellinen_nimi: string }[] }>(
      `/taksoni/?search=${encodeURIComponent(query)}&page=1&page_size=25`
    );
    return data.items
      .filter(t => t.tieteellinen_nimi?.trim())
      .map((t) => ({ value: t.taksonin_nro, label: t.tieteellinen_nimi }));
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [form, setForm] = useState<Record<string, any>>({
    hankintaID: initial?.hankintaID ?? null,
    taksonin_nro: fixedTaksoninNro ?? initial?.taksonin_nro ?? null,
    lahettajanro: initial?.lahettajanro ?? null,
    hankintanumero: initial?.hankintanumero ?? "",
    saapumispvm: initial?.saapumispvm ?? "",
    hankintanimi: initial?.hankintanimi ?? "",
    millaisena_saatu: initial?.millaisena_saatu ?? "",
    erikoiskokoelma_oma_puutarha: initial?.erikoiskokoelma_oma_puutarha ?? "",
    materiaalin_arvo: initial?.materiaalin_arvo ?? "",
    lisatiedot: initial?.lisatiedot ?? "",
    jarjestysnro: initial?.jarjestysnro ?? null,
    vuosi: initial?.vuosi ?? "",
    vuosiluku: initial?.vuosiluku ?? null,
    kasvin_huomautuksia: initial?.kasvin_huomautuksia ?? "",
    hankintahistoria: initial?.hankintahistoria ?? "",
    lisayshistoria: initial?.lisayshistoria ?? "",
    lisaysPVM: initial?.lisaysPVM ?? "",
    heimo: initial?.heimo ?? null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof HankintatiedotCreate, value: string) {
    setForm((f) => ({ ...f, [key]: value || null }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.taksonin_nro) { setError(t("common.error")); return; }
    if (!form.lahettajanro) { setError(t("common.error")); return; }
    setError("");
    setLoading(true);
    try {
      await onSubmit(form as HankintatiedotCreate);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.saveFailed"));
    } finally {
      setLoading(false);
    }
  }

  const textRow = (label: string, key: keyof HankintatiedotCreate, type = "text") => (
    <div className="form-row">
      <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{label}</label>
      <input
        type={type}
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  );

  const textareaRow = (label: string, key: keyof HankintatiedotCreate, rows = 3) => (
    <div className="form-row form-row--textarea">
      <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>{label}</label>
      <textarea
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
        rows={rows}
        style={{ resize: "vertical" }}
      />
    </div>
  );

  const fixedTaxon = !!fixedTaksoninNro;

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("acquisitions.sections.identity")}</h2>

        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            {t("acquisitions.taxon")} <span style={{ color: "var(--destructive)" }}>*</span>
          </label>
          {fixedTaxon ? (
            <input type="text" value={`#${fixedTaksoninNro}`} disabled style={{ opacity: 0.6 }} />
          ) : (
            <SearchableSelect
              value={form.taksonin_nro ?? null}
              onChange={(v) => setForm((f) => ({ ...f, taksonin_nro: v as number | null }))}
              loadOptions={searchTaxa}
              placeholder={t("acquisitions.searchTaxon")}
            />
          )}
        </div>

        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            {t("acquisitions.supplier")} <span style={{ color: "var(--destructive)" }}>*</span>
          </label>
          <SearchableSelect
            value={form.lahettajanro ?? null}
            onChange={(v) => setForm((f) => ({ ...f, lahettajanro: v as number | null }))}
            options={supplierOptions}
            placeholder={t("acquisitions.searchSupplier")}
            loading={lookupLoading}
          />
        </div>

        {textRow(t("acquisitions.fields.acquisitionNumber"), "hankintanumero")}
        {textareaRow(t("acquisitions.fields.acquisitionName"), "hankintanimi", 2)}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("acquisitions.sections.datesOrigin")}</h2>
        {textRow(t("acquisitions.fields.arrivalDate"), "saapumispvm", "date")}
        {textRow(t("acquisitions.fields.year"), "vuosiluku")}
        {textRow(t("acquisitions.fields.howReceived"), "millaisena_saatu")}
        {textRow(t("acquisitions.fields.orderNumber"), "jarjestysnro")}
        {textRow(t("acquisitions.fields.specialCollection"), "erikoiskokoelma_oma_puutarha")}
        {textRow(t("acquisitions.fields.lastUpdated"), "lisaysPVM", "date")}
        <div className="form-row">
          <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{t("acquisitions.fields.family")}</label>
          <SearchableSelect
            value={form.heimo ?? null}
            onChange={(v) => setForm((f) => ({ ...f, heimo: v as string | null }))}
            options={heimoOptions}
            placeholder={t("acquisitions.searchFamily")}
            loading={lookupLoading}
          />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("acquisitions.sections.notesHistory")}</h2>
        {textareaRow(t("acquisitions.fields.additionalInfo"), "lisatiedot")}
        {textareaRow(t("acquisitions.fields.remarks"), "kasvin_huomautuksia")}
        {textareaRow(t("acquisitions.fields.acquisitionHistory"), "hankintahistoria")}
        {textareaRow(t("acquisitions.fields.additionHistory"), "lisayshistoria")}
        {textRow(t("acquisitions.fields.materialValue"), "materiaalin_arvo")}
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
