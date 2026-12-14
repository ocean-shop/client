import { describe, expect, it } from "vitest";
import { getFirstSearchParamValue } from "./get-first-search-param-value";
import { getSearchParamValues } from "./get-search-param-values";

describe("search param helpers", () => {
  it("normalises a missing, single or repeated param to a list", () => {
    expect(getSearchParamValues(undefined)).toEqual([]);
    expect(getSearchParamValues("a")).toEqual(["a"]);
    expect(getSearchParamValues(["a", "b"])).toEqual(["a", "b"]);
  });

  it("returns the first value only", () => {
    expect(getFirstSearchParamValue(["a", "b"])).toBe("a");
    expect(getFirstSearchParamValue(undefined)).toBeUndefined();
  });
});
