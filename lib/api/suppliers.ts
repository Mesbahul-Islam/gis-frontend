import { apiFetch } from "./client";
import type { Lahettaja, LahettajaCreate, LahettajaPage } from "../types";

export async function getLahettajat(page = 1, pageSize = 25, search?: string): Promise<LahettajaPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (search) params.set("search", search);
  const res = await apiFetch<LahettajaPage | Lahettaja[]>(`/lahettaja/?${params}`);
  if (Array.isArray(res)) {
    // Legacy format: server returned raw array — adapt to paginated shape client-side
    const filtered = search
      ? res.filter((s) => {
          const q = search.toLowerCase();
          return (
            s.lahettajan_nimi?.toLowerCase().includes(q) ||
            s.hakunimi?.toLowerCase().includes(q) ||
            s.maa?.toLowerCase().includes(q)
          );
        })
      : res;
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      page_size: pageSize,
      pages: Math.max(1, Math.ceil(filtered.length / pageSize)),
    };
  }
  return res;
}

export async function getLahettajaCount(): Promise<number> {
  return apiFetch<number>("/lahettaja/count");
}

export async function getLahettaja(id: number): Promise<Lahettaja> {
  return apiFetch<Lahettaja>(`/lahettaja/${id}`);
}

export async function createLahettaja(data: LahettajaCreate): Promise<Lahettaja> {
  return apiFetch<Lahettaja>("/lahettaja/", { method: "POST", body: data, auth: true });
}

export async function updateLahettaja(id: number, data: LahettajaCreate): Promise<Lahettaja> {
  return apiFetch<Lahettaja>(`/lahettaja/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteLahettaja(id: number): Promise<void> {
  return apiFetch<void>(`/lahettaja/${id}`, { method: "DELETE", auth: true });
}
