import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { queryClient } from "./queryClient";
import { queryKeys } from "@/lib/queryKeys";

describe("queryClient", () => {
  const retry = queryClient.getDefaultOptions().queries!.retry as (
    failureCount: number,
    error: unknown,
  ) => boolean;

  it("does not retry ApiError 401/403/404", () => {
    for (const s of [401, 403, 404]) {
      expect(retry(0, new ApiError(s, "x"))).toBe(false);
    }
  });

  it("retries a generic error once", () => {
    expect(retry(0, new Error("boom"))).toBe(true);
    expect(retry(1, new Error("boom"))).toBe(false);
  });

  it("uses a 30s staleTime", () => {
    expect(queryClient.getDefaultOptions().queries!.staleTime).toBe(30_000);
  });
});

describe("queryKeys", () => {
  it("all(area) is a prefix of list, detail and sub keys", () => {
    expect(queryKeys.all("taxa")).toEqual(["taxa"]);
    expect(queryKeys.list("taxa", { q: "x" })).toEqual(["taxa", "list", { q: "x" }]);
    expect(queryKeys.detail("taxa", 3)).toEqual(["taxa", "detail", 3]);
    expect(queryKeys.sub("taxa", 3, "notes")).toEqual(["taxa", "detail", 3, "notes"]);
  });
});
