import type { ReactNode } from "react";
import { Outlet } from "react-router";
import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";
import { VStack } from "@astryxdesign/core/VStack";
import type { EntityTab } from "@/features/taxa/components/taxonTabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { EntityTabs } from "./EntityTabs";
import { ErrorState } from "./ErrorState";
import { PageHeader } from "./PageHeader";

/**
 * Shared frame of TaxonLayout and AcquisitionLayout: the entity's title (or a
 * spinner / error banner), its tabs, then the tab page. The tabs and the page
 * render even when loading fails, so the user can still move between tabs.
 */
export function EntityLayout({
  title,
  isPending,
  error,
  tabs,
}: {
  title: ReactNode;
  isPending: boolean;
  error: unknown;
  tabs: EntityTab[];
}) {
  const { t } = useLanguage();
  let header: ReactNode;
  if (error) header = <ErrorState error={error} />;
  else if (isPending)
    header = (
      <Center padding={2}>
        <Spinner aria-label={t("common.loading", "Loading…")} />
      </Center>
    );
  // The tab page below owns the h1; the entity name is a level-2 heading.
  else header = <PageHeader title={title} level={2} />;

  return (
    <VStack gap={4}>
      {header}
      <EntityTabs tabs={tabs} />
      <Outlet />
    </VStack>
  );
}
