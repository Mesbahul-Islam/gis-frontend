"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, ChevronDown, ChevronRight, Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  getOsastopaikatByHankintaID, 
  getSijoituspaikatByOsastoNumero,
  createOsastopaikka,
  updateOsastopaikka,
  deleteOsastopaikka,
  createSijoituspaikka,
  updateSijoituspaikka,
  deleteSijoituspaikka,
  getListaOsasto,
  getListaStatus
} from "@/lib/api/acquisitions";
import { getTarkastusmerkinnatBySijoituspaikka } from "@/lib/api/tarkastusmerkinta";
import { isAuthenticated } from "@/lib/api/client";
import type { Osastopaikka, Sijoituspaikka, Tarkastusmerkinta, ListaOsasto, ListaStatus } from "@/lib/types";

import TarkastusmerkintaModal from "@/components/TarkastusmerkintaModal";

// --- Inspection Logs Component ---
function InspectionLogs({ sijoituspaikan_nro, refreshFlag }: { sijoituspaikan_nro: number; refreshFlag: number }) {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<Tarkastusmerkinta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTarkastusmerkinnatBySijoituspaikka(sijoituspaikan_nro)
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sijoituspaikan_nro, refreshFlag]);

  if (loading) return <div className="py-2 text-xs text-muted-foreground flex items-center gap-2"><Loader2 size={12} className="animate-spin" /> Loading logs...</div>;

  if (logs.length === 0) return <div className="py-2 text-xs text-muted-foreground italic">No inspection entries</div>;

  return (
    <div className="mt-3 bg-white/50 rounded-md border border-gray-100 overflow-hidden">
      <table className="w-full text-left text-xs">
        <thead className="bg-gray-100/80 text-gray-600">
          <tr>
            <th className="py-1.5 px-2 font-medium border-b border-gray-200">Date</th>
            <th className="py-1.5 px-2 font-medium border-b border-gray-200">Living</th>
            <th className="py-1.5 px-2 font-medium border-b border-gray-200">Observations</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {logs.map((log, index) => {
            let dateStr = log.tarkastuspvm || "—";
            if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
              const [y, m, d] = dateStr.split("-");
              dateStr = `${d}/${m}/${y}`;
            }

            return (
              <tr key={log.tarkastusnro || `log-${index}`} className="hover:bg-gray-50/50 transition-colors">
                <td className="py-1.5 px-2 whitespace-nowrap text-gray-700">{dateStr}</td>
                <td className="py-1.5 px-2 text-gray-700">{log.elavia_yksiloita || "—"}</td>
                <td className="py-1.5 px-2 text-gray-600 truncate max-w-[120px]" title={log.menestymista_koskevat_havainnot || ""}>
                  {log.menestymista_koskevat_havainnot || "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// --- Placement Item Component ---
function PlacementItem({ 
  placement, 
  authed, 
  onUpdated, 
  onDeleted,
  statusOptions
}: { 
  placement: Sijoituspaikka; 
  authed: boolean; 
  onUpdated: (p: Sijoituspaikka) => void;
  onDeleted: (id: number) => void;
  statusOptions: ListaStatus[];
}) {
  const { id } = useParams();
  const [editing, setEditing] = useState(false);
  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [logsRefresh, setLogsRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    sijoituspvm: placement.sijoituspvm ? placement.sijoituspvm.substring(0, 10) : "",
    sijoituspaikan_nimi: placement.sijoituspaikan_nimi || "",
    kasvin_status: placement.kasvin_status || "",
    kasvin_huomautuksia: placement.kasvin_huomautuksia || "",
  });

  async function handleSave() {
    setBusy(true);
    try {
      const updated = await updateSijoituspaikka(placement.sijoituspaikan_nro, {
        osaston_numero: placement.osaston_numero,
        sijoituspvm: form.sijoituspvm || null,
        sijoituspaikan_nimi: form.sijoituspaikan_nimi || null,
        kasvin_status: form.kasvin_status || null,
        sijoituspaikan_koordinaatit: placement.sijoituspaikan_koordinaatit,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
        ruutu: placement.ruutu,
        sijoituspaikka_vanhat_tiedot: placement.sijoituspaikka_vanhat_tiedot,
      });
      onUpdated(updated);
      setEditing(false);
    } catch (e) {
      alert("Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this placement?")) return;
    setBusy(true);
    try {
      await deleteSijoituspaikka(placement.sijoituspaikan_nro);
      onDeleted(placement.sijoituspaikan_nro);
    } catch (e) {
      alert("Delete failed");
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <div className="mb-3 p-3 bg-blue-50/50 border border-blue-100 rounded shadow-sm text-sm space-y-2">
        <div className="font-semibold text-blue-800 mb-2">Edit Placement</div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Name</label>
          <input type="text" className="w-full p-1.5 border rounded text-xs" value={form.sijoituspaikan_nimi} onChange={e => setForm({...form, sijoituspaikan_nimi: e.target.value})} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Date</label>
            <input type="date" className="w-full p-1.5 border rounded text-xs" value={form.sijoituspvm} onChange={e => setForm({...form, sijoituspvm: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Status</label>
            <select className="w-full p-1.5 border rounded text-xs" value={form.kasvin_status} onChange={e => setForm({...form, kasvin_status: e.target.value})}>
              <option value="">--</option>
              {statusOptions.map(o => <option key={o.NIMI} value={o.NIMI || ""}>{o.NIMI}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Remarks</label>
          <input type="text" className="w-full p-1.5 border rounded text-xs" value={form.kasvin_huomautuksia} onChange={e => setForm({...form, kasvin_huomautuksia: e.target.value})} />
        </div>
        <div className="flex gap-2 pt-2">
          <button className="btn-primary btn-sm flex-1 justify-center" onClick={handleSave} disabled={busy}>
            {busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save
          </button>
          <button className="btn-secondary btn-sm flex-1 justify-center" onClick={() => setEditing(false)} disabled={busy}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-3 last:mb-0 p-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow transition-shadow group relative">
      {authed && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setEditing(true)} className="btn-secondary btn-sm" title="Edit">
            <Pencil size={12} />
          </button>
          <button onClick={handleDelete} className="btn-destructive btn-sm" title="Delete">
            <Trash2 size={12} />
          </button>
        </div>
      )}

      <div className="flex justify-between items-start mb-1.5 pr-12">
        <div className="font-semibold text-sm text-gray-900">{placement.sijoituspaikan_nimi || `Placement #${placement.sijoituspaikan_nro}`}</div>
      </div>
      
      <div className="text-xs text-gray-500 mb-3 grid grid-cols-2 gap-x-2 gap-y-1 bg-gray-50 p-2 rounded">
        <div><span className="font-medium text-gray-700">Date:</span> {placement.sijoituspvm ? new Date(placement.sijoituspvm).toLocaleDateString() : "—"}</div>
        <div><span className="font-medium text-gray-700">Status:</span> {placement.kasvin_status || "—"}</div>
        {placement.kasvin_huomautuksia && (
          <div className="col-span-2 mt-1 pt-1 border-t border-gray-200">
            <span className="font-medium text-gray-700">Remarks:</span> {placement.kasvin_huomautuksia}
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Inspection Logs</span>
        <button 
          onClick={() => setManageModalOpen(true)}
          className="btn-secondary btn-sm text-[10px] uppercase font-bold"
        >
          Manage
        </button>
      </div>

      <InspectionLogs sijoituspaikan_nro={placement.sijoituspaikan_nro} refreshFlag={logsRefresh} />

      {manageModalOpen && (
        <TarkastusmerkintaModal 
          sijoituspaikan_nro={placement.sijoituspaikan_nro}
          placementName={placement.sijoituspaikan_nimi || `Placement #${placement.sijoituspaikan_nro}`}
          onClose={() => setManageModalOpen(false)}
          onLogsChanged={() => setLogsRefresh(r => r + 1)}
        />
      )}
    </div>
  );
}

// --- Department Item Component ---
function DepartmentItem({ 
  dept, 
  authed, 
  onUpdated, 
  onDeleted,
  deptOptions,
  statusOptions
}: { 
  dept: Osastopaikka; 
  authed: boolean;
  onUpdated: (d: Osastopaikka) => void;
  onDeleted: (id: number) => void;
  deptOptions: ListaOsasto[];
  statusOptions: ListaStatus[];
}) {
  const { id } = useParams();
  const [expanded, setExpanded] = useState(false);
  const [placements, setPlacements] = useState<Sijoituspaikka[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    osaston_nimi: dept.osaston_nimi || "",
    kasvin_huomautuksia: dept.kasvin_huomautuksia || ""
  });

  const [addingPlacement, setAddingPlacement] = useState(false);
  const [pForm, setPForm] = useState({
    sijoituspvm: "",
    sijoituspaikan_nimi: "",
    kasvin_status: "",
    kasvin_huomautuksia: ""
  });

  const toggle = () => {
    if (!expanded && !loaded) {
      setLoading(true);
      getSijoituspaikatByOsastoNumero(dept.osaston_numero)
        .then(data => {
          setPlacements(data);
          setLoaded(true);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
    setExpanded(!expanded);
  };

  async function handleSaveDept() {
    setBusy(true);
    const code = deptOptions.find(o => o.NIMI === form.osaston_nimi)?.KOODI || null;
    try {
      const updated = await updateOsastopaikka(dept.osaston_numero, {
        hankintaID: Number(id),
        osaston_nimi: form.osaston_nimi,
        osaston_koodi: code,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
        kasvin_status: dept.kasvin_status
      });
      onUpdated(updated);
      setEditing(false);
    } catch (e) {
      alert("Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteDept() {
    if (!confirm("Delete this department?")) return;
    setBusy(true);
    try {
      await deleteOsastopaikka(dept.osaston_numero);
      onDeleted(dept.osaston_numero);
    } catch (e) {
      alert("Delete failed");
      setBusy(false);
    }
  }

  async function handleSavePlacement() {
    setBusy(true);
    try {
      const created = await createSijoituspaikka({
        osaston_numero: dept.osaston_numero,
        sijoituspvm: pForm.sijoituspvm || null,
        sijoituspaikan_nimi: pForm.sijoituspaikan_nimi || null,
        kasvin_status: pForm.kasvin_status || null,
        sijoituspaikan_koordinaatit: null,
        kasvin_huomautuksia: pForm.kasvin_huomautuksia || null,
        ruutu: null,
        sijoituspaikka_vanhat_tiedot: null,
      });
      setPlacements([...placements, created]);
      setAddingPlacement(false);
      setPForm({ sijoituspvm: "", sijoituspaikan_nimi: "", kasvin_status: "", kasvin_huomautuksia: "" });
    } catch (e) {
      alert("Save failed");
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <div className="border-b p-3 bg-blue-50/30">
        <div className="font-semibold text-sm mb-2 text-blue-800">Edit Department</div>
        <div className="space-y-2">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Name <span className="text-red-500">*</span></label>
            <select className="w-full p-1.5 border rounded text-xs" value={form.osaston_nimi} onChange={e => setForm({...form, osaston_nimi: e.target.value})}>
              <option value="">Select...</option>
              {deptOptions.map(o => <option key={o.NIMI} value={o.NIMI || ""}>{o.NIMI}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Remarks</label>
            <input type="text" className="w-full p-1.5 border rounded text-xs" value={form.kasvin_huomautuksia} onChange={e => setForm({...form, kasvin_huomautuksia: e.target.value})} />
          </div>
          <div className="flex gap-2 pt-2">
            <button className="btn-primary btn-sm flex-1 justify-center" onClick={handleSaveDept} disabled={busy || !form.osaston_nimi}>
              {busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save
            </button>
            <button className="btn-secondary btn-sm flex-1 justify-center" onClick={() => setEditing(false)} disabled={busy}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b last:border-0 group/dept">
      <div className="flex items-center justify-between p-3 hover:bg-gray-50 transition-colors">
        <button 
          onClick={toggle}
          className="flex-1 flex items-center text-left"
        >
          <div className="mr-3 text-gray-400">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
          <div>
            <div className="font-semibold text-sm text-gray-900">{dept.osaston_nimi || `Dept #${dept.osaston_numero}`}</div>
            <div className="text-xs text-muted-foreground flex gap-2 items-center">
              {dept.osaston_koodi && <span className="bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">{dept.osaston_koodi}</span>}
              <span className="truncate max-w-[150px]">{dept.kasvin_huomautuksia}</span>
            </div>
          </div>
        </button>

        {authed && (
          <div className="flex gap-1 opacity-0 group-hover/dept:opacity-100 transition-opacity ml-2">
            <button onClick={() => setEditing(true)} className="btn-secondary btn-sm" title="Edit Department">
              <Pencil size={14} />
            </button>
            <button onClick={handleDeleteDept} className="btn-destructive btn-sm" title="Delete Department">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {expanded && (
        <div className="p-3 bg-gray-50/80 border-t border-gray-100 shadow-inner">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Placements</span>
            {authed && !addingPlacement && (
              <button onClick={() => setAddingPlacement(true)} className="btn-secondary btn-sm">
                <Plus size={12} /> Add
              </button>
            )}
          </div>

          {addingPlacement && (
            <div className="mb-4 p-3 bg-white border border-blue-200 rounded shadow-sm text-sm space-y-2">
              <div className="font-semibold text-blue-800 mb-2">New Placement</div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Name</label>
                <input type="text" className="w-full p-1.5 border rounded text-xs" value={pForm.sijoituspaikan_nimi} onChange={e => setPForm({...pForm, sijoituspaikan_nimi: e.target.value})} placeholder="e.g. Bed 1" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Date</label>
                  <input type="date" className="w-full p-1.5 border rounded text-xs" value={pForm.sijoituspvm} onChange={e => setPForm({...pForm, sijoituspvm: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Status</label>
                  <select className="w-full p-1.5 border rounded text-xs" value={pForm.kasvin_status} onChange={e => setPForm({...pForm, kasvin_status: e.target.value})}>
                    <option value="">--</option>
                    {statusOptions.map(o => <option key={o.NIMI} value={o.NIMI || ""}>{o.NIMI}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">Remarks</label>
                <input type="text" className="w-full p-1.5 border rounded text-xs" value={pForm.kasvin_huomautuksia} onChange={e => setPForm({...pForm, kasvin_huomautuksia: e.target.value})} />
              </div>
              <div className="flex gap-2 pt-2">
                <button className="btn-primary btn-sm flex-1 justify-center" onClick={handleSavePlacement} disabled={busy}>
                  {busy ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Save
                </button>
                <button className="btn-secondary btn-sm flex-1 justify-center" onClick={() => setAddingPlacement(false)} disabled={busy}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground py-4">
              <Loader2 size={16} className="animate-spin text-blue-500" /> Loading placements...
            </div>
          ) : placements.length === 0 && !addingPlacement ? (
            <div className="text-sm text-muted-foreground italic py-4 text-center bg-white rounded border border-dashed border-gray-300">
              No placements found in this department
            </div>
          ) : (
            <div className="space-y-3">
              {placements.map(p => (
                <PlacementItem 
                  key={p.sijoituspaikan_nro} 
                  placement={p} 
                  authed={authed}
                  onUpdated={(updated) => setPlacements(placements.map(x => x.sijoituspaikan_nro === updated.sijoituspaikan_nro ? updated : x))}
                  onDeleted={(id) => setPlacements(placements.filter(x => x.sijoituspaikan_nro !== id))}
                  statusOptions={statusOptions}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- Main Sidebar Component ---
export default function SidebarDepartments({ hankintaID }: { hankintaID: number }) {
  const { t } = useLanguage();
  const [authed, setAuthed] = useState(false);
  const [departments, setDepartments] = useState<Osastopaikka[]>([]);
  const [loading, setLoading] = useState(true);

  const [deptOptions, setDeptOptions] = useState<ListaOsasto[]>([]);
  const [statusOptions, setStatusOptions] = useState<ListaStatus[]>([]);

  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ osaston_nimi: "", kasvin_huomautuksia: "" });

  useEffect(() => {
    Promise.all([
      getOsastopaikatByHankintaID(hankintaID),
      getListaOsasto(),
      getListaStatus()
    ]).then(([depts, opts, statusOpts]) => {
      setAuthed(isAuthenticated());
      setDepartments(depts);
      setDeptOptions(opts);
      setStatusOptions(statusOpts);
    }).catch(console.error).finally(() => setLoading(false));
  }, [hankintaID]);

  async function handleAddDept() {
    setBusy(true);
    const code = deptOptions.find(o => o.NIMI === form.osaston_nimi)?.KOODI || null;
    try {
      const created = await createOsastopaikka({
        hankintaID,
        osaston_nimi: form.osaston_nimi,
        osaston_koodi: code,
        kasvin_huomautuksia: form.kasvin_huomautuksia || null,
        kasvin_status: null
      });
      setDepartments([...departments, created]);
      setAdding(false);
      setForm({ osaston_nimi: "", kasvin_huomautuksia: "" });
    } catch (e) {
      alert("Failed to add department");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card flex flex-col h-full max-h-[800px] p-0 overflow-hidden shadow-lg border-gray-200">
      <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center z-10">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{t('acquisitions.department', "Departments")}</h2>
          <p className="text-[11px] text-gray-500 mt-0.5 font-medium uppercase tracking-wider">Active Placements</p>
        </div>
        {authed && !adding && (
          <button 
            onClick={() => setAdding(true)}
            className="btn-secondary btn-sm"
          >
            <Plus size={14} /> Add Dept
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto bg-white relative">
        {adding && (
          <div className="p-4 border-b border-blue-100 bg-blue-50/50">
            <div className="font-semibold text-sm mb-3 text-blue-800">New Department</div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                <select className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={form.osaston_nimi} onChange={e => setForm({...form, osaston_nimi: e.target.value})}>
                  <option value="">Select a department...</option>
                  {deptOptions.map(o => <option key={o.NIMI} value={o.NIMI || ""}>{o.NIMI}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Remarks</label>
                <input type="text" className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={form.kasvin_huomautuksia} onChange={e => setForm({...form, kasvin_huomautuksia: e.target.value})} placeholder="Optional remarks" />
              </div>
              <div className="flex gap-2 pt-2">
                <button className="btn-primary btn-sm flex-1 justify-center" onClick={handleAddDept} disabled={busy || !form.osaston_nimi}>
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Add
                </button>
                <button className="btn-secondary btn-sm flex-1 justify-center" onClick={() => setAdding(false)} disabled={busy}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-muted-foreground gap-3">
            <Loader2 size={28} className="animate-spin text-blue-500" />
            <span className="text-sm font-medium">Loading departments...</span>
          </div>
        ) : departments.length === 0 && !adding ? (
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
              <ChevronDown size={24} />
            </div>
            <div className="text-sm font-medium text-gray-900 mb-1">No departments</div>
            <div className="text-xs text-gray-500 max-w-[200px]">There are no active departments for this acquisition yet.</div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {departments.map(dept => (
              <DepartmentItem 
                key={dept.osaston_numero} 
                dept={dept} 
                authed={authed}
                deptOptions={deptOptions}
                statusOptions={statusOptions}
                onUpdated={(updated) => setDepartments(departments.map(x => x.osaston_numero === updated.osaston_numero ? updated : x))}
                onDeleted={(id) => setDepartments(departments.filter(x => x.osaston_numero !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
