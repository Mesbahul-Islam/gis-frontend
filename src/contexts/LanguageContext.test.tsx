import { beforeEach, describe, expect, it } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { Button } from "@astryxdesign/core/Button";
import { DateInput } from "@astryxdesign/core/DateInput";
import type { ReactNode } from "react";
import { LanguageProvider, useLanguage } from "./LanguageContext";
import { en } from "@/locales/en";
import { fi } from "@/locales/fi";

const wrapper = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);

describe("LanguageContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("t returns Finnish after setLanguage(\"fi\")", () => {
    const key = Object.keys(en.common)[0];
    const { result } = renderHook(() => useLanguage(), { wrapper });
    expect(result.current.t(`common.${key}`)).toBe(
      (en.common as Record<string, string>)[key],
    );
    act(() => result.current.setLanguage("fi"));
    expect(result.current.t(`common.${key}`)).toBe((fi.common as Record<string, string>)[key]);
  });

  it("language persists across remount", () => {
    const first = renderHook(() => useLanguage(), { wrapper });
    act(() => first.result.current.setLanguage("fi"));
    first.unmount();
    const second = renderHook(() => useLanguage(), { wrapper });
    expect(second.result.current.language).toBe("fi");
  });

  it("missing key returns fallback", () => {
    const { result } = renderHook(() => useLanguage(), { wrapper });
    expect(result.current.t("no.such.key", "Fallback")).toBe("Fallback");
  });
});

describe("Astryx's own labels", () => {
  beforeEach(() => localStorage.clear());

  it("switch to Finnish with setLanguage(\"fi\")", () => {
    function Harness() {
      const { setLanguage } = useLanguage();
      return (
        <>
          <DateInput label="Date" />
          <Button label="fi" onClick={() => setLanguage("fi")} />
        </>
      );
    }
    render(
      <LanguageProvider>
        <Harness />
      </LanguageProvider>,
    );
    // DateInput's placeholder is Astryx's own built-in string.
    expect(screen.getByPlaceholderText("Select a date")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "fi" }));
    expect(screen.getByPlaceholderText("Valitse päivämäärä")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Select a date")).not.toBeInTheDocument();
  });
});
