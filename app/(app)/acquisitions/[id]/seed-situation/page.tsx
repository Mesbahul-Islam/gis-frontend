"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAuthenticated } from "@/lib/api/client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  getHankinta,
  getKasvatustietojaByHankintaID,
  createKasvatustietoja,
  updateKasvatustietoja
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import type { Kasvatustietoja, KasvatustietojaCreate } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";

const EMPTY_FORM: Omit<KasvatustietojaCreate, "hankintaID" | "lisatietojen_nro_kasvatus"> = {
  pvm: null,
  siemenia_jaljella: null,
  siementen_varastoimistapa: null,
  huomautuksia: null,
  siemenpankki: null,
  tutkimus: null,
};

export default function SeedSituationPage() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => { setAuthed(isAuthenticated()); }, []);
  const { t } = useLanguage();
  const params = useParams();
  const id = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");

  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [existing, setExisting] = useState<Kasvatustietoja | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const acq = await getHankinta(id);
      setAcquisitionNumber(acq.hankintanumero ?? "");

      const [taksoni, kasvatus] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getKasvatustietojaByHankintaID(id),
      ]);
      
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (kasvatus.status === "fulfilled" && kasvatus.value && kasvatus.value.length > 0) {
        // Just take the first one since the UI represents a single form
        const record = kasvatus.value[0];
        setExisting(record);
        const { lisatietojen_nro_kasvatus: _nro, hankintaID: _hid, ...fields } = record;
        setForm(fields);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.failedToLoad'));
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
        lisatietojen_nro_kasvatus: existing ? existing.lisatietojen_nro_kasvatus : 0
      } as KasvatustietojaCreate;
      
      if (existing) {
        await updateKasvatustietoja(existing.lisatietojen_nro_kasvatus, payload);
        setResult(t('common.updatedSuccessfully'));
      } else {
        const created = await createKasvatustietoja(payload);
        setExisting(created);
        setResult(t('common.createdSuccessfully'));
      }
    } catch (err: unknown) {
      setResult(err instanceof Error ? err.message : t('common.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  const textInput = (label: string, key: string, type = "text") => (
    <div style={{ marginBottom: "0.5rem" }}>
      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{label}</label>
      <input
        type={type}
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
        <Loader2 size={16} className="animate-spin" />{t('common.loading')}</div>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  return (
    <div >
      <div className="page-header">
        <div className="page-header__title">
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>{t('acquisitions.seedSituation')}</h1>
        </div>
      </div>
      <AcquisitionNav acquisitionId={id} />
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

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: "0.5rem", maxWidth: "600px" }}>
        {/* Read-only acquisition fields */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.taxon')}</label>
          <input type="text" value={taxonName} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
        </div>
        
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.acquisitionNumber')}</label>
          <input type="text" value={acquisitionNumber} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
          <input type="text" value={id} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7, marginTop: "0.2rem" }} />
        </div>

        {/* Form fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {textInput(t('acquisitions.processingDate'), "pvm", "date")}
          
          <div style={{ marginBottom: "0.5rem" }}>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.seedsRemaining')}</label>
            <select
              value={(form.siemenia_jaljella as string) ?? ""}
              onChange={(e) => set("siemenia_jaljella", e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
            >
              <option value=""></option>
              <option value="ei">{t('acquisitions.no')}</option>
              <option value="kyllä">{t('acquisitions.yes')}</option>
            </select>
          </div>

          {textInput(t('acquisitions.seedStorageMethod'), "siementen_varastoimistapa")}
          
          {textareaInput(t('acquisitions.notes'), "huomautuksia", 4)}
          
          {textInput(t('acquisitions.seedBank'), "siemenpankki")}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1.5rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button type="submit" className="btn-primary" disabled={saving || !authed}>
            {saving ? <><Loader2 size={14} className="animate-spin" />{t('common.saving')}</> : (existing ? t('common.update') : t('common.create'))}
          </button>
          <Link href={`/acquisitions/${id}`} className="btn-secondary">{t('common.return')}</Link>
        </div>
      </form>
    </div>
  );
}
