"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { ChevronDown, ChevronRight, Loader2, Pencil, Trash2, Plus, ClipboardList } from "lucide-react";
import type { Osastopaikka, Sijoituspaikka, SijoituspaikkaCreate, ListaStatus } from "@/lib/types";
import {
  getSijoituspaikatByOsastoNumero,
  createSijoituspaikka,
  updateSijoituspaikka,
  deleteSijoituspaikka,
  getListaStatus,
} from "@/lib/api/acquisitions";

import { useParams } from "next/navigation";

interface Props {
  department: Osastopaikka;
  authed: boolean;
  onEdit: (rec: Osastopaikka) => void;
  onDelete: (rec: Osastopaikka) => void;
  busy: boolean;
}

export default function DepartmentRow({ department, authed, onEdit, onDelete, busy }: Props) {
  const { t } = useLanguage();
  const { id } = useParams();
  const [expanded, setExpanded] = useState(false);
  const [placements, setPlacements] = useState<Sijoituspaikka[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusOptions, setStatusOptions] = useState<ListaStatus[]>([]);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Sijoituspaikka | null>(null);
  const [formBusy, setFormBusy] = useState(false);

  // Fields
  const [form, setForm] = useState<Partial<SijoituspaikkaCreate>>({});

  useEffect(() => {
    if (expanded && placements.length === 0) {
      loadPlacements();
      getListaStatus().then(setStatusOptions).catch(console.error);
    }
  }, [expanded]);

  async function loadPlacements() {
    setLoading(true);
    try {
      const data = await getSijoituspaikatByOsastoNumero(department.osaston_numero);
      setPlacements(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({});
    setShowForm(true);
  }

  function openEdit(p: Sijoituspaikka) {
    setEditing(p);
    setForm({
      sijoituspvm: p.sijoituspvm,
      ruutu: p.ruutu,
      sijoituspaikan_nimi: p.sijoituspaikan_nimi,
      kasvin_status: p.kasvin_status,
      sijoituspaikan_koordinaatit: p.sijoituspaikan_koordinaatit,
      sijoituspaikka_vanhat_tiedot: p.sijoituspaikka_vanhat_tiedot,
      kasvin_huomautuksia: p.kasvin_huomautuksia,
    });
    setShowForm(true);
  }

  async function savePlacement() {
    setFormBusy(true);
    try {
      const payload: SijoituspaikkaCreate = {
        osaston_numero: department.osaston_numero,
        sijoituspvm: form.sijoituspvm || null,
        ruutu: form.ruutu || null,
        sijoituspaikan_nimi: form.sijoituspaikan_nimi || null,
        kasvin_status: form.kasvin_status || null,
        sijoituspaikan_koordinaatit: form.sijoituspaikan_koordinaatit || null,
        sijoituspaikka_vanhat_tiedot: form.sijoituspaikka_vanhat_tiedot || null,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
      };

      if (editing) {
        const updated = await updateSijoituspaikka(editing.sijoituspaikan_nro, payload);
        setPlacements(prev => prev.map(p => p.sijoituspaikan_nro === updated.sijoituspaikan_nro ? updated : p));
      } else {
        const created = await createSijoituspaikka(payload);
        setPlacements(prev => [...prev, created]);
      }
      setShowForm(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setFormBusy(false);
    }
  }

  async function removePlacement(id: number) {
    if (!confirm("Delete placement?")) return;
    try {
      await deleteSijoituspaikka(id);
      setPlacements(prev => prev.filter(p => p.sijoituspaikan_nro !== id));
    } catch (e) {
      alert("Delete failed");
    }
  }

  return (
    <>
      <tr>
        <td style={{ fontWeight: 500 }}>{department.osaston_nimi ?? "—"}</td>
        <td style={{ color: "var(--muted)" }}>{department.kasvin_huomautuksia ?? "—"}</td>
        <td>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
            <button
              className="btn-secondary btn-sm"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />} Placements
            </button>
            {authed && (
              <>
                <button
                  className="btn-secondary btn-sm"
                  onClick={() => onEdit(department)}
                  disabled={busy}
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  className="btn-destructive btn-sm"
                  onClick={() => onDelete(department)}
                  disabled={busy}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </>
            )}
          </div>
        </td>
      </tr>

      {expanded && (
        <tr>
          <td colSpan={3} style={{ padding: 0, backgroundColor: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
            <div style={{ padding: "1rem", borderLeft: "4px solid var(--accent)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h4 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600 }}>{t('acquisitions.placementsFor')} {department.osaston_nimi}</h4>
                {authed && !showForm && (
                  <button className="btn-primary btn-sm" onClick={openCreate}>
                    <Plus size={14} />{t('acquisitions.addPlacement')}</button>
                )}
              </div>

              {loading ? (
                <div style={{ padding: "1rem", textAlign: "center", color: "var(--muted)" }}>
                  <Loader2 size={16} className="animate-spin" />
                </div>
              ) : showForm ? (
                <div style={{ backgroundColor: "var(--background)", padding: "1rem", borderRadius: "0.25rem", border: "1px solid var(--border)" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                    <div>
                      <label className="form-label">{t('acquisitions.placementNameReq')}</label>
                      <input
                        className="form-input"
                        value={form.sijoituspaikan_nimi || ""}
                        onChange={e => setForm({...form, sijoituspaikan_nimi: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="form-label">Plant Status</label>
                      <select
                        className="form-input"
                        value={form.kasvin_status || ""}
                        onChange={e => setForm({...form, kasvin_status: e.target.value})}
                      >
                        <option value="">{t('acquisitions.none')}</option>
                        {statusOptions.map(opt => (
                          <option key={opt.ID} value={opt.NIMI || ""}>{opt.NIMI}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Placement Date</label>
                      <input
                        type="date"
                        className="form-input"
                        value={form.sijoituspvm || ""}
                        onChange={e => setForm({...form, sijoituspvm: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="form-label">{t('acquisitions.gridRuutu')}</label>
                      <input
                        className="form-input"
                        value={form.ruutu || ""}
                        onChange={e => setForm({...form, ruutu: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="form-label">Coordinates</label>
                      <input
                        className="form-input"
                        value={form.sijoituspaikan_koordinaatit || ""}
                        onChange={e => setForm({...form, sijoituspaikan_koordinaatit: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="form-label">{t('acquisitions.oldInformation')}</label>
                      <input
                        className="form-input"
                        value={form.sijoituspaikka_vanhat_tiedot || ""}
                        onChange={e => setForm({...form, sijoituspaikka_vanhat_tiedot: e.target.value})}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: "1rem" }}>
                    <label className="form-label">Notes at placement</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      value={form.kasvin_huomautuksia || ""}
                      onChange={e => setForm({...form, kasvin_huomautuksia: e.target.value})}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                    <button className="btn-secondary" onClick={() => setShowForm(false)} disabled={formBusy}>{t("common.cancel")}</button>
                    <button className="btn-primary" onClick={savePlacement} disabled={formBusy || !form.sijoituspaikan_nimi}>
                      {formBusy ? <Loader2 size={14} className="animate-spin" /> : t('acquisitions.savePlacement')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="table-scroll">
                  <table style={{ margin: 0, fontSize: "0.875rem" }}>
                    <thead>
                      <tr>
                        <th>{t('acquisitions.nameSimple')}</th>
                        <th>{t('acquisitions.status')}</th>
                        <th>Date</th>
                        <th>{t('acquisitions.grid')}</th>
                        <th style={{ width: "100px" }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {placements.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ color: "var(--muted)", textAlign: "center", padding: "1rem" }}>{t('acquisitions.noPlacementsRecorded')}</td>
                        </tr>
                      ) : (
                        placements.map(p => (
                          <tr key={p.sijoituspaikan_nro}>
                            <td style={{ fontWeight: 500 }}>{p.sijoituspaikan_nimi}</td>
                            <td>
                              {p.kasvin_status ? (
                                <span style={{ padding: "0.125rem 0.375rem", backgroundColor: "var(--accent)", color: "white", borderRadius: "99px", fontSize: "0.75rem", fontWeight: 600 }}>
                                  {p.kasvin_status}
                                </span>
                              ) : "—"}
                            </td>
                            <td>{p.sijoituspvm || "—"}</td>
                            <td>{p.ruutu || "—"}</td>
                            <td>
                              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                <Link
                                  href={`/acquisitions/${id}/department/${p.sijoituspaikan_nro}/tarkastusmerkinta`}
                                  className="btn-primary btn-sm"
                                >
                                  <ClipboardList size={13} /> Inspections
                                </Link>
                                {authed && (
                                  <>
                                    <button className="btn-secondary btn-sm" onClick={() => openEdit(p)}>
                                      {t('common.edit')}
                                    </button>
                                    <button className="btn-destructive btn-sm" onClick={() => removePlacement(p.sijoituspaikan_nro)}>
                                      <Trash2 size={12} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
