import { QueryClient } from "@tanstack/react-query";
import { invalidateAreas, queryKeys } from "./queryKeys";

function seededClient() {
  const client = new QueryClient();
  client.setQueryData(queryKeys.list("acquisitions", { taxonId: "7" }), []);
  client.setQueryData(queryKeys.detail("acquisitions", "12"), {});
  client.setQueryData(queryKeys.detail("taxa", "7"), {});
  client.setQueryData(queryKeys.sub("taxa", "7", "acquisitionCount"), 1);
  client.setQueryData(queryKeys.list("home"), []);
  client.setQueryData(queryKeys.list("suppliers"), []);
  return client;
}

const isStale = (client: QueryClient, key: readonly unknown[]) =>
  client.getQueryState(key)?.isInvalidated ?? false;

describe("queryKeys", () => {
  it("detail and sub keys share the detail prefix, so invalidating a detail refreshes its subs", () => {
    expect(queryKeys.sub("taxa", "7", "synonyms").slice(0, 3)).toEqual([...queryKeys.detail("taxa", "7")]);
  });
});

describe("invalidateAreas", () => {
  it("invalidates every query of each named area and nothing else", async () => {
    const client = seededClient();
    await invalidateAreas(client, "acquisitions", "taxa", "home");
    expect(isStale(client, queryKeys.list("acquisitions", { taxonId: "7" }))).toBe(true);
    expect(isStale(client, queryKeys.detail("acquisitions", "12"))).toBe(true);
    expect(isStale(client, queryKeys.detail("taxa", "7"))).toBe(true);
    expect(isStale(client, queryKeys.sub("taxa", "7", "acquisitionCount"))).toBe(true);
    expect(isStale(client, queryKeys.list("home"))).toBe(true);
    expect(isStale(client, queryKeys.list("suppliers"))).toBe(false);
  });

  it("with no areas does nothing", async () => {
    const client = seededClient();
    await invalidateAreas(client);
    expect(isStale(client, queryKeys.list("suppliers"))).toBe(false);
    expect(isStale(client, queryKeys.detail("taxa", "7"))).toBe(false);
  });
});
