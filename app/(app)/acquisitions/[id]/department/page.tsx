"use client";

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
  Map
} from "lucide-react";
import {
  getHankinta,
  getOsastopaikatByHankintaID,
  createOsastopaikka,
  updateOsastopaikka,
  deleteOsastopaikka,
  getListaOsasto,
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { Osastopaikka, ListaOsasto } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";

type FormState = {
  osaston_nimi: string;
  kasvin_huomautuksia: string;
};

const EMPTY_FORM: FormState = {
  osaston_nimi: "",
  kasvin_huomautuksia: "",
};

export default function DepartmentPage() {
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

  // Form panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Osastopaikka | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [acq, opts] = await Promise.all([getHankinta(id), getListaOsasto()]);
      setAcquisitionNumber(acq.hankintanumero ?? "");
      setDepartmentOptions(opts);

      const [taksoni, items] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getOsastopaikatByHankintaID(id),
      ]);
      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (items.status === "fulfilled") setRecords(items.value);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load");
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
      showToast("Department (Osasto) is required", false);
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
        });
        setRecords((r) => r.map((rec) => rec.osaston_numero === updated.osaston_numero ? updated : rec));
        showToast("Department updated", true);
      } else {
        const created = await createOsastopaikka({
          hankintaID: id,
          osaston_nimi: form.osaston_nimi,
          osaston_koodi,
          kasvin_huomautuksia: form.kasvin_huomautuksia || null,
        });
        setRecords((r) => [...r, created]);
        showToast("Department added", true);
      }
      closeForm();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Save failed", false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(rec: Osastopaikka) {
    if (!confirm(`Delete department "${rec.osaston_nimi ?? "this department"}"?`)) return;
    setBusy(true);
    try {
      await deleteOsastopaikka(rec.osaston_numero);
      setRecords((r) => r.filter((x) => x.osaston_numero !== rec.osaston_numero));
      showToast("Department deleted", true);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Delete failed", false);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <div className="page-header__title">
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <Map size={20} color="var(--accent)" />
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>
            Department (Osasto)
          </h1>
        </div>
        {authed && (
          <div className="page-header__actions">
            <button className="btn-primary" onClick={openAdd} disabled={busy || formOpen}>
              <Plus size={14} /> Add department
            </button>
          </div>
        )}
      </div>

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

      {/* Context info */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem 1.5rem" }}>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>Taxon</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem", fontStyle: "italic" }}>{taxonName || "—"}</dd>
          </div>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>Acquisition number</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem" }}>{acquisitionNumber || "—"}</dd>
          </div>
        </dl>
      </div>

      {/* Add / Edit form panel */}
      {formOpen && (
        <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid var(--accent)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "0.9375rem", fontWeight: 600 }}>
              {editing ? "Edit department" : "Add department"}
            </h2>
            <button className="btn-icon" onClick={closeForm} title="Cancel">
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
            <button className="btn-primary" onClick={handleSave} disabled={busy}>
              {busy ? <Loader2 size={13} className="animate-spin" /> : null}
              {editing ? "Update" : "Save"}
            </button>
            <button className="btn-secondary" onClick={closeForm} disabled={busy}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Records table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Remarks</th>
                <th style={{ width: "140px" }}></th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ color: "var(--muted)", textAlign: "center", padding: "2rem 0.75rem" }}>
                    No departments recorded yet.
                  </td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.osaston_numero}>
                    <td style={{ fontWeight: 500 }}>{rec.osaston_nimi ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{rec.kasvin_huomautuksia ?? "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
                        <Link 
                          href={`/acquisitions/${id}/department/${rec.osaston_numero}/placement`}
                          className="btn-secondary btn-sm"
                        >
                          <MapPin size={14} /> View Details
                        </Link>
                        {authed && (
                          <>
                            <button
                              className="btn-secondary btn-sm"
                              onClick={() => openEdit(rec)}
                              disabled={busy}
                            >
                              <Pencil size={14} /> Edit
                            </button>
                            <button
                              className="btn-destructive btn-sm"
                              onClick={() => handleDelete(rec)}
                              disabled={busy}
                            >
                              <Trash2 size={14} /> Delete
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
      </div>
    </div>
  );
}
