"use client";
import { useAuthGuard } from "@/hooks/useAuthGuard";


import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Truck, Loader2 } from "lucide-react";
import { getLahettaja, updateLahettaja } from "@/lib/api/suppliers";
import type { Lahettaja, LahettajaCreate } from "@/lib/types";
import SupplierForm from "@/components/ui/SupplierForm";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function EditSupplierPage() {
  useAuthGuard();
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const id = Number(params.id);

  const [supplier, setSupplier] = useState<Lahettaja | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getLahettaja(id)
      .then(setSupplier)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : t('suppliers.loadFailed')))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(data: LahettajaCreate) {
    await updateLahettaja(id, data);
    router.push(`/suppliers/${id}`);
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> {t('suppliers.loadingGeneric')}
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!supplier) return <ErrorMessage message={t('suppliers.notFound')} />;

  return (
    <div >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href={`/suppliers/${id}`} className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Truck size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
          {t('suppliers.titleEdit')}{supplier.lahettajan_nimi ?? t('suppliers.supplierIdFallback').replace('{id}', String(id))}
        </h1>
      </div>
      <SupplierForm initial={supplier} onSubmit={handleSubmit} cancelHref={`/suppliers/${id}`} submitLabel={t('suppliers.save')} />
    </div>
  );
}
