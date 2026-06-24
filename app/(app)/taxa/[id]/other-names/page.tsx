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
  getMuunkielisetNimetByTaksoni,
  createMuunkielinenNimi,
  updateMuunkielinenNimi,
  deleteMuunkielinenNimi,
  getListaKieli
} from "@/lib/api/taxa";
import { MuunkielinenNimi, MuunkielinenNimiCreate, ListaKieli } from "@/lib/types";

const EMPTY_FORM: Omit<MuunkielinenNimiCreate, "taksonin_nro"> = {
  nimi: "",
  kieli: "",
  viitenro: null,
  viite_2: null,
};

export default function OtherNamesPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [names, setNames] = useState<MuunkielinenNimi[]>([]);
  const [languages, setLanguages] = useState<ListaKieli[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, namesList, langsList] = await Promise.allSettled([
        getTaksoni(id),
        getMuunkielisetNimetByTaksoni(id),
        getListaKieli(),
      ]);

      if (taksoni.status === "fulfilled") setTaxonName(taksoni.value.tieteellinen_nimi);
      if (namesList.status === "fulfilled") setNames(namesList.value);
      if (langsList.status === "fulfilled") setLanguages(langsList.value);

    } catch (err: any) {
      setError(err.message || "Failed to load data");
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

  const handleEdit = (item: MuunkielinenNimi) => {
    setEditingId(item.nimen_nro);
    setForm({
      nimi: item.nimi ?? "",
      kieli: item.kieli ?? "",
      viitenro: item.viitenro ?? null,
      viite_2: item.viite_2 ?? null,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this name?")) return;
    try {
      await deleteMuunkielinenNimi(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nimi || !form.kieli) {
      alert("Language and Name are required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: MuunkielinenNimiCreate = {
        taksonin_nro: id,
        nimi: form.nimi,
        kieli: form.kieli,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
        viite_2: form.viite_2 ? parseInt(form.viite_2, 10) : null,
      };

      if (editingId) payload.nimen_nro = editingId;

      if (editingId) {
        await updateMuunkielinenNimi(editingId, payload);
      } else {
        await createMuunkielinenNimi(payload);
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
  if (error && !names.length) return <ErrorMessage message={error} />;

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
            <Plus size={14} /> {t("common.add")} Name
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
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.language')}</label>
              <select
                value={form.kieli}
                onChange={e => setForm({ ...form, kieli: e.target.value })}
                required
                style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
              >
                <option value=""></option>
                {languages.map(lang => (
                  <option key={lang.id} value={lang.nimi || ""}>{lang.nimi}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.name')}</label>
              <input
                type="text"
                value={form.nimi}
                onChange={e => setForm({ ...form, nimi: e.target.value })}
                required
                style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.reference1')}</label>
                <input
                  type="number"
                  value={form.viitenro ?? ""}
                  onChange={e => setForm({ ...form, viitenro: e.target.value })}
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.reference2')}</label>
                <input
                  type="number"
                  value={form.viite_2 ?? ""}
                  onChange={e => setForm({ ...form, viite_2: e.target.value })}
                  style={{ width: "100%", boxSizing: "border-box", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <><Loader2 size={14} className="animate-spin" /> {t("common.saving")}</> : (editingId ? t("common.update") : t("common.add"))}
              </button>
              <button type="button" className="btn-secondary" onClick={closeForm} disabled={saving}>{t("common.cancel")}</button>
            </div>
          </form>
        )}

        {/* Existing List */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Other Language Names</h2>
          </div>

          {names.length === 0 ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No other language names recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {names.map(item => (
                <div
                  key={item.nimen_nro}
                  className="card"
                  style={{
                    borderLeft: editingId === item.nimen_nro ? "3px solid var(--accent)" : "3px solid transparent",
                    background: editingId === item.nimen_nro ? "var(--background)" : "var(--card)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.nimi} <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: "0.875rem" }}>({item.kieli})</span>
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--muted)", marginTop: "0.25rem" }}>
                        Ref 1: {item.viitenro || "—"} &bull; Ref 2: {item.viite_2 || "—"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button type="button" onClick={() => handleDelete(item.nimen_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete">
                        <Trash2 size={14} />
                      </button>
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
