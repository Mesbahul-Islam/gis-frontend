/** A tab of an entity page. `end` marks a tab that matches its path exactly. */
export type EntityTab = { to: string; labelKey: string; end?: boolean };

/** The taxon tabs: same tabs, order and label keys as the old TaxonNav. */
export function taxonTabs(id: string | number): EntityTab[] {
  const base = `/taxa/${id}`;
  return [
    { to: base, labelKey: "taxa.tabs.overview", end: true },
    { to: `${base}/properties`, labelKey: "taxa.tabs.properties" },
    { to: `${base}/cultivation`, labelKey: "taxa.tabs.cultivationData" },
    { to: `${base}/global-distribution`, labelKey: "taxa.tabs.globalDistribution" },
    { to: `${base}/finland-distribution`, labelKey: "taxa.tabs.finlandDistribution" },
    { to: `${base}/original-habitat`, labelKey: "taxa.tabs.originalHabitat" },
    { to: `${base}/finnish-habitat`, labelKey: "taxa.tabs.finnishHabitat" },
    { to: `${base}/planned-habitat`, labelKey: "taxa.tabs.plannedHabitat" },
    { to: `${base}/environmental-indicator`, labelKey: "taxa.tabs.environmentalIndicator" },
    { to: `${base}/agreements`, labelKey: "taxa.tabs.agreements" },
    { to: `${base}/synonyms`, labelKey: "taxa.tabs.synonyms" },
    { to: `${base}/other-names`, labelKey: "taxa.tabs.otherNames" },
    { to: `${base}/protections`, labelKey: "taxa.tabs.protections" },
    { to: `${base}/plant-uses`, labelKey: "taxa.tabs.plantUses" },
    { to: `${base}/samples`, labelKey: "taxa.tabs.samples" },
  ];
}
