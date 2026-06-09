// ── Auth ───────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  username: string;
  role_name: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

// ── Taksoni (Taxa) ─────────────────────────────────────────────────────────────
export interface Taksoni {
  taksonin_nro: number;
  tieteellinen_nimi: string;
  suku: string | null;
  suvun_auktori: string | null;
  laji: string | null;
  lajin_auktori: string | null;
  alataso_1: string | null;
  alatason_1_auktori: string | null;
  alatason_1_viite: number | null;
  alataso_2: string | null;
  alatason_2_auktori: string | null;
  alatason_2_viite: number | null;
  alataso_3: string | null;
  alatason_3_auktori: string | null;
  alatason_3_viite: number | null;
  alataso_4: string | null;
  alatason_4_auktori: string | null;
  alatason_4_viite: number | null;
  alataso_5: string | null;
  alatason_5_auktori: string | null;
  alatason_5_viite: number | null;
  risteymatiedot: string | null;
  risteymatietojen_auktori: string | null;
  viimeinen_paivityspvm: string | null;
  muita_tietoja: string | null;
  jarjestysnumero: number | null;
  viitenro: number | null;
  lajin_viite: string | null;
  lajin_viite2: string | null;
  yleis_viite: string | null;
  vap_yleis_viite: string | null;
  put: number | null;
  puttia: string | null;
  risteymaviite: string | null;
}

export interface TaksoniCreate extends Omit<Taksoni, "taksonin_nro"> {
  taksonin_nro?: number;
}

export interface TaksoniPage {
  items: Taksoni[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

// ── Lahettaja (Suppliers) ──────────────────────────────────────────────────────
export interface LahettajaPage {
  items: Lahettaja[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface Lahettaja {
  lahettajanro: number;
  lahettajatyyppi: string | null;
  lahettajan_tunnus_puutarha: string | null;
  lahettajan_tunnus_kansainvalinen: string | null;
  lahettajan_nimi: string | null;
  lahiosoite: string | null;
  postilokero: string | null;
  postinumero: string | null;
  postitoimipaikka: string | null;
  kaupunki: string | null;
  osavaltio: string | null;
  maa: string | null;
  kontaktihenkilo: string | null;
  e_mail: string | null;
  web_sivut: string | null;
  osoitteen_kirjauspvm: string | null;
  Rion_sopimus: string | null;
  lahettajan_lisatiedot: string | null;
  hakunimi: string | null;
}

export interface LahettajaCreate extends Omit<Lahettaja, "lahettajanro"> {
  lahettajanro?: number;
}

// ── Hankintatiedot (Acquisitions) ──────────────────────────────────────────────
export interface Hankintatiedot {
  hankintaID: number;
  taksonin_nro: number;
  lahettajanro: number;
  hankintanumero: string | null;
  saapumispvm: string | null;
  hankintanimi: string | null;
  millaisena_saatu: string | null;
  erikoiskokoelma_oma_puutarha: string | null;
  materiaalin_arvo: string | null;
  lisatiedot: string | null;
  jarjestysnro: string | null;
  vuosi: string | null;
  lisaysPVM: string | null;
  lisayshistoria: string | null;
  kasvin_huomautuksia: string | null;
  hankintahistoria: string | null;
  put: number | null;
  puttia: string | null;
  numero: number | null;
  vuosiluku: number | null;
  heimo: string | null;
}

export interface HankintatiedotCreate extends Omit<Hankintatiedot, "hankintaID"> {
  hankintaID?: number;
}

export interface HankintatiedotPage {
  items: Hankintatiedot[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

// ── Heimo (Families) ───────────────────────────────────────────────────────────
export interface Heimo {
  jarjestysnumero: number;
  nimi: string | null;
  synonyymi: string | null;
  numero: string | null;
  lahko: string | null;
  lahkonnumero: string | null;
  alaluokka: string | null;
  alaluokannumero: string | null;
  luokka: string | null;
  luokannumero: string | null;
  paaryhma: string | null;
  paaryhmannumero: string | null;
  suom_nimi: string | null;
}

export interface HeimoCreate extends Omit<Heimo, "jarjestysnumero"> {
  jarjestysnumero?: number;
}

// ── Synonyymi (Synonyms) ───────────────────────────────────────────────────────
export interface Synonyymi {
  synonyymin_nro: number;
  taksonin_nro: number;
  nimi: string | null;
  auktori: string | null;
  viitenro: number | null;
  viite_2: number | null;
}

export interface SynonyymiCreate extends Omit<Synonyymi, "synonyymin_nro"> {
  synonyymin_nro?: number;
}

// ── Toimenpide (Actions) ───────────────────────────────────────────────────────
export interface Toimenpide {
  toimenpide_nro: number;
  pvm: string | null;
  toimenpide: string | null;
  hankintaID: number | null;
  uus_pvm: string | null;
}

export interface ToimenpideCreate extends Omit<Toimenpide, "toimenpide_nro"> {
  toimenpide_nro?: number;
}

// ── AlkuperaaKoskevatTiedot (Origin data) ──────────────────────────────────────
export interface AlkuperaaKoskevatTiedot {
  alkupera_nro: number;
  hankintaID: number;
  alkuperatyyppi: string | null;
  maa: string | null;
  maan_ISOkoodi: string | null;
  alue: string | null;
  ala_alue: string | null;
  kunta: string | null;
  kyla: string | null;
  latitude: string | null;
  longitude: string | null;
  grid_27_E: string | null;
  kasvupaikka: string | null;
  korkeus: string | null;
  keraaja: string | null;
  kerayspvm: string | null;
  keraysnumero: string | null;
  muita_keraystietoja: string | null;
  keraysretki: string | null;
}

export interface AlkuperaaKoskevatTiedotCreate extends Omit<AlkuperaaKoskevatTiedot, "alkupera_nro"> {
  alkupera_nro?: number;
}

// ── PuutarhassaViljelynTarkoitus (Garden Cultivation Purpose) ──────────────────
export interface PuutarhassaViljelynTarkoitus {
  viljely_nro: number;
  hankintaID: number;
  puutarhassa_viljelyn_tarkoitus: string | null;
  puutarhassa_viljelyn_tarkenne: string | null;
}

export interface PuutarhassaViljelynTarkoitusCreate extends Omit<PuutarhassaViljelynTarkoitus, "viljely_nro"> {
  viljely_nro?: number;
}

// ── Osastopaikka (Department / Section location) ──────────────────
export interface Osastopaikka {
  osaston_numero: number;
  hankintaID: number;
  osaston_koodi: string | null;
  osaston_nimi: string | null;
  kasvin_status: string | null;
  kasvin_huomautuksia: string | null;
}

export interface OsastopaikkaCreate extends Omit<Osastopaikka, "osaston_numero"> {
  osaston_numero?: number;
}

export interface ListaOsasto {
  ID: number;
  NIMI: string | null;
  KOODI: string | null;
}

// ── API Helpers ────────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface ApiError {
  detail: string | { msg: string; type: string }[];
}
