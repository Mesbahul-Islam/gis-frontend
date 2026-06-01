import { apiFetch } from "./client";
import type { Taksoni, TaksoniCreate, TaksoniPage } from "../types";

export async function getTaksonit(page = 1, pageSize = 25, search?: string): Promise<TaksoniPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (search) params.set("search", search);
  return apiFetch<TaksoniPage>(`/taksoni/?${params}`);
}

export async function getTaksoniCount(): Promise<number> {
  const data = await apiFetch<{ count: number }>("/taksoni/count");
  return data.count;
}

export async function getTaksoni(id: number): Promise<Taksoni> {
  return apiFetch<Taksoni>(`/taksoni/${id}`);
}

export async function createTaksoni(data: TaksoniCreate): Promise<Taksoni> {
  return apiFetch<Taksoni>("/taksoni/", { method: "POST", body: data, auth: true });
}

export async function updateTaksoni(id: number, data: TaksoniCreate): Promise<Taksoni> {
  return apiFetch<Taksoni>(`/taksoni/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteTaksoni(id: number): Promise<void> {
  return apiFetch<void>(`/taksoni/${id}`, { method: "DELETE", auth: true });
}
