"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Plus, Edit2, Trash2, ArrowLeft, X, Leaf } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import {
  getTaksoni,
  getSuunniteltuKasvupaikka,
  createSuunniteltuKasvupaikka,
  updateSuunniteltuKasvupaikka,
  deleteSuunniteltuKasvupaikka,
  getTaxaList
} from "@/lib/api/taxa";
import { SuunniteltuKasvupaikka, SuunniteltuKasvupaikkaCreate, ListaKieli } from "@/lib/types";

const EMPTY_FORM: Omit<SuunniteltuKasvupaikkaCreate, "taksonin_nro"> = {
  osasto: "",
  sijoituspaikka: "",
};

export default function PlannedHabitatPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [records, setRecords] = useState<SuunniteltuKasvupaikka[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [osastot, setOsastot] = useState<ListaKieli[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, list, osastotData] = await Promise.all([
        getTaksoni(id),
        getSuunniteltuKasvupaikka(id),
        getTaxaList("lista_osasto").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecords(list ? [list] : []);
      setOsastot(osastotData || []);
    } catch (err: any) {
      setError(err.message || "Failed to load planned habitat data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormOpen(true);
  };

  const handleEdit = (item: SuunniteltuKasvupaikka) => {
    setEditingId(item.kasvupaikan_nro);
    setForm({
      osasto: item.osasto ?? "",
      sijoituspaikka: item.sijoituspaikka ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this planned habitat?")) return;
    try {
      await deleteSuunniteltuKasvupaikka(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.osasto) {
      alert("Department/Section is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: SuunniteltuKasvupaikkaCreate = {
        taksonin_nro: id,
        osasto: form.osasto || null,
        sijoituspaikka: form.sijoituspaikka || null,
      };

      if (editingId) payload.kasvupaikan_nro = editingId;

      if (editingId) {
        await updateSuunniteltuKasvupaikka(editingId, payload);
      } else {
        await createSuunniteltuKasvupaikka(payload);
      }

      closeForm();
      await load();
    } catch (err: any) {
      setError(err.message || "Failed to save data");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: "2rem", display: "flex", justifyContent: "center" }}><Loader2 className="animate-spin" /></div>;
  if (error && (!records || records.length === 0)) return <ErrorMessage message={error} />;

  return (
    <div >
      <div className="" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/taxa/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" onClick={openAdd} disabled={saving || formOpen}>
            <Plus size={14} /> {t("common.add")} Habitat
          </button>
        </div>
      </div>

      <div className="page-header mt-4 bg-[var(--accent)] text-white p-8 !rounded-2xl" >
        <div className="flex flex-col">
          <div className="page-header__title">
            <h1 className="text-xl md:text-2xl italic font-bold">
              {taxonName}
            </h1>
            <Leaf size={22} color="var(--accent)" />
          </div>
          <h2 className="text-md"> #{id}</h2>
        </div>
      </div>

      <TaxonNav taxonId={id} />

      {error && <ErrorMessage message={error} />}



      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Form Panel */}
        {formOpen && (
          <form onSubmit={handleSubmit} className="card" style={{ borderLeft: "3px solid var(--accent)", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{editingId ? t("common.edit") : t("common.add")}</h2>
              <button type="button" className="btn-icon" onClick={closeForm} title={t("common.cancel")}>
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.sectionDepartment')}</label>
              <select value={form.osasto} onChange={e => setForm({ ...form, osasto: e.target.value })} required style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                <option value=""></option>
                {osastot.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.placement')}</label>
              <input type="text" value={form.sijoituspaikka} onChange={e => setForm({ ...form, sijoituspaikka: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <><Loader2 size={14} className="animate-spin" /> {t("common.saving")}</> : (editingId ? "Update" : "Add")}
              </button>
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving}>{t("common.cancel")}</button>
            </div>
          </form>
        )}

        {/* Existing List */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Planned Habitats</h2>
          </div>

          {(!records || records.length === 0) ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No planned habitats recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {(records || []).map(item => (
                <div key={item.kasvupaikan_nro} className="card" style={{ borderLeft: editingId === item.kasvupaikan_nro ? "3px solid var(--accent)" : "3px solid transparent", background: editingId === item.kasvupaikan_nro ? "var(--background)" : "var(--card)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.osasto || "—"}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.25rem" }}>
                        {item.sijoituspaikka && <span>{item.sijoituspaikka}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit"><Edit2 size={14} /></button>
                      <button type="button" onClick={() => handleDelete(item.kasvupaikan_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
