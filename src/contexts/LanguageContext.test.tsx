import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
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
