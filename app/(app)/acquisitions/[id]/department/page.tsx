"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import DepartmentCard from "./DepartmentCard";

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
      
  // Placement form state
      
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

      {/* Department Cards */}
      <div className="flex flex-col gap-6">
        {records.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground bg-gray-50 rounded-lg border border-dashed">
            {t('acquisitions.noDepartments')}
          </div>
        ) : (
          records.map((rec) => (
            <DepartmentCard
              key={rec.osaston_numero}
              department={rec}
              authed={authed}
              statusOptions={statusOptions}
              onEditDept={() => openEdit(rec)}
              onDeleteDept={() => handleDelete(rec)}
              busy={busy}
            />
          ))
        )}
      </div>
    </div>
  );
}
