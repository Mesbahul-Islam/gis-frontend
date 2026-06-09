import { apiFetch } from "./client";
import type { Hankintatiedot, HankintatiedotCreate, HankintatiedotPage, AlkuperaaKoskevatTiedot, AlkuperaaKoskevatTiedotCreate, PuutarhassaViljelynTarkoitus, PuutarhassaViljelynTarkoitusCreate, Osastopaikka, OsastopaikkaCreate, ListaOsasto } from "../types";

export async function getHankintatiedotPage(page = 1, pageSize = 25): Promise<HankintatiedotPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  return apiFetch<HankintatiedotPage>(`/hankintatiedot/?${params}`);
}

export async function getHankintatiedotByTaksoni(taksoninNro: number): Promise<Hankintatiedot[]> {
  const data = await apiFetch<HankintatiedotPage>(`/hankintatiedot/?taksonin_nro=${taksoninNro}&page=1&page_size=10000`);
  return data.items;
}

export async function getHankintaCountForTaksoni(taksoninNro: number): Promise<number> {
  const data = await apiFetch<HankintatiedotPage>(`/hankintatiedot/?taksonin_nro=${taksoninNro}&page=1&page_size=1`);
  return data.total;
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

export async function getAlkuperaByHankintaID(hankintaID: number): Promise<AlkuperaaKoskevatTiedot | null> {
  const data = await apiFetch<{ items: AlkuperaaKoskevatTiedot[]; total: number }>(
    `/alkuperaa_koskevat_tiedot/?hankintaID=${hankintaID}&page=1&page_size=1`
  );
  return data.items[0] ?? null;
}

export async function createAlkupera(data: AlkuperaaKoskevatTiedotCreate): Promise<AlkuperaaKoskevatTiedot> {
  return apiFetch<AlkuperaaKoskevatTiedot>("/alkuperaa_koskevat_tiedot/", { method: "POST", body: data, auth: true });
}

export async function updateAlkupera(alkuperaNro: number, data: AlkuperaaKoskevatTiedotCreate): Promise<AlkuperaaKoskevatTiedot> {
  return apiFetch<AlkuperaaKoskevatTiedot>(`/alkuperaa_koskevat_tiedot/${alkuperaNro}`, { method: "PUT", body: data, auth: true });
}

export async function getListaAlkuperatyyppi(): Promise<{ id: number; nimi: string }[]> {
  const data = await apiFetch<{ items: { id: number; nimi: string }[] }>("/lista_alkuperatyyppi/?page=1&page_size=200");
  return data.items;
}

export async function getCultivationPurposesByHankintaID(hankintaID: number): Promise<PuutarhassaViljelynTarkoitus[]> {
  const data = await apiFetch<{ items: PuutarhassaViljelynTarkoitus[]; total: number }>(
    `/puutarhassa_viljelyn_tarkoitus/?hankintaID=${hankintaID}&page=1&page_size=1000`
  );
  return data.items;
}

export async function createCultivationPurpose(data: PuutarhassaViljelynTarkoitusCreate): Promise<PuutarhassaViljelynTarkoitus> {
  return apiFetch<PuutarhassaViljelynTarkoitus>("/puutarhassa_viljelyn_tarkoitus/", { method: "POST", body: data, auth: true });
}

export async function updateCultivationPurpose(viljelyNro: number, data: PuutarhassaViljelynTarkoitusCreate): Promise<PuutarhassaViljelynTarkoitus> {
  return apiFetch<PuutarhassaViljelynTarkoitus>(`/puutarhassa_viljelyn_tarkoitus/${viljelyNro}`, { method: "PUT", body: data, auth: true });
}

export async function deleteCultivationPurpose(viljelyNro: number): Promise<void> {
  return apiFetch(`/puutarhassa_viljelyn_tarkoitus/${viljelyNro}`, { method: "DELETE", auth: true });
}

// ── Osastopaikka (Department / Section location) ──────────────────

export async function getOsastopaikatByHankintaID(hankintaID: number): Promise<Osastopaikka[]> {
  const data = await apiFetch<{ items: Osastopaikka[]; total: number }>(
    `/osastopaikka/?hankintaID=${hankintaID}&page_size=100`
  );
  return data.items;
}

export async function createOsastopaikka(data: OsastopaikkaCreate): Promise<Osastopaikka> {
  return apiFetch<Osastopaikka>("/osastopaikka/", { method: "POST", body: data, auth: true });
}

export async function updateOsastopaikka(osastonNro: number, data: OsastopaikkaCreate): Promise<Osastopaikka> {
  return apiFetch<Osastopaikka>(`/osastopaikka/${osastonNro}`, { method: "PUT", body: data, auth: true });
}

export async function deleteOsastopaikka(osastonNro: number): Promise<void> {
  return apiFetch(`/osastopaikka/${osastonNro}`, { method: "DELETE", auth: true });
}

export async function getListaOsasto(): Promise<ListaOsasto[]> {
  const data = await apiFetch<{ items: ListaOsasto[]; total: number }>("/lista_osasto/?page_size=500");
  return data.items;
}

export async function getListaViljelynTarkoitus(): Promise<{ ID: number; NIMI: string | null }[]> {
  const data = await apiFetch<{ items: { ID: number; NIMI: string | null }[] }>("/lista_viljelyn_tarkoitus/?page=1&page_size=200");
  return data.items;
}