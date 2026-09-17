"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Leaf, Trash2, Loader2 } from "lucide-react";
import { getTaksoni, deleteTaksoni } from "@/lib/api/taxa";
import { getHankintatiedotByTaksoni, deleteHankinta } from "@/lib/api/acquisitions";
import { isAuthenticated } from "@/lib/api/client";
import type { Taksoni, Hankintatiedot } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import TaxonNav from "@/components/ui/TaxonNav";
import ReferenceBadge from "@/components/ui/ReferenceBadge";
import SupplierBadge from "@/components/ui/SupplierBadge";
import { useLanguage } from "@/contexts/LanguageContext";

function Field({ label, value }: { label: string; value: React.ReactNode | string | number | null | undefined }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
      <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{label}</dt>
      <dd style={{ fontSize: "0.875rem", margin: 0 }}>{value}</dd>
    </div>
  );
}


function parseReference(val: string | null | undefined) {
  if (!val) return null;
  const num = parseInt(val, 10);
  if (!isNaN(num) && num > 0 && num.toString() === val.trim()) {
    return <ReferenceBadge id={num} />;
  }
  return val;
}

export default function TaxonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { t } = useLanguage();

  const [taxon, setTaxon] = useState<Taksoni | null>(null);
  const [acquisitions, setAcquisitions] = useState<Hankintatiedot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
    async function load() {
      try {
        const [t, acqs] = await Promise.all([
          getTaksoni(id),
          getHankintatiedotByTaksoni(id),
        ]);
        setTaxon(t);
        setAcquisitions(acqs);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load taxon");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleDeleteTaxon() {
    if (!taxon) return;
    if (!confirm(t('taxa.deleteConfirm').replace('{name}', taxon.tieteellinen_nimi))) return;
    try {
      await deleteTaksoni(id);
      router.push("/taxa");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t('taxa.deleteFailed'));
    }
  }

  async function handleDeleteAcquisition(acqId: number) {
    if (!confirm(t('taxa.deleteAcqConfirm'))) return;
    try {
      await deleteHankinta(acqId);
      setAcquisitions((prev) => prev.filter((a) => a.hankintaID !== acqId));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t('taxa.deleteFailed'));
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> {t('taxa.loading')}
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!taxon) return <ErrorMessage message={t('taxa.notFound')} />;

  return (
    <div>
      <Link href="/taxa" className="btn-icon">
        <ArrowLeft size={18} /> <span className="ml-2">{t('taxa.overview')}</span>
      </Link>
      {/* Header */}
      <div className="page-header mt-4 bg-[var(--accent)] text-white p-8 !rounded-2xl" >
        <div className="flex flex-col">
          <div className="page-header__title">
            <h1 className="text-xl md:text-2xl italic font-bold">
              {taxon.tieteellinen_nimi}
            </h1>
            <Leaf size={22} color="var(--accent)" />
          </div>
          <h2 className="text-md"> #{taxon.taksonin_nro}</h2>
        </div>

        {authed && (
          <div className="page-header__actions">
            <Link href={`/taxa/${id}/edit`} className="btn-secondary">
              <Pencil size={14} /> {t('taxa.edit')}
            </Link>
            <button className="btn-destructive" onClick={handleDeleteTaxon}>
              <Trash2 size={14} /> {t('taxa.delete')}
            </button>
          </div>
        )}
      </div>

      <TaxonNav taxonId={id} />

      {/* Details */}
      <div className="" style={{ marginBottom: "1rem" }}>
        <h2 className="text-2xl font-semibold mb-4">{t('taxa.details')}</h2>
        <dl style={{ margin: 0 }}>
          <Field label={t('taxa.scientificName')} value={taxon.tieteellinen_nimi} />
          <Field label={t('taxa.taxonNumber')} value={taxon.taksonin_nro} />
          <Field label={t('taxa.genus')} value={taxon.suku} />
          <Field label={t('taxa.genusAuthor')} value={taxon.suvun_auktori} />
          <Field label={t('taxa.species')} value={taxon.laji} />
          <Field label={t('taxa.speciesAuthor')} value={taxon.lajin_auktori} />
          <Field label={t('taxa.speciesReference')} value={parseReference(taxon.lajin_viite)} />
          <Field label={t('taxa.speciesReference2')} value={parseReference(taxon.lajin_viite2)} />
          <Field label={t('taxa.subLevel1')} value={taxon.alataso_1} />
          <Field label={t('taxa.subLevel1Author')} value={taxon.alatason_1_auktori} />
          <Field label={t('taxa.subLevel1Reference')} value={taxon.alatason_1_viite ? <ReferenceBadge id={taxon.alatason_1_viite} /> : null} />
          <Field label={t('taxa.subLevel2')} value={taxon.alataso_2} />
          <Field label={t('taxa.subLevel2Author')} value={taxon.alatason_2_auktori} />
          <Field label={t('taxa.subLevel2Reference')} value={taxon.alatason_2_viite ? <ReferenceBadge id={taxon.alatason_2_viite} /> : null} />
          <Field label={t('taxa.subLevel3')} value={taxon.alataso_3} />
          <Field label={t('taxa.subLevel3Author')} value={taxon.alatason_3_auktori} />
          <Field label={t('taxa.subLevel3Reference')} value={taxon.alatason_3_viite ? <ReferenceBadge id={taxon.alatason_3_viite} /> : null} />
          <Field label={t('taxa.subLevel4')} value={taxon.alataso_4} />
          <Field label={t('taxa.subLevel4Author')} value={taxon.alatason_4_auktori} />
          <Field label={t('taxa.subLevel4Reference')} value={taxon.alatason_4_viite ? <ReferenceBadge id={taxon.alatason_4_viite} /> : null} />
          <Field label={t('taxa.hybridInformation')} value={taxon.risteymatiedot} />
          <Field label={t('taxa.hybridInformationAuthor')} value={taxon.risteymatietojen_auktori} />
          <Field label={t('taxa.hybridInformationReference')} value={parseReference(taxon.risteymaviite)} />
          <Field label={t('taxa.otherInformation')} value={taxon.muita_tietoja} />
          <Field label={t('taxa.generalReference')} value={parseReference(taxon.yleis_viite)} />
          <Field label={t('taxa.reference')} value={taxon.viitenro ? <ReferenceBadge id={taxon.viitenro} /> : null} />
          <Field label={t('taxa.infoCheckedFromPUT')} value={taxon.puttia} />
          <Field label={t('taxa.lastUpdated')} value={taxon.viimeinen_paivityspvm} />
        </dl>
      </div>

      {/* Acquisitions */}
      <div className="" style={{ padding: 0, marginTop: "2rem" }}>
        <div style={{ padding: "1rem 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="text-lg font-semibold">
            {t('taxa.acquisitions')} ({acquisitions.length})
          </h2>
          {authed && (
            <Link href={`/taxa/${id}/acquisitions/new`} className="btn-primary" style={{ fontSize: "0.8125rem", padding: "0.375rem 0.625rem" }}>
              <Plus size={13} /> {t('taxa.addAcquisition')}
            </Link>
          )}
        </div>
        {acquisitions.length === 0 ? (
          <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--muted)", fontSize: "0.875rem" }}>
            {t('taxa.noAcquisitions')}
          </div>
        ) : (
          <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid var(--border)" }}>
            <div className="table-scroll overflow-x-auto">
              <table style={{ borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('taxa.id')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('taxa.name')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('taxa.supplierNo')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('taxa.arrival')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none" }}>{t('taxa.year')}</th>
                    <th style={{ backgroundColor: "var(--accent)", color: "white", borderBottom: "none", width: "80px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {acquisitions.map((a) => (
                    <tr 
                      key={a.hankintaID}
                      onClick={() => router.push(`/acquisitions/${a.hankintaID}`)}
                      style={{ cursor: "pointer" }}
                      className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <td>
                        <Link href={`/acquisitions/${a.hankintaID}`} onClick={(e) => e.stopPropagation()} style={{ color: "var(--accent)", textDecoration: "none" }}>
                          {a.hankintanumero || "—"}
                        </Link>
                      </td>
                      <td>{a.hankintanimi ?? "—"}</td>
                      <td>{a.lahettajanro ? <SupplierBadge id={a.lahettajanro} /> : "—"}</td>
                      <td style={{ color: "var(--muted)" }}>{a.saapumispvm ?? "—"}</td>
                      <td style={{ color: "var(--muted)" }}>{a.vuosiluku ?? a.vuosi ?? "—"}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        {authed && (
                          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", alignItems: "center" }}>
                            <Link href={`/taxa/${id}/acquisitions/${a.hankintaID}/edit`} className="btn-secondary btn-sm" onClick={(e) => e.stopPropagation()}>
                              <Pencil size={14} /> {t('taxa.edit')}
                            </Link>
                            <button
                              className="btn-destructive btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAcquisition(a.hankintaID);
                              }}
                            >
                              <Trash2 size={14} /> {t('taxa.delete')}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div >
  );
}
