"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { Lahettaja, LahettajaCreate } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";

import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  initial?: Partial<Lahettaja>;
  onSubmit: (data: LahettajaCreate) => Promise<void>;
  cancelHref: string;
  submitLabel?: string;
}

export default function SupplierForm({ initial, onSubmit, cancelHref, submitLabel }: Props) {
  const { t } = useLanguage();
  const [form, setForm] = useState<Partial<LahettajaCreate>>({
    lahettajan_nimi: initial?.lahettajan_nimi ?? "",
    hakunimi: initial?.hakunimi ?? "",
    lahettajatyyppi: initial?.lahettajatyyppi ?? "",
    lahettajan_tunnus_puutarha: initial?.lahettajan_tunnus_puutarha ?? "",
    lahettajan_tunnus_kansainvalinen: initial?.lahettajan_tunnus_kansainvalinen ?? "",
    lahiosoite: initial?.lahiosoite ?? "",
    postilokero: initial?.postilokero ?? "",
    postinumero: initial?.postinumero ?? "",
    postitoimipaikka: initial?.postitoimipaikka ?? "",
    kaupunki: initial?.kaupunki ?? "",
    osavaltio: initial?.osavaltio ?? "",
    maa: initial?.maa ?? "",
    kontaktihenkilo: initial?.kontaktihenkilo ?? "",
    e_mail: initial?.e_mail ?? "",
    web_sivut: initial?.web_sivut ?? "",
    Rion_sopimus: initial?.Rion_sopimus ?? "",
    lahettajan_lisatiedot: initial?.lahettajan_lisatiedot ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof LahettajaCreate, value: string) {
    setForm((f) => ({ ...f, [key]: value || null }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit(form as LahettajaCreate);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.saveFailed"));
    } finally {
      setLoading(false);
    }
  }

  const inputRow = (label: string, key: keyof LahettajaCreate, type = "text") => (
    <div className="form-row">
      <label style={{ fontSize: "0.875rem", fontWeight: 500 }}>{label}</label>
      <input
        type={type}
        value={(form[key] as string) ?? ""}
        onChange={(e) => set(key, e.target.value)}
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMessage message={error} />}

      <div className="card" style={{ marginBottom: "1rem", marginTop: error ? "1rem" : 0 }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("suppliers.sections.identity")}</h2>
        {inputRow(t("suppliers.fields.name"), "lahettajan_nimi")}
        {inputRow(t("suppliers.fields.searchName"), "hakunimi")}
        {inputRow(t("suppliers.fields.type"), "lahettajatyyppi")}
        {inputRow(t("suppliers.fields.gardenId"), "lahettajan_tunnus_puutarha")}
        {inputRow(t("suppliers.fields.internationalId"), "lahettajan_tunnus_kansainvalinen")}
        {inputRow(t("suppliers.fields.rioAgreement"), "Rion_sopimus")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("suppliers.sections.addressContact")}</h2>
        {inputRow(t("suppliers.fields.streetAddress"), "lahiosoite")}
        {inputRow(t("suppliers.fields.postBox"), "postilokero")}
        {inputRow(t("suppliers.fields.postalCode"), "postinumero")}
        {inputRow(t("suppliers.fields.postalPlace"), "postitoimipaikka")}
        {inputRow(t("suppliers.fields.city"), "kaupunki")}
        {inputRow(t("suppliers.fields.stateProvince"), "osavaltio")}
        {inputRow(t("suppliers.fields.country"), "maa")}
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t("suppliers.sections.addressContact")}</h2>
        {inputRow(t("suppliers.fields.contactPerson"), "kontaktihenkilo")}
        {inputRow(t("suppliers.fields.email"), "e_mail", "email")}
        {inputRow(t("suppliers.fields.website"), "web_sivut", "url")}
        <div className="form-row form-row--textarea">
          <label style={{ fontSize: "0.875rem", fontWeight: 500, paddingTop: "0.375rem" }}>{t("suppliers.sections.additionalInfo")}</label>
          <textarea
            value={(form.lahettajan_lisatiedot as string) ?? ""}
            onChange={(e) => set("lahettajan_lisatiedot", e.target.value)}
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
