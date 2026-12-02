import type { JSXElementConstructor, ReactElement } from "react";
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

// Every page path of the app, with concrete ids, and the page it must render:
// [path, default-export name of the page file, English heading].
const PAGES: [string, string, string][] = [
  ["/login", "LoginPage", "Login"],
  ["/home", "HomePage", "Dashboard"],
  ["/profile", "ProfilePage", "Profile"],
  ["/admin", "AdminPage", "Admin"],
  ["/osastolla", "PlacementsPage", "Placements"],
  ["/reports", "ReportsPage", "Reports"],
  ["/suppliers", "SupplierListPage", "Suppliers"],
  ["/suppliers/new", "SupplierNewPage", "New Supplier"],
  ["/suppliers/5", "SupplierDetailPage", "Supplier"],
  ["/suppliers/5/edit", "SupplierEditPage", "Edit Supplier"],
  ["/taxa", "TaxonListPage", "Taxa"],
  ["/taxa/new", "TaxonNewPage", "New Taxon"],
  ["/taxa/7", "TaxonOverviewPage", "Overview"],
  ["/taxa/7/edit", "TaxonEditPage", "Edit Taxon"],
  ["/taxa/7/properties", "TaxonPropertiesPage", "Properties"],
  ["/taxa/7/cultivation", "TaxonCultivationPage", "Cultivation Data"],
  ["/taxa/7/global-distribution", "TaxonGlobalDistributionPage", "Global Distribution"],
  ["/taxa/7/finland-distribution", "TaxonFinlandDistributionPage", "Finland Distribution"],
  ["/taxa/7/original-habitat", "TaxonOriginalHabitatPage", "Original Habitat"],
  ["/taxa/7/finnish-habitat", "TaxonFinnishHabitatPage", "Finnish Habitat"],
  ["/taxa/7/planned-habitat", "TaxonPlannedHabitatPage", "Planned Habitat"],
  ["/taxa/7/environmental-indicator", "TaxonEnvironmentalIndicatorPage", "Environmental Indicator"],
  ["/taxa/7/agreements", "TaxonAgreementsPage", "Agreements"],
  ["/taxa/7/synonyms", "TaxonSynonymsPage", "Synonyms"],
  ["/taxa/7/other-names", "TaxonOtherNamesPage", "Other Names"],
  ["/taxa/7/protections", "TaxonProtectionsPage", "Protections"],
  ["/taxa/7/plant-uses", "TaxonPlantUsesPage", "Plant Uses"],
  ["/taxa/7/samples", "TaxonSamplesPage", "Samples"],
  ["/taxa/7/acquisitions/new", "TaxonAcquisitionNewPage", "New Acquisition"],
  ["/taxa/7/acquisitions/9/edit", "TaxonAcquisitionEditPage", "Edit Acquisition"],
  ["/acquisitions", "AcquisitionListPage", "Acquisitions"],
  ["/acquisitions/new", "AcquisitionNewPage", "New Acquisition"],
  ["/acquisitions/12", "AcquisitionOverviewPage", "Overview"],
  ["/acquisitions/12/alkuperatiedot", "AcquisitionAlkuperatiedotPage", "Origin Data"],
  ["/acquisitions/12/cultivation-purpose", "AcquisitionCultivationPurposePage", "Cultivation Purpose"],
  ["/acquisitions/12/department", "AcquisitionDepartmentPage", "Department"],
  ["/acquisitions/12/seed-situation", "AcquisitionSeedSituationPage", "Seed Situation"],
  ["/acquisitions/12/actions", "AcquisitionActionsPage", "Action Log"],
  ["/acquisitions/12/identifications", "AcquisitionIdentificationsPage", "Identification Log"],
  ["/acquisitions/12/samples", "AcquisitionSamplesPage", "Sample Information"],
  ["/acquisitions/12/inspections", "AcquisitionInspectionsPage", "Inspections"],
  [
    "/acquisitions/12/department/3/tarkastusmerkinta",
    "AcquisitionTarkastusmerkintaPage",
    "Inspection Marks",
  ],
];
const PAGE_PATHS = PAGES.map(([path]) => path);

beforeEach(() => {
  localStorage.clear();
  mockedUseCurrentUser.mockReset();
});

describe("router", () => {
  it("lists 42 page paths", () => {
    expect(PAGE_PATHS).toHaveLength(42);
    expect(new Set(PAGE_PATHS).size).toBe(42);
  });

  it("names 42 distinct page components", () => {
    expect(new Set(PAGES.map(([, name]) => name)).size).toBe(42);
  });

  it.each(PAGES)("every path resolves to its page: %s -> %s", async (path, pageName, heading) => {
    setUser({ username: "admin", role_name: "admin" });
    const router = renderAt(path);
    await waitFor(() => expect(router.state.navigation.state).toBe("idle"));
    expect(router.state.errors).toBeNull();
    expect(router.state.location.pathname).toBe(path);
    const last = router.state.matches[router.state.matches.length - 1];
    expect(last.route.path).not.toBe("*");
    // The leaf route renders the default export of the contracted page file.
    const element = last.route.element as ReactElement<unknown, JSXElementConstructor<unknown>>;
    expect(element.type.name).toBe(pageName);
    expect(screen.queryByText(/Unexpected Application Error/i)).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    // The page's title is its only h1 (layouts use level 2 for the entity name).
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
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
    expect(app.children?.some((r) => r.path === "*")).toBe(true);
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
