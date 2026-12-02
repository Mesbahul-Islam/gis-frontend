import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { EntityLayout } from "@/components/EntityLayout";
import { getTaksoni } from "@/lib/api/taxa";
import { queryKeys } from "@/lib/queryKeys";
import { taxonTabs } from "./taxonTabs";

/** Layout route of /taxa/:id: the taxon's scientific name, its tabs, then the tab page. */
export function TaxonLayout() {
  const { id = "" } = useParams();
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.detail("taxa", id),
    queryFn: () => getTaksoni(Number(id)),
  });
  return (
    <EntityLayout
      // Never an empty heading: fall back to the id.
      title={data?.tieteellinen_nimi?.trim() || id}
      isPending={isPending}
      error={error}
      tabs={taxonTabs(id)}
    />
  );
}
