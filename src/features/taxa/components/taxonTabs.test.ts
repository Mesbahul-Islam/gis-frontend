import { taxonTabs } from "./taxonTabs";

describe("taxonTabs", () => {
  it("lists the 15 tabs of the old TaxonNav, in order, with the id in each path", () => {
    expect(taxonTabs(7)).toEqual([
      { to: "/taxa/7", labelKey: "taxa.tabs.overview", end: true },
      { to: "/taxa/7/properties", labelKey: "taxa.tabs.properties" },
      { to: "/taxa/7/cultivation", labelKey: "taxa.tabs.cultivationData" },
      { to: "/taxa/7/global-distribution", labelKey: "taxa.tabs.globalDistribution" },
      { to: "/taxa/7/finland-distribution", labelKey: "taxa.tabs.finlandDistribution" },
      { to: "/taxa/7/original-habitat", labelKey: "taxa.tabs.originalHabitat" },
      { to: "/taxa/7/finnish-habitat", labelKey: "taxa.tabs.finnishHabitat" },
      { to: "/taxa/7/planned-habitat", labelKey: "taxa.tabs.plannedHabitat" },
      { to: "/taxa/7/environmental-indicator", labelKey: "taxa.tabs.environmentalIndicator" },
      { to: "/taxa/7/agreements", labelKey: "taxa.tabs.agreements" },
      { to: "/taxa/7/synonyms", labelKey: "taxa.tabs.synonyms" },
      { to: "/taxa/7/other-names", labelKey: "taxa.tabs.otherNames" },
      { to: "/taxa/7/protections", labelKey: "taxa.tabs.protections" },
      { to: "/taxa/7/plant-uses", labelKey: "taxa.tabs.plantUses" },
      { to: "/taxa/7/samples", labelKey: "taxa.tabs.samples" },
    ]);
  });

  it("accepts a string id", () => {
    const tabs = taxonTabs("42");
    expect(tabs).toHaveLength(15);
    expect(tabs.every((tab) => tab.to.startsWith("/taxa/42"))).toBe(true);
  });
});
