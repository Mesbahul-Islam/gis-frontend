"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Loader2, ArrowLeft, Edit2, Trash2, Plus, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import AcquisitionNav from "@/components/ui/AcquisitionNav";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Modal from "@/components/ui/Modal";
import { getHankinta, getOsastopaikatByHankintaID, getSijoituspaikatByOsastoNumero } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { getTarkastusmerkinnatBySijoituspaikka, createTarkastusmerkinta, updateTarkastusmerkinta, deleteTarkastusmerkinta } from "@/lib/api/tarkastusmerkinta";
import { isAuthenticated } from "@/lib/api/client";
import type { Tarkastusmerkinta, TarkastusmerkintaCreate, Sijoituspaikka } from "@/lib/types";

type EnhancedInspection = Tarkastusmerkinta & {
  sijoituspaikkaName?: string;
};

const EMPTY_FORM = {
  sijoituspaikan_nro: 0,
  tarkastuspvm: "",
  elavia_yksiloita: "",
  menestymista_koskevat_havainnot: "",
  tarkastaja: "",
  kasvin_huomautuksia: "",
  uus_tarkastuspvm: "",
};

export default function InspectionsAcquisitionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useLanguage();
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [acquisitionNumber, setAcquisitionNumber] = useState<string>("");
  const [taxonName, setTaxonName] = useState<string>("");
  
  const [records, setRecords] = useState<EnhancedInspection[]>([]);
  const [placements, setPlacements] = useState<Sijoituspaikka[]>([]);

  // CRUD state
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const acq = await getHankinta(Number(id));
      setAcquisitionNumber(acq.hankintanumero || id);
      
      if (acq.taksonin_nro) {
        const taksoni = await getTaksoni(acq.taksonin_nro);
        setTaxonName(taksoni.tieteellinen_nimi || "");
      }

      // Fetch all departments for this acquisition
      const depts = await getOsastopaikatByHankintaID(Number(id));
      
      // Fetch all placements for these departments
      const allPlacements: Sijoituspaikka[] = [];
      for (const d of depts) {
        const p = await getSijoituspaikatByOsastoNumero(d.osaston_numero);
        allPlacements.push(...p);
      }
      setPlacements(allPlacements);

      // Fetch all inspections for these placements
      const allInspections: EnhancedInspection[] = [];
      for (const p of allPlacements) {
        const insps = await getTarkastusmerkinnatBySijoituspaikka(p.sijoituspaikan_nro);
        for (const insp of insps) {
          allInspections.push({
            ...insp,
            sijoituspaikkaName: p.sijoituspaikan_nimi || `Placement ${p.sijoituspaikan_nro}`
          });
        }
      }
      
      // Sort by latest first
      allInspections.sort((a, b) => {
        const da = a.tarkastuspvm ? new Date(a.tarkastuspvm).getTime() : 0;
        const db = b.tarkastuspvm ? new Date(b.tarkastuspvm).getTime() : 0;
        return db - da;
      });

      setRecords(allInspections);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("common.failedToLoad"));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    setAuthed(isAuthenticated());
    load();
  }, [load]);

  const formatDate = (isoStr: string | null) => {
    if (!isoStr) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
      const [y, m, d] = isoStr.split("-");
      return `${d}.${m}.${y}`;
    }
    return isoStr;
  };

  const toInputDate = (dateStr?: string | null) => {
    if (!dateStr) return "";
    // If it's dd.mm.yyyy or dd/mm/yyyy
    if (/^\d{2}[./]\d{2}[./]\d{4}$/.test(dateStr)) {
      const parts = dateStr.split(/[./]/);
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    // If it's yyyy-mm-dd (time stripped if present)
    if (dateStr.includes("-")) {
      return dateStr.split("T")[0];
    }
    return dateStr;
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sijoituspaikan_nro: placements.length > 0 ? placements[0].sijoituspaikan_nro : 0,
      tarkastuspvm: new Date().toISOString().split('T')[0].split('-').reverse().join('/'),
    });
    setFormOpen(true);
    setError(null);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  };

  const handleEdit = (action: EnhancedInspection) => {
    setEditingId(action.tarkastusnro);
    setForm({
      sijoituspaikan_nro: action.sijoituspaikan_nro || 0,
      tarkastuspvm: action.tarkastuspvm || "",
      elavia_yksiloita: action.elavia_yksiloita || "",
      menestymista_koskevat_havainnot: action.menestymista_koskevat_havainnot || "",
      tarkastaja: action.tarkastaja || "",
      kasvin_huomautuksia: action.kasvin_huomautuksia || "",
      uus_tarkastuspvm: action.uus_tarkastuspvm || "",
    });
    setFormOpen(true);
    setError(null);
  };

  const handleDelete = async (tarkastusnro: number) => {
    if (!confirm("Are you sure you want to delete this inspection?")) return;
    try {
      await deleteTarkastusmerkinta(tarkastusnro);
      await load();
    } catch (err: any) {
      alert("Error: " + (err.detail || err.message));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.sijoituspaikan_nro) {
      setError("Please select a placement");
      return;
    }
    setSaving(true);
    setError(null);

    try {
      const payload: TarkastusmerkintaCreate = {
        sijoituspaikan_nro: form.sijoituspaikan_nro,
        tarkastuspvm: form.tarkastuspvm || null,
        elavia_yksiloita: form.elavia_yksiloita || null,
        menestymista_koskevat_havainnot: form.menestymista_koskevat_havainnot || null,
        tarkastaja: form.tarkastaja || null,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
        uus_tarkastuspvm: form.uus_tarkastuspvm || null,
      };

      if (editingId) {
        await updateTarkastusmerkinta(editingId, payload);
      } else {
        await createTarkastusmerkinta(payload);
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

  return (
    <div className="bg-gray-50 p-6 h-full !rounded-3xl">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>Inspections</h1>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" hidden={!authed} onClick={openAdd} disabled={saving || formOpen || !authed || placements.length === 0}>
            <Plus size={14} /> Add Inspection
          </button>
        </div>
      </div>
      <AcquisitionNav acquisitionId={id} />

      {error && !formOpen && <ErrorMessage message={error} />}
      {placements.length === 0 && !loading && (
        <div className="mb-4 text-sm text-amber-700 bg-amber-50 p-3 rounded-md border border-amber-200">
          Cannot add inspections because there are no placements recorded for this acquisition. Add a department and placement first.
        </div>
      )}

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

      {formOpen && (
        <Modal title={editingId ? "Edit Inspection" : "Add New Inspection"} onClose={closeForm} maxWidth="600px">
          {error && <ErrorMessage message={error} />}
          <form onSubmit={handleSubmit} className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Placement <span className="text-red-500">*</span></label>
                <select
                  className="w-full p-2 border rounded-md text-sm"
                  value={form.sijoituspaikan_nro}
                  onChange={e => setForm({ ...form, sijoituspaikan_nro: Number(e.target.value) })}
                  required
                >
                  <option value={0} disabled>Select a placement</option>
                  {placements.map(p => (
                    <option key={p.sijoituspaikan_nro} value={p.sijoituspaikan_nro}>{p.sijoituspaikan_nimi}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Inspection Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  className="w-full p-2 border rounded-md text-sm"
                  value={toInputDate(form.tarkastuspvm)}
                  onChange={e => {
                    const val = e.target.value;
                    if (val) {
                      const [y, m, d] = val.split("-");
                      setForm({ ...form, tarkastuspvm: `${d}/${m}/${y}` });
                    } else {
                      setForm({ ...form, tarkastuspvm: "" });
                    }
                  }}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Living Individuals</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  value={form.elavia_yksiloita}
                  onChange={e => setForm({ ...form, elavia_yksiloita: e.target.value })}
                  placeholder="e.g. 5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Inspector</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  value={form.tarkastaja}
                  onChange={e => setForm({ ...form, tarkastaja: e.target.value })}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold mb-1">Observations on Success</label>
              <textarea
                rows={3}
                className="w-full p-2 border rounded-md text-sm resize-y"
                value={form.menestymista_koskevat_havainnot}
                onChange={e => setForm({ ...form, menestymista_koskevat_havainnot: e.target.value })}
              />
            </div>

            <div className="mb-6">
              <label className="block text-xs font-semibold mb-1">Remarks</label>
              <textarea
                rows={2}
                className="w-full p-2 border rounded-md text-sm resize-y"
                value={form.kasvin_huomautuksia}
                onChange={e => setForm({ ...form, kasvin_huomautuksia: e.target.value })}
              />
            </div>

            <div className="flex gap-2 justify-end border-t pt-4">
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving}>{t('common.cancel')}</button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <><Loader2 size={14} className="animate-spin" />{t('common.saving')}</> : (editingId ? "Update" : "Add")}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem", marginTop: "1rem" }}>
        
        {/* List of existing inspections */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Inspection Records</h2>
          </div>
          {records.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>No inspection records found for this acquisition.</p>
          ) : (
            <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
              <div className="table-scroll">
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: "0.875rem" }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Date</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Placement</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Inspector</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Alive Count</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Success</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", textAlign: "left" }}>Notes</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", padding: "0.5rem", width: "70px" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(rec => (
                    <tr key={rec.tarkastusnro} style={{ borderBottom: "1px solid var(--border)", background: editingId === rec.tarkastusnro ? "var(--background)" : "transparent" }}>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>{formatDate(rec.tarkastuspvm)}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top", fontWeight: 500 }}>{rec.sijoituspaikkaName}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>{rec.tarkastaja || "—"}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>{rec.elavia_yksiloita || "—"}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>{rec.menestymista_koskevat_havainnot || "—"}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top", whiteSpace: "pre-wrap" }}>{rec.kasvin_huomautuksia || "—"}</td>
                      <td style={{ padding: "0.5rem", verticalAlign: "top" }}>
                        <div style={{ display: "flex", gap: "0.25rem" }}>
                          <button type="button" hidden={!authed} onClick={() => handleEdit(rec)} className="btn-secondary" style={{ padding: "0.25rem" }} title={t('common.edit')}>
                            <Edit2 size={14} />
                          </button>
                          <button type="button" hidden={!authed} onClick={() => handleDelete(rec.tarkastusnro)} className="btn-destructive" style={{ padding: "0.25rem" }} title={t('common.delete')}>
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
        <Link href={`/acquisitions/${id}/samples`} className="btn-secondary" style={{ textDecoration: "none" }}>{t('acquisitions.tabs.samples')}</Link>
      </div>
    </div>
  );
}
