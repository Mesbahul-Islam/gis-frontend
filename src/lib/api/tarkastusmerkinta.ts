import { apiFetch } from "./client";
import type { Tarkastusmerkinta, TarkastusmerkintaCreate, PaginatedResponse } from "../types";

export async function getTarkastusmerkinnatBySijoituspaikka(sijoituspaikan_nro: number): Promise<Tarkastusmerkinta[]> {
  const data = await apiFetch<PaginatedResponse<Tarkastusmerkinta>>(`/tarkastusmerkinta/?sijoituspaikan_nro=${sijoituspaikan_nro}&page_size=1000`);
  return data.items;
}

export async function createTarkastusmerkinta(data: TarkastusmerkintaCreate): Promise<Tarkastusmerkinta> {
  return await apiFetch<Tarkastusmerkinta>("/tarkastusmerkinta/", {
    method: "POST",
    body: data,
    auth: true,
  });
}

export async function updateTarkastusmerkinta(tarkastusnro: number, data: TarkastusmerkintaCreate): Promise<Tarkastusmerkinta> {
  return await apiFetch<Tarkastusmerkinta>(`/tarkastusmerkinta/${tarkastusnro}`, {
    method: "PUT",
    body: data,
    auth: true,
  });
}

export async function deleteTarkastusmerkinta(tarkastusnro: number): Promise<void> {
  await apiFetch<void>(`/tarkastusmerkinta/${tarkastusnro}`, {
    method: "DELETE",
    auth: true,
  });
}
