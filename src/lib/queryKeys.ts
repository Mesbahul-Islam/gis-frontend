import type { QueryClient } from "@tanstack/react-query";

export type QueryArea =
  | "taxa"
  | "acquisitions"
  | "suppliers"
  | "placements"
  | "reports"
  | "admin"
  | "home"
  | "me";

export const queryKeys = {
  all: (area: QueryArea) => [area] as const,
  list: (area: QueryArea, params?: unknown) =>
    (params === undefined ? [area, "list"] : [area, "list", params]) as readonly unknown[],
  detail: (area: QueryArea, id: string | number) => [area, "detail", id] as const,
  sub: (area: QueryArea, id: string | number, name: string) =>
    [area, "detail", id, name] as const,
};

/**
 * Refreshes every query of each area: `invalidateAreas(queryClient, "acquisitions", "taxa", "home")`.
 * A mutation invalidates every area whose data it changes (see AGENTS.md, Foundation contracts).
 */
export function invalidateAreas(queryClient: QueryClient, ...areas: QueryArea[]): Promise<void> {
  return Promise.all(
    areas.map((area) => queryClient.invalidateQueries({ queryKey: queryKeys.all(area) })),
  ).then(() => undefined);
}
