"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft, Save, Leaf, Edit2 } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import Modal from "@/components/ui/Modal";
import {
  getTaksoni,
  getTaksoninViljelytiedot,
  createTaksoninViljelytiedot,
  updateTaksoninViljelytiedot,
  getTaxaList
} from "@/lib/api/taxa";
import { TaksoninViljelytiedot, TaksoninViljelytiedotCreate, ListaKieli } from "@/lib/types";

export default function TaxonPropertiesPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [record, setRecord] = useState<TaksoninViljelytiedot | null>(null);
  const [taxonName, setTaxonName] = useState("");

  // Dropdown options
  const [kasvumuodot, setKasvumuodot] = useState<ListaKieli[]>([]);
  const [varret, setVarret] = useState<ListaKieli[]>([]);
  const [polytystavat, setPolytystavat] = useState<ListaKieli[]>([]);
  const [neuvoisuudet, setNeuvoisuudet] = useState<ListaKieli[]>([]);

  // Form state
  const [form, setForm] = useState<Partial<TaksoninViljelytiedotCreate>>({});
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, props, muodot, varretData, polytys, neuvoisuus] = await Promise.all([
        getTaksoni(id),
        getTaksoninViljelytiedot(id),
        getTaxaList("lista_kasvumuoto").catch(() => []),
        getTaxaList("lista_varsi").catch(() => []),
        getTaxaList("lista_polytystapa").catch(() => []),
        getTaxaList("lista_neuvoisuus_kotisuus").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecord(props);
      setKasvumuodot(muodot);
      setVarret(varretData);
      setPolytystavat(polytys);
      setNeuvoisuudet(neuvoisuus);

      if (props) {
        setForm(props);
      } else {
        setForm({ taksonin_nro: id });
      }

    } catch (err: any) {
      setError(err.message || "Failed to load properties data");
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

      await load(); // Reload to get IDs
      setFormOpen(false);
      alert("Properties updated successfully!");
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
          <ArrowLeft size={18} /> <span className="ml-2">  </span>
        </Link>

        <div className="">
          <button className="btn-primary" onClick={() => setFormOpen(true)} disabled={saving || formOpen}>
            <Edit2 size={14} /> {record ? "Edit Properties" : "Add Properties"}
          </button>
        </div>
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

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {formOpen && (
          <Modal title={record ? "Edit Properties" : "Add Properties"} onClose={() => setFormOpen(false)}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                {/* Left Column */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.growthForm')}</label>
                    <select value={form.kasvumuoto || ""} onChange={e => handleChange("kasvumuoto", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {kasvumuodot.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.growthHabit')}</label>
                    <input type="text" value={form.kasvutapa || ""} onChange={e => handleChange("kasvutapa", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.height')}</label>
                    <input type="text" value={form.korkeus || ""} onChange={e => handleChange("korkeus", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.pollinationMethod')}</label>
                    <select value={form.polytystapa || ""} onChange={e => handleChange("polytystapa", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {polytystavat.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.stem')}</label>
                    <select value={form.varsi || ""} onChange={e => handleChange("varsi", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {varret.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.adviceAndDomesticity')}</label>
                    <select value={form.neuvoisuus_ja_kotisuus || ""} onChange={e => handleChange("neuvoisuus_ja_kotisuus", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {neuvoisuudet.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>
                </div>

                {/* Right Column */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.harmfulProperties')}</label>
                    <textarea value={form.haitallisuus || ""} onChange={e => handleChange("haitallisuus", e.target.value)} rows={3} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.toxicityProperties')}</label>
                    <textarea value={form.myrkyllisyys || ""} onChange={e => handleChange("myrkyllisyys", e.target.value)} rows={3} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.otherProperties')}</label>
                    <textarea value={form.muita_ominaisuuksia || ""} onChange={e => handleChange("muita_ominaisuuksia", e.target.value)} rows={5} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} />
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: "1rem", display: "flex", gap: "1rem" }}>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <><Loader2 size={14} className="animate-spin" /> {t("common.saving")}</> : <><Save size={14} /> Update</>}
                </button>
              </div>
            </form>
          </Modal>
        )}

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 className="text-2xl font-semibold">Taxonomy Properties</h2>
          </div>

          {!record ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No properties recorded yet.</p>
            </div>
          ) : (
            <div className="card">
              <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.growthForm')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.kasvumuoto || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.growthHabit')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.kasvutapa || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.height')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.korkeus || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.pollinationMethod')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.polytystapa || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.stem')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.varsi || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.adviceAndDomesticity')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.neuvoisuus_ja_kotisuus || "—"}</dd>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.harmfulProperties')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.haitallisuus || "—"}</dd>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.toxicityProperties')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.myrkyllisyys || "—"}</dd>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.otherProperties')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.muita_ominaisuuksia || "—"}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
