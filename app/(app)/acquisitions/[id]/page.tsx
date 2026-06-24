"use client";
import { useLanguage } from "@/contexts/LanguageContext";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Package, Loader2, Trash2, Pencil } from "lucide-react";
import { getHankinta, deleteHankinta } from "@/lib/api/acquisitions";
import { getTaksoni } from "@/lib/api/taxa";
import { getLahettaja } from "@/lib/api/suppliers";
import { isAuthenticated } from "@/lib/api/client";
import type { Hankintatiedot, Taksoni, Lahettaja } from "@/lib/types";
import ErrorMessage from "@/components/ui/ErrorMessage";
import AcquisitionNav from "@/components/ui/AcquisitionNav";

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
      <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{label}</dt>
      <dd style={{ fontSize: "0.875rem", margin: 0 }}>{String(value)}</dd>
    </div>
  );
}

export default function AcquisitionDetailPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [acquisition, setAcquisition] = useState<Hankintatiedot | null>(null);
  const [taxon, setTaxon] = useState<Taksoni | null>(null);
  const [supplier, setSupplier] = useState<Lahettaja | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authed] = useState(() => isAuthenticated());

  useEffect(() => {
    getHankinta(id)
      .then(async (acq) => {
        setAcquisition(acq);
        const [t, s] = await Promise.allSettled([
          getTaksoni(acq.taksonin_nro),
          getLahettaja(acq.lahettajanro),
        ]);
        if (t.status === "fulfilled") setTaxon(t.value);
        if (s.status === "fulfilled") setSupplier(s.value);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t('common.failedToLoad')))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm(`${t('acquisitions.deleteAcquisitionConfirm', { id })}`)) return;
    try {
      await deleteHankinta(id);
      router.push("/acquisitions");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t('common.failedToDelete'));
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" />{t('acquisitions.loadingAcquisition')}</div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!acquisition) return <ErrorMessage message={t('acquisitions.notFound')} />;

  return (
    <div >
      <div className="flex items-center justify-between mb-12">
        <div className="flex gap-2 items-start">
          <Link href={`/acquisitions/${id}`} className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2 ">

              <Package size={22} color="var(--accent)" />
              <h1 className="text-2xl font-semibold">
                {t('acquisitions.acquisitionNumberHeading', { id })}
              </h1>
            </div>
            <h2 className="text-sm mb-4">{taxon?.tieteellinen_nimi ?? `#${acquisition.taksonin_nro}`}</h2>
          </div>



        </div>
        {authed && (
          <div className="flex gap-2">
            <Link
              href={`/taxa/${acquisition.taksonin_nro}/acquisitions/${id}/edit`}
              className="btn-secondary btn-sm"
            >
              <Pencil size={14} />{t('common.edit')}</Link>
            <button className="btn-destructive btn-sm" onClick={handleDelete}>
              <Trash2 size={14} />{t('common.delete')}</button>
          </div>
        )}
      </div>


      <AcquisitionNav acquisitionId={id} />

      <div className="grid  grid-cols-1 md:grid-cols-2 gap-4 ">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">{t('acquisitions.identity')}</h2>
          <dl style={{ margin: 0 }}>
            <Field label={t('acquisitions.id')} value={acquisition.hankintaID} />
            <Field label={t('acquisitions.acquisitionNumber')} value={acquisition.hankintanumero} />
            <Field label={t('acquisitions.name')} value={acquisition.hankintanimi} />
            <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
              <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{t('acquisitions.taxon')}</dt>
              <dd style={{ fontSize: "0.875rem", margin: 0 }}>
                <Link href={`/taxa/${acquisition.taksonin_nro}`} style={{ color: "var(--accent)", textDecoration: "none", fontStyle: "italic" }}>
                  {taxon?.tieteellinen_nimi ?? `#${acquisition.taksonin_nro}`}
                </Link>
              </dd>
            </div>
            <div className="form-row form-row--textarea" style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)" }}>
              <dt style={{ fontSize: "0.8125rem", color: "var(--muted)", fontWeight: 500 }}>{t('acquisitions.supplier')}</dt>
              <dd style={{ fontSize: "0.875rem", margin: 0 }}>
                <Link href={`/suppliers/${acquisition.lahettajanro}`} style={{ color: "var(--accent)", textDecoration: "none" }}>
                  {supplier ? (supplier.lahettajan_nimi ?? supplier.hakunimi ?? `#${acquisition.lahettajanro}`) : `#${acquisition.lahettajanro}`}
                </Link>
              </dd>
            </div>
            <Field label="Family (Heimo)" value={acquisition.heimo} />
          </dl>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">{t('acquisitions.datesAndOrigin')}</h2>
          <dl style={{ margin: 0 }}>
            <Field label={t('acquisitions.arrivalDate')} value={acquisition.saapumispvm} />
            <Field label={t('acquisitions.year')} value={acquisition.vuosiluku ?? acquisition.vuosi} />
            <Field label={t('acquisitions.lastUpdated')} value={acquisition.lisaysPVM} />
            <Field label={t('acquisitions.howReceived')} value={acquisition.millaisena_saatu} />
            <Field label={t('acquisitions.specialCollection')} value={acquisition.erikoiskokoelma_oma_puutarha} />
            <Field label={t('acquisitions.materialValue')} value={acquisition.materiaalin_arvo} />
          </dl>
        </div>
      </div>


      {(acquisition.lisatiedot || acquisition.kasvin_huomautuksia || acquisition.hankintahistoria || acquisition.lisayshistoria) && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 className="text-lg font-semibold mb-4">{t('acquisitions.notesAndHistory')}</h2>
          <dl style={{ margin: 0 }}>
            <Field label={t('acquisitions.additionalInfo')} value={acquisition.lisatiedot} />
            <Field label={t('acquisitions.remarks')} value={acquisition.kasvin_huomautuksia} />
            <Field label={t('acquisitions.history')} value={acquisition.hankintahistoria} />
            <Field label={t('acquisitions.additionHistory')} value={acquisition.lisayshistoria} />
          </dl>
        </div>
      )}
    </div>
  );
}
