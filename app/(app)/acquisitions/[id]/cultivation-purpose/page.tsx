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
  Leaf,
  X,
} from "lucide-react";
import {
  getHankinta,
  getCultivationPurposesByHankintaID,
  createCultivationPurpose,
  updateCultivationPurpose,
  deleteCultivationPurpose,
  getListaViljelynTarkoitus,
} from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { isAuthenticated } from "@/lib/api/client";
import type { PuutarhassaViljelynTarkoitus } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";

type FormState = {
  puutarhassa_viljelyn_tarkoitus: string;
  puutarhassa_viljelyn_tarkenne: string;
};

const EMPTY_FORM: FormState = {
  puutarhassa_viljelyn_tarkoitus: "",
  puutarhassa_viljelyn_tarkenne: "",
};

export default function CultivationPurposePage() {
  const params = useParams();
  const id = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [authed, setAuthed] = useState(false);

  const [taxonName, setTaxonName] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [records, setRecords] = useState<PuutarhassaViljelynTarkoitus[]>([]);
  const [purposeOptions, setPurposeOptions] = useState<{ ID: number; NIMI: string | null }[]>([]);

  // Form panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PuutarhassaViljelynTarkoitus | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [acq, opts] = await Promise.all([getHankinta(id), getListaViljelynTarkoitus()]);
      setAcquisitionNumber(acq.hankintanumero ?? "");
      setPurposeOptions(opts);

      const [taksoni, items] = await Promise.allSettled([
        getTaksoni(acq.taksonin_nro),
        getCultivationPurposesByHankintaID(id),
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

  function openEdit(rec: PuutarhassaViljelynTarkoitus) {
    setEditing(rec);
    setForm({
      puutarhassa_viljelyn_tarkoitus: rec.puutarhassa_viljelyn_tarkoitus ?? "",
      puutarhassa_viljelyn_tarkenne: rec.puutarhassa_viljelyn_tarkenne ?? "",
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave() {
    if (!form.puutarhassa_viljelyn_tarkoitus) {
      showToast("Purpose is required", false);
      return;
    }
    setBusy(true);
    try {
      if (editing) {
        const updated = await updateCultivationPurpose(editing.viljely_nro, {
          hankintaID: id,
          puutarhassa_viljelyn_tarkoitus: form.puutarhassa_viljelyn_tarkoitus || null,
          puutarhassa_viljelyn_tarkenne: form.puutarhassa_viljelyn_tarkenne || null,
          viljely_nro: editing.viljely_nro,
        });
        setRecords((r) => r.map((rec) => rec.viljely_nro === updated.viljely_nro ? updated : rec));
        showToast("Purpose updated", true);
      } else {
        const created = await createCultivationPurpose({
          hankintaID: id,
          puutarhassa_viljelyn_tarkoitus: form.puutarhassa_viljelyn_tarkoitus || null,
          puutarhassa_viljelyn_tarkenne: form.puutarhassa_viljelyn_tarkenne || null,
        });
        setRecords((r) => [...r, created]);
        showToast("Purpose added", true);
      }
      closeForm();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Save failed", false);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(rec: PuutarhassaViljelynTarkoitus) {
    if (!confirm(`Delete "${rec.puutarhassa_viljelyn_tarkoitus ?? "this purpose"}"?`)) return;
    setBusy(true);
    try {
      await deleteCultivationPurpose(rec.viljely_nro);
      setRecords((r) => r.filter((x) => x.viljely_nro !== rec.viljely_nro));
      showToast("Purpose deleted", true);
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
          <Leaf size={20} color="var(--accent)" />
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>
            Garden Cultivation Purpose
          </h1>
        </div>
        {authed && (
          <div className="page-header__actions">
            <button className="btn-primary" onClick={openAdd} disabled={busy}>
              <Plus size={14} /> Add purpose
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
              {editing ? "Edit purpose" : "Add purpose"}
            </h2>
            <button className="btn-icon" onClick={closeForm} title="Cancel">
              <X size={16} />
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>
                Cultivation purpose <span style={{ color: "var(--destructive)" }}>*</span>
              </label>
              <select
                value={form.puutarhassa_viljelyn_tarkoitus}
                onChange={(e) => setForm((f) => ({ ...f, puutarhassa_viljelyn_tarkoitus: e.target.value }))}
                style={{ width: "100%" }}
              >
                <option value=""></option>
                {purposeOptions.map((o) => (
                  <option key={`opt-${o.ID}`} value={o.NIMI ?? ""}>{o.NIMI}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem" }}>Description</label>
              <input
                type="text"
                value={form.puutarhassa_viljelyn_tarkenne}
                onChange={(e) => setForm((f) => ({ ...f, puutarhassa_viljelyn_tarkenne: e.target.value }))}
                placeholder="Optional detail…"
                style={{ width: "100%" }}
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
                <th>Cultivation purpose</th>
                <th>Description</th>
                {authed && <th style={{ width: "80px" }}></th>}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={authed ? 3 : 2} style={{ color: "var(--muted)", textAlign: "center", padding: "2rem 0.75rem" }}>
                    No cultivation purposes recorded yet.
                  </td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.viljely_nro}>
                    <td style={{ fontWeight: 500 }}>{rec.puutarhassa_viljelyn_tarkoitus ?? "—"}</td>
                    <td style={{ color: "var(--muted)" }}>{rec.puutarhassa_viljelyn_tarkenne ?? "—"}</td>
                    {authed && (
                      <td>
                        <div style={{ display: "flex", gap: "0.25rem", justifyContent: "flex-end" }}>
                          <button
                            className="btn-icon"
                            title="Edit"
                            onClick={() => openEdit(rec)}
                            disabled={busy}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="btn-icon"
                            title="Delete"
                            onClick={() => handleDelete(rec)}
                            disabled={busy}
                            style={{ color: "var(--destructive)" }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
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
