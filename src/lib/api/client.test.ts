import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch, login } from "./client";

function mockFetch(status: number, body?: unknown) {
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

describe("apiFetch", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends bearer token when auth is true", async () => {
    localStorage.setItem("garden_token", "abc");
    const fetchMock = mockFetch(200, {});
    await apiFetch("/taxa", { auth: true });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)["Authorization"]).toBe("Bearer abc");
  });

  it("sends Accept-Language from app-lang", async () => {
    localStorage.setItem("app-lang", "fi");
    const fetchMock = mockFetch(200, {});
    await apiFetch("/taxa");
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>)["Accept-Language"]).toBe("fi");
  });

  it("calls /api/proxy prefix", async () => {
    const fetchMock = mockFetch(200, {});
    await apiFetch("/taxa");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/proxy/taxa");
  });

  it("401 clears token and goes to /login", async () => {
    localStorage.setItem("garden_token", "abc");
    mockFetch(401, { detail: "nope" });
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    await expect(apiFetch("/taxa", { auth: true })).rejects.toBeInstanceOf(ApiError);
    expect(localStorage.getItem("garden_token")).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login");
  });

  it("401 from the login endpoint does not redirect", async () => {
    mockFetch(401, { detail: "Invalid authentication credentials" });
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    await expect(login("anna", "wrong")).rejects.toMatchObject({
      status: 401,
      detail: "Invalid authentication credentials",
    });
    expect(assign).not.toHaveBeenCalled();
  });

  it("422 array detail joins messages", async () => {
    mockFetch(422, { detail: [{ msg: "a" }, { msg: "b" }] });
    await expect(apiFetch("/taxa", { method: "POST", body: {} })).rejects.toMatchObject({
      status: 422,
      detail: "a, b",
    });
  });
});
