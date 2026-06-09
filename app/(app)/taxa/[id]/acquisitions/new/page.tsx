"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { createHankinta } from "@/lib/api/acquisitions";
import type { HankintatiedotCreate } from "@/lib/types";
import AcquisitionForm from "@/components/ui/AcquisitionForm";

export default function NewAcquisitionPage() {
  const params = useParams();
  const router = useRouter();
  const taxonId = Number(params.id);

  async function handleSubmit(data: HankintatiedotCreate) {
    const created = await createHankinta({ ...data, taksonin_nro: taxonId });
    router.push(`/acquisitions/${created.hankintaID}`);
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href={`/taxa/${taxonId}`} className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Package size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Add Acquisition</h1>
        <span style={{ color: "var(--muted)", fontSize: "0.875rem" }}>for Taxon #{taxonId}</span>
      </div>
      <AcquisitionForm
        fixedTaksoninNro={taxonId}
        onSubmit={handleSubmit}
        cancelHref={`/taxa/${taxonId}`}
        submitLabel="Create Acquisition"
      />
    </div>
  );
}
