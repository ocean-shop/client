import { describe, expect, it } from "vitest";
import { API_ERROR_MESSAGES, DEFAULT_API_ERROR_MESSAGE } from "../constants/api.constants";
import { getApiActionErrorMessage } from "./get-api-action-error-message";
import { getApiErrorMessage } from "./get-api-error-message";
import { getApiStatusErrorMessage } from "./get-api-status-error-message";
import { readApiActionFailure } from "./read-api-action-failure";
import { readApiResponse } from "./read-api-response";
import { withShopIdSearchParams } from "./with-shop-id-search-params";

const json = (body: unknown, status = 400) => new Response(JSON.stringify(body), { status });

describe("getApiStatusErrorMessage", () => {
  it("maps known statuses and falls back for others", () => {
    expect(getApiStatusErrorMessage(401)).toBe(API_ERROR_MESSAGES[401]);
    expect(getApiStatusErrorMessage(499)).toBe(DEFAULT_API_ERROR_MESSAGE);
  });
});

describe("getApiActionErrorMessage", () => {
  it("prefers the backend message for client errors", () => {
    expect(getApiActionErrorMessage({ ok: false, status: 400, message: "Bad phone" })).toBe(
      "Bad phone"
    );
  });

  it("uses the status message for server errors or a missing message", () => {
    expect(getApiActionErrorMessage({ ok: false, status: 500, message: "stack trace" })).toBe(
      API_ERROR_MESSAGES[500]
    );
    expect(getApiActionErrorMessage({ ok: false, status: 404, message: null })).toBe(
      API_ERROR_MESSAGES[404]
    );
  });
});

describe("getApiErrorMessage", () => {
  it("reads a string message", async () => {
    await expect(getApiErrorMessage(json({ message: "Nope" }))).resolves.toBe("Nope");
  });

  it("reads the first message of a validation list", async () => {
    await expect(getApiErrorMessage(json({ message: ["first", "second"] }))).resolves.toBe("first");
    await expect(getApiErrorMessage(json({ message: [] }))).resolves.toBeNull();
  });

  it("returns null for other shapes or a broken body", async () => {
    await expect(getApiErrorMessage(json({ message: 42 }))).resolves.toBeNull();
    await expect(getApiErrorMessage(new Response("<html>", { status: 500 }))).resolves.toBeNull();
  });
});

describe("readApiActionFailure", () => {
  it("builds a failure with the status and backend message", async () => {
    await expect(readApiActionFailure(json({ message: "Taken" }, 409))).resolves.toEqual({
      ok: false,
      status: 409,
      message: "Taken",
    });
  });
});

describe("readApiResponse", () => {
  it("returns the body of an ok response and throws otherwise", async () => {
    await expect(readApiResponse(json({ a: 1 }, 200))).resolves.toEqual({ a: 1 });
    await expect(readApiResponse(json({}, 403))).rejects.toMatchObject({ status: 403 });
  });
});

describe("withShopIdSearchParams", () => {
  it("adds the shop id to every supported input shape", () => {
    expect(withShopIdSearchParams()).toBe("shopId=shop-test");
    expect(withShopIdSearchParams("page=2")).toBe("page=2&shopId=shop-test");
    expect(withShopIdSearchParams({ q: "a b" })).toBe("q=a+b&shopId=shop-test");
    expect(withShopIdSearchParams(new URLSearchParams({ shopId: "other" }))).toBe(
      "shopId=shop-test"
    );
  });
});
