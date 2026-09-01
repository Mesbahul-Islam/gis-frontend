"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAuthenticated } from "@/lib/api/client";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Plus, Edit2, Trash2, ArrowLeft, X } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Modal from "@/components/ui/Modal";
import {
  getHankinta,
  getNaytetietojaByHankintaID,
  createNaytetietoja,
  updateNaytetietoja,
  deleteNaytetietoja,
  getListaNaytteenTyyppi,
  getListaNaytteenSijainti
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { Naytetietoja, NaytetietojaCreate, ListaStatus } from "@/lib/types";
import AcquisitionNav from "@/components/ui/AcquisitionNav";

const EMPTY_FORM: Omit<NaytetietojaCreate, "hankintaID"> = {
  naytteen_tyyppi: "",
  naytteen_sijainti: "",
  sijainnin_selite: "",
  naytteen_tiedot: "",
  naytteen_keraaja: "",
  naytteen_paivays: "",
  viitenro: null,
  viitteen_selite: "",
  uus_naytteen_paivays: "",
};

export default function SamplesPage() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => { setAuthed(isAuthenticated()); }, []);
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [samples, setSamples] = useState<Naytetietoja[]>([]);
  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  
  const [tyyppiOpts, setTyyppiOpts] = useState<ListaStatus[]>([]);
  const [sijaintiOpts, setSijaintiOpts] = useState<ListaStatus[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const acq = await getHankinta(id);
      setAcquisitionNumber(acq.hankintanumero ?? "");

      const [taksoni, samplesList, tyypit, sijainnit] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getNaytetietojaByHankintaID(id),
        getListaNaytteenTyyppi(),
        getListaNaytteenSijainti()
      ]);
      
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (samplesList.status === "fulfilled") setSamples(samplesList.value);
      if (tyypit.status === "fulfilled") setTyyppiOpts(tyypit.value);
      if (sijainnit.status === "fulfilled") setSijaintiOpts(sijainnit.value);

    } catch (err: any) {
      setError(err.message || t('common.failedToLoadData'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormOpen(true);
  };

  const handleEdit = (sample: Naytetietoja) => {
    setEditingId(sample.naytteen_nro);
    setForm({
      naytteen_tyyppi: sample.naytteen_tyyppi ?? "",
      naytteen_sijainti: sample.naytteen_sijainti ?? "",
      sijainnin_selite: sample.sijainnin_selite ?? "",
      naytteen_tiedot: sample.naytteen_tiedot ?? "",
      naytteen_keraaja: sample.naytteen_keraaja ?? "",
      naytteen_paivays: sample.naytteen_paivays ?? "",
      viitenro: sample.viitenro ?? null,
      viitteen_selite: sample.viitteen_selite ?? "",
      uus_naytteen_paivays: sample.uus_naytteen_paivays ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (sampleId: number) => {
    if (!confirm("${t('acquisitions.deleteSampleConfirm')}")) return;
    try {
      await deleteNaytetietoja(sampleId);
      await load();
    } catch (err: any) {
      alert(err.message || t('common.failedToDelete'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: NaytetietojaCreate = {
        naytteen_nro: editingId || 0,
        hankintaID: id,
        naytteen_tyyppi: form.naytteen_tyyppi || null,
        naytteen_sijainti: form.naytteen_sijainti || null,
        sijainnin_selite: form.sijainnin_selite || null,
        naytteen_tiedot: form.naytteen_tiedot || null,
        naytteen_keraaja: form.naytteen_keraaja || null,
        naytteen_paivays: form.naytteen_paivays || null,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
        viitteen_selite: form.viitteen_selite || null,
        uus_naytteen_paivays: new Date().toISOString().split('T')[0],
      };

      if (editingId) {
        await updateNaytetietoja(editingId, payload);
      } else {
        await createNaytetietoja(payload);
      }
      
      closeForm();
      await load();
    } catch (err: any) {
      setError(err.message || t('common.failedToSaveData'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: "2rem", display: "flex", justifyContent: "center" }}><Loader2 className="animate-spin" /></div>;
  if (error && !samples.length) return <ErrorMessage message={error} />;

  return (
    <div >
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>{t('acquisitions.sampleInformation')}</h1>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" hidden={!authed} onClick={openAdd} disabled={saving || formOpen || !authed}>
            <Plus size={14} />{t('acquisitions.addSample')}</button>
        </div>
      </div>
      <AcquisitionNav acquisitionId={id} />

      {error && <ErrorMessage message={error} />}

      {/* Context info */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem 1.5rem" }}>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('acquisitions.taxon')}</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem", fontStyle: "italic" }}>{taxonName || "—"}</dd>
          </div>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{t('acquisitions.acquisitionNumber')}</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem" }}>{acquisitionNumber || "—"}</dd>
          </div>
        </dl>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Form Panel */}
        {formOpen && (
          <Modal title={editingId ? t('acquisitions.editSample') : t('acquisitions.addNewSample')} onClose={closeForm}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>Sample Type *</label>
                  <select
                    value={form.naytteen_tyyppi}
                    onChange={e => setForm({...form, naytteen_tyyppi: e.target.value})}
                    required
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                  >
                    <option value=""></option>
                    {tyyppiOpts.map(opt => (
                      <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.sampleLocation')}</label>
                  <select
                    value={form.naytteen_sijainti}
                    onChange={e => setForm({...form, naytteen_sijainti: e.target.value})}
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                  >
                    <option value=""></option>
                    {sijaintiOpts.map(opt => (
                      <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.locationDescription')}</label>
                <input 
                  type="text" 
                  value={form.sijainnin_selite} 
                  onChange={e => setForm({...form, sijainnin_selite: e.target.value})} 
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.sampleInformation')}</label>
                <textarea 
                  rows={4}
                  value={form.naytteen_tiedot} 
                  onChange={e => setForm({...form, naytteen_tiedot: e.target.value})} 
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} 
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.collector')}</label>
                  <input 
                    type="text" 
                    value={form.naytteen_keraaja} 
                    onChange={e => setForm({...form, naytteen_keraaja: e.target.value})} 
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                  />
                </div>
                
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.date')}</label>
                  <input 
                    type="date" 
                    value={form.naytteen_paivays} 
                    onChange={e => setForm({...form, naytteen_paivays: e.target.value})} 
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.referenceNo')}</label>
                  <input 
                    type="number" 
                    value={form.viitenro ?? ""} 
                    onChange={e => setForm({...form, viitenro: e.target.value})} 
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                  />
                </div>
                
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.referenceDescription')}</label>
                  <input 
                    type="text" 
                    value={form.viitteen_selite} 
                    onChange={e => setForm({...form, viitteen_selite: e.target.value})} 
                    style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                <button type="submit" className="btn-primary" disabled={saving || !authed}>
                  {saving ? <><Loader2 size={14} className="animate-spin mr-2" />{t('common.saving')}</> : (editingId ? t('acquisitions.updateSample') : t('acquisitions.addSample'))}
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* Existing Samples List */}
        <div>
           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
             <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{t('acquisitions.sampleHistory')}</h2>
           </div>
           
           {samples.length === 0 ? (
             <div className="card">
               <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>{t('acquisitions.noSamples')}</p>
             </div>
           ) : (
             <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
               {samples.map(sample => (
                 <div 
                   key={sample.naytteen_nro} 
                   className="card" 
                   style={{ 
                     borderLeft: editingId === sample.naytteen_nro ? "3px solid var(--accent)" : "3px solid transparent",
                     background: editingId === sample.naytteen_nro ? "var(--background)" : "var(--card)"
                   }}
                 >
                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                     <div>
                       <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.2rem" }}>
                         {sample.naytteen_paivays || t('acquisitions.unknownDate')}
                       </div>
                       <div style={{ fontSize: "0.8125rem", color: "var(--muted)" }}>
                         Collector: {sample.naytteen_keraaja || "—"} &bull; Type: {sample.naytteen_tyyppi || "—"}
                       </div>
                     </div>
                     <div style={{ display: "flex", gap: "0.25rem" }}>
                       <button type="button" hidden={!authed} onClick={() => handleEdit(sample)} className="btn-secondary" style={{ padding: "0.25rem" }} title={t('common.edit')}>
                         <Edit2 size={14} />
                       </button>
                       <button type="button" hidden={!authed} onClick={() => handleDelete(sample.naytteen_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title={t('common.delete')}>
                         <Trash2 size={14} />
                       </button>
                     </div>
                   </div>
                   
                   <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8125rem", marginTop: "0.75rem" }}>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Location: </span>
                       <span>{sample.naytteen_sijainti || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Location Desc: </span>
                       <span>{sample.sijainnin_selite || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Ref No: </span>
                       <span>{sample.viitenro || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Ref Desc: </span>
                       <span>{sample.viitteen_selite || "—"}</span>
                     </div>
                   </div>

                   {sample.naytteen_tiedot && (
                     <div style={{ marginTop: "0.75rem", fontSize: "0.8125rem", padding: "0.5rem", background: "var(--background)", borderRadius: "var(--radius)" }}>
                       <span style={{ color: "var(--muted)", fontWeight: 500, display: "block", marginBottom: "0.2rem" }}>{t('acquisitions.sampleInformation')}</span>
                       {sample.naytteen_tiedot}
                     </div>
                   )}
                 </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
