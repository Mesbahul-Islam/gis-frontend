import { useLocation } from "react-router";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { isTabActive } from "@/app/shell/nav";
import type { EntityTab } from "@/features/taxa/components/taxonTabs";
import { useLanguage } from "@/contexts/LanguageContext";

/** The tab strip of a taxon or acquisition page; each tab is a link. */
export function EntityTabs({ tabs }: { tabs: EntityTab[] }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const current = tabs.find((tab) => isTabActive(pathname, tab))?.to ?? "";
  return (
    // Tabs are links: navigation happens through href, so onChange has nothing to do.
    <TabList value={current} onChange={() => {}} hasDivider>
      {tabs.map((tab) => (
        <Tab key={tab.to} value={tab.to} label={t(tab.labelKey)} href={tab.to} />
      ))}
    </TabList>
  );
}
