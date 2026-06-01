import { apiFetch } from "./client";
import type { Lahettaja, LahettajaCreate } from "../types";

export async function getLahettajat(skip = 0, limit = 25, search?: string): Promise<Lahettaja[]> {
  const params = new URLSearchParams({ skip: String(skip), limit: String(limit) });
  if (search) params.set("search", search);
  return apiFetch<Lahettaja[]>(`/lahettaja/?${params}`);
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
