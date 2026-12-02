import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { Text } from "@astryxdesign/core/Text";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { TaxonLayout } from "./TaxonLayout";
import { AcquisitionLayout } from "@/features/acquisitions/components/AcquisitionLayout";

const fetchMock = vi.fn();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderLayout(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: "/taxa/:id",
        element: <TaxonLayout />,
        children: [{ path: "*", element: <Text>tab page</Text> }, { index: true, element: <Text>tab page</Text> }],
      },
      {
        path: "/acquisitions/:id",
        element: <AcquisitionLayout />,
        children: [{ path: "*", element: <Text>tab page</Text> }, { index: true, element: <Text>tab page</Text> }],
      },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe("TaxonLayout", () => {
  it("loads the taxon and shows its name, the tabs and the page", async () => {
    fetchMock.mockResolvedValue(json(200, { taksonin_nro: 7, tieteellinen_nimi: "Abies alba" }));
    renderLayout("/taxa/7/properties");
    expect(await screen.findByRole("heading", { level: 2, name: "Abies alba" })).toBeInTheDocument();
    // The tab page owns the only h1.
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/proxy/taksoni/7", expect.anything());
    expect(screen.getByRole("link", { name: "Properties" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/taxa/7");
    expect(screen.getAllByRole("link")).toHaveLength(15);
    expect(screen.getByText("tab page")).toBeInTheDocument();
  });

  it("falls back to the id when the scientific name is empty", async () => {
    fetchMock.mockResolvedValue(json(200, { taksonin_nro: 7, tieteellinen_nimi: "  " }));
    renderLayout("/taxa/7");
    expect(await screen.findByRole("heading", { level: 2, name: "7" })).toBeInTheDocument();
  });

  it("shows a loading state while the taxon loads", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderLayout("/taxa/7");
    expect(screen.getByLabelText("Loading…")).toBeInTheDocument();
  });

  it("on error shows ErrorState and still the tabs", async () => {
    fetchMock.mockResolvedValue(json(404, { detail: "Taxon not found" }));
    renderLayout("/taxa/7/samples");
    expect(await screen.findByText("Taxon not found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Samples" })).toHaveAttribute("href", "/taxa/7/samples");
    expect(screen.getByText("tab page")).toBeInTheDocument();
  });
});

describe("AcquisitionLayout", () => {
  it("loads the acquisition and shows its number, the tabs and the page", async () => {
    fetchMock.mockResolvedValue(json(200, { hankintaID: 12, hankintanumero: "2005-0012" }));
    renderLayout("/acquisitions/12");
    expect(
      await screen.findByRole("heading", { level: 2, name: "Acquisition 2005-0012" }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/proxy/hankintatiedot/12", expect.anything());
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByRole("link")).toHaveLength(9);
  });

  it("falls back to the id when the acquisition number is empty", async () => {
    fetchMock.mockResolvedValue(json(200, { hankintaID: 12, hankintanumero: null }));
    renderLayout("/acquisitions/12");
    expect(await screen.findByRole("heading", { level: 2, name: "Acquisition 12" })).toBeInTheDocument();
  });

  it("on error shows ErrorState and still the tabs", async () => {
    fetchMock.mockResolvedValue(json(500, { detail: "Server exploded" }));
    renderLayout("/acquisitions/12/inspections");
    expect(await screen.findByText("Server exploded")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inspections" })).toHaveAttribute("aria-current", "true");
  });
});
