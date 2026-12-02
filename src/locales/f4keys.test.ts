import { en } from "./en";
import { fi } from "./fi";

// Every t() key introduced by task F4 (routes, placeholders, login).
const F4_KEYS = [
  "common.notMigratedYet",
  "common.loginFailed",
  "common.loginMissingFields",
  "common.switchLanguage",
  "common.pageNotFound",
  "suppliers.detailTitle",
  "suppliers.editTitle",
  "taxa.editTitle",
  "acquisitions.tabs.inspections",
  "acquisitions.tabs.tarkastusmerkinta",
];

function lookup(dict: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict);
}

describe("F4 locale keys", () => {
  it.each(F4_KEYS)("%s exists in en and fi", (key) => {
    expect(typeof lookup(en, key)).toBe("string");
    expect(typeof lookup(fi, key)).toBe("string");
  });
});
