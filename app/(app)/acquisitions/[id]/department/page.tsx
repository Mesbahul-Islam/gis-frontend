"use client";
import { useLanguage } from "@/contexts/LanguageContext";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  X,
  Map,
  Package
} from "lucide-react";
import {
  getHankinta,
  getOsastopaikatByHankintaID,
  createOsastopaikka,
  updateOsastopaikka,
  deleteOsastopaikka,
  getListaOsasto,
  getSijoituspaikatByOsastoNumero,
  createSijoituspaikka,
  updateSijoituspaikka,
  deleteSijoituspaikka,
  getListaStatus,
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { Osastopaikka, ListaOsasto, Sijoituspaikka, ListaStatus } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";
import Modal from "@/components/ui/Modal";

type PlacementFormState = {
  sijoituspvm: string;
  sijoituspaikan_nimi: string;
  kasvin_status: string;
  sijoituspaikan_koordinaatit: string;
  kasvin_huomautuksia: string;
};

const EMPTY_PLACEMENT_FORM: PlacementFormState = {
  sijoituspvm: "",
  sijoituspaikan_nimi: "",
  kasvin_status: "",
  sijoituspaikan_koordinaatit: "",
  kasvin_huomautuksia: "",
};

type FormState = {
  osaston_nimi: string;
  kasvin_huomautuksia: string;
};

const EMPTY_FORM: FormState = {
  osaston_nimi: "",
  kasvin_huomautuksia: "",
};

export default function DepartmentPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [authed, setAuthed] = useState(false);

  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [records, setRecords] = useState<Osastopaikka[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<ListaOsasto[]>([]);
  const [statusOptions, setStatusOptions] = useState<ListaStatus[]>([]);

  // Form panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Osastopaikka | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  // Detail modal state
  const [detailRec, setDetailRec] = useState<Osastopaikka | null>(null);
  const [detailPlacements, setDetailPlacements] = useState<Sijoituspaikka[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Placement form state
  const [placementFormOpen, setPlacementFormOpen] = useState(false);
  const [placementEditing, setPlacementEditing] = useState<Sijoituspaikka | null>(null);
  const [placementForm, setPlacementForm] = useState<PlacementFormState>(EMPTY_PLACEMENT_FORM);

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [acq, opts, statusOpts] = await Promise.all([
        getHankinta(id), 
        getListaOsasto(),
        getListaStatus()
      ]);
      setAcquisitionNumber(acq.hankintanumero ?? "");
      setDepartmentOptions(opts);
      setStatusOptions(statusOpts);

      const [taksoni, items] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getOsastopaikatByHankintaID(id),
      ]);
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (items.status === "fulfilled") setRecords(items.value);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.failedToLoad'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setAuthed(isAuthenticated());
    load();
  }, [load]);

  useEffect(() => {
    if (detailRec) {
      setDetailLoading(true);
      getSijoituspaikatByOsastoNumero(detailRec.osaston_numero)
        .then(setDetailPlacements)
        .catch(console.error)
        .finally(() => setDetailLoading(false));
    } else {
      setDetailPlacements([]);
    }
  }, [detailRec]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(rec: Osastopaikka) {
    setEditing(rec);
    setForm({
      osaston_nimi: rec.osaston_nimi ?? "",
      kasvin_huomautuksia: rec.kasvin_huomautuksia ?? "",
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave() {
    if (!form.osaston_nimi) {
      showToast(t('acquisitions.departmentRequired'), false);
      return;
    }
    setBusy(true);

    // Find department code if available
    const deptOpt = departmentOptions.find(o => o.NIMI === form.osaston_nimi);
    const osaston_koodi = deptOpt?.KOODI || null;

    try {
      if (editing) {
        const updated = await updateOsastopaikka(editing.osaston_numero, {
          hankintaID: id,
          osaston_nimi: form.osaston_nimi,
          osaston_koodi,
          kasvin_huomautuksia: form.kasvin_huomautuksia || null,
          kasvin_status: editing.kasvin_status,
        });
        setRecords((r) => r.map((rec) => rec.osaston_numero === updated.osaston_numero ? updated : rec));
        showToast(t('acquisitions.departmentUpdated'), true);
      } else {
        const created = await createOsastopaikka({
          hankintaID: id,
          osaston_nimi: form.osaston_nimi,
          osaston_koodi,
          kasvin_huomautuksia: form.kasvin_huomautuksia || null,
          kasvin_status: null,
        });
        setRecords((r) => [...r, created]);
        showToast(t('acquisitions.departmentAdded'), true);
      }
      closeForm();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : t('common.saveFailed'), false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(rec: Osastopaikka) {
    if (!confirm(`${t('acquisitions.deleteDepartmentConfirm', { department: rec.osaston_nimi ?? "" })}`)) return;
    setBusy(true);
    try {
      await deleteOsastopaikka(rec.osaston_numero);
      setRecords((r) => r.filter((x) => x.osaston_numero !== rec.osaston_numero));
      showToast(t('acquisitions.departmentDeleted'), true);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Delete failed", false);
    } finally {
      setBusy(false);
    }
  }

  // --- Placement Form Handlers ---
  function openAddPlacement() {
    setPlacementEditing(null);
    setPlacementForm(EMPTY_PLACEMENT_FORM);
    setPlacementFormOpen(true);
  }

  function openEditPlacement(rec: Sijoituspaikka) {
    setPlacementEditing(rec);
    setPlacementForm({
      sijoituspvm: rec.sijoituspvm ? rec.sijoituspvm.substring(0, 10) : "",
      sijoituspaikan_nimi: rec.sijoituspaikan_nimi ?? "",
      kasvin_status: rec.kasvin_status ?? "",
      sijoituspaikan_koordinaatit: rec.sijoituspaikan_koordinaatit ?? "",
      kasvin_huomautuksia: rec.kasvin_huomautuksia ?? "",
    });
    setPlacementFormOpen(true);
  }

  function closePlacementForm() {
    setPlacementFormOpen(false);
    setPlacementEditing(null);
    setPlacementForm(EMPTY_PLACEMENT_FORM);
  }

  async function handleSavePlacement() {
    if (!detailRec) return;
    setBusy(true);

    try {
      if (placementEditing) {
        const updated = await updateSijoituspaikka(placementEditing.sijoituspaikan_nro, {
          osaston_numero: detailRec.osaston_numero,
          sijoituspvm: placementForm.sijoituspvm || null,
          sijoituspaikan_nimi: placementForm.sijoituspaikan_nimi || null,
          kasvin_status: placementForm.kasvin_status || null,
          sijoituspaikan_koordinaatit: placementForm.sijoituspaikan_koordinaatit || null,
          kasvin_huomautuksia: placementForm.kasvin_huomautuksia || null,
          ruutu: placementEditing.ruutu,
          sijoituspaikka_vanhat_tiedot: placementEditing.sijoituspaikka_vanhat_tiedot,
        });
        setDetailPlacements((r) => r.map((rec) => rec.sijoituspaikan_nro === updated.sijoituspaikan_nro ? updated : rec));
        showToast(t('acquisitions.placementUpdated'), true);
      } else {
        const created = await createSijoituspaikka({
          osaston_numero: detailRec.osaston_numero,
          sijoituspvm: placementForm.sijoituspvm || null,
          sijoituspaikan_nimi: placementForm.sijoituspaikan_nimi || null,
          kasvin_status: placementForm.kasvin_status || null,
          sijoituspaikan_koordinaatit: placementForm.sijoituspaikan_koordinaatit || null,
          kasvin_huomautuksia: placementForm.kasvin_huomautuksia || null,
          ruutu: null,
          sijoituspaikka_vanhat_tiedot: null,
        });
        setDetailPlacements((r) => [...r, created]);
        showToast(t('acquisitions.placementAdded'), true);
      }
      closePlacementForm();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : t('common.saveFailed'), false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePlacement(rec: Sijoituspaikka) {
    if (!confirm(`${t('acquisitions.deletePlacementConfirm', { placement: rec.sijoituspaikan_nimi ?? "" })}`)) return;
    setBusy(true);
    try {
      await deleteSijoituspaikka(rec.sijoituspaikan_nro);
      setDetailPlacements((r) => r.filter((x) => x.sijoituspaikan_nro !== rec.sijoituspaikan_nro));
      showToast(t('acquisitions.placementDeleted'), true);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Delete failed", false);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" />{t('common.loading')}</div>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  return (
    <div >
      {/* Page header */}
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
        {authed && (
          <div className="page-header__actions">
            <button className="btn-primary" hidden={!authed} onClick={openAdd} disabled={busy || formOpen || !authed}>
              <Plus size={14} />{t('acquisitions.addDepartment')}</button>
          </div>
        )}
      </div>

      <AcquisitionNav acquisitionId={id} />

      {/* Toast */}
      {toast && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1rem",
            backgroundColor: toast.ok ? "#f0fdf4" : "#fef2f2",
            border: `1px solid ${toast.ok ? "#bbf7d0" : "#fecaca"}`,
            color: toast.ok ? "#166534" : "var(--destructive)",
            fontSize: "0.875rem",
            marginBottom: "1rem",
          }}
        >
          {toast.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{toast.msg}</span>
        </div>
      )}



      {/* Add / Edit form panel */}
      {formOpen && (
        <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid var(--accent)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "0.9375rem", fontWeight: 600 }}>
              {editing ? t('acquisitions.editDepartment') : t('acquisitions.addDepartment')}
            </h2>
            <button className="btn-icon" onClick={closeForm} title={t('common.cancel')}>
              <X size={16} />
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                Department (Osasto) <span style={{ color: "var(--destructive)" }}>*</span>
              </label>
              <select
                value={form.osaston_nimi}
                onChange={(e) => setForm((f) => ({ ...f, osaston_nimi: e.target.value }))}
                style={{ width: "100%", maxWidth: "400px" }}
              >
                <option value=""></option>
                {departmentOptions.map((o) => (
                  <option key={`dept-${o.ID}`} value={o.NIMI ?? ""}>{o.NIMI}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                Plant remarks in department (Kasvin huomautuksia osastolla)
              </label>
              <textarea
                value={form.kasvin_huomautuksia}
                onChange={(e) => setForm((f) => ({ ...f, kasvin_huomautuksia: e.target.value }))}
                rows={4}
                style={{ width: "100%", resize: "vertical" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
            <button className="btn-primary" onClick={handleSave} disabled={busy || !authed}>
              {busy ? <Loader2 size={13} className="animate-spin" /> : null}
              {editing ? t('common.update') : t('common.save')}
            </button>
            <button className="btn-secondary" onClick={closeForm} disabled={busy || !authed}>{t('common.cancel')}</button>
          </div>
        </div>
      )}

      {/* Records table */}
      <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
        <div className="table-scroll overflow-x-auto">
          <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
            <thead>
              <tr>
                <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('acquisitions.department')}</th>
                <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('acquisitions.remarks')}</th>
                <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", width: "140px" }}></th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ color: "var(--muted)", textAlign: "center", padding: "2rem 0.75rem" }}>{t('acquisitions.noDepartments')}</td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.osaston_numero}>
                    <td style={{ fontWeight: 500 }}>{rec.osaston_nimi ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{rec.kasvin_huomautuksia ?? "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
                        <button
                          className="btn-secondary btn-sm"
                          onClick={() => setDetailRec(rec)}
                        >
                          <MapPin size={14} />{t('acquisitions.viewDetails')}</button>
                        {authed && (
                          <>
                            <button
                              className="btn-secondary btn-sm"
                              onClick={() => openEdit(rec)}
                              disabled={busy}
                            >
                              <Pencil size={14} />{t('common.edit')}</button>
                            <button
                              className="btn-destructive btn-sm"
                              hidden={!authed} onClick={() => handleDelete(rec)}
                              disabled={busy}
                            >
                              <Trash2 size={14} />{t('common.delete')}</button>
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
      </div>

      {/* Detail modal */}
      {detailRec && (
        <Modal title={t('acquisitions.departmentDetails')} onClose={() => setDetailRec(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem 1.5rem", margin: 0 }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.department')}</dt>
                <dd style={{ margin: 0, fontSize: "0.875rem" }}>{detailRec.osaston_nimi ?? "—"} {detailRec.osaston_koodi ? `(${detailRec.osaston_koodi})` : ""}</dd>
              </div>
            </dl>

            {detailLoading ? (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted)", padding: "1rem 0" }}>
                <Loader2 size={16} className="animate-spin" />{t('acquisitions.loadingPlacements')}</div>
            ) : placementFormOpen ? (
              <div className="card" style={{ marginTop: "1rem", borderLeft: "3px solid var(--accent)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0, fontSize: "0.9375rem", fontWeight: 600 }}>
                    {placementEditing ? t('acquisitions.editPlacement') : t('acquisitions.addPlacement')}
                  </h3>
                  <button className="btn-icon" onClick={closePlacementForm} title={t('common.cancel')}>
                    <X size={16} />
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
                  <div className="detail-grid">
                    <div>
                      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                        Placement Date (Sijoituspäivä)
                      </label>
                      <input
                        type="date"
                        value={placementForm.sijoituspvm}
                        onChange={(e) => setPlacementForm((f) => ({ ...f, sijoituspvm: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                        Placement Name (Sijoituspaikan nimi)
                      </label>
                      <input
                        type="text"
                        value={placementForm.sijoituspaikan_nimi}
                        onChange={(e) => setPlacementForm((f) => ({ ...f, sijoituspaikan_nimi: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                        Plant Status (Kasvin status)
                      </label>
                      <select
                        value={placementForm.kasvin_status}
                        onChange={(e) => setPlacementForm((f) => ({ ...f, kasvin_status: e.target.value }))}
                      >
                        <option value=""></option>
                        {statusOptions.map((o) => (
                          <option key={`status-${o.ID}`} value={o.NIMI ?? ""}>{o.NIMI}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                        Coordinates (Koordinaatit)
                      </label>
                      <input
                        type="text"
                        value={placementForm.sijoituspaikan_koordinaatit}
                        onChange={(e) => setPlacementForm((f) => ({ ...f, sijoituspaikan_koordinaatit: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                      Plant Notes at Placement (Kasvin huomioita sijoituspaikassa)
                    </label>
                    <textarea
                      value={placementForm.kasvin_huomautuksia}
                      onChange={(e) => setPlacementForm((f) => ({ ...f, kasvin_huomautuksia: e.target.value }))}
                      rows={3}
                      style={{ width: "100%", resize: "vertical" }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                  <button className="btn-primary" onClick={handleSavePlacement} disabled={busy || !authed}>
                    {busy ? <Loader2 size={13} className="animate-spin" /> : null}
                    {placementEditing ? t('common.update') : t('common.save')}
                  </button>
                  <button className="btn-secondary" onClick={closePlacementForm} disabled={busy || !authed}>{t('common.cancel')}</button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>
                  <h3 style={{ margin: 0, fontSize: "0.875rem", fontWeight: 600 }}>{t('acquisitions.placements')}</h3>
                  {authed && (
                    <button className="btn-primary btn-sm" hidden={!authed} onClick={openAddPlacement} disabled={busy || !authed}>
                      <Plus size={14} />{t('acquisitions.addPlacement')}</button>
                  )}
                </div>
                {detailPlacements.length > 0 ? (
                  detailPlacements.map((p) => (
                    <div key={p.sijoituspaikan_nro} style={{ backgroundColor: "var(--background)", borderRadius: "0.5rem", overflow: "hidden" }}>
                      <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem 1.5rem", margin: 0, padding: "1rem" }}>
                        <div>
                          <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.placementDate')}</dt>
                          <dd style={{ margin: 0, fontSize: "0.875rem" }}>{p.sijoituspvm ? new Date(p.sijoituspvm).toLocaleDateString() : "—"}</dd>
                        </div>
                        <div>
                          <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.placementName')}</dt>
                          <dd style={{ margin: 0, fontSize: "0.875rem", fontWeight: 500 }}>{p.sijoituspaikan_nimi ?? "—"}</dd>
                        </div>
                        <div>
                          <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.plantStatus')}</dt>
                          <dd style={{ margin: 0, fontSize: "0.875rem" }}>{p.kasvin_status ?? detailRec.kasvin_status ?? "—"}</dd>
                        </div>
                        <div>
                          <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.coords')}</dt>
                          <dd style={{ margin: 0, fontSize: "0.875rem" }}>{p.sijoituspaikan_koordinaatit ?? "—"}</dd>
                        </div>
                        <div style={{ gridColumn: "1 / -1" }}>
                          <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{t('acquisitions.plantNotes')}</dt>
                          <dd style={{ margin: 0, fontSize: "0.875rem", whiteSpace: "pre-wrap" }}>{p.kasvin_huomautuksia ?? "—"}</dd>
                        </div>
                      </dl>
                      {authed && (
                        <div style={{ display: "flex", gap: "0.5rem", padding: "0.75rem 1rem", borderTop: "1px solid var(--border)", backgroundColor: "var(--surface)" }}>
                          <button className="btn-secondary btn-sm" hidden={!authed} onClick={() => openEditPlacement(p)} disabled={busy || !authed}>
                            <Pencil size={14} />{t('common.edit')}</button>
                          <Link href={`/acquisitions/${detailRec.hankintaID}/department/${p.sijoituspaikan_nro}/tarkastusmerkinta`} className="btn-secondary btn-sm" hidden={!authed}>
                            Inspections
                          </Link>
                          <button className="btn-destructive btn-sm" hidden={!authed} onClick={() => handleDeletePlacement(p)} disabled={busy || !authed}>
                            <Trash2 size={14} />{t('common.delete')}</button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--muted)" }}>{t('acquisitions.noPlacements')}</p>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
