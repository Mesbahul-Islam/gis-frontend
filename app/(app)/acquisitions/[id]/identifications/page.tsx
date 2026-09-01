"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAuthenticated } from "@/lib/api/client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, Edit2, Trash2, X, Plus, ArrowLeft } from "lucide-react";
import {
  getHankinta,
  getMaaritysmerkinnatByHankintaID,
  createMaaritysmerkinta,
  updateMaaritysmerkinta,
  deleteMaaritysmerkinta,
  getListaMaarittaja,
  getListaMaaritystaso,
  getListaOsasto
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import type { Maaritysmerkinta, MaaritysmerkintaCreate, ListaOsasto } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";
import SearchableSelect, { type SelectOption } from "@/components/ui/SearchableSelect";
import { apiFetch } from "@/lib/api/client";

const EMPTY_FORM: Omit<MaaritysmerkintaCreate, "hankintaID"> = {
  maarityspvm: "",
  maarittaja: "",
  maaritystaso: "",
  huomautus: "",
  osasto: "",
  paikka: "",
  vanhataksoni: "",
  uusitaksoni: "",
  uus_maarityspvm: "",
};

export default function IdentificationsPage() {
  const [authed, setAuthed] = useState(false);
  useEffect(() => { setAuthed(isAuthenticated()); }, []);
  const { t } = useLanguage();
  const params = useParams();
  const id = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  
  const [identifications, setIdentifications] = useState<Maaritysmerkinta[]>([]);
  const [maarittajat, setMaarittajat] = useState<{ ID: number; NIMI: string | null }[]>([]);
  const [maaritystasot, setMaaritystasot] = useState<{ ID: number; NIMI: string | null }[]>([]);
  const [osastot, setOsastot] = useState<ListaOsasto[]>([]);
  
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const acq = await getHankinta(id);
      setAcquisitionNumber(acq.hankintanumero ?? "");

      const [taksoni, identsList, maarittajaOpts, tasoOpts, osastoOpts] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getMaaritysmerkinnatByHankintaID(id),
        getListaMaarittaja(),
        getListaMaaritystaso(),
        getListaOsasto(),
      ]);
      
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (identsList.status === "fulfilled") setIdentifications(identsList.value);
      if (maarittajaOpts.status === "fulfilled") setMaarittajat(maarittajaOpts.value);
      if (tasoOpts.status === "fulfilled") setMaaritystasot(tasoOpts.value);
      if (osastoOpts.status === "fulfilled") setOsastot(osastoOpts.value);

    } catch (err: any) {
      setError(err.message || t('common.failedToLoadData'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  const searchTaxa = useCallback(async (query: string): Promise<SelectOption[]> => {
    if (!query.trim()) return [];
    const data = await apiFetch<{ items: { taksonin_nro: number; tieteellinen_nimi: string }[] }>(
      `/taksoni/?search=${encodeURIComponent(query)}&page=1&page_size=25`
    );
    return data.items.map((t) => ({ value: t.tieteellinen_nimi, label: t.tieteellinen_nimi }));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, vanhataksoni: taxonName || "" });
    setFormOpen(true);
  };

  const handleEdit = (ident: Maaritysmerkinta) => {
    setEditingId(ident.maaritysnro);
    setForm({
      maarityspvm: ident.maarityspvm ?? "",
      maarittaja: ident.maarittaja ?? "",
      maaritystaso: ident.maaritystaso ?? "",
      huomautus: ident.huomautus ?? "",
      osasto: ident.osasto ?? "",
      paikka: ident.paikka ?? "",
      vanhataksoni: ident.vanhataksoni ?? "",
      uusitaksoni: ident.uusitaksoni ?? "",
      uus_maarityspvm: ident.uus_maarityspvm ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (identId: number) => {
    if (!confirm("${t('acquisitions.deleteIdentificationConfirm')}")) return;
    try {
      await deleteMaaritysmerkinta(identId);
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
      const payload: MaaritysmerkintaCreate = {
        hankintaID: id,
        maarityspvm: form.maarityspvm || null,
        maarittaja: form.maarittaja || null,
        maaritystaso: form.maaritystaso || null,
        huomautus: form.huomautus || null,
        osasto: form.osasto || null,
        paikka: form.paikka || null,
        vanhataksoni: form.vanhataksoni || null,
        uusitaksoni: form.uusitaksoni || null,
        uus_maarityspvm: new Date().toISOString().split('T')[0],
      };
      if (editingId) payload.maaritysnro = editingId;

      if (editingId) {
        await updateMaaritysmerkinta(editingId, payload);
      } else {
        await createMaaritysmerkinta(payload);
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
  if (error && !identifications.length) return <ErrorMessage message={error} />;

  return (
    <div >
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/acquisitions/${id}/actions`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>{t('acquisitions.identificationLog')}</h1>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" hidden={!authed} onClick={openAdd} disabled={saving || formOpen || !authed}>
            <Plus size={14} />{t('acquisitions.addIdentification')}</button>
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

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem", marginTop: "1rem" }}>
        {/* Form Panel */}
        {formOpen && (
          <form onSubmit={handleSubmit} className="card" style={{ borderLeft: "3px solid var(--accent)", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{editingId ? t('acquisitions.editIdentification') : t('acquisitions.addNewIdentification')}</h2>
              <button type="button" className="btn-icon" onClick={closeForm} title={t('common.cancel')}>
                <X size={16} />
              </button>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>Old taxon (Current)</label>
                <input 
                  type="text" 
                  value={form.vanhataksoni ?? ""} 
                  onChange={e => setForm({...form, vanhataksoni: e.target.value})} 
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.newTaxon')}</label>
                <SearchableSelect
                  value={form.uusitaksoni ?? null}
                  onChange={(v) => setForm((f: any) => ({ ...f, uusitaksoni: v as string | null }))}
                  loadOptions={searchTaxa}
                  placeholder={t('acquisitions.searchNewTaxon')}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identificationDate')}</label>
                <input 
                  type="date" 
                  value={form.maarityspvm} 
                  onChange={e => setForm({...form, maarityspvm: e.target.value})} 
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identifier')}</label>
                <select
                  value={form.maarittaja}
                  onChange={e => setForm({...form, maarittaja: e.target.value})}
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                  required
                >
                  <option value=""></option>
                  {maarittajat.map(opt => (
                    <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identificationLevel')}</label>
                <select
                  value={form.maaritystaso}
                  onChange={e => setForm({...form, maaritystaso: e.target.value})}
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                >
                  <option value=""></option>
                  {maaritystasot.map(opt => (
                    <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identificationDepartment')}</label>
                <select
                  value={form.osasto}
                  onChange={e => setForm({...form, osasto: e.target.value})}
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                >
                  <option value=""></option>
                  {osastot.map(opt => (
                    <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identificationPlace')}</label>
                <input 
                  type="text" 
                  value={form.paikka} 
                  onChange={e => setForm({...form, paikka: e.target.value})} 
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} 
                />
              </div>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.identificationNotes')}</label>
              <textarea 
                rows={4}
                value={form.huomautus} 
                onChange={e => setForm({...form, huomautus: e.target.value})} 
                style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }} 
              />
            </div>

            <p style={{ fontSize: "0.8125rem", color: "var(--muted)", fontStyle: "italic", marginBottom: "1rem" }}>
              Remember to set the date and identifier before changing the identification.
              Press the Add button so the change goes into the database.
            </p>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className="btn-primary" disabled={saving || !authed}>
                {saving ? <><Loader2 size={14} className="animate-spin" />{t('common.saving')}</> : (editingId ? t('common.update') : t('common.add'))}
              </button>
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving || !authed}>{t('common.cancel')}</button>
            </div>
          </form>
        )}

        {/* Right Side: List of existing actions */}
        <div>
           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
             <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{t('acquisitions.identificationHistory')}</h2>
           </div>
           
           {identifications.length === 0 ? (
             <div className="card">
               <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>{t('acquisitions.noIdentifications')}</p>
             </div>
           ) : (
             <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
               {identifications.map(ident => (
                 <div 
                   key={ident.maaritysnro} 
                   className="card" 
                   style={{ 
                     borderLeft: editingId === ident.maaritysnro ? "3px solid var(--accent)" : "3px solid transparent",
                     background: editingId === ident.maaritysnro ? "var(--background)" : "var(--card)"
                   }}
                 >
                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                     <div>
                       <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.2rem" }}>
                         {ident.maarityspvm || t('acquisitions.unknownDate')}
                       </div>
                       <div style={{ fontSize: "0.8125rem", color: "var(--muted)" }}>
                         Identifier: {ident.maarittaja || "—"} &bull; Level: {ident.maaritystaso || "—"}
                       </div>
                     </div>
                     <div style={{ display: "flex", gap: "0.25rem" }}>
                       <button type="button" hidden={!authed} onClick={() => handleEdit(ident)} className="btn-secondary" style={{ padding: "0.25rem" }} title={t('common.edit')}>
                         <Edit2 size={14} />
                       </button>
                       <button type="button" hidden={!authed} onClick={() => handleDelete(ident.maaritysnro)} className="btn-destructive" style={{ padding: "0.25rem" }} title={t('common.delete')}>
                         <Trash2 size={14} />
                       </button>
                     </div>
                   </div>
                   
                   <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8125rem", marginTop: "0.75rem" }}>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Old Taxon: </span>
                       <span>{ident.vanhataksoni || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>New Taxon: </span>
                       <span>{ident.uusitaksoni || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Department: </span>
                       <span>{ident.osasto || "—"}</span>
                     </div>
                     <div>
                       <span style={{ color: "var(--muted)", fontWeight: 500 }}>Place: </span>
                       <span>{ident.paikka || "—"}</span>
                     </div>
                   </div>

                   {ident.huomautus && (
                     <div style={{ marginTop: "0.75rem", fontSize: "0.8125rem", padding: "0.5rem", background: "var(--background)", borderRadius: "var(--radius)" }}>
                       <span style={{ color: "var(--muted)", fontWeight: 500, display: "block", marginBottom: "0.2rem" }}>{t('acquisitions.notes')}</span>
                       {ident.huomautus}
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
