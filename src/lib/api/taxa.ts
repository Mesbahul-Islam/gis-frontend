import { apiFetch } from "./client";
import type { 
  Taksoni, TaksoniCreate, TaksoniPage, 
  Synonyymi, SynonyymiCreate,
  MuunkielinenNimi, MuunkielinenNimiCreate,
  ListaKieli,
  TaksoninViljelytiedot, TaksoninViljelytiedotCreate,
  MaailmanLevinneisyysalue, MaailmanLevinneisyysalueCreate,
  SuomalainenLevinneisyysalue, SuomalainenLevinneisyysalueCreate,
  AlkuperainenKasvupaikka, AlkuperainenKasvupaikkaCreate,
  SuomalainenKasvupaikka, SuomalainenKasvupaikkaCreate,
  SuunniteltuKasvupaikka,
  SuunniteltuKasvupaikkaCreate,
  Ymparistoindikaattoriluonne,
  YmparistoindikaattoriluonneCreate,
  KansainvalisetSopimukset,
  KansainvalisetSopimuksetCreate,
  KasvinKayttotarkoitus,
  KasvinKayttotarkoitusCreate,
  Naytetieto,
  NaytetietoCreate,
} from "../types";

export interface TaksoninHankintatiedotYhteenveto {
  taksonin_nro: number;
  tieteellinen_nimi: string | null;
  suku: string | null;
  laji: string | null;
  auktori: string | null;
  hankintanumerot: string;
  hankinnat_lkm: number;
  searchId: string;
}

export interface TaksoninHankintatiedotYhteenvetoPage {
  items: TaksoninHankintatiedotYhteenveto[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export async function getTaksonit(page = 1, pageSize = 25, search?: string): Promise<TaksoniPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (search) params.set("search", search);
  return apiFetch<TaksoniPage>(`/taksoni/?${params}`);
}

export async function getTaksoninHankintatiedotYhteenvetoPage(page = 1, pageSize = 25, search?: string, sortOrder: string = "default"): Promise<TaksoninHankintatiedotYhteenvetoPage> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize), sort_by: sortOrder });
  if (search) params.set("search", search);
  return apiFetch<TaksoninHankintatiedotYhteenvetoPage>(`/taksoni/hankintatiedot_yhteenveto?${params}`);
}

