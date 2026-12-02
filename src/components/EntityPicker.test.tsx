import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { EntityPicker } from "./EntityPicker";

type Taxon = { taksonin_nro: number; tieteellinen_nimi: string };

const TAXA: Taxon[] = [
  { taksonin_nro: 1, tieteellinen_nimi: "Abies alba" },
  { taksonin_nro: 2, tieteellinen_nimi: "Abies balsamea" },
  { taksonin_nro: 3, tieteellinen_nimi: "Betula pendula" },
];

function Harness({
  search,
  onChange,
  initial = null,
}: {
  search: (q: string) => Promise<Taxon[]>;
  onChange: (t: Taxon | null) => void;
  initial?: Taxon | null;
}) {
  const [value, setValue] = useState<Taxon | null>(initial);
  return (
    <LanguageProvider>
      <EntityPicker<Taxon>
        label="Taxon"
        value={value}
        onChange={(t) => {
          setValue(t);
          onChange(t);
        }}
        search={search}
        getLabel={(t) => t.tieteellinen_nimi}
        getKey={(t) => t.taksonin_nro}
        placeholder="Search taxa"
      />
    </LanguageProvider>
  );
}

function fakeSearch() {
  return vi.fn(async (q: string) =>
    TAXA.filter((t) => t.tieteellinen_nimi.toLowerCase().includes(q.toLowerCase())),
  );
}

describe("EntityPicker", () => {
  it("calls search with the typed query, shows the results and picks one", async () => {
    const search = fakeSearch();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness search={search} onChange={onChange} />);

    await user.type(screen.getByRole("combobox", { name: /Taxon/ }), "abies");

    await waitFor(() => expect(search).toHaveBeenCalledWith("abies"));
    expect(await screen.findByRole("option", { name: "Abies alba" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Abies balsamea" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Betula pendula" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "Abies balsamea" }));
    expect(onChange).toHaveBeenLastCalledWith(TAXA[1]);
  });

  it("debounces: one search for a quickly typed query", async () => {
    const search = fakeSearch();
    const user = userEvent.setup();
    render(<Harness search={search} onChange={vi.fn()} />);

    await user.type(screen.getByRole("combobox", { name: /Taxon/ }), "betu");
    await waitFor(() => expect(search).toHaveBeenCalledWith("betu"));
    // Wait past another debounce window: no late search for a partial query.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const typedQueries = search.mock.calls.map(([q]) => q).filter((q) => q !== "");
    expect(typedQueries).toEqual(["betu"]);
  });

  it("shows the selected value's label and clears it", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness search={fakeSearch()} onChange={onChange} initial={TAXA[2]} />);

    expect(screen.getAllByText("Betula pendula").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    // Clearing focuses the field, which may list results; the token is gone.
    const outsideOptions = screen
      .queryAllByText("Betula pendula")
      .filter((el) => !el.closest('[role="option"]'));
    expect(outsideOptions).toHaveLength(0);
  });
});
