import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  initialLabel,
}: {
  search: (q: string) => Promise<Taxon[]>;
  onChange: (t: Taxon | null) => void;
  initial?: Taxon | null;
  initialLabel?: string;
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
        initialLabel={initialLabel}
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

  describe("debounce (250 ms)", () => {
    // Fake only the timeout clock the debounce uses; animation frames stay real.
    beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));
    afterEach(() => vi.useRealTimers());

    /** The queries searched for typed text (the focus bootstrap searches ""). */
    const typed = (search: ReturnType<typeof fakeSearch>) =>
      search.mock.calls.map(([q]) => q).filter((q) => q !== "");

    it("no search before 250 ms, exactly one after, with the last query", async () => {
      const search = fakeSearch();
      render(<Harness search={search} onChange={vi.fn()} />);
      const input = screen.getByRole("combobox", { name: /Taxon/ });

      // Four keystrokes in a row, no time between them.
      for (const value of ["b", "be", "bet", "betu"]) fireEvent.change(input, { target: { value } });
      expect(typed(search)).toEqual([]);
      await act(() => vi.advanceTimersByTimeAsync(249));
      expect(typed(search)).toEqual([]);
      await act(() => vi.advanceTimersByTimeAsync(1));
      expect(typed(search)).toEqual(["betu"]);
      await act(() => vi.advanceTimersByTimeAsync(1000));
      expect(typed(search)).toEqual(["betu"]);
    });

    it("typing faster than the debounce gives a single call with the last query", async () => {
      const search = fakeSearch();
      render(<Harness search={search} onChange={vi.fn()} />);
      const input = screen.getByRole("combobox", { name: /Taxon/ });

      fireEvent.change(input, { target: { value: "a" } });
      await act(() => vi.advanceTimersByTimeAsync(200));
      fireEvent.change(input, { target: { value: "ab" } });
      await act(() => vi.advanceTimersByTimeAsync(200));
      fireEvent.change(input, { target: { value: "abi" } });
      await act(() => vi.advanceTimersByTimeAsync(200));
      expect(typed(search)).toEqual([]);
      await act(() => vi.advanceTimersByTimeAsync(50));
      expect(typed(search)).toEqual(["abi"]);
      await act(() => vi.advanceTimersByTimeAsync(1000));
      expect(typed(search)).toEqual(["abi"]);
    });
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

  describe("initialLabel (edit forms)", () => {
    /** Copies of `text` outside the result list, i.e. the field's own token. */
    const tokens = (text: string) =>
      screen.queryAllByText(text).filter((el) => !el.closest('[role="option"]'));

    it("shows the existing reference's label while value is null", () => {
      render(<Harness search={fakeSearch()} onChange={vi.fn()} initialLabel="Quercus robur" />);
      expect(tokens("Quercus robur").length).toBeGreaterThan(0);
    });

    it("clearing it calls onChange(null) and hides the label for good", async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<Harness search={fakeSearch()} onChange={onChange} initialLabel="Quercus robur" />);
      await user.click(screen.getByRole("button", { name: /clear/i }));
      expect(onChange).toHaveBeenLastCalledWith(null);
      expect(tokens("Quercus robur")).toHaveLength(0);
    });

    it("picking a record replaces it, and clearing that does not bring it back", async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<Harness search={fakeSearch()} onChange={onChange} initialLabel="Quercus robur" />);
      await user.click(screen.getByRole("button", { name: /clear/i }));
      await user.type(screen.getByRole("combobox", { name: /Taxon/ }), "betula");
      await user.click(await screen.findByRole("option", { name: "Betula pendula" }));
      expect(onChange).toHaveBeenLastCalledWith(TAXA[2]);
      expect(tokens("Quercus robur")).toHaveLength(0);
      await user.click(screen.getByRole("button", { name: /clear/i }));
      expect(onChange).toHaveBeenLastCalledWith(null);
      expect(tokens("Quercus robur")).toHaveLength(0);
    });

    it("documented edit-form pattern: record state + id, value starts null with initialLabel", async () => {
      const ids: number[] = [];
      function EditForm() {
        const [fkId, setFkId] = useState(7);
        const [picked, setPicked] = useState<Taxon | null>(null);
        ids.push(fkId);
        return (
          <LanguageProvider>
            <EntityPicker<Taxon>
              label="Taxon"
              value={picked}
              initialLabel="Old"
              onChange={(t) => {
                setPicked(t);
                setFkId(t ? t.taksonin_nro : 0);
              }}
              search={fakeSearch()}
              getLabel={(t) => t.tieteellinen_nimi}
              getKey={(t) => t.taksonin_nro}
            />
          </LanguageProvider>
        );
      }
      const user = userEvent.setup();
      render(<EditForm />);
      expect(tokens("Old").length).toBeGreaterThan(0);
      await user.type(screen.getByRole("combobox", { name: /Taxon/ }), "betula");
      await user.click(await screen.findByRole("option", { name: "Betula pendula" }));
      expect(tokens("Betula pendula").length).toBeGreaterThan(0);
      expect(tokens("Old")).toHaveLength(0);
      expect(ids[ids.length - 1]).toBe(3);
    });

    it("a value wins over initialLabel", () => {
      render(
        <Harness search={fakeSearch()} onChange={vi.fn()} initial={TAXA[0]} initialLabel="Quercus robur" />,
      );
      expect(tokens("Abies alba").length).toBeGreaterThan(0);
      expect(tokens("Quercus robur")).toHaveLength(0);
    });
  });
});
