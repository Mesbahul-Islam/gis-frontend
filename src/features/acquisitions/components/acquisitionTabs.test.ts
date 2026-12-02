import { acquisitionTabs } from "./acquisitionTabs";

describe("acquisitionTabs", () => {
  it("lists the 9 tabs of the old AcquisitionNav, in order, with the id in each path", () => {
    expect(acquisitionTabs(12)).toEqual([
      { to: "/acquisitions/12", labelKey: "acquisitions.tabs.overview", end: true },
      { to: "/acquisitions/12/alkuperatiedot", labelKey: "acquisitions.tabs.originData" },
      { to: "/acquisitions/12/cultivation-purpose", labelKey: "acquisitions.tabs.cultivationPurpose" },
      { to: "/acquisitions/12/department", labelKey: "acquisitions.tabs.department" },
      { to: "/acquisitions/12/seed-situation", labelKey: "acquisitions.tabs.seedSituation" },
      { to: "/acquisitions/12/actions", labelKey: "acquisitions.tabs.actionLog" },
      { to: "/acquisitions/12/inspections", labelKey: "acquisitions.tabs.inspections" },
      { to: "/acquisitions/12/samples", labelKey: "acquisitions.tabs.sampleInformation" },
      { to: "/acquisitions/12/identifications", labelKey: "acquisitions.tabs.identificationLog" },
    ]);
  });

  it("accepts a string id", () => {
    const tabs = acquisitionTabs("5");
    expect(tabs).toHaveLength(9);
    expect(tabs.every((tab) => tab.to.startsWith("/acquisitions/5"))).toBe(true);
  });
});
