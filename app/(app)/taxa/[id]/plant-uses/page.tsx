"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Plus, Edit2, Trash2, ArrowLeft, X, Leaf, Save } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import {
  getTaksoni,
  getKasvinKayttotarkoitus,
  createKasvinKayttotarkoitus,
  updateKasvinKayttotarkoitus,
  deleteKasvinKayttotarkoitus,
  getTaxaList
} from "@/lib/api/taxa";
import { KasvinKayttotarkoitus, KasvinKayttotarkoitusCreate, ListaKayttotarkoitus } from "@/lib/types";

const EMPTY_FORM: Omit<KasvinKayttotarkoitusCreate, "taksonin_nro"> = {
  kayton_tunnus: "",
  kaytto: "",
  selite: "",
  viitenro: null,
};

export default function PlantUsesPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [records, setRecords] = useState<KasvinKayttotarkoitus[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [kayttotarkoitukset, setKayttotarkoitukset] = useState<ListaKayttotarkoitus[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, listData, kayttoData] = await Promise.all([
        getTaksoni(id),
        getKasvinKayttotarkoitus(id),
        getTaxaList("lista_kayttotarkoitus").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecords(listData || []);
      setKayttotarkoitukset(kayttoData as ListaKayttotarkoitus[]);
    } catch (err: any) {
      setError(err.message || "Failed to load plant uses data");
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

  const handleEdit = (item: KasvinKayttotarkoitus) => {
    setEditingId(item.kayttonro);
    setForm({
      kayton_tunnus: item.kayton_tunnus ?? "",
      kaytto: item.kaytto ?? "",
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
    if (!confirm("Are you sure you want to delete this plant use?")) return;
    try {
      await deleteKasvinKayttotarkoitus(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.kayton_tunnus) {
      alert("Purpose of use ID is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: KasvinKayttotarkoitusCreate = {
        taksonin_nro: id,
        kayton_tunnus: form.kayton_tunnus || null,
        kaytto: form.kaytto || null,
        selite: form.selite || null,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
      };

      if (editingId) payload.kayttonro = editingId;

      if (editingId) {
        await updateKasvinKayttotarkoitus(editingId, payload);
      } else {
        await createKasvinKayttotarkoitus(payload);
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

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="page-header__title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Link href={`/taxa/${id}`} className="btn-icon">
            <ArrowLeft size={18} /> <span className="ml-2">Plant Uses</span>
          </Link>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" onClick={openAdd} disabled={saving || formOpen}>
            <Plus size={14} className="mr-2" /> {t("common.add")} Plant Use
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
        {formOpen && (
          <form onSubmit={handleSubmit} className="card" style={{ borderLeft: "3px solid var(--accent)", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{editingId ? t("common.edit") : t("common.add")}</h2>
              <button type="button" className="btn-icon" onClick={closeForm} title={t("common.cancel")}>
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.purposeOfUseId')}</label>
              <select value={form.kayton_tunnus} onChange={e => setForm({ ...form, kayton_tunnus: e.target.value })} required style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
                <option value=""></option>
                {kayttotarkoitukset.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.use')}</label>
              <textarea value={form.kaytto} onChange={e => setForm({ ...form, kaytto: e.target.value })} rows={4} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.explanation')}</label>
              <input type="text" value={form.selite} onChange={e => setForm({ ...form, selite: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.reference')}</label>
              <input type="number" value={form.viitenro ?? ""} onChange={e => setForm({ ...form, viitenro: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <><Loader2 size={14} className="animate-spin mr-2" /> {t("common.saving")}</> : <><Save size={16} className="mr-2" /> {editingId ? "Update" : "Add"}</>}
              </button>
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving}>{t("common.cancel")}</button>
            </div>
          </form>
        )}

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Existing Uses</h2>
          </div>

          {(!records || records.length === 0) ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No plant uses recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
              {(records || []).map(item => (
                <div key={item.kayttonro} className="card" style={{ borderLeft: editingId === item.kayttonro ? "3px solid var(--accent)" : "3px solid transparent", background: editingId === item.kayttonro ? "var(--background)" : "var(--card)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.kayton_tunnus || "—"}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.25rem", whiteSpace: "pre-wrap" }}>
                        {item.kaytto || "—"}
                      </div>
                      {item.selite && (
                        <div style={{ fontSize: "0.8125rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                          Explanation: {item.selite}
                        </div>
                      )}
                      {item.viitenro && (
                        <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                          Ref: {item.viitenro}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit"><Edit2 size={14} /></button>
                      <button type="button" onClick={() => handleDelete(item.kayttonro)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete"><Trash2 size={14} /></button>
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
