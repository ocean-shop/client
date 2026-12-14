import { describe, expect, it } from "vitest";
import { emptyResponse, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { ApiError } from "./api-error";
import { apiFetch } from "./api-fetch";
import { API_ERROR_MESSAGES, DEFAULT_API_ERROR_MESSAGE } from "./constants/api.constants";
import { fetchApiOrFallback } from "./fetch-api-or-fallback";

describe("ApiError", () => {
  it("carries the status and its user-facing message", () => {
    const error = new ApiError(404);

    expect(error.status).toBe(404);
    expect(error.name).toBe("ApiError");
    expect(error.message).toBe(API_ERROR_MESSAGES[404]);
  });

  it("falls back to a generic message for unknown statuses", () => {
    expect(new ApiError(418).message).toBe(DEFAULT_API_ERROR_MESSAGE);
  });
});

describe("apiFetch", () => {
  it("returns the parsed body of a successful response", async () => {
    const fetchMock = mockFetch(jsonResponse({ id: 1 }));

    await expect(apiFetch("https://api.test/x", { method: "GET" })).resolves.toEqual({ id: 1 });
    expect(fetchMock).toHaveBeenCalledWith("https://api.test/x", { method: "GET" });
  });

  it("throws an ApiError for a failed status", async () => {
    mockFetch(emptyResponse(500));

    await expect(apiFetch("https://api.test/x")).rejects.toMatchObject({ status: 500 });
  });
});

describe("fetchApiOrFallback", () => {
  it("returns the body when the request succeeds", async () => {
    mockFetch(jsonResponse([1, 2]));

    await expect(fetchApiOrFallback("https://api.test/x", {}, [])).resolves.toEqual([1, 2]);
  });

  it("returns the fallback for a failed status", async () => {
    mockFetch(emptyResponse(503));

    await expect(fetchApiOrFallback("https://api.test/x", {}, "fallback")).resolves.toBe(
      "fallback"
    );
  });

  it("returns the fallback for a null body", async () => {
    mockFetch(jsonResponse(null));

    await expect(fetchApiOrFallback("https://api.test/x", {}, "fallback")).resolves.toBe(
      "fallback"
    );
  });

  it("returns the fallback when the API is unreachable", async () => {
    mockFetch(new TypeError("fetch failed"));

    await expect(fetchApiOrFallback("https://api.test/x", {}, 0)).resolves.toBe(0);
  });
});
