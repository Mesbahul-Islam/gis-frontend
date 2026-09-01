"use client";
import { useAuthGuard } from "@/hooks/useAuthGuard";

import { useLanguage } from "@/contexts/LanguageContext";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { createHankinta } from "@/lib/api/acquisitions";
import type { HankintatiedotCreate } from "@/lib/types";
import AcquisitionForm from "@/components/ui/AcquisitionForm";

export default function NewAcquisitionPage() {
  useAuthGuard();
  const { t } = useLanguage();
  const router = useRouter();

  async function handleSubmit(data: HankintatiedotCreate) {
    const created = await createHankinta(data);
    router.push(`/acquisitions/${created.hankintaID}`);
  }

  return (
    <div >
      <div className="page-header">
        <div className="page-header__title">
          <Link href="/acquisitions" className="btn-icon">
            <ArrowLeft size={18} />
          </Link>
          <Package size={22} color="var(--accent)" />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>{t('acquisitions.addAcquisition')}</h1>
        </div>
      </div>
      <AcquisitionForm onSubmit={handleSubmit} cancelHref="/acquisitions" submitLabel={t('acquisitions.createAcquisition')} />
    </div>
  );
}
