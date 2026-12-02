import type { JSXElementConstructor, ReactElement } from "react";
import { render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { queryKeys } from "@/lib/queryKeys";
import { routeObjects } from "@/app/router";

// Integration: the REAL useCurrentUser hook, with only fetch mocked.
const fetchMock = vi.fn();

function meResponds(role: string) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/proxy/auth/users/me") {
      return new Response(JSON.stringify({ username: "x", role_name: role }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Promise(() => {}); // page data never loads; irrelevant here
  });
}

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  render(
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>,
  );
  return { router, client };
}

function leafName(router: ReturnType<typeof createMemoryRouter>) {
  const last = router.state.matches[router.state.matches.length - 1];
  return (last.route.element as ReactElement<unknown, JSXElementConstructor<unknown>>).type.name;
}

const STAFF_PAGES: Array<[string, string]> = [
  ["/taxa/new", "TaxonNewPage"],
  ["/taxa/7/edit", "TaxonEditPage"],
  ["/acquisitions/new", "AcquisitionNewPage"],
  ["/taxa/7/acquisitions/new", "TaxonAcquisitionNewPage"],
  ["/taxa/7/acquisitions/3/edit", "TaxonAcquisitionEditPage"],
  ["/suppliers/new", "SupplierNewPage"],
  ["/suppliers/5/edit", "SupplierEditPage"],
];

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("RequireStaff", () => {
  it.each(STAFF_PAGES)("sends a public user away from %s", async (path) => {
    localStorage.setItem("garden_token", "tok");
    meResponds("user");
    const { router } = renderAt(path);
    await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
  });

  it.each(["staff", "admin"])("lets %s open every create/edit page", async (role) => {
    for (const [path, page] of STAFF_PAGES) {
      localStorage.setItem("garden_token", "tok");
      meResponds(role);
      const { router, client } = renderAt(path);
      await waitFor(() =>
        expect(client.getQueryData(queryKeys.detail("me", "current"))).toMatchObject({ role_name: role }),
      );
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(router.state.location.pathname).toBe(path);
      expect(leafName(router)).toBe(page);
    }
  });

  it("sends a logged-out visitor to login with a return path", async () => {
    const { router } = renderAt("/suppliers/new");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(router.state.location.search).toBe("?next=%2Fsuppliers%2Fnew");
  });

  it("still lets a public user read guarded pages like /taxa", async () => {
    localStorage.setItem("garden_token", "tok");
    meResponds("user");
    const { router } = renderAt("/taxa");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(router.state.location.pathname).toBe("/taxa");
  });
});
