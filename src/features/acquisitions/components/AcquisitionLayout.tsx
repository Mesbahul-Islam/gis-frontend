import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { EntityLayout } from "@/components/EntityLayout";
import { getHankinta } from "@/lib/api/acquisitions";
import { queryKeys } from "@/lib/queryKeys";
import { useLanguage } from "@/contexts/LanguageContext";
import { acquisitionTabs } from "./acquisitionTabs";

/** Layout route of /acquisitions/:id: the acquisition number, its tabs, then the tab page. */
export function AcquisitionLayout() {
  const { t } = useLanguage();
  const { id = "" } = useParams();
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.detail("acquisitions", id),
    queryFn: () => getHankinta(Number(id)),
  });
  return (
    <EntityLayout
      title={t("acquisitions.acquisitionNumberHeading", { id: data?.hankintanumero?.trim() || id })}
      isPending={isPending}
      error={error}
      tabs={acquisitionTabs(id)}
    />
  );
}
