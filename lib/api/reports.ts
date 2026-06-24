import { apiFetch } from "./client";

export async function generateAcquisitionReport(params: {
  taxon?: string;
  acquisition_number?: string;
  extensiveData?: boolean;
  department?: boolean;
  lastInspection?: boolean;
  allInspections?: boolean;
  determinationMarks?: boolean;
  seedData?: boolean;
  actions?: boolean;
  cultivationPurpose?: boolean;
  sampleData?: boolean;
  originData?: boolean;
}): Promise<{ report: string }> {
  const queryParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== false && value !== "") {
      queryParams.set(key, String(value));
    }
  }
  return apiFetch<{ report: string }>(`/raportit/hankinta?${queryParams}`);
}

export async function generateCompilationReport(params: {
  taxon?: string;
  status?: string;
}): Promise<{ report: string }> {
  const queryParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      queryParams.set(key, String(value));
    }
  }
  return apiFetch<{ report: string }>(`/raportit/kokooma?${queryParams}`);
}

export async function generateSpecialCollectionReport(params: { collection_name: string; extensiveData?: boolean; originData?: boolean; lastInspection?: boolean; allInspections?: boolean; seedData?: boolean; determinationMarks?: boolean; sampleData?: boolean; actions?: boolean; cultivationPurpose?: boolean; }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.append(key, value.toString());
  });
  return apiFetch<{ report: string }>(`/raportit/erikois?${query.toString()}`);
}

export async function generateSuppeaOsastoReport(params: { department?: string; status?: string }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  if (params.department) query.append("department", params.department);
  if (params.status) query.append("status", params.status);
  return apiFetch<{ report: string }>(`/raportit/suppea_osasto?${query.toString()}`);
}

export async function generateLaajaOsastoReport(params: { department?: string; extensiveData?: boolean }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  if (params.department) query.append("department", params.department);
  if (params.extensiveData) query.append("extensiveData", "true");
  return apiFetch<{ report: string }>(`/raportit/laaja_osasto?${query.toString()}`);
}

export async function generateLahettajaReport(params: { sender?: string; extensiveData?: boolean }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  if (params.sender) query.append("sender", params.sender);
  if (params.extensiveData) query.append("extensiveData", "true");
  return apiFetch<{ report: string }>(`/raportit/lahettaja?${query.toString()}`);
}

export async function generateLappuReport(params: { taxon?: string }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  if (params.taxon) query.append("taxon", params.taxon);
  return apiFetch<{ report: string }>(`/raportit/lappu?${query.toString()}`);
}

export async function generateSiemenReport(params: { taxon?: string; acquisition_number?: string }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  if (params.taxon) query.append("taxon", params.taxon);
  if (params.acquisition_number) query.append("acquisition_number", params.acquisition_number);
  return apiFetch<{ report: string }>(`/raportit/siemen?${query.toString()}`);
}

export async function generateOsastoListausReport(): Promise<{ report: string }> {
  return apiFetch<{ report: string }>(`/raportit/osasto_listaus`);
}

export async function generateLahettajaViiteReport(params: { list_type: "sender" | "reference"; extensiveData?: boolean }): Promise<{ report: string }> {
  const query = new URLSearchParams();
  query.append("list_type", params.list_type);
  if (params.extensiveData) query.append("extensiveData", "true");
  return apiFetch<{ report: string }>(`/raportit/lahettaja_viite?${query.toString()}`);
}
