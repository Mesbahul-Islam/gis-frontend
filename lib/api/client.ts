export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

function getBaseUrl(): string {
  // In the browser use the proxy; on the server use the env var directly
  if (typeof window !== "undefined") {
    return "/api/proxy";
  }
  
  const apiUrl = process.env.NEXT_PUBLIC_GARDEN_API_URL;
  if (!apiUrl) {
    console.warn("Warning: NEXT_PUBLIC_GARDEN_API_URL is not defined in your environment variables.");
  }
  
  return apiUrl ?? "";
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("garden_token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function getUsername(): string | null {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<{ username: string, role_name: string } | null> {
  if (!isAuthenticated()) return null;
  try {
    return await apiFetch<{ username: string, role_name: string }>("/auth/users/me", { auth: true });
  } catch {
    return null;
  }
}

export async function updateCurrentUser(data: { username?: string, password?: string }): Promise<{ username: string, role_name: string }> {
  return await apiFetch<{ username: string, role_name: string }>("/auth/users/me", { method: "PUT", body: data, auth: true });
}

export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("garden_token");
  }
}

interface FetchOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  formData?: URLSearchParams;
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false, formData } = options;

  const headers: Record<string, string> = {};

  if (formData) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  if (typeof window !== "undefined") {
    const lang = localStorage.getItem("app-lang");
    if (lang) {
      headers["Accept-Language"] = lang;
    }
  }

  const url = `${getBaseUrl()}${path}`;

  const res = await fetch(url, {
    method,
    headers,
    body: formData ? formData.toString() : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      logout();
      window.location.href = "/login";
    }

    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (typeof err.detail === "string") {
        detail = err.detail;
      } else if (Array.isArray(err.detail)) {
        detail = err.detail.map((e: { msg: string }) => e.msg).join(", ");
      }
    } catch {
      // ignore parse errors
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

// ── Auth ───────────────────────────────────────────────────────────────────────
export async function login(username: string, password: string): Promise<string> {
  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);
  form.set("grant_type", "password");

  const data = await apiFetch<{ access_token: string }>("/auth/token", {
    method: "POST",
    formData: form,
  });

  if (typeof window !== "undefined") {
    localStorage.setItem("garden_token", data.access_token);
  }

  return data.access_token;
}