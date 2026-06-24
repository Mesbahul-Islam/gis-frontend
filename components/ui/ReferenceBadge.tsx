"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import type { Viite } from "@/lib/types";

export default function ReferenceBadge({ id }: { id: number }) {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ items: Viite[] }>(`/viite/?viitenro=${id}`);
        if (res.items && res.items.length > 0) {
          const v = res.items[0];
          
          // Use viitteen_lyhenne as it is what the old app displayed.
          // Fallback to kirjan_nimi or tekija if missing.
          let fullText = v.viitteen_lyhenne;
          if (!fullText) {
             const fallback = [v.tekija, v.vuosi ? `(${v.vuosi})` : "", v.kirjan_nimi].filter(Boolean).join(" ").trim();
             fullText = fallback || `Reference #${id}`;
          }
          
          setText(fullText);
        } else {
          setText(`Unknown Ref #${id}`);
        }
      } catch (e) {
        setText(`Ref #${id}`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <span style={{ display: "inline-flex", alignItems: "center", color: "var(--muted)", fontSize: "0.8em" }}><Loader2 size={12} className="animate-spin" style={{ marginRight: "4px" }} /> Loading...</span>;
  return <span style={{ color: "var(--accent)" }} title={`Reference ID: ${id}`}>{text}</span>;
}
