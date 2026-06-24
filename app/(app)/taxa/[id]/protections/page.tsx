"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft, Save, Leaf } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import {
  getTaksoni,
  getTaksoninViljelytiedot,
  createTaksoninViljelytiedot,
  updateTaksoninViljelytiedot,
  getTaxaList
} from "@/lib/api/taxa";
import { TaksoninViljelytiedot, TaksoninViljelytiedotCreate, ListaKieli } from "@/lib/types";

export default function ProtectionsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [record, setRecord] = useState<TaksoninViljelytiedot | null>(null);
  const [taxonName, setTaxonName] = useState("");

  // Dropdown options
  const [rauhoitukset, setRauhoitukset] = useState<ListaKieli[]>([]);
  const [suomessa, setSuomessa] = useState<ListaKieli[]>([]);
  const [maailmalla, setMaailmalla] = useState<ListaKieli[]>([]);

  // Form state
  const [form, setForm] = useState<Partial<TaksoninViljelytiedotCreate>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, props, rauhoitusData, suomessaData, maailmallaData] = await Promise.all([
        getTaksoni(id),
        getTaksoninViljelytiedot(id),
        getTaxaList("lista_rauhoitukset").catch(() => []),
        getTaxaList("lista_luonnonsuojeluarvo_suomessa").catch(() => []),
        getTaxaList("lista_luonnonsuojeluarvo_muualla").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecord(props);

      setRauhoitukset(rauhoitusData as ListaKieli[]);
      setSuomessa(suomessaData as ListaKieli[]);
      setMaailmalla(maailmallaData as ListaKieli[]);

      if (props) {
        setForm(props);
      } else {
        setForm({ taksonin_nro: id });
      }

    } catch (err: any) {
      setError(err.message || "Failed to load protections data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: TaksoninViljelytiedotCreate = {
        ...form,
        taksonin_nro: id,
      } as TaksoninViljelytiedotCreate;

      if (record && record.lisatietojen_nro_viljely) {
        await updateTaksoninViljelytiedot(record.lisatietojen_nro_viljely, payload);
      } else {
        await createTaksoninViljelytiedot(payload);
      }

      await load();
      alert("Protections data updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to save data");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof TaksoninViljelytiedot, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  if (loading) return <div style={{ padding: "2rem", display: "flex", justifyContent: "center" }}><Loader2 className="animate-spin" /></div>;

  return (
    <div >
      <div className="flex items-center">
        <Link href="/taxa" className="btn-icon">
          <ArrowLeft size={18} /> <span className="ml-2">Protections</span>
        </Link>
      </div>

      <div className="page-header mt-4 bg-[var(--accent)] text-white p-8 !rounded-2xl" >
        <div className="flex flex-col">
          <div className="page-header__title">
            <h1 className="text-xl md:text-2xl italic font-bold">
              {taxonName}
            </h1>
            <Leaf size={22} color="var(--accent)" />
          </div>
          <h2 className="text-md"> #{id}</h2>
        </div>
      </div>

      <TaxonNav taxonId={id} />

      {error && <ErrorMessage message={error} />}
      <h2 className="text-2xl font-semibold mb-4">Protections</h2>

      <form onSubmit={handleSubmit} className="card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "600px" }}>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.protections')}</label>
            <select value={form.rauhoitus || ""} onChange={e => handleChange("rauhoitus", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
              <option value=""></option>
              {rauhoitukset.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.threatStatusInFinland')}</label>
            <select value={form.uhanalaisuusluokka_suomessa || ""} onChange={e => handleChange("uhanalaisuusluokka_suomessa", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
              <option value=""></option>
              {suomessa.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.threatStatusGlobally')}</label>
            <select value={form.uhanalaisuusluokka_maailmalla || ""} onChange={e => handleChange("uhanalaisuusluokka_maailmalla", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
              <option value=""></option>
              {maailmalla.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.agreements')}</label>
            <input type="text" value={form.sopimukset || ""} onChange={e => handleChange("sopimukset", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-start", marginTop: "0.5rem" }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <><Loader2 size={16} className="animate-spin mr-2" /> {t("common.saving")}</> : <><Save size={16} className="mr-2" /> Update</>}
          </button>
        </div>
      </form>
    </div>
  );
}
