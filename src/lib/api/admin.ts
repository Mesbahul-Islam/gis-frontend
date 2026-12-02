import { apiFetch } from "./client";

export interface User {
  id: number;
  username: string;
  role_name: string;
}

export interface UserCreate {
  username: string;
  password?: string;
  role_name: string;
}

export async function getUsers(): Promise<User[]> {
  return apiFetch<User[]>("/auth/users", { auth: true });
}

export async function createUser(data: UserCreate): Promise<User> {
  return apiFetch<User>("/auth/users", { method: "POST", body: data, auth: true });
}

export async function deleteUser(id: number): Promise<void> {
  return apiFetch(`/auth/users/${id}`, { method: "DELETE", auth: true });
}

// Lists management
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
export async function getDropdownList(listName: string): Promise<any[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
  const data = await apiFetch<{ items: any[]; total: number }>(`/${listName}/?page_size=1000`, { auth: true });
  return data.items || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
export async function createDropdownItem(listName: string, data: any): Promise<any> {
  return apiFetch(`/${listName}/`, { method: "POST", body: data, auth: true });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped backend rows
export async function updateDropdownItem(listName: string, id: number, data: any): Promise<any> {
  return apiFetch(`/${listName}/${id}`, { method: "PUT", body: data, auth: true });
}

export async function deleteDropdownItem(listName: string, id: number): Promise<void> {
  return apiFetch(`/${listName}/${id}`, { method: "DELETE", auth: true });
}