export async function getTaksoniCount(): Promise<number> {
  return apiFetch<number>("/taksoni/count");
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

// ── Synonyymi (Synonyms) ────────────────────────────────────────────────────────

export async function getSynonyymitByTaksoni(taksonin_nro: number): Promise<Synonyymi[]> {
  const data = await apiFetch<{ items: Synonyymi[]; total: number }>(`/taksoni/${taksonin_nro}/synonyymi?page_size=200`);
  return data.items.sort((a, b) => b.synonyymin_nro - a.synonyymin_nro);
}

export async function createSynonyymi(data: SynonyymiCreate): Promise<Synonyymi> {
  return apiFetch<Synonyymi>("/synonyymi/", { method: "POST", body: data, auth: true });
}

export async function updateSynonyymi(id: number, data: SynonyymiCreate): Promise<Synonyymi> {
  return apiFetch<Synonyymi>(`/synonyymi/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteSynonyymi(id: number): Promise<void> {
  return apiFetch(`/synonyymi/${id}`, { method: "DELETE", auth: true });
}

// ── Muunkielinen Nimi (Other Language Names) ──────────────────────────────────

export async function getMuunkielisetNimetByTaksoni(taksonin_nro: number): Promise<MuunkielinenNimi[]> {
  const data = await apiFetch<{ items: MuunkielinenNimi[]; total: number }>(`/taksoni/${taksonin_nro}/muunkielinen_nimi?page_size=200`);
  return data.items.sort((a, b) => b.nimen_nro - a.nimen_nro);
}

export async function createMuunkielinenNimi(data: MuunkielinenNimiCreate): Promise<MuunkielinenNimi> {
  return apiFetch<MuunkielinenNimi>("/muunkielinen_nimi/", { method: "POST", body: data, auth: true });
}

export async function updateMuunkielinenNimi(id: number, data: MuunkielinenNimiCreate): Promise<MuunkielinenNimi> {
  return apiFetch<MuunkielinenNimi>(`/muunkielinen_nimi/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteMuunkielinenNimi(id: number): Promise<void> {
  return apiFetch(`/muunkielinen_nimi/${id}`, { method: "DELETE", auth: true });
}

// ── Lists ─────────────────────────────────────────────────────────────────────

export async function getTaxaList(endpoint: string): Promise<ListaKieli[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
  const data = await apiFetch<{ items: any[]; total: number }>(`/${endpoint}/?page_size=200`);
  return data.items
    .map(item => ({
      id: item.id ?? item.ID,
      nimi: item.nimi ?? item.NIMI,
    }))
    .filter(item => item.nimi && item.nimi.trim());
}

export async function getListaKieli(): Promise<ListaKieli[]> {
  return getTaxaList("lista_kieli");
}

// ── Taksonin Viljelytiedot (Cultivation & Properties) ─────────────────────────

export async function getTaksoninViljelytiedot(taksonin_nro: number): Promise<TaksoninViljelytiedot | null> {
  const data = await apiFetch<{ items: TaksoninViljelytiedot[]; total: number }>(`/taksoni/${taksonin_nro}/taksonin_viljelytiedot`);
  return data.items.length > 0 ? data.items[0] : null;
}

export async function createTaksoninViljelytiedot(data: TaksoninViljelytiedotCreate): Promise<TaksoninViljelytiedot> {
  return apiFetch<TaksoninViljelytiedot>("/taksonin_viljelytiedot/", { method: "POST", body: data, auth: true });
}

export async function updateTaksoninViljelytiedot(id: number, data: TaksoninViljelytiedotCreate): Promise<TaksoninViljelytiedot> {
  return apiFetch<TaksoninViljelytiedot>(`/taksonin_viljelytiedot/${id}`, { method: "PUT", body: data, auth: true });
}

// ── Maailman Levinneisyysalue (Global Distribution) ───────────────────────────

export async function getMaailmanLevinneisyysalue(taksonin_nro: number): Promise<MaailmanLevinneisyysalue[]> {
  const data = await apiFetch<{ items: MaailmanLevinneisyysalue[]; total: number }>(`/taksoni/${taksonin_nro}/maailman_levinneisyysalue?page_size=200`);
  return data.items.sort((a, b) => b.levinneisyysalueen_nro - a.levinneisyysalueen_nro);
}

export async function createMaailmanLevinneisyysalue(data: MaailmanLevinneisyysalueCreate): Promise<MaailmanLevinneisyysalue> {
  return apiFetch<MaailmanLevinneisyysalue>("/maailman_levinneisyysalue/", { method: "POST", body: data, auth: true });
}

export async function updateMaailmanLevinneisyysalue(id: number, data: MaailmanLevinneisyysalueCreate): Promise<MaailmanLevinneisyysalue> {
  return apiFetch<MaailmanLevinneisyysalue>(`/maailman_levinneisyysalue/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteMaailmanLevinneisyysalue(id: number): Promise<void> {
  return apiFetch(`/maailman_levinneisyysalue/${id}`, { method: "DELETE", auth: true });
}

// ── Suomalainen Levinneisyysalue (Finnish Distribution) ───────────────────────

export async function getSuomalainenLevinneisyysalue(taksonin_nro: number): Promise<SuomalainenLevinneisyysalue[]> {
  const data = await apiFetch<{ items: SuomalainenLevinneisyysalue[]; total: number }>(`/taksoni/${taksonin_nro}/suomalainen_levinneisyysalue?page_size=200`);
  return data.items.sort((a, b) => b.levinneisyysalueen_nro - a.levinneisyysalueen_nro);
}

export async function createSuomalainenLevinneisyysalue(data: SuomalainenLevinneisyysalueCreate): Promise<SuomalainenLevinneisyysalue> {
  return apiFetch<SuomalainenLevinneisyysalue>("/suomalainen_levinneisyysalue/", { method: "POST", body: data, auth: true });
}

export async function updateSuomalainenLevinneisyysalue(id: number, data: SuomalainenLevinneisyysalueCreate): Promise<SuomalainenLevinneisyysalue> {
  return apiFetch<SuomalainenLevinneisyysalue>(`/suomalainen_levinneisyysalue/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteSuomalainenLevinneisyysalue(id: number): Promise<void> {
  return apiFetch(`/suomalainen_levinneisyysalue/${id}`, { method: "DELETE", auth: true });
}

// ── Alkuperainen Kasvupaikka (Original Habitat) ───────────────────────────────

export async function getAlkuperainenKasvupaikka(taksonin_nro: number): Promise<AlkuperainenKasvupaikka[]> {
  const data = await apiFetch<{ items: AlkuperainenKasvupaikka[]; total: number }>(`/taksoni/${taksonin_nro}/alkuperainen_kasvupaikka?page_size=200`);
  return data.items.sort((a, b) => b.alkuperaisen_kasvupaikan_nro - a.alkuperaisen_kasvupaikan_nro);
}

export async function createAlkuperainenKasvupaikka(data: AlkuperainenKasvupaikkaCreate): Promise<AlkuperainenKasvupaikka> {
  return apiFetch<AlkuperainenKasvupaikka>("/alkuperainen_kasvupaikka/", { method: "POST", body: data, auth: true });
}

export async function updateAlkuperainenKasvupaikka(id: number, data: AlkuperainenKasvupaikkaCreate): Promise<AlkuperainenKasvupaikka> {
  return apiFetch<AlkuperainenKasvupaikka>(`/alkuperainen_kasvupaikka/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteAlkuperainenKasvupaikka(id: number): Promise<void> {
  return apiFetch(`/alkuperainen_kasvupaikka/${id}`, { method: "DELETE", auth: true });
}

// ── Suomalainen Kasvupaikka (Finnish Habitat) ─────────────────────────────────

export async function getSuomalainenKasvupaikka(taksonin_nro: number): Promise<SuomalainenKasvupaikka[]> {
  const data = await apiFetch<{ items: SuomalainenKasvupaikka[]; total: number }>(`/taksoni/${taksonin_nro}/suomalainen_kasvupaikka?page_size=200`);
  return data.items.sort((a, b) => b.suomalaisen_kasvupaikan_nro - a.suomalaisen_kasvupaikan_nro);
}

export async function createSuomalainenKasvupaikka(data: SuomalainenKasvupaikkaCreate): Promise<SuomalainenKasvupaikka> {
  return apiFetch<SuomalainenKasvupaikka>("/suomalainen_kasvupaikka/", { method: "POST", body: data, auth: true });
}

export async function updateSuomalainenKasvupaikka(id: number, data: SuomalainenKasvupaikkaCreate): Promise<SuomalainenKasvupaikka> {
  return apiFetch<SuomalainenKasvupaikka>(`/suomalainen_kasvupaikka/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteSuomalainenKasvupaikka(id: number): Promise<void> {
  return apiFetch(`/suomalainen_kasvupaikka/${id}`, { method: "DELETE", auth: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// Suunniteltu kasvupaikka
// ─────────────────────────────────────────────────────────────────────────────

export const getSuunniteltuKasvupaikka = async (taksonin_nro: number) => {
  return apiFetch<SuunniteltuKasvupaikka>(`/suunniteltu_kasvupaikka/${taksonin_nro}`, { auth: true })
    .catch(() => null);
};

export const createSuunniteltuKasvupaikka = async (data: SuunniteltuKasvupaikkaCreate) => {
  return apiFetch<SuunniteltuKasvupaikka>("/suunniteltu_kasvupaikka/", { method: "POST", body: data, auth: true });
};

export const updateSuunniteltuKasvupaikka = async (id: number, data: SuunniteltuKasvupaikkaCreate) => {
  return apiFetch<SuunniteltuKasvupaikka>(`/suunniteltu_kasvupaikka/${id}`, { method: "PUT", body: data, auth: true });
};

export const deleteSuunniteltuKasvupaikka = async (id: number) => {
  return apiFetch(`/suunniteltu_kasvupaikka/${id}`, { method: "DELETE", auth: true });
};

// ─────────────────────────────────────────────────────────────────────────────
// Ympäristöindikaattoriluonne
// ─────────────────────────────────────────────────────────────────────────────

export const getYmparistoindikaattoriluonne = async (taksonin_nro: number) => {
  return apiFetch<Ymparistoindikaattoriluonne>(`/ymparistoindikaattoriluonne/${taksonin_nro}`, { auth: true })
    .catch(() => null);
};

export const createYmparistoindikaattoriluonne = async (data: YmparistoindikaattoriluonneCreate) => {
  return apiFetch<Ymparistoindikaattoriluonne>("/ymparistoindikaattoriluonne/", { method: "POST", body: data, auth: true });
};

export const updateYmparistoindikaattoriluonne = async (id: number, data: YmparistoindikaattoriluonneCreate) => {
  return apiFetch<Ymparistoindikaattoriluonne>(`/ymparistoindikaattoriluonne/${id}`, { method: "PUT", body: data, auth: true });
};

export const deleteYmparistoindikaattoriluonne = async (id: number) => {
  return apiFetch(`/ymparistoindikaattoriluonne/${id}`, { method: "DELETE", auth: true });
};

// ─────────────────────────────────────────────────────────────────────────────
// Kansainväliset sopimukset
// ─────────────────────────────────────────────────────────────────────────────

export const getKansainvalisetSopimukset = async (taksonin_nro: number) => {
  return apiFetch<KansainvalisetSopimukset>(`/kansainvaliset_sopimukset/${taksonin_nro}`, { auth: true })
    .catch(() => null);
};

export const createKansainvalisetSopimukset = async (data: KansainvalisetSopimuksetCreate) => {
  return apiFetch<KansainvalisetSopimukset>("/kansainvaliset_sopimukset/", { method: "POST", body: data, auth: true });
};

export const updateKansainvalisetSopimukset = async (id: number, data: KansainvalisetSopimuksetCreate) => {
  return apiFetch<KansainvalisetSopimukset>(`/kansainvaliset_sopimukset/${id}`, { method: "PUT", body: data, auth: true });
};

export const deleteKansainvalisetSopimukset = async (id: number) => {
  return apiFetch(`/kansainvaliset_sopimukset/${id}`, { method: "DELETE", auth: true });
};

// ── Kasvin Kayttotarkoitus (Plant Uses) ───────────────────────

export async function getKasvinKayttotarkoitus(taksoninNro: number): Promise<KasvinKayttotarkoitus[]> {
  const data = await apiFetch<{ items: KasvinKayttotarkoitus[]; total: number }>(`/kasvin_kayttotarkoitus/${taksoninNro}?page_size=100`).catch(() => null);
  if (!data) return [];
  let arr: KasvinKayttotarkoitus[];
  if (Array.isArray(data)) arr = data;
  else if (data && 'items' in data) arr = data.items;
  else arr = [data] as unknown as KasvinKayttotarkoitus[];
  return arr.sort((a, b) => b.kayttonro - a.kayttonro);
}

export async function createKasvinKayttotarkoitus(data: KasvinKayttotarkoitusCreate): Promise<KasvinKayttotarkoitus> {
  return apiFetch<KasvinKayttotarkoitus>("/kasvin_kayttotarkoitus/", { method: "POST", body: data, auth: true });
}

export async function updateKasvinKayttotarkoitus(id: number, data: KasvinKayttotarkoitusCreate): Promise<KasvinKayttotarkoitus> {
  return apiFetch<KasvinKayttotarkoitus>(`/kasvin_kayttotarkoitus/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteKasvinKayttotarkoitus(id: number): Promise<void> {
  return apiFetch(`/kasvin_kayttotarkoitus/${id}`, { method: "DELETE", auth: true });
}

// ── Naytetieto (Sample Information for Taxon) ───────────────────────

export async function getNaytetieto(taksoninNro: number): Promise<Naytetieto[]> {
  const data = await apiFetch<{ items: Naytetieto[]; total: number }>(`/naytetieto/${taksoninNro}?page_size=100`).catch(() => null);
  if (!data) return [];
  let arr: Naytetieto[];
  if (Array.isArray(data)) arr = data;
  else if (data && 'items' in data) arr = data.items;
  else arr = [data] as unknown as Naytetieto[];
  return arr.sort((a, b) => b.naytteen_nro - a.naytteen_nro);
}

export async function createNaytetieto(data: NaytetietoCreate): Promise<Naytetieto> {
  return apiFetch<Naytetieto>("/naytetieto/", { method: "POST", body: data, auth: true });
}

export async function updateNaytetieto(id: number, data: NaytetietoCreate): Promise<Naytetieto> {
  return apiFetch<Naytetieto>(`/naytetieto/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteNaytetieto(id: number): Promise<void> {
  return apiFetch(`/naytetieto/${id}`, { method: "DELETE", auth: true });
}

