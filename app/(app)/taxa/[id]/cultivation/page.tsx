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

export default function CultivationDataPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [record, setRecord] = useState<TaksoninViljelytiedot | null>(null);
  const [taxonName, setTaxonName] = useState("");

  // Dropdown options
  const [kestaa, setKestaa] = useState<ListaKieli[]>([]);
  const [eiKesta, setEiKesta] = useState<ListaKieli[]>([]);
  const [lisaystapa, setLisaystapa] = useState<ListaKieli[]>([]);
  const [tuulenkestavyys, setTuulenkestavyys] = useState<ListaKieli[]>([]);
  const [ilmasto, setIlmasto] = useState<ListaKieli[]>([]);

  // Form state
  const [form, setForm] = useState<Partial<TaksoninViljelytiedotCreate>>({});
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, props, kestaData, eiKestaData, lisaysData, tuuliData, ilmastoData] = await Promise.all([
        getTaksoni(id),
        getTaksoninViljelytiedot(id),
        getTaxaList("lista_kestaa_seuraavia_torjunta_aineita").catch(() => []),
        getTaxaList("lista_ei_kesta_seuraavia_torjunta_aineita").catch(() => []),
        getTaxaList("lista_lisaystapa").catch(() => []),
        getTaxaList("lista_tuulenkestavyys").catch(() => []),
        getTaxaList("lista_ilmastonkestavyys").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecord(props);

      setKestaa(kestaData);
      setEiKesta(eiKestaData);
      setLisaystapa(lisaysData);
      setTuulenkestavyys(tuuliData);
      setIlmasto(ilmastoData);

      if (props) {
        setForm(props);
      } else {
        setForm({ taksonin_nro: id });
      }

    } catch (err: any) {
      setError(err.message || "Failed to load cultivation data");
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
      setFormOpen(false);
      alert("Cultivation data updated successfully!");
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
          <ArrowLeft size={18} /> <span className="ml-2">Cultivation</span>
        </Link>

        <div className="">
          <button className="btn-primary" onClick={() => setFormOpen(true)} disabled={saving || formOpen}>
            <Edit2 size={14} /> {record ? "Edit Cultivation" : "Add Cultivation"}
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
          <Modal title={record ? "Edit Cultivation" : "Add Cultivation"} onClose={() => setFormOpen(false)}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                {/* Left Column */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.plantDiseasesAndPests')}</label>
                    <input type="text" value={form.kasvitaudit_ja_tuholaiset || ""} onChange={e => handleChange("kasvitaudit_ja_tuholaiset", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.resistsPesticides')}</label>
                    <select value={form.kestaa_seuraavia_torjuntaaineita || ""} onChange={e => handleChange("kestaa_seuraavia_torjuntaaineita", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {kestaa.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.doesNotResistPesticides')}</label>
                    <select value={form.ei_kesta_seuraavia_torjunta_aineita || ""} onChange={e => handleChange("ei_kesta_seuraavia_torjunta_aineita", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {eiKesta.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.specialGrowingMedium')}</label>
                    <input type="text" value={form.erityisia_kasvualustavaatimuksia || ""} onChange={e => handleChange("erityisia_kasvualustavaatimuksia", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.specialLightRequirements')}</label>
                    <input type="text" value={form.erityisia_valovaatimuksia || ""} onChange={e => handleChange("erityisia_valovaatimuksia", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.temperatureoverwintering')}</label>
                    <input type="text" value={form.erityisia_lampotila_tai_talvehtimisvaatimuksia || ""} onChange={e => handleChange("erityisia_lampotila_tai_talvehtimisvaatimuksia", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.propagationMethod')}</label>
                    <select value={form.lisaystapa || ""} onChange={e => handleChange("lisaystapa", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {lisaystapa.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.freeReference')}</label>
                    <input type="text" value={form.vapaa_viite || ""} onChange={e => handleChange("vapaa_viite", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>
                </div>

                {/* Right Column */}
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.seedCollection')}</label>
                    <input type="text" value={form.siementen_keruu || ""} onChange={e => handleChange("siementen_keruu", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.seedStorage')}</label>
                    <input type="text" value={form.siementen_sailytys || ""} onChange={e => handleChange("siementen_sailytys", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.windResistance')}</label>
                    <select value={form.tuulenkestavyys || ""} onChange={e => handleChange("tuulenkestavyys", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {tuulenkestavyys.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.climaticResistance')}</label>
                    <select value={form.ilmastollinen_kestavyys || ""} onChange={e => handleChange("ilmastollinen_kestavyys", e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                      <option value=""></option>
                      {ilmasto.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                    </select>
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.otherCultivationData')}</label>
                    <textarea value={form.muita_viljelytietoja || ""} onChange={e => handleChange("muita_viljelytietoja", e.target.value)} style={{ width: "100%", flex: 1, minHeight: "150px", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} />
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
            <h2 className="text-2xl font-semibold">Cultivation Details</h2>
          </div>

          {!record ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No cultivation details recorded yet.</p>
            </div>
          ) : (
            <div className="card">
              <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.plantDiseasesAndPests')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.kasvitaudit_ja_tuholaiset || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.resistsPesticides')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.kestaa_seuraavia_torjuntaaineita || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.doesNotResistPesticides')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.ei_kesta_seuraavia_torjunta_aineita || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.specialGrowingMedium')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.erityisia_kasvualustavaatimuksia || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.specialLightRequirements')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.erityisia_valovaatimuksia || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.temperatureoverwintering')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.erityisia_lampotila_tai_talvehtimisvaatimuksia || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.propagationMethod')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.lisaystapa || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.freeReference')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.vapaa_viite || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.seedCollection')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.siementen_keruu || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.seedStorage')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.siementen_sailytys || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.windResistance')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.tuulenkestavyys || "—"}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.climaticResistance')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.ilmastollinen_kestavyys || "—"}</dd>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('taxa.otherCultivationData')}</dt>
                  <dd style={{ margin: 0, fontSize: "0.875rem" }}>{record.muita_viljelytietoja || "—"}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
