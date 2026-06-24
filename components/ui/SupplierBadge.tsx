"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export default function SupplierBadge({ id }: { id: number }) {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ lahettajan_nimi?: string }>(`/lahettaja/${id}`);
        if (res && res.lahettajan_nimi) {
          setText(res.lahettajan_nimi);
        } else {
          setText(`Supplier #${id}`);
        }
      } catch (e) {
        setText(`Supplier #${id}`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <span style={{ display: "inline-flex", alignItems: "center", color: "var(--muted)", fontSize: "0.8em" }}><Loader2 size={12} className="animate-spin" style={{ marginRight: "4px" }} /></span>;
  return <span style={{ color: "var(--accent)" }} title={`Supplier ID: ${id}`}>{text}</span>;
}
