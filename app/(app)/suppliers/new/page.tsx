"use client";
import { useAuthGuard } from "@/hooks/useAuthGuard";


import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Truck } from "lucide-react";
import { createLahettaja } from "@/lib/api/suppliers";
import type { LahettajaCreate } from "@/lib/types";
import { useLanguage } from "@/contexts/LanguageContext";
import SupplierForm from "@/components/ui/SupplierForm";

export default function NewSupplierPage() {
  useAuthGuard();
  const router = useRouter();
  const { t } = useLanguage();

  async function handleSubmit(data: LahettajaCreate) {
    const created = await createLahettaja(data);
    router.push(`/suppliers/${created.lahettajanro}`);
  }

  return (
    <div >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href="/suppliers" className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Truck size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>{t('suppliers.titleNew')}</h1>
      </div>
      <SupplierForm onSubmit={handleSubmit} cancelHref="/suppliers" submitLabel={t('suppliers.create')} />
    </div>
  );
}
