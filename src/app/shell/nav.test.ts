import { entityTabs, isNavItemActive, navItems } from "./nav";

const paths = (items: { to: string }[]) => items.map((i) => i.to);

describe("navItems", () => {
  it("public items when logged out", () => {
    const items = navItems({ authed: false, isAdmin: false });
    expect(paths(items)).toEqual(["/home", "/acquisitions", "/suppliers", "/osastolla"]);
    expect(items.map((i) => i.labelKey)).toEqual([
      "sidebar.dashboard",
      "sidebar.acquisitions",
      "sidebar.suppliers",
      "sidebar.placements",
    ]);
  });

  it("adds taxa and reports when logged in", () => {
    const items = navItems({ authed: true, isAdmin: false });
    expect(paths(items)).toEqual([
      "/home",
      "/acquisitions",
      "/suppliers",
      "/osastolla",
      "/taxa",
      "/reports",
    ]);
    expect(items.slice(4).map((i) => i.labelKey)).toEqual(["sidebar.taxa", "sidebar.reports"]);
  });

  it("adds admin only for admin", () => {
    expect(paths(navItems({ authed: true, isAdmin: false }))).not.toContain("/admin");
    const items = navItems({ authed: true, isAdmin: true });
    expect(paths(items).at(-1)).toBe("/admin");
    expect(items.at(-1)?.labelKey).toBe("sidebar.admin");
    // An admin flag without a login shows nothing extra.
    expect(paths(navItems({ authed: false, isAdmin: true }))).toHaveLength(4);
  });

  it("every item has an icon name", () => {
    for (const item of navItems({ authed: true, isAdmin: true })) {
      expect(item.icon).toMatch(/\w+/);
    }
  });
});

describe("isNavItemActive", () => {
  it("matches the item and its sub-paths only", () => {
    expect(isNavItemActive("/taxa", "/taxa")).toBe(true);
    expect(isNavItemActive("/taxa/7/samples", "/taxa")).toBe(true);
    expect(isNavItemActive("/taxa-other", "/taxa")).toBe(false);
    expect(isNavItemActive("/home", "/taxa")).toBe(false);
  });
});

describe("entityTabs", () => {
  it("gives the taxon tabs under /taxa on a taxon page", () => {
    const section = entityTabs("/taxa/7/properties");
    expect(section?.parent).toBe("/taxa");
    expect(section?.tabs[0].to).toBe("/taxa/7");
    expect(section?.tabs).toHaveLength(15);
  });

  it("gives the acquisition tabs under /acquisitions on an acquisition page", () => {
    const section = entityTabs("/acquisitions/12/department/3/tarkastusmerkinta");
    expect(section?.parent).toBe("/acquisitions");
    expect(section?.tabs[0].to).toBe("/acquisitions/12");
  });

  it("gives no tabs elsewhere", () => {
    expect(entityTabs("/taxa")).toBeNull();
    expect(entityTabs("/taxa/new")).toBeNull();
    expect(entityTabs("/acquisitions/new")).toBeNull();
    expect(entityTabs("/home")).toBeNull();
  });
});
