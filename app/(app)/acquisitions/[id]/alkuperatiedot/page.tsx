"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAuthenticated } from "@/lib/api/client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2, Trash2, ArrowLeft, Package } from "lucide-react";
import { getHankinta, getAlkuperaByHankintaID, createAlkupera, updateAlkupera, getListaAlkuperatyyppi } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import type { AlkuperaaKoskevatTiedot, AlkuperaaKoskevatTiedotCreate } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";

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
        alkupera_nro: existing ? existing.alkupera_nro : 0
      } as AlkuperaaKoskevatTiedotCreate;
      if (existing) {
        await updateAlkupera(existing.alkupera_nro, payload);
        setResult(t('common.updatedSuccessfully'));
      } else {
        const created = await createAlkupera(payload);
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
      <div className="flex items-center justify-between mb-12">
        <div className="flex gap-2 items-start">
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2 ">

              <Package size={22} color="var(--accent)" />
              <h1 className="text-2xl font-semibold">
                {t('acquisitions.acquisitionNumberHeading', { id: acquisitionNumber || id })}
              </h1>
            </div>
            <h2 className="text-sm mb-4">{taxonName}</h2>
          </div>



        </div>
      </div>
      <AcquisitionNav acquisitionId={id} />

      <h2 className="text-xl font-semibold mb-4">{t('acquisitions.originData')}</h2>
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
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{t('acquisitions.taxon')}</label>
            <input type="text" value={taxonName} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
          </div>
          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{t('acquisitions.acquisitionNumber')}</label>
            <input type="text" value={acquisitionNumber} disabled style={{ width: "100%", boxSizing: "border-box", opacity: 0.7 }} />
          </div>
        </div>

        {/* Two-column origin fields */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          {/* Left column */}
          <div>
            <div style={{ marginBottom: "0.5rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem" }}>{t('acquisitions.originType')}</label>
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
            {textInput(t('acquisitions.countryIso'), "maan_ISOkoodi")}
            {textInput(t('acquisitions.country'), "maa")}
            {textInput(t('acquisitions.region'), "alue")}
            {textInput(t('acquisitions.subRegion'), "ala_alue")}
            {textInput(t('acquisitions.municipality'), "kunta")}
            {textInput(t('acquisitions.village'), "kyla")}
            {textareaInput(t('acquisitions.growingSite'), "kasvupaikka", 3)}
            {textInput(t('acquisitions.altitude'), "korkeus")}
          </div>

          {/* Right column */}
          <div>
            {textInput(t('acquisitions.grid27e'), "grid_27_E")}
            {textInput(t('acquisitions.latitude'), "latitude")}
            {textInput(t('acquisitions.longitude'), "longitude")}
            {textInput(t('acquisitions.collector'), "keraaja")}
            {textInput(t('acquisitions.collectionDate'), "kerayspvm", "date")}
            {textInput(t('acquisitions.collectionNumber'), "keraysnumero")}
            {textInput(t('acquisitions.collectionTrip'), "keraysretki")}
            {textareaInput(t('acquisitions.otherCollectionInfo'), "muita_keraystietoja", 6)}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1rem", flexWrap: "wrap" }}>
          <button type="submit" className="btn-primary" disabled={saving || !authed}>
            {saving ? <><Loader2 size={14} className="animate-spin" />{t('common.saving')}</> : (existing ? t('common.update') : t('common.create'))}
          </button>
          <Link href={`/acquisitions/${id}`} className="btn-secondary">{t('common.back')}</Link>
        </div>
      </form>
    </div>
  );
}
