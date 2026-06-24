"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Leaf, Loader2 } from "lucide-react";
import { getTaksoni, updateTaksoni } from "@/lib/api/taxa";
import type { Taksoni, TaksoniCreate } from "@/lib/types";
import TaxonForm from "@/components/ui/TaxonForm";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function EditTaxonPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [taxon, setTaxon] = useState<Taksoni | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTaksoni(id)
      .then(setTaxon)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t('taxa.deleteFailed')))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(data: TaksoniCreate) {
    await updateTaksoni(id, data);
    router.push(`/taxa/${id}`);
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> {t('taxa.loadingPlain', 'Loading…')}
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!taxon) return <ErrorMessage message={t('taxa.notFound')} />;

  return (
    <div >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href={`/taxa/${id}`} className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Leaf size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
          {t('taxa.editTaxon', 'Edit:')} <span style={{ fontStyle: "italic" }}>{taxon.tieteellinen_nimi}</span>
        </h1>
      </div>
      <TaxonForm initial={taxon} onSubmit={handleSubmit} cancelHref={`/taxa/${id}`} submitLabel={t('taxa.saveChanges', 'Save Changes')} />
    </div>
  );
}
