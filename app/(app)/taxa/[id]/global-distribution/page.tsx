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
  getMaailmanLevinneisyysalue,
  createMaailmanLevinneisyysalue,
  updateMaailmanLevinneisyysalue,
  deleteMaailmanLevinneisyysalue,
  getTaxaList
} from "@/lib/api/taxa";
import { MaailmanLevinneisyysalue, MaailmanLevinneisyysalueCreate, ListaKieli } from "@/lib/types";

const EMPTY_FORM: Omit<MaailmanLevinneisyysalueCreate, "taksonin_nro"> = {
  levinneisyysalue: "",
  levinneisyysalueen_tarkenne: "",
  alkuperainen_vai_tulokas: "",
  viitenro: null,
  lisatietoja: "",
};

export default function GlobalDistributionPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [records, setRecords] = useState<MaailmanLevinneisyysalue[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [alueet, setAlueet] = useState<ListaKieli[]>([]);
  const [tulokas, setTulokas] = useState<ListaKieli[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, list, alueetData, tulokasData] = await Promise.all([
        getTaksoni(id),
        getMaailmanLevinneisyysalue(id),
        getTaxaList("lista_levinneisyysalue_maailmalla").catch(() => []),
        getTaxaList("lista_alkuperainen_vai_tulokas").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecords(list || []);
      setAlueet(alueetData);
      setTulokas(tulokasData);
    } catch (err: any) {
      setError(err.message || "Failed to load global distribution data");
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

  const handleEdit = (item: MaailmanLevinneisyysalue) => {
    setEditingId(item.levinneisyysalueen_nro);
    setForm({
      levinneisyysalue: item.levinneisyysalue ?? "",
      levinneisyysalueen_tarkenne: item.levinneisyysalueen_tarkenne ?? "",
      alkuperainen_vai_tulokas: item.alkuperainen_vai_tulokas ?? "",
      viitenro: item.viitenro ?? null,
      lisatietoja: item.lisatietoja ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this region?")) return;
    try {
      await deleteMaailmanLevinneisyysalue(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.levinneisyysalue) {
      alert("Distribution area is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: MaailmanLevinneisyysalueCreate = {
        taksonin_nro: id,
        levinneisyysalue: form.levinneisyysalue,
        levinneisyysalueen_tarkenne: form.levinneisyysalueen_tarkenne || null,
        alkuperainen_vai_tulokas: form.alkuperainen_vai_tulokas || null,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
        lisatietoja: form.lisatietoja || null,
      };

      if (editingId) payload.levinneisyysalueen_nro = editingId;

      if (editingId) {
        await updateMaailmanLevinneisyysalue(editingId, payload);
      } else {
        await createMaailmanLevinneisyysalue(payload);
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
        <Link href={`/taxa/${id}`} className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <div className="">
          <button className="btn-primary" onClick={openAdd} disabled={saving || formOpen}>
            <Plus size={14} /> {t("common.add")} Region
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
              <h2 className="text-2xl font-semibold mt-12 mb-4">{editingId ? t("common.edit") : t("common.add")}</h2>
              <button type="button" className="btn-icon" onClick={closeForm} title={t("common.cancel")}>
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.distributionArea')}</label>
              <select value={form.levinneisyysalue} onChange={e => setForm({ ...form, levinneisyysalue: e.target.value })} required style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                <option value=""></option>
                {alueet.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.distributionSpecifier')}</label>
              <input type="text" value={form.levinneisyysalueen_tarkenne} onChange={e => setForm({ ...form, levinneisyysalueen_tarkenne: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.nativeOrIntroduced')}</label>
              <select value={form.alkuperainen_vai_tulokas} onChange={e => setForm({ ...form, alkuperainen_vai_tulokas: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                <option value=""></option>
                {tulokas.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.additionalInfo')}</label>
              <input type="text" value={form.lisatietoja} onChange={e => setForm({ ...form, lisatietoja: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }} />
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
            <h2 className="text-2xl font-semibold">Global Distribution Regions</h2>
          </div>

          {(!records || records.length === 0) ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No global distribution areas recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {(records || []).map(item => (
                <div key={item.levinneisyysalueen_nro} className="card" style={{ borderLeft: editingId === item.levinneisyysalueen_nro ? "3px solid var(--accent)" : "3px solid transparent", background: editingId === item.levinneisyysalueen_nro ? "var(--background)" : "var(--card)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.levinneisyysalue || "—"}
                        {item.levinneisyysalueen_tarkenne && <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: "0.875rem" }}> ({item.levinneisyysalueen_tarkenne})</span>}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.25rem" }}>
                        {item.alkuperainen_vai_tulokas && <span style={{ display: "inline-block", background: "var(--muted)", color: "white", padding: "0.1rem 0.4rem", borderRadius: "4px", fontSize: "0.75rem", marginRight: "0.5rem" }}>{item.alkuperainen_vai_tulokas}</span>}
                        {item.lisatietoja && <span>{item.lisatietoja}</span>}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                        Ref: {item.viitenro || "—"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit"><Edit2 size={14} /></button>
                      <button type="button" onClick={() => handleDelete(item.levinneisyysalueen_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete"><Trash2 size={14} /></button>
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
