import type { JSXElementConstructor, ReactElement } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { queryKeys } from "@/lib/queryKeys";
import { routeObjects } from "@/app/router";

// Integration: the REAL useCurrentUser hook, with only fetch mocked.

const fetchMock = vi.fn();

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function routeFetch(me: { username: string; role_name: string }) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/proxy/auth/token") return jsonResponse(200, { access_token: "tok" });
    if (url === "/api/proxy/auth/users/me") return jsonResponse(200, me);
    return jsonResponse(404, { detail: "not mocked" });
  });
}

function renderApp(client: QueryClient, path: string) {
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  render(
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>,
  );
  return router;
}

/** Name of the page component the deepest matched route renders (not its heading, which AdminPage's owner may change). */
function leafName(router: ReturnType<typeof createMemoryRouter>) {
  const last = router.state.matches[router.state.matches.length - 1];
  return (last.route.element as ReactElement<unknown, JSXElementConstructor<unknown>>).type.name;
}

/**
 * Waits until the current user is loaded as an admin and the guard has decided,
 * then checks it let the user stay on AdminPage. Checks the page by component
 * name, not by its heading, which the page's owner may change.
 */
async function adminPageShown(router: ReturnType<typeof createMemoryRouter>, client: QueryClient) {
  await waitFor(() =>
    expect(client.getQueryData(queryKeys.detail("me", "current"))).toMatchObject({ role_name: "admin" }),
  );
  await waitFor(() => expect(router.state.location.pathname).toBe("/admin"));
  // Give a wrong redirect the chance to happen before checking it did not.
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(router.state.location.pathname).toBe("/admin");
  expect(leafName(router)).toBe("AdminPage");
}

function newClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } });
}

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("RequireAdmin with the real useCurrentUser", () => {
  it("keeps an admin on /admin when the cached user is a stale null", async () => {
    routeFetch({ username: "anna", role_name: "admin" });
    const client = newClient();
    // State after visiting /admin logged out: null cached under the me key.
    client.setQueryData(queryKeys.detail("me", "current"), null);
    // Then logging in, as LoginPage does: store a token, invalidate "me".
    localStorage.setItem("garden_token", "tok");
    await client.invalidateQueries({ queryKey: queryKeys.all("me") });

    const router = renderApp(client, "/admin");
    await adminPageShown(router, client);
  });

  it("an admin logging in from /admin ends on /admin", async () => {
    routeFetch({ username: "anna", role_name: "admin" });
    const client = newClient();
    const router = renderApp(client, "/admin");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Username/), "anna");
    await user.type(screen.getByLabelText(/Password/), "secret");
    await user.click(screen.getByRole("button", { name: "Login" }));

    await adminPageShown(router, client);
  });

  it("still sends a logged-in non-admin to /home", async () => {
    routeFetch({ username: "sam", role_name: "user" });
    localStorage.setItem("garden_token", "tok");
    const router = renderApp(newClient(), "/admin");
    await waitFor(() => expect(router.state.location.pathname).toBe("/home"));
  });
});
