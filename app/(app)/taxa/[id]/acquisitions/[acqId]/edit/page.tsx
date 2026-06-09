"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, Loader2 } from "lucide-react";
import { getHankinta, updateHankinta } from "@/lib/api/acquisitions";
import type { Hankintatiedot, HankintatiedotCreate } from "@/lib/types";
import AcquisitionForm from "@/components/ui/AcquisitionForm";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function EditAcquisitionPage() {
  const params = useParams();
  const router = useRouter();
  const taxonId = Number(params.id);
  const acqId = Number(params.acqId);

  const [acquisition, setAcquisition] = useState<Hankintatiedot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHankinta(acqId)
      .then(setAcquisition)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [acqId]);

  async function handleSubmit(data: HankintatiedotCreate) {
    await updateHankinta(acqId, data);
    router.push(`/acquisitions/${acqId}`);
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  if (error) return <ErrorMessage message={error} />;
  if (!acquisition) return <ErrorMessage message="Acquisition not found" />;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <Link href={`/taxa/${taxonId}`} className="btn-icon">
          <ArrowLeft size={18} />
        </Link>
        <Package size={22} color="var(--accent)" />
        <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Edit Acquisition #{acqId}</h1>
      </div>
      <AcquisitionForm
        initial={acquisition}
        fixedTaksoninNro={taxonId}
        onSubmit={handleSubmit}
        cancelHref={`/taxa/${taxonId}`}
        submitLabel="Save Changes"
      />
    </div>
  );
}
