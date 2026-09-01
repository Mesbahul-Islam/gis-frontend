"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAuthenticated } from "@/lib/api/client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, Plus, Edit2, Trash2, X, ArrowLeft } from "lucide-react";
import {
  getHankinta,
  getToimenpiteetByHankintaID,
  createToimenpide,
  updateToimenpide,
  deleteToimenpide
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import type { Toimenpide, ToimenpideCreate } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";

const EMPTY_FORM: Omit<ToimenpideCreate, "hankintaID"> = {
  pvm: "",
  toimenpide: "",
  uus_pvm: "",
};

export default function ActionsPage() {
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
  const [actions, setActions] = useState<Toimenpide[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const acq = await getHankinta(id);
      setAcquisitionNumber(acq.hankintanumero ?? "");

      const [taksoni, actionsList] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getToimenpiteetByHankintaID(id),
      ]);

      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (actionsList.status === "fulfilled") setActions(actionsList.value);
      else setError(t('acquisitions.failedToLoadActionLog'));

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

  const handleEdit = (action: Toimenpide) => {
    setEditingId(action.toimenpide_nro);
    setForm({
      pvm: action.pvm ?? "",
      toimenpide: action.toimenpide ?? "",
      uus_pvm: action.uus_pvm ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (actionId: number) => {
    if (!confirm("${t('acquisitions.deleteActionConfirm')}")) return;
    try {
      await deleteToimenpide(actionId);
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
      const payload: ToimenpideCreate = {
        hankintaID: id,
        pvm: form.pvm || null,
        toimenpide: form.toimenpide || null,
        uus_pvm: new Date().toISOString().split('T')[0],
      };
      if (editingId) payload.toimenpide_nro = editingId;

      if (editingId) {
        await updateToimenpide(editingId, payload);
      } else {
        await createToimenpide(payload);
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
  if (error && !actions.length) return <ErrorMessage message={error} />;

  return (
    <div className="bg-gray-50 p-6 h-full !rounded-3xl ">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>{t('acquisitions.actionLog')}</h1>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" hidden={!authed} onClick={openAdd} disabled={saving || formOpen || !authed}>
            <Plus size={14} />{t('acquisitions.addAction')}</button>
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
              <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{editingId ? t('acquisitions.editAction') : t('acquisitions.addNewAction')}</h2>
              <button type="button" className="btn-icon" onClick={closeForm} title={t('common.cancel')}>
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.date')}</label>
              <input
                type="date"
                value={form.pvm}
                onChange={e => setForm({ ...form, pvm: e.target.value })}
                style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('acquisitions.action')}</label>
              <textarea
                rows={6}
                value={form.toimenpide}
                onChange={e => setForm({ ...form, toimenpide: e.target.value })}
                style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", resize: "vertical" }}
              />
            </div>

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
              <button type="submit" className="btn-primary" disabled={saving || !authed}>
                {saving ? <><Loader2 size={14} className="animate-spin" />{t('common.saving')}</> : (editingId ? t('acquisitions.updateAction') : t('acquisitions.addAction'))}
              </button>
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving || !authed}>{t('common.cancel')}</button>
            </div>
          </form>
        )}

        {/* List of existing actions */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem" }}>{t('acquisitions.existingActions')}</h2>
          {actions.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>{t('acquisitions.noActions')}</p>
          ) : (
            <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
              <div className="table-scroll">
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: "0.875rem" }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem" }}>{t('acquisitions.date')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem" }}>{t('acquisitions.action')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", width: "70px" }}>{t('acquisitions.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {actions.map(action => (
                    <tr key={action.toimenpide_nro} style={{ borderBottom: "1px solid var(--border)", background: editingId === action.toimenpide_nro ? "var(--background)" : "transparent" }}>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>{action.pvm || "-"}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top", whiteSpace: "pre-wrap" }}>{action.toimenpide}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                        <div style={{ display: "flex", gap: "0.25rem" }}>
                          <button type="button" hidden={!authed} onClick={() => handleEdit(action)} className="btn-secondary" style={{ padding: "0.25rem" }} title={t('common.edit')}>
                            <Edit2 size={14} />
                          </button>
                          <button type="button" hidden={!authed} onClick={() => handleDelete(action.toimenpide_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title={t('common.delete')}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: "2rem", display: "flex", justifyContent: "flex-start" }}>
        <Link href={`/acquisitions/${id}/identifications`} className="btn-secondary" style={{ textDecoration: "none" }}>{t('acquisitions.identificationLog')}</Link>
      </div>
    </div>
  );
}
