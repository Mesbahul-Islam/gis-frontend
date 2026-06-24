"use client";
import { useLanguage } from "@/contexts/LanguageContext";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Plus, Edit2, Trash2, ArrowLeft, X, Leaf, Save } from "lucide-react";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import Modal from "@/components/ui/Modal";
import {
  getTaksoni,
  getNaytetieto,
  createNaytetieto,
  updateNaytetieto,
  deleteNaytetieto,
  getTaxaList
} from "@/lib/api/taxa";
import { Naytetieto, NaytetietoCreate, ListaKieli } from "@/lib/types";

const EMPTY_FORM: Omit<NaytetietoCreate, "taksonin_nro"> = {
  tyyppi: "",
  sijainti: "",
  sijainnin_selite: "",
  tiedot: "",
  keraaja: "",
  paivays: "",
  viitenro: null,
  viitteen_selite: "",
};

export default function SamplesPage() {
  const { t } = useLanguage();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [records, setRecords] = useState<Naytetieto[]>([]);
  const [taxonName, setTaxonName] = useState("");

  const [tyyppiLista, setTyyppiLista] = useState<ListaKieli[]>([]);
  const [sijaintiLista, setSijaintiLista] = useState<ListaKieli[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taksoni, listData, tyyppiData, sijaintiData] = await Promise.all([
        getTaksoni(id),
        getNaytetieto(id),
        getTaxaList("lista_naytteentyyppi").catch(() => []),
        getTaxaList("lista_naytteensijainti").catch(() => []),
      ]);

      setTaxonName(taksoni.tieteellinen_nimi || "");
      setRecords(listData || []);
      setTyyppiLista(tyyppiData as ListaKieli[]);
      setSijaintiLista(sijaintiData as ListaKieli[]);
    } catch (err: any) {
      setError(err.message || "Failed to load sample information");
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

  const handleEdit = (item: Naytetieto) => {
    setEditingId(item.naytteen_nro);
    setForm({
      tyyppi: item.tyyppi ?? "",
      sijainti: item.sijainti ?? "",
      sijainnin_selite: item.sijainnin_selite ?? "",
      tiedot: item.tiedot ?? "",
      keraaja: item.keraaja ?? "",
      paivays: item.paivays ?? "",
      viitenro: item.viitenro ?? null,
      viitteen_selite: item.viitteen_selite ?? "",
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this sample?")) return;
    try {
      await deleteNaytetieto(itemId);
      await load();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.tyyppi) {
      alert("Sample type is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: NaytetietoCreate = {
        naytteen_nro: editingId || 0,
        taksonin_nro: id,
        tyyppi: form.tyyppi || null,
        sijainti: form.sijainti || null,
        sijainnin_selite: form.sijainnin_selite || null,
        tiedot: form.tiedot || null,
        keraaja: form.keraaja || null,
        paivays: form.paivays || null,
        viitenro: form.viitenro ? parseInt(form.viitenro, 10) : null,
        viitteen_selite: form.viitteen_selite || null,
      };

      if (editingId) {
        await updateNaytetieto(editingId, payload);
      } else {
        await createNaytetieto(payload);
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
            <ArrowLeft size={18} /> <span className="ml-2">Sample Information</span>
          </Link>
        </div>
        <div className="page-header__actions">
          <button className="btn-primary" onClick={openAdd} disabled={saving || formOpen}>
            <Plus size={14} className="mr-2" /> {t("common.add")} Sample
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
          <Modal title={editingId ? t("common.edit") : t("common.add")} onClose={closeForm}>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.sampleType')}</label>
                <select value={form.tyyppi} onChange={e => setForm({ ...form, tyyppi: e.target.value })} required style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
                  <option value=""></option>
                  {tyyppiLista.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.sampleLocation')}</label>
                <select value={form.sijainti} onChange={e => setForm({ ...form, sijainti: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }}>
                  <option value=""></option>
                  {sijaintiLista.map(o => <option key={o.id} value={o.nimi || ""}>{o.nimi}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.locationExplanation')}</label>
                <input type="text" value={form.sijainnin_selite} onChange={e => setForm({ ...form, sijainnin_selite: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.sampleDetails')}</label>
                <textarea value={form.tiedot} onChange={e => setForm({ ...form, tiedot: e.target.value })} rows={4} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.collector')}</label>
                <input type="text" value={form.keraaja} onChange={e => setForm({ ...form, keraaja: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
              </div>

              <div>
                <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.date')}</label>
                <input type="date" value={form.paivays || ""} onChange={e => setForm({ ...form, paivays: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.reference')}</label>
                  <input type="number" value={form.viitenro ?? ""} onChange={e => setForm({ ...form, viitenro: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
                </div>
                <div>
                  <label style={{ fontSize: "0.8125rem", display: "block", marginBottom: "0.2rem", fontWeight: 600 }}>{t('taxa.referenceExplanation')}</label>
                  <input type="text" value={form.viitteen_selite} onChange={e => setForm({ ...form, viitteen_selite: e.target.value })} style={{ width: "100%", padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--foreground)" }} />
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <><Loader2 size={14} className="animate-spin mr-2" /> {t("common.saving")}</> : <><Save size={16} className="mr-2" /> {editingId ? "Update" : "Add"}</>}
                </button>
              </div>
            </form>
          </Modal>
        )}

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Existing Samples</h2>
          </div>

          {(!records || records.length === 0) ? (
            <div className="card">
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: 0 }}>No sample information recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
              {(records || []).map(item => (
                <div key={item.naytteen_nro} className="card" style={{ borderLeft: editingId === item.naytteen_nro ? "3px solid var(--accent)" : "3px solid transparent", background: editingId === item.naytteen_nro ? "var(--background)" : "var(--card)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "0.2rem" }}>
                        {item.tyyppi || "—"}
                      </div>
                      <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.25rem" }}>
                        {item.sijainti && <span>Location: {item.sijainti} </span>}
                        {item.sijainnin_selite && <span style={{ color: "var(--muted)" }}>({item.sijainnin_selite})</span>}
                      </div>
                      {item.tiedot && (
                        <div style={{ fontSize: "0.8125rem", color: "var(--foreground)", marginTop: "0.4rem", whiteSpace: "pre-wrap" }}>
                          {item.tiedot}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
                        {item.keraaja && <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>Collector: {item.keraaja}</div>}
                        {item.paivays && <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>Date: {item.paivays}</div>}
                      </div>
                      {(item.viitenro || item.viitteen_selite) && (
                        <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "0.4rem" }}>
                          Ref: {item.viitenro} {item.viitteen_selite ? `- ${item.viitteen_selite}` : ''}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "0.25rem" }}>
                      <button type="button" onClick={() => handleEdit(item)} className="btn-secondary" style={{ padding: "0.25rem" }} title="Edit"><Edit2 size={14} /></button>
                      <button type="button" onClick={() => handleDelete(item.naytteen_nro)} className="btn-destructive" style={{ padding: "0.25rem" }} title="Delete"><Trash2 size={14} /></button>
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
