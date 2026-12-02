import type { JSXElementConstructor, ReactElement } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { routeObjects } from "@/app/router";
import { useCurrentUser } from "@/features/auth/useCurrentUser";

vi.mock("@/features/auth/useCurrentUser", () => ({
  useCurrentUser: vi.fn(),
}));

// Real pages load data on mount. Here every API call stays pending forever, so
// no page ever calls the backend (or fails) in this test; it only checks routing.
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, apiFetch: vi.fn(() => new Promise<never>(() => {})) };
});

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

function renderAt(path: string, routes: RouteObject[] = routeObjects) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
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

// Every page path of the app, with concrete ids, and the page it must render:
// [path, default-export name of the page file].
const PAGES: [string, string][] = [
  ["/login", "LoginPage"],
  ["/home", "HomePage"],
  ["/profile", "ProfilePage"],
  ["/admin", "AdminPage"],
  ["/osastolla", "PlacementsPage"],
  ["/reports", "ReportsPage"],
  ["/suppliers", "SupplierListPage"],
  ["/suppliers/new", "SupplierNewPage"],
  ["/suppliers/5", "SupplierDetailPage"],
  ["/suppliers/5/edit", "SupplierEditPage"],
  ["/taxa", "TaxonListPage"],
  ["/taxa/new", "TaxonNewPage"],
  ["/taxa/7", "TaxonOverviewPage"],
  ["/taxa/7/edit", "TaxonEditPage"],
  ["/taxa/7/properties", "TaxonPropertiesPage"],
  ["/taxa/7/cultivation", "TaxonCultivationPage"],
  ["/taxa/7/global-distribution", "TaxonGlobalDistributionPage"],
  ["/taxa/7/finland-distribution", "TaxonFinlandDistributionPage"],
  ["/taxa/7/original-habitat", "TaxonOriginalHabitatPage"],
  ["/taxa/7/finnish-habitat", "TaxonFinnishHabitatPage"],
  ["/taxa/7/planned-habitat", "TaxonPlannedHabitatPage"],
  ["/taxa/7/environmental-indicator", "TaxonEnvironmentalIndicatorPage"],
  ["/taxa/7/agreements", "TaxonAgreementsPage"],
  ["/taxa/7/synonyms", "TaxonSynonymsPage"],
  ["/taxa/7/other-names", "TaxonOtherNamesPage"],
  ["/taxa/7/protections", "TaxonProtectionsPage"],
  ["/taxa/7/plant-uses", "TaxonPlantUsesPage"],
  ["/taxa/7/samples", "TaxonSamplesPage"],
  ["/taxa/7/acquisitions/new", "TaxonAcquisitionNewPage"],
  ["/taxa/7/acquisitions/9/edit", "TaxonAcquisitionEditPage"],
  ["/acquisitions", "AcquisitionListPage"],
  ["/acquisitions/new", "AcquisitionNewPage"],
  ["/acquisitions/12", "AcquisitionOverviewPage"],
  ["/acquisitions/12/alkuperatiedot", "AcquisitionAlkuperatiedotPage"],
  ["/acquisitions/12/cultivation-purpose", "AcquisitionCultivationPurposePage"],
  ["/acquisitions/12/department", "AcquisitionDepartmentPage"],
  ["/acquisitions/12/seed-situation", "AcquisitionSeedSituationPage"],
  ["/acquisitions/12/actions", "AcquisitionActionsPage"],
  ["/acquisitions/12/identifications", "AcquisitionIdentificationsPage"],
  ["/acquisitions/12/samples", "AcquisitionSamplesPage"],
  ["/acquisitions/12/inspections", "AcquisitionInspectionsPage"],
  ["/acquisitions/12/department/3/tarkastusmerkinta", "AcquisitionTarkastusmerkintaPage"],
];
const PAGE_PATHS = PAGES.map(([path]) => path);

const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Name of the component the deepest matched route renders. */
function leafName(router: ReturnType<typeof createMemoryRouter>) {
  const last = router.state.matches[router.state.matches.length - 1];
  const element = last.route.element as ReactElement<unknown, JSXElementConstructor<unknown>>;
  return element.type.name;
}

