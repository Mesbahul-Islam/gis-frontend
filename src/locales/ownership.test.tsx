import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";

// Each area task adds its page strings only to its own locale object. The
// `_owner` marker in each object documents who owns it; this test proves each
// object exists in both languages and resolves through t().
const OWNED_OBJECTS: [path: string, owner: string][] = [
  ["taxa.pages.core", "TA"],
  ["taxa.pages.tb1", "TB1"],
  ["taxa.pages.tb2", "TB2"],
  ["taxa.pages.tb3", "TB3"],
  ["acquisitions.pages.core", "AA"],
  ["acquisitions.pages.ab1", "AB1"],
  ["acquisitions.pages.ab2", "AB2"],
  ["acquisitions.pages.ab3", "AB3"],
  ["suppliers.pages", "SUP"],
  ["reports.pages", "REP"],
  ["placements", "PL"],
  ["home", "HPA"],
  ["profile", "HPA"],
  ["admin", "HPA"],
];

const wrapper = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);

beforeEach(() => localStorage.clear());

describe("locale ownership", () => {
  it("a key under taxa.pages.tb1 resolves through t() in both languages", () => {
    const { result } = renderHook(() => useLanguage(), { wrapper });
    expect(result.current.t("taxa.pages.tb1._owner", "missing")).toBe("TB1");
    act(() => result.current.setLanguage("fi"));
    expect(result.current.t("taxa.pages.tb1._owner", "missing")).toBe("TB1");
  });

  it.each(OWNED_OBJECTS)("%s is owned by %s in en and fi", (path, owner) => {
    const { result } = renderHook(() => useLanguage(), { wrapper });
    expect(result.current.t(`${path}._owner`, "missing")).toBe(owner);
    act(() => result.current.setLanguage("fi"));
    expect(result.current.t(`${path}._owner`, "missing")).toBe(owner);
  });
});
