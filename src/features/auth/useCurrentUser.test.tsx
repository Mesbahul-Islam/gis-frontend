import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { queryKeys } from "@/lib/queryKeys";
import { useCurrentUser } from "./useCurrentUser";

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

const fetchMock = vi.fn();

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useCurrentUser", () => {
  it("returns null without calling the API when there is no token", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useCurrentUser(), { wrapper });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.data).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads the current user under the me/current key", async () => {
    localStorage.setItem("garden_token", "test-token");
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ username: "anna", role_name: "admin" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useCurrentUser(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual({ username: "anna", role_name: "admin" }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/proxy/auth/users/me");
    expect(client.getQueryData(queryKeys.detail("me", "current"))).toEqual({
      username: "anna",
      role_name: "admin",
    });
  });
});
