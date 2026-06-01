import { apiFetch } from "./client";
import type { Hankintatiedot, HankintatiedotCreate, HankintatiedotPage } from "../types";

export async function getHankintatiedot(page = 1, pageSize = 25): Promise<Hankintatiedot[]> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  return apiFetch<Hankintatiedot[]>(`/hankintatiedot/?${params}`);
}

export async function getHankintatiedotPage(page = 1, pageSize = 25): Promise<HankintatiedotPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  return apiFetch<HankintatiedotPage>(`/hankintatiedot/?${params}`);
}

export async function getHankintatiedotByTaksoni(taksoninNro: number): Promise<Hankintatiedot[]> {
  // Fetch the paginated response object instead of assuming an array
  const data = await apiFetch<HankintatiedotPage>(`/hankintatiedot/?page=1&page_size=1000`);
  
  // Access the items array within the paginated object to filter
  const items = data?.items ?? [];
  return items.filter((h) => h.taksonin_nro === taksoninNro);
}

export async function getHankinta(id: number): Promise<Hankintatiedot> {
  return apiFetch<Hankintatiedot>(`/hankintatiedot/${id}`);
}

export async function createHankinta(data: HankintatiedotCreate): Promise<Hankintatiedot> {
  return apiFetch<Hankintatiedot>("/hankintatiedot/", { method: "POST", body: data, auth: true });
}

export async function updateHankinta(id: number, data: HankintatiedotCreate): Promise<Hankintatiedot> {
  return apiFetch<Hankintatiedot>(`/hankintatiedot/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteHankinta(id: number): Promise<void> {
  return apiFetch<void>(`/hankintatiedot/${id}`, { method: "DELETE", auth: true });
}