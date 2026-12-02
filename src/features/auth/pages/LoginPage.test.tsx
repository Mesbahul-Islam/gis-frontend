import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { queryKeys } from "@/lib/queryKeys";
import LoginPage from "./LoginPage";

const fetchMock = vi.fn();

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderLogin(entry: string) {
  const router = createMemoryRouter(
    [
      { path: "/login", element: <LoginPage /> },
      { path: "*", element: null },
    ],
    { initialEntries: [entry] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>,
  );
  return { router, invalidate };
}

async function submit(username = "anna", password = "secret") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/Username/), username);
  await user.type(screen.getByLabelText(/Password/), password);
  await user.click(screen.getByRole("button", { name: "Login" }));
}

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LoginPage", () => {
  it("logs in, stores the token, invalidates me and goes to /home", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { access_token: "tok" }));
    const { router, invalidate } = renderLogin("/login");
    await submit();
    await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
    expect(localStorage.getItem("garden_token")).toBe("tok");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/proxy/auth/token");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.all("me"), refetchType: "all" });
  });

  it("goes to a safe next path after login", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { access_token: "tok" }));
    const { router } = renderLogin("/login?next=%2Ftaxa%3Fq%3Dabc");
    await submit();
    await waitFor(() => expect(router.state.location.pathname).toBe("/taxa"));
    expect(router.state.location.search).toBe("?q=abc");
  });

  it.each(["//evil.example", "https://evil.example/x", "/\\evil.example", "taxa"])(
    "ignores unsafe next %s and goes to /home",
    async (next) => {
      fetchMock.mockResolvedValue(jsonResponse(200, { access_token: "tok" }));
      const { router } = renderLogin(`/login?next=${encodeURIComponent(next)}`);
      await submit();
      await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
    },
  );

  it("shows the API error detail on a 401 and stays on /login without reloading", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid authentication credentials" }));
    const { router } = renderLogin("/login");
    await submit();
    expect(await screen.findByText("Invalid authentication credentials")).toBeInTheDocument();
    expect(assign).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe("/login");
    expect(localStorage.getItem("garden_token")).toBeNull();
  });

  it("asks for both fields before calling the API", async () => {
    renderLogin("/login");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(await screen.findByText("Enter your username and password.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
