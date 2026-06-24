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
  getKansainvalisetSopimukset,
  createKansainvalisetSopimukset,
  updateKansainvalisetSopimukset,
  deleteKansainvalisetSopimukset,
  getTaxaList
} from "@/lib/api/taxa";
import { KansainvalisetSopimukset, KansainvalisetSopimuksetCreate, ListaKieli } from "@/lib/types";

const EMPTY_FORM: Omit<KansainvalisetSopimuksetCreate, "taksonin_nro"> = {
  Sopimuksen_nimi: "",
  selite: "",
  viitenro: null,
};

export default function AgreementsPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [records, setRecords] = useState<KansainvalisetSopimukset[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [sopimukset, setSopimukset] = useState<ListaKieli[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, list, sopimuksetData] = await Promise.all([
        getTaksoni(id),
        getKansainvalisetSopimukset(id),
        getTaxaList("lista_sopimukset").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecords(list ? [list] : []);
      setSopimukset(sopimuksetData || []);
    } catch (err: any) {
      setError(err.message || "Failed to load agreements data");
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

  const handleEdit = (item: KansainvalisetSopimukset) => {
    setEditingId(item.sopimus_id);
    setForm({
      Sopimuksen_nimi: item.Sopimuksen_nimi ?? "",
      selite: item.selite ?? "",
      viitenro: item.viitenro ?? null,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this agreement?")) return;
    try {
      await deleteKansainvalisetSopimukset(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.Sopimuksen_nimi) {
      alert("Agreement is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: KansainvalisetSopimuksetCreate = {
        taksonin_nro: id,
        Sopimuksen_nimi: form.Sopimuksen_nimi || null,
        selite: form.selite || null,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
      };

      if (editingId) payload.sopimus_id = editingId;

      if (editingId) {
        await updateKansainvalisetSopimukset(editingId, payload);
      } else {
        await createKansainvalisetSopimukset(payload);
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
            <Plus size={14} /> {t("common.add")} Agreement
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

      {/* Context info */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem 1.5rem" }}>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>Taxon</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem", fontStyle: "italic" }}>{taxonName || "—"}</dd>
          </div>
          <div>
            <dt style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>Taxon Number</dt>
            <dd style={{ margin: 0, fontSize: "0.875rem" }}>{id}</dd>
          </div>
        </dl>
      </div>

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
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>Agreement *</label>
              <select value={form.Sopimuksen_nimi} onChange={e => setForm({ ...form, Sopimuksen_nimi: e.target.value })} required style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                <option value=""></option>
                {sopimukset.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.explanation')}</label>
              <input type="text" value={form.selite} onChange={e => setForm({ ...form, selite: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.reference')}</label>
              <input type="number" value={form.viitenro ?? ""} onChange={e => setForm({ ...form, viitenro: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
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
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Agreements</h2>
          </div>

          {(!records || records.length === 0) ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No agreements recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {(records || []).map(item => (
                <div key={item.sopimus_id} className="card" style={{ borderLeft: editingId === item.sopimus_id ? "3px solid var(--accent)" : "3px solid transparent", background: editingId === item.sopimus_id ? "var(--background)" : "var(--card)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.Sopimuksen_nimi || "—"}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.25rem" }}>
                        {item.selite && <span>{item.selite}</span>}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                        Ref: {item.viitenro || "—"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit"><Edit2 size={14} /></button>
                      <button type="button" onClick={() => handleDelete(item.sopimus_id)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete"><Trash2 size={14} /></button>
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
