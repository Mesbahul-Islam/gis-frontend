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

// ── Viite (References) ──────────────────────────────────────────────────────────
export interface Viite {
  viitenro: number;
  viitteen_lyhenne: string | null;
  tekija: string | null;
  kirjan_nimi: string | null;
  kirja_selite: string | null;
  kustantaja: string | null;
  painos: string | null;
  vuosi: string | null;
  ISBN: string | null;
  sijainti: string | null;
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

export interface MuunkielinenNimi {
  nimen_nro: number;
  taksonin_nro: number;
  nimi: string | null;
  kieli: string | null;
  viitenro: number | null;
  viite_2: number | null;
}

export interface MuunkielinenNimiCreate extends Omit<MuunkielinenNimi, "nimen_nro"> {
  nimen_nro?: number;
}

export interface KasvinKayttotarkoitus {
  kayttonro: number;
  taksonin_nro: number;
  kayton_tunnus: string | null;
  kaytto: string | null;
  selite: string | null;
  viitenro: number | null;
}

export interface KasvinKayttotarkoitusCreate extends Omit<KasvinKayttotarkoitus, "kayttonro"> {
  kayttonro?: number;
}

export interface Naytetieto {
  naytteen_nro: number;
  taksonin_nro: number;
  tyyppi: string | null;
  sijainti: string | null;
  tiedot: string | null;
  keraaja: string | null;
  paivays: string | null;
  viitenro: number | null;
  sijainnin_selite: string | null;
  viitteen_selite: string | null;
}

export interface NaytetietoCreate extends Omit<Naytetieto, "naytteen_nro"> {
  naytteen_nro?: number;
}

export interface ListaKayttotarkoitus {
  id: number;
  nimi: string | null;
}

export interface ListaKieli {
  id: number;
  nimi: string | null;
}

export interface TaksoninViljelytiedot {
  lisatietojen_nro_viljely: number;
  taksonin_nro: number;
  kasvitaudit_ja_tuholaiset: string | null;
  kestaa_seuraavia_torjuntaaineita: string | null;
  ei_kesta_seuraavia_torjunta_aineita: string | null;
  erityisia_kasvualustavaatimuksia: string | null;
  erityisia_valovaatimuksia: string | null;
  erityisia_lampotila_tai_talvehtimisvaatimuksia: string | null;
  lisaystapa: string | null;
  siementen_keruu: string | null;
  siementen_sailytys: string | null;
  tuulenkestavyys: string | null;
  ilmastollinen_kestavyys: string | null;
  viljelykasvien_ilmastollinen_kestavyys: string | null;
  varsi: string | null;
  kasvumuoto: string | null;
  kasvutapa: string | null;
  korkeus: string | null;
  polytystapa: string | null;
  neuvoisuus_ja_kotisuus: string | null;
  muita_viljelytietoja: string | null;
  rauhoitus: string | null;
  uhanalaisuusluokka_suomessa: string | null;
  uhanalaisuusluokka_maailmalla: string | null;
  muita_ominaisuuksia: string | null;
  haitallisuus: string | null;
  myrkyllisyys: string | null;
  sopimukset: string | null;
  vapaa_viite: string | null;
}

export interface TaksoninViljelytiedotCreate extends Omit<TaksoninViljelytiedot, "lisatietojen_nro_viljely"> {
  lisatietojen_nro_viljely?: number;
}

export interface MaailmanLevinneisyysalue {
  levinneisyysalueen_nro: number;
  taksonin_nro: number;
  levinneisyysalue: string | null;
  levinneisyysalueen_tarkenne: string | null;
  alkuperainen_vai_tulokas: string | null;
  viitenro: number | null;
  lisatietoja: string | null;
}

export interface MaailmanLevinneisyysalueCreate extends Omit<MaailmanLevinneisyysalue, "levinneisyysalueen_nro"> {
  levinneisyysalueen_nro?: number;
}

export interface SuomalainenLevinneisyysalue {
  levinneisyysalueen_nro: number;
  taksonin_nro: number;
  levinneisyysalue: string | null;
  levinneisyysalueen_tarkenne: string | null;
  alkuperainen_vai_tulokas: string | null;
  viitenro: number | null;
}

export interface SuomalainenLevinneisyysalueCreate extends Omit<SuomalainenLevinneisyysalue, "levinneisyysalueen_nro"> {
  levinneisyysalueen_nro?: number;
}

export interface AlkuperainenKasvupaikka {
  alkuperaisen_kasvupaikan_nro: number;
  taksonin_nro: number;
  alkuperainen_kasvupaikka: string | null;
  kasvupaikan_tarkenne: string | null;
  viitenro: number | null;
}

export interface AlkuperainenKasvupaikkaCreate extends Omit<AlkuperainenKasvupaikka, "alkuperaisen_kasvupaikan_nro"> {
  alkuperaisen_kasvupaikan_nro?: number;
}

export interface SuomalainenKasvupaikka {
  suomalaisen_kasvupaikan_nro: number;
  taksonin_nro: number;
  kasvupaikka: string | null;
  kasvupaikan_tyyppi: string | null;
  viitenro: number | null;
}

export interface SuomalainenKasvupaikkaCreate extends Omit<SuomalainenKasvupaikka, "suomalaisen_kasvupaikan_nro"> {
  suomalaisen_kasvupaikan_nro?: number;
}

export interface SuunniteltuKasvupaikka {
  kasvupaikan_nro: number;
  taksonin_nro: number;
  osasto: string | null;
  sijoituspaikka: string | null;
}

export interface SuunniteltuKasvupaikkaCreate extends Omit<SuunniteltuKasvupaikka, "kasvupaikan_nro"> {
  kasvupaikan_nro?: number;
}

export interface Ymparistoindikaattoriluonne {
  indikaattorin_nro: number;
  taksonin_nro: number;
  ymparistoindikaattoriluonne: string | null;
  ymparistoindikaattorin_selite: string | null;
  viitenro: number | null;
}

export interface YmparistoindikaattoriluonneCreate extends Omit<Ymparistoindikaattoriluonne, "indikaattorin_nro"> {
  indikaattorin_nro?: number;
}

export interface KansainvalisetSopimukset {
  sopimus_id: number;
  taksonin_nro: number;
  Sopimuksen_nimi: string | null;
  selite: string | null;
  viitenro: number | null;
}

export interface KansainvalisetSopimuksetCreate extends Omit<KansainvalisetSopimukset, "sopimus_id"> {
  sopimus_id?: number;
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
  created_at?: string;
  updated_at?: string;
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
  deleted_at?: string | null;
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

export interface Sijoituspaikka {
  sijoituspaikan_nro: number;
  osaston_numero: number;
  sijoituspvm: string | null;
  ruutu: string | null;
  sijoituspaikan_nimi: string | null;
  kasvin_status: string | null;
  sijoituspaikan_koordinaatit: string | null;
  sijoituspaikka_vanhat_tiedot: string | null;
  kasvin_huomautuksia: string | null;
}

export interface SijoituspaikkaCreate extends Omit<Sijoituspaikka, "sijoituspaikan_nro"> {
  sijoituspaikan_nro?: number;
}

export interface Naytetietoja {
  naytteen_nro: number;
  naytteen_tyyppi: string | null;
  naytteen_sijainti: string | null;
  naytteen_tiedot: string | null;
  naytteen_keraaja: string | null;
  naytteen_paivays: string | null;
  hankintaID: number;
  sijainnin_selite: string | null;
  viitenro: number | null;
  viitteen_selite: string | null;
  uus_naytteen_paivays: string | null;
}

export interface NaytetietojaCreate extends Omit<Naytetietoja, "naytteen_nro"> {
  naytteen_nro?: number;
}

export interface Maaritysmerkinta {
  maaritysnro: number;
  hankintaID: number;
  maarityspvm: string | null;
  maarittaja: string | null;
  maaritystaso: string | null;
  huomautus: string | null;
  osasto: string | null;
  paikka: string | null;
  vanhataksoni: string | null;
  uusitaksoni: string | null;
  uus_maarityspvm: string | null;
}

export interface MaaritysmerkintaCreate extends Omit<Maaritysmerkinta, "maaritysnro"> {
  maaritysnro?: number;
}

export interface ListaStatus {
  ID: number;
  NIMI: string | null;
  KOODI: string | null;
}

export interface ListaOsasto {
  ID: number;
  NIMI: string | null;
  KOODI: string | null;
}

// ── Kasvatustietoja (Cultivation records / Seed situation) ──────────────
export interface Kasvatustietoja {
  lisatietojen_nro_kasvatus: number;
  hankintaID: number;
  siemenpankki: string | null;
  siemenia_jaljella: string | null;
  siementen_varastoimistapa: string | null;
  tutkimus: string | null;
  huomautuksia: string | null;
  pvm: string | null;
}

export interface KasvatustietojaCreate extends Omit<Kasvatustietoja, "lisatietojen_nro_kasvatus"> {
  lisatietojen_nro_kasvatus?: number;
}

export interface ListaSiemeniaJaljella {
  siementen_keruu: string | null;
  siementen_sailytys: string | null;
  siemenpankki: string | null;
  siemenia_jaljella: string | null;
  siementen_varastoimistapa: string | null;
}

// ── API Helpers ────────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

// ── Tarkastusmerkinta (Inspection entries) ──────────────────────────────────
export interface Tarkastusmerkinta {
  tarkastusnro: number;
  tarkastuspvm: string | null;
  elavia_yksiloita: string | null;
  menestymista_koskevat_havainnot: string | null;
  tarkastaja: string | null;
  kasvin_huomautuksia: string | null;
  sijoituspaikan_nro: number | null;
  uus_tarkastuspvm: string | null;
}

export interface TarkastusmerkintaCreate extends Omit<Tarkastusmerkinta, "tarkastusnro"> {
  tarkastusnro?: number;
}

export interface ApiError {
  detail: string | { msg: string; type: string }[];
}
