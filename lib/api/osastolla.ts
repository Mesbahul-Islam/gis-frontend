import { apiFetch } from "./client";

export interface OsastollaItem {
  sijoituspaikan_nro: number;
  hankintaID: number | null;
  hankintanumero: string | null;
  tieteellinen_nimi: string | null;
  auktori: string | null;
  sijoituspaikan_nimi: string | null;
  osaston_nimi: string | null;
}

export interface OsastollaPage {
  items: OsastollaItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export async function getOsastolla(
  page = 1,
  pageSize = 25,
  search?: string,
  sortBy?: string
): Promise<OsastollaPage> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (search) params.set("search", search);
  if (sortBy) params.set("sort_by", sortBy);
  return apiFetch<OsastollaPage>(`/osastolla/?${params.toString()}`);
}
