"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ClipboardList, Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { getHankinta, getSijoituspaikka } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import {
  getTarkastusmerkinnatBySijoituspaikka,
  createTarkastusmerkinta,
  updateTarkastusmerkinta,
  deleteTarkastusmerkinta,
} from "@/lib/api/tarkastusmerkinta";
import { isAuthenticated } from "@/lib/api/client";
import type { Tarkastusmerkinta, TarkastusmerkintaCreate } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";
import Modal from "@/components/ui/Modal";

const EMPTY_FORM: TarkastusmerkintaCreate = {
  tarkastuspvm: null,
  elavia_yksiloita: null,
  menestymista_koskevat_havainnot: null,
  tarkastaja: null,
  kasvin_huomautuksia: null,
  sijoituspaikan_nro: null,
  uus_tarkastuspvm: null,
};

function toInputDate(s: string | null): string {
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const parts = s.split(/[./]/);
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return s;
}

function formatDate(s: string | null): string {
  if (!s) return "—";
  const iso = toInputDate(s);
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}/${m}/${y}` : s;
}

export default function TarkastusmerkintaPage() {
  const params = useParams();
  const id = Number(params.id);
  const deptId = Number(params.deptId); // sijoituspaikan_nro

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed] = useState(() => isAuthenticated());

  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [taxonName, setTaxonName] = useState("");
  const [placementName, setPlacementName] = useState("");
  const [placementDate, setPlacementDate] = useState<string | null>(null);
  const [placementStatus, setPlacementStatus] = useState<string | null>(null);

  const [records, setRecords] = useState<Tarkastusmerkinta[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tarkastusmerkinta | null>(null);
  const [form, setForm] = useState<TarkastusmerkintaCreate>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [acqResult, placementResult, inspectionsResult] = await Promise.allSettled([
        getHankinta(id),
        getSijoituspaikka(deptId),
        getTarkastusmerkinnatBySijoituspaikka(deptId),
      ]);

      if (acqResult.status === "fulfilled") {
        setAcquisitionNumber(acqResult.value.hankintanumero ?? String(id));
        getTaksoni(acqResult.value.taksonin_nro)
          .then(taxon => setTaxonName(taxon.tieteellinen_nimi))
          .catch(() => {});
      }
      if (placementResult.status === "fulfilled") {
        const p = placementResult.value;
        setPlacementName(p.sijoituspaikan_nimi ?? `#${deptId}`);
        setPlacementDate(p.sijoituspvm ?? null);
        setPlacementStatus(p.kasvin_status ?? null);
      }
      if (inspectionsResult.status === "fulfilled") {
        setRecords([...inspectionsResult.value].sort((a, b) => b.tarkastusnro - a.tarkastusnro));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id, deptId]);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sijoituspaikan_nro: deptId });
    setModalOpen(true);
  }

  function openEdit(rec: Tarkastusmerkinta) {
    setEditing(rec);
    setForm({
      tarkastuspvm: rec.tarkastuspvm,
      elavia_yksiloita: rec.elavia_yksiloita,
      menestymista_koskevat_havainnot: rec.menestymista_koskevat_havainnot,
      tarkastaja: rec.tarkastaja,
      kasvin_huomautuksia: rec.kasvin_huomautuksia,
      sijoituspaikan_nro: rec.sijoituspaikan_nro,
      uus_tarkastuspvm: rec.uus_tarkastuspvm,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    setBusy(true);
    try {
      const payload: TarkastusmerkintaCreate = { ...form, sijoituspaikan_nro: deptId };
      if (editing) {
        const updated = await updateTarkastusmerkinta(editing.tarkastusnro, payload);
        setRecords(prev => prev.map(r => r.tarkastusnro === updated.tarkastusnro ? updated : r));
      } else {
        const created = await createTarkastusmerkinta(payload);
        setRecords(prev => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(rec: Tarkastusmerkinta) {
    if (!confirm("Delete this inspection entry?")) return;
    try {
      await deleteTarkastusmerkinta(rec.tarkastusnro);
      setRecords(prev => prev.filter(r => r.tarkastusnro !== rec.tarkastusnro));
    } catch {
      alert("Delete failed");
    }
  }

  if (loading) return (
    <div style={{ padding: "2rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--muted)" }}>
      <Loader2 size={16} className="animate-spin" /> Loading...
    </div>
  );

  if (error) return <ErrorMessage message={error} />;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div className="flex gap-2 items-start">
          <Link href={`/acquisitions/${id}/department`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList size={22} color="var(--accent)" />
              <h1 className="text-2xl font-semibold">{acquisitionNumber}</h1>
            </div>
            <h2 className="text-sm mb-1" style={{ fontStyle: "italic", color: "var(--muted)" }}>{taxonName}</h2>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{placementName}</span>
              {placementDate && (
                <span style={{ fontSize: "0.8125rem", color: "var(--muted)" }}>{formatDate(placementDate)}</span>
              )}
              {placementStatus && (
                <span style={{
                  fontSize: "0.75rem", fontWeight: 600, padding: "0.1rem 0.5rem",
                  backgroundColor: "var(--accent)", color: "white", borderRadius: "99px"
                }}>
                  {placementStatus}
                </span>
              )}
            </div>
          </div>
        </div>
        {authed && (
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={15} /> Add Inspection
          </button>
        )}
      </div>

      <AcquisitionNav acquisitionId={id} />

      {/* Table */}
      {records.length === 0 ? (
        <div className="card" style={{ textAlign: "center", color: "var(--muted)", padding: "2.5rem" }}>
          No inspection records for this placement yet.
          {authed && (
            <div style={{ marginTop: "1rem" }}>
              <button className="btn-primary" onClick={openAdd}>
                <Plus size={14} /> Add first inspection
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
          <div className="table-scroll">
            <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Date</th>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Living Individuals</th>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Observations</th>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Inspector</th>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Remarks</th>
                  <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>Next Inspection</th>
                  {authed && <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", width: "80px" }}></th>}
                </tr>
              </thead>
              <tbody>
                {records.map(rec => (
                  <tr key={rec.tarkastusnro}>
                    <td style={{ whiteSpace: "nowrap", fontWeight: 500 }}>{formatDate(rec.tarkastuspvm)}</td>
                    <td>{rec.elavia_yksiloita || "—"}</td>
                    <td style={{ maxWidth: "220px" }}>{rec.menestymista_koskevat_havainnot || "—"}</td>
                    <td>{rec.tarkastaja || "—"}</td>
                    <td>{rec.kasvin_huomautuksia || "—"}</td>
                    <td style={{ whiteSpace: "nowrap", color: "var(--muted)" }}>{formatDate(rec.uus_tarkastuspvm)}</td>
                    {authed && (
                      <td>
                        <div style={{ display: "flex", gap: "0.375rem", justifyContent: "flex-end" }}>
                          <button className="btn-secondary btn-sm" onClick={() => openEdit(rec)} title="Edit">
                            <Pencil size={13} />
                          </button>
                          <button className="btn-destructive btn-sm" onClick={() => handleDelete(rec)} title="Delete">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <Modal
          title={editing ? "Edit Inspection" : "Add Inspection"}
          onClose={() => { if (!busy) setModalOpen(false); }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "0.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                  Inspection Date
                </label>
                <input
                  type="date"
                  value={toInputDate(form.tarkastuspvm)}
                  onChange={e => setForm({ ...form, tarkastuspvm: e.target.value || null })}
                  style={{ width: "100%" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                  Next Inspection Date
                </label>
                <input
                  type="date"
                  value={toInputDate(form.uus_tarkastuspvm)}
                  onChange={e => setForm({ ...form, uus_tarkastuspvm: e.target.value || null })}
                  style={{ width: "100%" }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                Living Individuals
              </label>
              <input
                type="text"
                value={form.elavia_yksiloita || ""}
                onChange={e => setForm({ ...form, elavia_yksiloita: e.target.value || null })}
                placeholder="e.g. 5"
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                Observations on Success
              </label>
              <textarea
                rows={4}
                value={form.menestymista_koskevat_havainnot || ""}
                onChange={e => setForm({ ...form, menestymista_koskevat_havainnot: e.target.value || null })}
                style={{ width: "100%", resize: "vertical" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                  Inspector
                </label>
                <input
                  type="text"
                  value={form.tarkastaja || ""}
                  onChange={e => setForm({ ...form, tarkastaja: e.target.value || null })}
                  style={{ width: "100%" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.25rem", fontWeight: 500 }}>
                  Remarks
                </label>
                <input
                  type="text"
                  value={form.kasvin_huomautuksia || ""}
                  onChange={e => setForm({ ...form, kasvin_huomautuksia: e.target.value || null })}
                  style={{ width: "100%" }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
              <button className="btn-secondary" onClick={() => setModalOpen(false)} disabled={busy}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleSave} disabled={busy}>
                {busy && <Loader2 size={14} className="animate-spin" />}
                {editing ? "Update" : "Add"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
