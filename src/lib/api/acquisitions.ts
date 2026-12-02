import { apiFetch } from "./client";
import type { Hankintatiedot, HankintatiedotCreate, HankintatiedotPage, AlkuperaaKoskevatTiedot, AlkuperaaKoskevatTiedotCreate, PuutarhassaViljelynTarkoitus, PuutarhassaViljelynTarkoitusCreate, Osastopaikka, OsastopaikkaCreate, ListaOsasto, Sijoituspaikka, SijoituspaikkaCreate, ListaStatus, Toimenpide, ToimenpideCreate, Maaritysmerkinta, MaaritysmerkintaCreate, Naytetietoja, NaytetietojaCreate } from "../types";

export async function getHankintatiedotPage(page = 1, pageSize = 25, search?: string): Promise<HankintatiedotPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (search) params.set("search", search);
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
  const data = await apiFetch<{ items: { id: number; nimi: string }[] }>("/lista_alkuperatyyppi/?page_size=200");
  return data.items.filter(item => item.nimi && item.nimi.trim());
}

export async function getCultivationPurposesByHankintaID(hankintaID: number): Promise<PuutarhassaViljelynTarkoitus[]> {
  const data = await apiFetch<{ items: PuutarhassaViljelynTarkoitus[]; total: number }>(
    `/puutarhassa_viljelyn_tarkoitus/?hankintaID=${hankintaID}&page=1&page_size=1000`
  );
  return data.items.sort((a, b) => b.viljely_nro - a.viljely_nro);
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
  return data.items.sort((a, b) => b.osaston_numero - a.osaston_numero);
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

// ── Toimenpide (Measures/Actions) ──────────────────

export async function getToimenpiteetByHankintaID(hankintaID: number): Promise<Toimenpide[]> {
  const data = await apiFetch<{ items: Toimenpide[]; total: number }>(`/toimenpide/?hankintaID=${hankintaID}&page_size=100`);
  return data.items
    .filter(item => !item.deleted_at)
    .sort((a, b) => b.toimenpide_nro - a.toimenpide_nro);
}

export async function createToimenpide(data: ToimenpideCreate): Promise<Toimenpide> {
  return apiFetch<Toimenpide>("/toimenpide/", { method: "POST", body: data, auth: true });
}

export async function updateToimenpide(id: number, data: ToimenpideCreate): Promise<Toimenpide> {
  return apiFetch<Toimenpide>(`/toimenpide/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteToimenpide(id: number): Promise<void> {
  return apiFetch(`/toimenpide/${id}`, { method: "DELETE", auth: true });
}

// ── Maaritysmerkinta (Identification log) ──────────────────

export async function getMaaritysmerkinnatByHankintaID(hankintaID: number): Promise<Maaritysmerkinta[]> {
  const data = await apiFetch<{ items: Maaritysmerkinta[]; total: number }>(`/maaritysmerkinta/?hankintaID=${hankintaID}&page_size=100`);
  return data.items.sort((a, b) => b.maaritysnro - a.maaritysnro);
}

export async function createMaaritysmerkinta(data: MaaritysmerkintaCreate): Promise<Maaritysmerkinta> {
  return apiFetch<Maaritysmerkinta>("/maaritysmerkinta/", { method: "POST", body: data, auth: true });
}

export async function updateMaaritysmerkinta(id: number, data: MaaritysmerkintaCreate): Promise<Maaritysmerkinta> {
  return apiFetch<Maaritysmerkinta>(`/maaritysmerkinta/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteMaaritysmerkinta(id: number): Promise<void> {
  return apiFetch(`/maaritysmerkinta/${id}`, { method: "DELETE", auth: true });
}

// ── Naytetietoja (Sample Information) ───────────────────────

export async function getNaytetietojaByHankintaID(hankintaID: number): Promise<Naytetietoja[]> {
  const data = await apiFetch<{ items: Naytetietoja[]; total: number }>(`/hankintatiedot/${hankintaID}/naytetietoja?page_size=100`);
  return data.items.sort((a, b) => b.naytteen_nro - a.naytteen_nro);
}

export async function createNaytetietoja(data: NaytetietojaCreate): Promise<Naytetietoja> {
  return apiFetch<Naytetietoja>("/naytetietoja/", { method: "POST", body: data, auth: true });
}

export async function updateNaytetietoja(id: number, data: NaytetietojaCreate): Promise<Naytetietoja> {
  return apiFetch<Naytetietoja>(`/naytetietoja/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteNaytetietoja(id: number): Promise<void> {
  return apiFetch(`/naytetietoja/${id}`, { method: "DELETE", auth: true });
}

export async function getListaNaytteenTyyppi(): Promise<ListaStatus[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
  const data = await apiFetch<{ items: any[]; total: number }>("/lista_naytteentyyppi/?page_size=200");
  return data.items.map(item => ({
    ID: item.id ?? item.ID,
    NIMI: item.nimi ?? item.NIMI,
    KOODI: item.koodi ?? item.KOODI
  })).filter(item => item.NIMI && item.NIMI.trim());
}

export async function getListaNaytteenSijainti(): Promise<ListaStatus[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
  const data = await apiFetch<{ items: any[]; total: number }>("/lista_naytteensijainti/?page_size=200");
  return data.items.map(item => ({
    ID: item.id ?? item.ID,
    NIMI: item.nimi ?? item.NIMI,
    KOODI: item.koodi ?? item.KOODI
  })).filter(item => item.NIMI && item.NIMI.trim());
}

export async function getListaOsasto(): Promise<ListaOsasto[]> {
  const data = await apiFetch<{ items: ListaOsasto[]; total: number }>("/lista_osasto/?page_size=500");
  return data.items.filter(item => item.NIMI && item.NIMI.trim());
}

export async function getSijoituspaikka(sijoituspaikan_nro: number): Promise<Sijoituspaikka> {
  return apiFetch<Sijoituspaikka>(`/sijoituspaikka/${sijoituspaikan_nro}`);
}

export async function getSijoituspaikatByOsastoNumero(osaston_numero: number): Promise<Sijoituspaikka[]> {
  const data = await apiFetch<{ items: Sijoituspaikka[]; total: number }>(
    `/sijoituspaikka/?osaston_numero=${osaston_numero}&page_size=100`
  );
  return data.items.sort((a, b) => b.sijoituspaikan_nro - a.sijoituspaikan_nro);
}

export async function createSijoituspaikka(data: SijoituspaikkaCreate): Promise<Sijoituspaikka> {
  return apiFetch<Sijoituspaikka>("/sijoituspaikka/", { method: "POST", body: data, auth: true });
}

export async function updateSijoituspaikka(sijoituspaikan_nro: number, data: SijoituspaikkaCreate): Promise<Sijoituspaikka> {
  return apiFetch<Sijoituspaikka>(`/sijoituspaikka/${sijoituspaikan_nro}`, { method: "PUT", body: data, auth: true });
}

export async function deleteSijoituspaikka(sijoituspaikan_nro: number): Promise<void> {
  return apiFetch(`/sijoituspaikka/${sijoituspaikan_nro}`, { method: "DELETE", auth: true });
}

export async function getListaStatus(): Promise<ListaStatus[]> {
  const data = await apiFetch<{ items: ListaStatus[]; total: number }>("/lista_status/?page_size=200");
  return data.items.filter(item => item.NIMI && item.NIMI.trim());
}

export async function getListaMaarittaja(): Promise<{ ID: number; NIMI: string | null }[]> {
  const data = await apiFetch<{ items: { id: number; nimi: string | null }[] }>("/lista_maarittaja/?page_size=200");
  return data.items
    .map(item => ({ ID: item.id, NIMI: item.nimi }))
    .filter(item => item.NIMI && item.NIMI.trim());
}

export async function getListaMaaritystaso(): Promise<{ ID: number; NIMI: string | null }[]> {
  const data = await apiFetch<{ items: { id: number; nimi: string | null }[] }>("/lista_maaritysmerkinta/?page_size=200");
  return data.items
    .map(item => ({ ID: item.id, NIMI: item.nimi }))
    .filter(item => item.NIMI && item.NIMI.trim());
}

export async function getListaViljelynTarkoitus(): Promise<{ ID: number; NIMI: string | null }[]> {
  const data = await apiFetch<{ items: { ID: number; NIMI: string | null }[] }>("/lista_viljelyn_tarkoitus/?page_size=200");
  return data.items.filter(item => item.NIMI && item.NIMI.trim());
}
// ── Kasvatustietoja (Seed Situation / Cultivation Records) ────────────

import type { Kasvatustietoja, KasvatustietojaCreate, ListaSiemeniaJaljella } from "../types";

export async function getKasvatustietojaByHankintaID(hankintaID: number): Promise<Kasvatustietoja[]> {
  const data = await apiFetch<{ items: Kasvatustietoja[]; total: number }>(
    `/kasvatustietoja/?hankintaID=${hankintaID}&page_size=100`
  );
  return data.items.sort((a, b) => b.lisatietojen_nro_kasvatus - a.lisatietojen_nro_kasvatus);
}

export async function createKasvatustietoja(data: KasvatustietojaCreate): Promise<Kasvatustietoja> {
  return apiFetch<Kasvatustietoja>("/kasvatustietoja/", { method: "POST", body: data, auth: true });
}

export async function updateKasvatustietoja(lisatietojen_nro_kasvatus: number, data: KasvatustietojaCreate): Promise<Kasvatustietoja> {
  return apiFetch<Kasvatustietoja>(`/kasvatustietoja/${lisatietojen_nro_kasvatus}`, { method: "PUT", body: data, auth: true });
}

export async function getListaSiemeniaJaljella(): Promise<ListaSiemeniaJaljella[]> {
  const data = await apiFetch<{ items: ListaSiemeniaJaljella[]; total: number }>("/lista_siemenia_jaljella/?page_size=100");
  return data.items.filter(item => item.siemenia_jaljella && item.siemenia_jaljella.trim());
}
