"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Loader2, Pencil, Trash2, Plus, MapPin, X } from "lucide-react";
import type { Osastopaikka, Sijoituspaikka, SijoituspaikkaCreate, ListaStatus } from "@/lib/types";
import {
  getSijoituspaikatByOsastoNumero,
  createSijoituspaikka,
  updateSijoituspaikka,
  deleteSijoituspaikka,
} from "@/lib/api/acquisitions";

interface Props {
  department: Osastopaikka;
  authed: boolean;
  statusOptions: ListaStatus[];
  onEditDept: () => void;
  onDeleteDept: () => void;
  busy: boolean;
}

const EMPTY_PLACEMENT_FORM: Partial<SijoituspaikkaCreate> = {
  sijoituspvm: "",
  sijoituspaikan_nimi: "",
  kasvin_status: "",
  sijoituspaikan_koordinaatit: "",
  kasvin_huomautuksia: "",
};

export default function DepartmentCard({ department, authed, statusOptions, onEditDept, onDeleteDept, busy }: Props) {
  const { t } = useLanguage();
  const [placements, setPlacements] = useState<Sijoituspaikka[]>([]);
  const [loading, setLoading] = useState(true);

  // Placement form state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Sijoituspaikka | null>(null);
  const [formBusy, setFormBusy] = useState(false);
  const [form, setForm] = useState<Partial<SijoituspaikkaCreate>>(EMPTY_PLACEMENT_FORM);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getSijoituspaikatByOsastoNumero(department.osaston_numero)
      .then(data => {
        if (mounted) setPlacements(data);
      })
      .catch(console.error)
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, [department.osaston_numero]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_PLACEMENT_FORM);
    setFormOpen(true);
  }

  function openEdit(p: Sijoituspaikka) {
    setEditing(p);
    setForm({
      sijoituspvm: p.sijoituspvm ? p.sijoituspvm.substring(0, 10) : "",
      sijoituspaikan_nimi: p.sijoituspaikan_nimi ?? "",
      kasvin_status: p.kasvin_status ?? "",
      sijoituspaikan_koordinaatit: p.sijoituspaikan_koordinaatit ?? "",
      kasvin_huomautuksia: p.kasvin_huomautuksia ?? "",
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_PLACEMENT_FORM);
  }

  async function handleSave() {
    setFormBusy(true);
    try {
      const payload: SijoituspaikkaCreate = {
        osaston_numero: department.osaston_numero,
        sijoituspvm: form.sijoituspvm || null,
        ruutu: null,
        sijoituspaikan_nimi: form.sijoituspaikan_nimi || null,
        kasvin_status: form.kasvin_status || null,
        sijoituspaikan_koordinaatit: form.sijoituspaikan_koordinaatit || null,
        sijoituspaikka_vanhat_tiedot: null,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
      };

      if (editing) {
        const updated = await updateSijoituspaikka(editing.sijoituspaikan_nro, payload);
        setPlacements(prev => prev.map(p => p.sijoituspaikan_nro === updated.sijoituspaikan_nro ? updated : p));
      } else {
        const created = await createSijoituspaikka(payload);
        setPlacements(prev => [...prev, created]);
      }
      closeForm();
    } catch (err: any) {
      alert(err.message || "Failed to save placement");
    } finally {
      setFormBusy(false);
    }
  }

  async function handleDeletePlacement(p: Sijoituspaikka) {
    if (!confirm("Are you sure you want to delete this placement?")) return;
    setFormBusy(true);
    try {
      await deleteSijoituspaikka(p.sijoituspaikan_nro);
      setPlacements(prev => prev.filter(x => x.sijoituspaikan_nro !== p.sijoituspaikan_nro));
    } catch (err: any) {
      alert(err.message || "Delete failed");
    } finally {
      setFormBusy(false);
    }
  }

  return (
    <div className="card mb-6 overflow-hidden">
      <div className="p-4 border-b bg-gray-50 flex justify-between items-start">
        <div>
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.department')}</div>
          <h3 className="text-lg font-semibold m-0">
            {department.osaston_nimi ?? "—"} {department.osaston_koodi ? `(${department.osaston_koodi})` : ""}
          </h3>
          {department.kasvin_huomautuksia && (
            <p className="text-sm text-gray-600 mt-1">{department.kasvin_huomautuksia}</p>
          )}
        </div>
        {authed && (
          <div className="flex gap-2">
            <button className="btn-secondary btn-sm" onClick={onEditDept} disabled={busy}>
              <Pencil size={14} /> {t('common.edit')}
            </button>
            <button className="btn-destructive btn-sm" onClick={onDeleteDept} disabled={busy}>
              <Trash2 size={14} /> {t('common.delete')}
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-4">
            <Loader2 size={16} className="animate-spin" /> {t('acquisitions.loadingPlacements')}
          </div>
        ) : formOpen ? (
          <div className="bg-white border rounded-lg p-4 shadow-sm mb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-semibold m-0">
                {editing ? t('acquisitions.editPlacement') : t('acquisitions.addPlacement')}
              </h3>
              <button className="btn-icon" onClick={closeForm}>
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Placement Date (Sijoituspäivä)</label>
                <input
                  type="date"
                  className="w-full p-2 border rounded"
                  value={form.sijoituspvm || ""}
                  onChange={(e) => setForm({ ...form, sijoituspvm: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Placement Name (Sijoituspaikan nimi)</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded"
                  value={form.sijoituspaikan_nimi || ""}
                  onChange={(e) => setForm({ ...form, sijoituspaikan_nimi: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Plant Status (Kasvin status)</label>
                <select
                  className="w-full p-2 border rounded"
                  value={form.kasvin_status || ""}
                  onChange={(e) => setForm({ ...form, kasvin_status: e.target.value })}
                >
                  <option value=""></option>
                  {statusOptions.map((o) => (
                    <option key={`status-${o.ID}`} value={o.NIMI ?? ""}>{o.NIMI}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Coordinates (Koordinaatit)</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded"
                  value={form.sijoituspaikan_koordinaatit || ""}
                  onChange={(e) => setForm({ ...form, sijoituspaikan_koordinaatit: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Plant Notes at Placement (Kasvin huomioita sijoituspaikassa)</label>
                <textarea
                  className="w-full p-2 border rounded"
                  rows={3}
                  value={form.kasvin_huomautuksia || ""}
                  onChange={(e) => setForm({ ...form, kasvin_huomautuksia: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button className="btn-primary" onClick={handleSave} disabled={formBusy}>
                {formBusy ? <Loader2 size={13} className="animate-spin" /> : null}
                {editing ? t('common.update') : t('common.save')}
              </button>
              <button className="btn-secondary" onClick={closeForm} disabled={formBusy}>{t('common.cancel')}</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-sm font-semibold m-0">{t('acquisitions.placements')}</h3>
              {authed && (
                <button className="btn-primary btn-sm" onClick={openAdd} disabled={busy}>
                  <Plus size={14} /> {t('acquisitions.addPlacement')}
                </button>
              )}
            </div>
            
            {placements.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {placements.map((p) => (
                  <div key={p.sijoituspaikan_nro} className="bg-gray-50 border rounded-lg overflow-hidden">
                    <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 m-0 p-4">
                      <div>
                        <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.placementDate')}</dt>
                        <dd className="m-0 text-sm">{p.sijoituspvm ? new Date(p.sijoituspvm).toLocaleDateString() : "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.placementName')}</dt>
                        <dd className="m-0 text-sm font-medium">{p.sijoituspaikan_nimi ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.plantStatus')}</dt>
                        <dd className="m-0 text-sm">{p.kasvin_status ?? department.kasvin_status ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.coords')}</dt>
                        <dd className="m-0 text-sm">{p.sijoituspaikan_koordinaatit ?? "—"}</dd>
                      </div>
                      <div className="col-span-2 md:col-span-4">
                        <dt className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t('acquisitions.plantNotes')}</dt>
                        <dd className="m-0 text-sm whitespace-pre-wrap">{p.kasvin_huomautuksia ?? "—"}</dd>
                      </div>
                    </dl>
                    {authed && (
                      <div className="flex gap-2 p-3 border-t bg-white">
                        <button className="btn-secondary btn-sm" onClick={() => openEdit(p)}>
                          <Pencil size={14} /> {t('common.edit')}
                        </button>
                        <Link href={`/acquisitions/${department.hankintaID}/department/${p.sijoituspaikan_nro}/tarkastusmerkinta`} className="btn-secondary btn-sm">
                          <MapPin size={14} /> Inspections (Tarkastusmerkinnät)
                        </Link>
                        <button className="btn-destructive btn-sm" onClick={() => handleDeletePlacement(p)} disabled={formBusy}>
                          <Trash2 size={14} /> {t('common.delete')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground italic text-center py-4 bg-gray-50 rounded border border-dashed">
                No placements found in this department.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
