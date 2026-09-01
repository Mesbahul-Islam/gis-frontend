// TypeScript interfaces matching backend schemas/raportit.py

export interface OriginData {
  alkuperatyyppi?: string | null;
  maan_ISOkoodi?: string | null;
  maa?: string | null;
  alue?: string | null;
  ala_alue?: string | null;
  kunta?: string | null;
  kyla?: string | null;
  kasvupaikka?: string | null;
  korkeus?: string | null;
  grid_27_E?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  keraaja?: string | null;
  kerayspvm?: string | null;
  keraysnumero?: string | null;
  keraysretki?: string | null;
  muita_keraystietoja?: string | null;
}

export interface InspectionData {
  date?: string | null;
  living?: string | null;
  notes?: string | null;
  inspector?: string | null;
  plant_notes?: string | null;
}

export interface PlacementData {
  name?: string | null;
  coordinates?: string | null;
  status?: string | null;
  date?: string | null;
  notes?: string | null;
  inspections?: InspectionData[];
}

export interface DepartmentData {
  name?: string | null;
  notes?: string | null;
  placements?: PlacementData[];
}

export interface DeterminationData {
  date?: string | null;
  by?: string | null;
  level?: string | null;
  notes?: string | null;
  old_taxon?: string | null;
  new_taxon?: string | null;
}

export interface SeedDataItem {
  bank?: string | null;
  left?: string | null;
  storage_method?: string | null;
  notes?: string | null;
}

export interface ActionData {
  date?: string | null;
  action?: string | null;
  maker?: string | null;
  notes?: string | null;
}

export interface SampleData {
  type?: string | null;
  location?: string | null;
}

export interface ExtendedData {
  saapumispvm?: string | null;
  millaisena_saatu?: string | null;
  lisatiedot?: string | null;
  lahettaja_nimi?: string | null;
  lahettaja_tunnus?: string | null;
  erikoiskokoelma?: string | null;
  materiaalin_arvo?: string | null;
  lisayshistoria?: string | null;
  hankintahistoria?: string | null;
  kasvin_huomautuksia?: string | null;
  rauhoitus?: string | null;
  sopimukset?: string[];
  departments?: DepartmentData[];
  origin?: OriginData[];
  seeds?: SeedDataItem[];
  actions?: ActionData[];
  cultivation_purposes?: string[];
  samples?: SampleData[];
  determinations?: DeterminationData[];
  inspections?: InspectionData[];
}

export interface ReportItem {
  hankintanumero?: string | null;
  hankintanimi?: string | null;
  tieteellinen_nimi?: string | null;
  heimo?: string | null;
  erikoiskokoelma?: string | null;
  status?: string | null;
  locations?: Record<string, string>[];
  extended_data?: ExtendedData | null;
}

export interface ReportResponse {
  items: ReportItem[];
}

export interface TaxonReportItem {
  heimo?: string | null;
  tieteellinen_nimi?: string | null;
  suku?: string | null;
  suvun_auktori?: string | null;
  laji?: string | null;
  lajin_auktori?: string | null;
  muunkieliset_nimet?: string[];
  synonyymit?: string[];
  maailman_levinneisyysalueet?: string[];
  suomalaiset_levinneisyysalueet?: string[];
  alkuperaiset_kasvupaikat?: string[];
  suomalaiset_kasvupaikat?: string[];
  suunnitellut_kasvupaikat?: Record<string, string>[];
  ymparistoindikaattoriluonteet?: string[];
  kayttotarkoitukset?: string[];
  muita_tietoja?: string | null;
  viljelytiedot?: Record<string, string>[];
  sopimukset?: string[];
  naytetiedot?: Record<string, string>[];
  lapputiedot?: string[];
}

export interface TaxonReportResponse {
  items: TaxonReportItem[];
}

export interface SqlReportResponse {
  columns: string[];
  rows: unknown[][];
}

export interface LaajaOsastoItem {
  department?: string | null;
  hankintanumero?: string | null;
  tieteellinen_nimi?: string | null;
  heimo?: string | null;
  extended_data?: ExtendedData | null;
}

export interface LaajaOsastoResponse {
  items: LaajaOsastoItem[];
}

export interface SenderListItem {
  nimi?: string | null;
  tunnus?: string | null;
  osoite?: string | null;
  puhelin?: string | null;
  lisatiedot?: string | null;
}

export interface ReferenceListItem {
  lyhenne?: string | null;
  koko_viite?: string | null;
  lisatiedot?: string | null;
}
