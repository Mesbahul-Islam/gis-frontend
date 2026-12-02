import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { routeObjects } from "@/app/router";
import { useCurrentUser } from "@/features/auth/useCurrentUser";

vi.mock("@/features/auth/useCurrentUser", () => ({
  useCurrentUser: vi.fn(),
}));

const mockedUseCurrentUser = vi.mocked(useCurrentUser);
const fetchMock = vi.fn();

function setUser(user: { username: string; role_name: string } | null) {
  if (user) localStorage.setItem("garden_token", "test-token");
  else localStorage.removeItem("garden_token");
  mockedUseCurrentUser.mockReturnValue({
    data: user,
    isPending: false,
  } as unknown as ReturnType<typeof useCurrentUser>);
}

function renderAt(path: string, client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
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

/** The sidebar: the navigation landmark holding the Dashboard link. */
async function sidebar() {
  const link = await screen.findByRole("link", { name: "Dashboard" });
  return link.closest("nav") as HTMLElement;
}

function linkNames(nav: HTMLElement) {
  return within(nav)
    .getAllByRole("link")
    .map((a) => a.textContent?.trim());
}

beforeEach(() => {
  localStorage.clear();
  mockedUseCurrentUser.mockReset();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ detail: "not mocked" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AppLayout", () => {
  it("logged out: the public items and a login link", async () => {
    setUser(null);
    renderAt("/home");
    const nav = await sidebar();
    expect(linkNames(nav)).toEqual(
      expect.arrayContaining(["Dashboard", "Acquisitions", "Suppliers", "Placements", "Login"]),
    );
    expect(within(nav).queryByRole("link", { name: "Taxa" })).not.toBeInTheDocument();
    expect(within(nav).queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Logout" })).not.toBeInTheDocument();
  });

  it("logged in: taxa, reports, the username, profile and logout", async () => {
    setUser({ username: "sam", role_name: "user" });
    renderAt("/home");
    const nav = await sidebar();
    expect(within(nav).getByRole("link", { name: "Taxa" })).toHaveAttribute("href", "/taxa");
    expect(within(nav).getByRole("link", { name: "Reports" })).toBeInTheDocument();
    expect(within(nav).queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByText("sam")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });

  it("admin: also the admin item", async () => {
    setUser({ username: "anna", role_name: "admin" });
    renderAt("/home");
    const nav = await sidebar();
    expect(within(nav).getByRole("link", { name: "Admin" })).toHaveAttribute("href", "/admin");
  });

  it("marks the current item", async () => {
    setUser(null);
    renderAt("/suppliers/5");
    const nav = await sidebar();
    expect(within(nav).getByRole("link", { name: "Suppliers" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
  });

  it("shows the taxon tabs as a sub-list on a taxon page", async () => {
    setUser({ username: "sam", role_name: "user" });
    renderAt("/taxa/7/synonyms");
    const nav = await sidebar();
    expect(within(nav).getByRole("link", { name: "Synonyms" })).toHaveAttribute("href", "/taxa/7/synonyms");
    expect(within(nav).getByRole("link", { name: "Plant Uses" })).toHaveAttribute("href", "/taxa/7/plant-uses");
  });

  it("shows the acquisition tabs as a sub-list on an acquisition page", async () => {
    setUser({ username: "sam", role_name: "user" });
    renderAt("/acquisitions/12/actions");
    const nav = await sidebar();
    expect(within(nav).getByRole("link", { name: "Origin Data" })).toHaveAttribute(
      "href",
      "/acquisitions/12/alkuperatiedot",
    );
  });

  it("logout clears the session and the cache, then goes to /login", async () => {
    setUser({ username: "sam", role_name: "user" });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(["taxa", "list"], ["cached"]);
    const { router } = renderAt("/home", client);
    await userEvent.click(await screen.findByRole("button", { name: "Logout" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(localStorage.getItem("garden_token")).toBeNull();
    expect(client.getQueryData(["taxa", "list"])).toBeUndefined();
  });

  it("switches every sidebar label to Finnish", async () => {
    setUser({ username: "anna", role_name: "admin" });
    renderAt("/home");
    await sidebar();
    await userEvent.click(screen.getByRole("button", { name: "Suomi (FI)" }));
    const nav = (await screen.findByRole("link", { name: "Aloitussivu" })).closest("nav") as HTMLElement;
    for (const name of ["Hankintatiedot", "Lähettäjät", "Osastolla", "Taksonitiedot", "Raportit", "Ylläpito"]) {
      expect(within(nav).getByRole("link", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Profiili" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kirjaudu ulos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "English (EN)" })).toBeInTheDocument();
  });

  it("/login has no shell", async () => {
    setUser(null);
    renderAt("/login");
    await screen.findByRole("heading", { level: 1, name: "Login" });
    expect(screen.queryByRole("link", { name: "Dashboard" })).not.toBeInTheDocument();
  });
});
