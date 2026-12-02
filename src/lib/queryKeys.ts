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