beforeEach(() => {
  localStorage.clear();
  mockedUseCurrentUser.mockReset();
  // Backstop for calls that bypass the mocked export (e.g. inside client.ts): never resolves.
  vi.stubGlobal("fetch", vi.fn(() => new Promise<never>(() => {})));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("router", () => {
  it("lists 42 page paths", () => {
    expect(PAGE_PATHS).toHaveLength(42);
    expect(new Set(PAGE_PATHS).size).toBe(42);
  });

  it("names 42 distinct page components", () => {
    expect(new Set(PAGES.map(([, name]) => name)).size).toBe(42);
  });

  it.each(PAGES)("every path resolves to its page: %s -> %s", async (path, pageName) => {
    setUser({ username: "admin", role_name: "admin" });
    const router = renderAt(path);
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    // The leaf route renders the default export of the contracted page file.
    expect(leafName(router)).toBe(pageName);
    // Let the page render, then check that no error element took its place.
    await waitFor(() => expect(document.body).not.toBeEmptyDOMElement());
    expect(router.state.errors).toBeNull();
    expect(screen.queryByText(/Unexpected Application Error/i)).not.toBeInTheDocument();
    expect(screen.queryByText(GENERIC_ERROR)).not.toBeInTheDocument();
    // The URL is unchanged: no redirect.
    expect(router.state.location.pathname).toBe(path);
  });

  it("all routes sit under one root route, with /login outside the app layout", () => {
    expect(routeObjects).toHaveLength(1);
    const [root] = routeObjects;
    expect(root.id).toBe("root");
    expect(root.path).toBeUndefined();
    const children = root.children ?? [];
    expect(children.map((r) => r.id ?? r.path)).toEqual(["/login", "app"]);
    const app = children[1];
    expect(app.path).toBe("/");
    // Every page sits under the pathless "pages" route, which holds the error element.
    expect(app.children?.map((r) => r.id)).toEqual(["pages"]);
    expect(app.children?.[0].children?.some((r) => r.path === "*")).toBe(true);
  });

  it("root, app and pages routes all have an error element", () => {
    const [root] = routeObjects;
    const app = root.children?.[1];
    const pages = app?.children?.[0];
    expect(root.errorElement).toBeTruthy();
    expect(app?.errorElement).toBeTruthy();
    expect(pages?.errorElement).toBeTruthy();
  });

  it("a page that throws shows ErrorState inside the shell", async () => {
    setUser(null);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function BrokenPage(): never {
      throw new Error("boom");
    }
    // The real route tree, with /home replaced by a page that throws.
    const routes = withElementAt(routeObjects, "home", <BrokenPage />);
    const router = renderAt("/home", routes);
    expect(await screen.findByText(GENERIC_ERROR)).toBeInTheDocument();
    expect(screen.queryByText("boom")).not.toBeInTheDocument();
    // The shell is still there, so the user can navigate away.
    expect(screen.getByRole("link", { name: "Suppliers" })).toHaveAttribute("href", "/suppliers");
    expect(router.state.location.pathname).toBe("/home");
    spy.mockRestore();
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
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.location.pathname).toBe("/suppliers");
    expect(leafName(router)).toBe("SupplierListPage");
  });

  it("reports renders logged out, as in the old app", async () => {
    setUser(null);
    const router = renderAt("/reports");
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.location.pathname).toBe("/reports");
    expect(leafName(router)).toBe("ReportsPage");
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
    expect(leafName(router)).toBe("AcquisitionTarkastusmerkintaPage");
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

/** A copy of the route tree with the route at `path` rendering `element` instead. */
function withElementAt(routes: RouteObject[], path: string, element: ReactElement): RouteObject[] {
  return routes.map((route) => {
    const copy = { ...route } as RouteObject;
    if (route.path === path) copy.element = element;
    if (route.children) copy.children = withElementAt(route.children, path, element);
    return copy;
  });
}
