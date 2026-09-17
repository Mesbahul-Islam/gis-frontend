"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import {
  getTarkastusmerkinnatBySijoituspaikka,
  createTarkastusmerkinta,
  updateTarkastusmerkinta,
  deleteTarkastusmerkinta,
} from "@/lib/api/tarkastusmerkinta";
import type { Tarkastusmerkinta, TarkastusmerkintaCreate } from "@/lib/types";

const EMPTY_FORM: TarkastusmerkintaCreate = {
  tarkastuspvm: "",
  elavia_yksiloita: "",
  menestymista_koskevat_havainnot: "",
  tarkastaja: "",
  kasvin_huomautuksia: "",
  sijoituspaikan_nro: null,
  uus_tarkastuspvm: "",
};

function toInputDate(dateStr: string | null): string {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const parts = dateStr.split(/[.\/]/);
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return dateStr;
}

function formatDisplayDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const inputDate = toInputDate(dateStr);
  const parts = inputDate.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

interface Props {
  sijoituspaikan_nro: number;
  placementName: string;
  onClose: () => void;
  onLogsChanged?: () => void;
}

export default function TarkastusmerkintaModal({ sijoituspaikan_nro, placementName, onClose, onLogsChanged }: Props) {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState("");

  const [inspections, setInspections] = useState<Tarkastusmerkinta[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<TarkastusmerkintaCreate>(EMPTY_FORM);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const iData = await getTarkastusmerkinnatBySijoituspaikka(sijoituspaikan_nro);
        setInspections(iData);
      } catch (e: any) {
        setError(e.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sijoituspaikan_nro]);

  function handleSelect(ins: Tarkastusmerkinta) {
    setSelectedId(ins.tarkastusnro);
    setForm({
      tarkastuspvm: formatDisplayDate(ins.tarkastuspvm) || "",
      elavia_yksiloita: ins.elavia_yksiloita || "",
      menestymista_koskevat_havainnot: ins.menestymista_koskevat_havainnot || "",
      tarkastaja: ins.tarkastaja || "",
      kasvin_huomautuksia: ins.kasvin_huomautuksia || "",
      sijoituspaikan_nro: ins.sijoituspaikan_nro,
      uus_tarkastuspvm: ins.uus_tarkastuspvm || "",
    });
    setResultMsg("");
  }

  function handleNew() {
    setSelectedId(null);
    setForm({ ...EMPTY_FORM, sijoituspaikan_nro });
    setResultMsg("");
  }

  async function handleAdd() {
    setBusy(true);
    setResultMsg("");
    try {
      const created = await createTarkastusmerkinta({ ...form, sijoituspaikan_nro });
      setInspections((prev) => [...prev, created]);
      setSelectedId(created.tarkastusnro);
      setResultMsg("Added successfully");
      if (onLogsChanged) onLogsChanged();
    } catch (e: any) {
      setResultMsg("Error: " + (e.detail || e.message));
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdate() {
    if (!selectedId) return;
    setBusy(true);
    setResultMsg("");
    try {
      const updated = await updateTarkastusmerkinta(selectedId, { ...form, sijoituspaikan_nro });
      setInspections((prev) => prev.map((x) => (x.tarkastusnro === selectedId ? updated : x)));
      setResultMsg("Updated successfully");
      if (onLogsChanged) onLogsChanged();
    } catch (e: any) {
      setResultMsg("Error: " + (e.detail || e.message));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!selectedId) return;
    if (!confirm("Are you sure you want to delete this inspection entry?")) return;
    setBusy(true);
    setResultMsg("");
    try {
      await deleteTarkastusmerkinta(selectedId);
      setInspections((prev) => prev.filter((x) => x.tarkastusnro !== selectedId));
      handleNew();
      setResultMsg("Deleted successfully");
      if (onLogsChanged) onLogsChanged();
    } catch (e: any) {
      setResultMsg("Error: " + (e.detail || e.message));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`Manage Inspections - ${placementName || '#' + sijoituspaikan_nro}`} onClose={onClose} maxWidth="900px">
      {loading ? (
        <div className="py-12 flex justify-center text-muted-foreground"><Loader2 size={24} className="animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-6 mt-4">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold border-b pb-2 text-gray-700">Inspection Details</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Inspection Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  className="w-full p-2 border rounded-md text-sm"
                  value={toInputDate(form.tarkastuspvm)}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const [y, m, d] = val.split("-");
                      setForm({ ...form, tarkastuspvm: `${d}/${m}/${y}` });
                    } else {
                      setForm({ ...form, tarkastuspvm: "" });
                    }
                  }}
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">Living Individuals</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder="e.g. 5"
                  value={form.elavia_yksiloita || ""}
                  onChange={(e) => setForm({ ...form, elavia_yksiloita: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">Observations on Success</label>
                <textarea
                  className="w-full p-2 border rounded-md text-sm min-h-[80px]"
                  placeholder="Enter observations..."
                  value={form.menestymista_koskevat_havainnot || ""}
                  onChange={(e) => setForm({ ...form, menestymista_koskevat_havainnot: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Inspector</label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-md text-sm"
                    value={form.tarkastaja || ""}
                    onChange={(e) => setForm({ ...form, tarkastaja: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Next Inspection Date</label>
                  <input
                    type="date"
                    className="w-full p-2 border rounded-md text-sm"
                    value={toInputDate(form.uus_tarkastuspvm)}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        const [y, m, d] = val.split("-");
                        setForm({ ...form, uus_tarkastuspvm: `${d}/${m}/${y}` });
                      } else {
                        setForm({ ...form, uus_tarkastuspvm: "" });
                      }
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground mb-1">Remarks</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-md text-sm"
                  value={form.kasvin_huomautuksia || ""}
                  onChange={(e) => setForm({ ...form, kasvin_huomautuksia: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t mt-4">
              <div className="flex gap-2">
                {!selectedId ? (
                  <button className="btn-primary btn-sm flex items-center gap-1" onClick={handleAdd} disabled={busy || !form.tarkastuspvm}>
                    {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add
                  </button>
                ) : (
                  <>
                    <button className="btn-primary btn-sm flex items-center gap-1" onClick={handleUpdate} disabled={busy || !form.tarkastuspvm}>
                      {busy ? <Loader2 size={14} className="animate-spin" /> : <Pencil size={14} />} Update
                    </button>
                    <button className="btn-destructive btn-sm flex items-center gap-1" onClick={handleDelete} disabled={busy}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                )}
              </div>
              
              {resultMsg && (
                <div className={`text-xs font-medium flex items-center gap-1 ${resultMsg.startsWith("Error") ? "text-red-600" : "text-green-600"}`}>
                  {!resultMsg.startsWith("Error") && <CheckCircle2 size={14} />} {resultMsg}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-50 border rounded-md p-3 h-fit max-h-[400px] overflow-y-auto">
            <div className="flex items-center justify-between mb-3 border-b pb-2">
              <h3 className="font-semibold text-sm text-gray-700">Logs</h3>
              <button className="btn-secondary btn-sm" onClick={handleNew}>
                <Plus size={12} /> New
              </button>
            </div>
            
            {inspections.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4 italic">No entries yet.</p>
            ) : (
              <ul className="space-y-1">
                {inspections.map((ins, index) => (
                  <li key={`${ins.tarkastusnro}-${index}`}>
                    <button
                      className={`w-full text-left p-2 text-xs rounded transition-colors ${
                        selectedId === ins.tarkastusnro
                          ? "bg-blue-100 text-blue-900 font-medium"
                          : "hover:bg-gray-200 text-gray-700"
                      }`}
                      onClick={() => handleSelect(ins)}
                    >
                      <div className="flex justify-between">
                        <span>{formatDisplayDate(ins.tarkastuspvm)}</span>
                        {ins.elavia_yksiloita && <span className="opacity-60 bg-white px-1 rounded">{ins.elavia_yksiloita} pcs</span>}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
