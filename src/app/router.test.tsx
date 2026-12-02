import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { routeObjects } from "@/app/router";
import { useCurrentUser } from "@/features/auth/useCurrentUser";

vi.mock("@/features/auth/useCurrentUser", () => ({
  useCurrentUser: vi.fn(),
}));

const mockedUseCurrentUser = vi.mocked(useCurrentUser);

function setUser(user: { username: string; role_name: string } | null) {
  if (user) {
    localStorage.setItem("garden_token", "test-token");
  } else {
    localStorage.removeItem("garden_token");
  }
  mockedUseCurrentUser.mockReturnValue({
    data: user,
    isPending: false,
  } as unknown as ReturnType<typeof useCurrentUser>);
}

function renderAt(path: string) {
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>,
  );
  return router;
}

// Every page path of the app, with concrete ids.
const PAGE_PATHS = [
  "/login",
  "/home",
  "/profile",
  "/admin",
  "/osastolla",
  "/reports",
  "/suppliers",
  "/suppliers/new",
  "/suppliers/5",
  "/suppliers/5/edit",
  "/taxa",
  "/taxa/new",
  "/taxa/7",
  "/taxa/7/edit",
  "/taxa/7/properties",
  "/taxa/7/cultivation",
  "/taxa/7/global-distribution",
  "/taxa/7/finland-distribution",
  "/taxa/7/original-habitat",
  "/taxa/7/finnish-habitat",
  "/taxa/7/planned-habitat",
  "/taxa/7/environmental-indicator",
  "/taxa/7/agreements",
  "/taxa/7/synonyms",
  "/taxa/7/other-names",
  "/taxa/7/protections",
  "/taxa/7/plant-uses",
  "/taxa/7/samples",
  "/taxa/7/acquisitions/new",
  "/taxa/7/acquisitions/9/edit",
  "/acquisitions",
  "/acquisitions/new",
  "/acquisitions/12",
  "/acquisitions/12/alkuperatiedot",
  "/acquisitions/12/cultivation-purpose",
  "/acquisitions/12/department",
  "/acquisitions/12/seed-situation",
  "/acquisitions/12/actions",
  "/acquisitions/12/identifications",
  "/acquisitions/12/samples",
  "/acquisitions/12/inspections",
  "/acquisitions/12/department/3/tarkastusmerkinta",
];

beforeEach(() => {
  localStorage.clear();
  mockedUseCurrentUser.mockReset();
});

describe("router", () => {
  it("lists 42 page paths", () => {
    expect(PAGE_PATHS).toHaveLength(42);
    expect(new Set(PAGE_PATHS).size).toBe(42);
  });

  it.each(PAGE_PATHS)("every path resolves to a page: %s", async (path) => {
    setUser({ username: "admin", role_name: "admin" });
    const router = renderAt(path);
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.errors).toBeNull();
    expect(router.state.location.pathname).toBe(path);
    const last = router.state.matches[router.state.matches.length - 1];
    expect(last.route.path).not.toBe("*");
    expect(screen.queryByText(/Unexpected Application Error/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
  });

  it("guarded path redirects to /login when logged out", async () => {
    setUser(null);
    const router = renderAt("/taxa?q=abc");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(new URLSearchParams(router.state.location.search).get("next")).toBe("/taxa?q=abc");
  });

  it("admin path redirects non-admin to /home", async () => {
    setUser({ username: "staff", role_name: "user" });
    const router = renderAt("/admin");
    await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
  });

  it("admin path redirects logged-out users to /login", async () => {
    setUser(null);
    const router = renderAt("/admin");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(new URLSearchParams(router.state.location.search).get("next")).toBe("/admin");
  });

  it("admin path waits for the current user before deciding", () => {
    localStorage.setItem("garden_token", "test-token");
    mockedUseCurrentUser.mockReturnValue({
      data: undefined,
      isPending: true,
    } as unknown as ReturnType<typeof useCurrentUser>);
    const router = renderAt("/admin");
    expect(router.state.location.pathname).toBe("/admin");
    expect(screen.queryByText("Not migrated yet")).not.toBeInTheDocument();
  });

  it("public path renders logged out", async () => {
    setUser(null);
    const router = renderAt("/suppliers");
    await waitFor(() => expect(router.state.location.pathname).toBe("/suppliers"));
    expect(await screen.findByRole("heading", { name: "Suppliers" })).toBeInTheDocument();
    expect(screen.getByText("Not migrated yet")).toBeInTheDocument();
  });

  it("reports renders logged out, as in the old app", async () => {
    setUser(null);
    const router = renderAt("/reports");
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.location.pathname).toBe("/reports");
    expect(await screen.findByRole("heading", { name: "Reports" })).toBeInTheDocument();
  });

  it.each(["/profile", "/suppliers/new", "/suppliers/5/edit", "/acquisitions/new", "/taxa/7/samples", "/taxa/7/acquisitions/new"])(
    "%s redirects to /login when logged out",
    async (path) => {
      setUser(null);
      const router = renderAt(path);
      await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
      expect(new URLSearchParams(router.state.location.search).get("next")).toBe(path);
    },
  );

  it("public acquisition tab renders logged out", async () => {
    setUser(null);
    const router = renderAt("/acquisitions/12/department/3/tarkastusmerkinta");
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.location.pathname).toBe("/acquisitions/12/department/3/tarkastusmerkinta");
  });

  it("/ redirects to /home", async () => {
    setUser(null);
    const router = renderAt("/");
    await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
  });

  it("unknown path renders the not-found placeholder", async () => {
    setUser(null);
    const router = renderAt("/no-such-page");
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});
