import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { AUTH_REFRESH_REUSE_MS } from "../constants/auth.constants";
import { refreshAuthSession } from "./refresh-auth-session";

afterEach(() => {
  vi.useRealTimers();
});

describe("refreshAuthSession", () => {
  it("trades the refresh token for a new pair", async () => {
    const fetchMock = mockFetch(jsonResponse({ accessToken: "at", refreshToken: "rt2" }));

    await expect(refreshAuthSession("rt-a", "UA", "1.1.1.1")).resolves.toEqual({
      accessToken: "at",
      refreshToken: "rt2",
    });

    const { url, init } = getFetchCall(fetchMock);
    expect(url).toBe("https://api.test/user/auth/client/refresh");
    expect(init.headers).toMatchObject({ "User-Agent": "UA", "X-Client-Ip": "1.1.1.1" });
  });

  it("shares one request between concurrent callers and reuses it briefly", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetch(jsonResponse({ accessToken: "at", refreshToken: "rt2" }));

    const first = refreshAuthSession("rt-b", null, null);
    const second = refreshAuthSession("rt-b", null, null);

    expect(second).toBe(first);
    await first;
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(AUTH_REFRESH_REUSE_MS);
    await refreshAuthSession("rt-b", null, null);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns null for a rejected token or an unreachable backend", async () => {
    mockFetch(emptyResponse(401));
    await expect(refreshAuthSession("rt-c", null, null)).resolves.toBeNull();

    mockFetch(new Error("offline"));
    await expect(refreshAuthSession("rt-d", null, null)).resolves.toBeNull();

    mockFetch(jsonResponse({}));
    await expect(refreshAuthSession("rt-e", null, null)).resolves.toBeNull();
  });
});
