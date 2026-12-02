import { en } from "./en";
import { fi } from "./fi";
import { navItems } from "@/app/shell/nav";
import { taxonTabs } from "@/features/taxa/components/taxonTabs";
import { acquisitionTabs } from "@/features/acquisitions/components/acquisitionTabs";

// Every t() key introduced by task F5 (shell, layouts, shared components),
// plus every label key the shell and the tab lists use.
const F5_KEYS = [
  "common.genericError",
  "common.confirmDeleteTitle",
  "common.confirmDeleteDescription",
  "sidebar.appName",
  "sidebar.menu",
  "sidebar.account",
  ...navItems({ authed: true, isAdmin: true }).map((i) => i.labelKey),
  ...taxonTabs(1).map((tab) => tab.labelKey),
  ...acquisitionTabs(1).map((tab) => tab.labelKey),
];

function lookup(dict: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict);
}

describe("F5 locale keys", () => {
  it.each(F5_KEYS)("%s exists in en and fi", (key) => {
    expect(typeof lookup(en, key)).toBe("string");
    expect(typeof lookup(fi, key)).toBe("string");
  });
});
