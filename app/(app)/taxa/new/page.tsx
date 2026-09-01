"use client";
import { useAuthGuard } from "@/hooks/useAuthGuard";


import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { createTaksoni } from "@/lib/api/taxa";
import type { TaksoniCreate } from "@/lib/types";
import TaxonForm from "@/components/ui/TaxonForm";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NewTaxonPage() {
  useAuthGuard();
  const router = useRouter();
  const { t } = useLanguage();

  async function handleSubmit(data: TaksoniCreate) {
    const created = await createTaksoni(data);
    router.push(`/taxa/${created.taksonin_nro}`);
  }

  return (
    <div >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href="/taxa" className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Leaf size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>{t('taxa.newTaxon')}</h1>
      </div>
      <TaxonForm onSubmit={handleSubmit} cancelHref="/taxa" submitLabel={t('taxa.createTaxon')} />
    </div>
  );
}
