import type { EntityTab } from "@/features/taxa/components/taxonTabs";

/** The acquisition tabs: same tabs and order as the old AcquisitionNav. */
export function acquisitionTabs(id: string | number): EntityTab[] {
  const base = `/acquisitions/${id}`;
  return [
    { to: base, labelKey: "acquisitions.tabs.overview", end: true },
    { to: `${base}/alkuperatiedot`, labelKey: "acquisitions.tabs.originData" },
    { to: `${base}/cultivation-purpose`, labelKey: "acquisitions.tabs.cultivationPurpose" },
    { to: `${base}/department`, labelKey: "acquisitions.tabs.department" },
    { to: `${base}/seed-situation`, labelKey: "acquisitions.tabs.seedSituation" },
    { to: `${base}/actions`, labelKey: "acquisitions.tabs.actionLog" },
    { to: `${base}/inspections`, labelKey: "acquisitions.tabs.inspections" },
    { to: `${base}/samples`, labelKey: "acquisitions.tabs.sampleInformation" },
    { to: `${base}/identifications`, labelKey: "acquisitions.tabs.identificationLog" },
  ];
}
