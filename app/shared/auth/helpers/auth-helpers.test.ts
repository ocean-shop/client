import { describe, expect, it } from "vitest";
import { cookieStore, requestHeaders } from "@/test/mocks/next-headers";
import { NavigationSignal } from "@/test/mocks/next-navigation";
import { buildTestAuthToken as buildTestToken } from "@/test/utils/auth-token";
import { getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import {
  AUTH_ACCESS_TOKEN_COOKIE,
  AUTH_CLIENT_IP_HEADER,
  AUTH_REFRESH_TOKEN_COOKIE,
} from "../constants/auth.constants";
import { authFetch } from "./auth-fetch";
import { clearAuthSessionCookies, setAuthSessionCookies } from "./auth-session-cookies";
import { buildAuthLoginHref } from "./build-auth-login-href";
import { buildAuthRefreshCookieHeader } from "./build-auth-refresh-cookie-header";
import { buildClientIpHeaderHelper } from "./build-client-ip-header";
import { buildUserAgentHeader } from "./build-user-agent-header";
import { decodeAuthToken } from "./decode-auth-token";
import { getAuthUser } from "./get-auth-user";
import { readAuthSession } from "./read-auth-session";
import { readClientIpHelper } from "./read-client-ip";
import { requireAuthUser } from "./require-auth-user";
import { resolveAuthRedirect } from "./resolve-auth-redirect";
import { startAuthSessionHelper } from "./start-auth-session";

describe("decodeAuthToken", () => {
  it("reads the user from the token payload", () => {
    expect(decodeAuthToken(buildTestToken({ sub: "u1", email: "a@b.c", role: "client" }))).toEqual({
      id: "u1",
      email: "a@b.c",
      mobileNumber: null,
      role: "client",
    });
  });

  it("returns null for a token without a subject or a malformed token", () => {
    expect(decodeAuthToken(buildTestToken({ email: "a@b.c" }))).toBeNull();
    expect(decodeAuthToken("garbage")).toBeNull();
  });
});

describe("header and href builders", () => {
  it("build the login href with an encoded redirect", () => {
    expect(buildAuthLoginHref("/cabinet/orders?page=2")).toBe(
      "/login?redirect=%2Fcabinet%2Forders%3Fpage%3D2"
    );
  });

  it("build optional forwarding headers", () => {
    expect(buildAuthRefreshCookieHeader("rt")).toEqual({
      Cookie: `${AUTH_REFRESH_TOKEN_COOKIE}=rt`,
    });
    expect(buildClientIpHeaderHelper("1.2.3.4")).toEqual({ [AUTH_CLIENT_IP_HEADER]: "1.2.3.4" });
    expect(buildClientIpHeaderHelper(null)).toEqual({});
    expect(buildUserAgentHeader("UA")).toEqual({ "User-Agent": "UA" });
    expect(buildUserAgentHeader(null)).toEqual({});
  });
});

describe("readClientIpHelper", () => {
  it("prefers x-real-ip, then the first forwarded address", () => {
    expect(readClientIpHelper(new Headers({ "x-real-ip": " 1.1.1.1 " }))).toBe("1.1.1.1");
    expect(readClientIpHelper(new Headers({ "x-forwarded-for": "2.2.2.2, 3.3.3.3" }))).toBe(
      "2.2.2.2"
    );
  });

  it("rejects missing or oversized values", () => {
    expect(readClientIpHelper(new Headers())).toBeNull();
    expect(readClientIpHelper(new Headers({ "x-real-ip": "x".repeat(46) }))).toBeNull();
  });
});

describe("resolveAuthRedirect", () => {
  it("keeps same-site paths only", () => {
    expect(resolveAuthRedirect("/cabinet")).toBe("/cabinet");
    expect(resolveAuthRedirect(["/a", "/b"])).toBe("/a");
    expect(resolveAuthRedirect("https://evil.test")).toBe("/");
    expect(resolveAuthRedirect("//evil.test")).toBe("/");
    expect(resolveAuthRedirect("/\\evil.test")).toBe("/");
    expect(resolveAuthRedirect(undefined)).toBe("/");
  });
});

describe("auth session cookies", () => {
  it("set and clear both token cookies", () => {
    setAuthSessionCookies(cookieStore, { accessToken: "at", refreshToken: "rt" });

    expect(cookieStore.get(AUTH_ACCESS_TOKEN_COOKIE)?.value).toBe("at");
    expect(cookieStore.set).toHaveBeenCalledWith(
      AUTH_REFRESH_TOKEN_COOKIE,
      "rt",
      expect.objectContaining({ httpOnly: true, path: "/" })
    );

    clearAuthSessionCookies(cookieStore);

    expect(cookieStore.has(AUTH_ACCESS_TOKEN_COOKIE)).toBe(false);
    expect(cookieStore.has(AUTH_REFRESH_TOKEN_COOKIE)).toBe(false);
  });
});

describe("authFetch", () => {
  it("adds the bearer token and disables caching", async () => {
    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: "token" });
    const fetchMock = mockFetch(jsonResponse({}));

    await authFetch("https://api.test/me", { headers: { "X-Test": "1" } });

    const { init } = getFetchCall(fetchMock);
    const headers = new Headers(init.headers);

    expect(init.cache).toBe("no-store");
    expect(headers.get("Authorization")).toBe("Bearer token");
    expect(headers.get("X-Test")).toBe("1");
  });

  it("sends no Authorization header for guests", async () => {
    const fetchMock = mockFetch(jsonResponse({}));

    await authFetch("https://api.test/me");

    expect(new Headers(getFetchCall(fetchMock).init.headers).has("Authorization")).toBe(false);
  });
});

describe("getAuthUser and requireAuthUser", () => {
  it("decode the user from the access cookie", async () => {
    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestToken({ sub: "u1" }) });

    await expect(getAuthUser()).resolves.toMatchObject({ id: "u1" });
    await expect(requireAuthUser()).resolves.toMatchObject({ id: "u1" });
  });

  it("send guests to the login page", async () => {
    await expect(getAuthUser()).resolves.toBeNull();
    await expect(requireAuthUser("/cabinet/orders")).rejects.toEqual(
      new NavigationSignal("redirect", "/login?redirect=%2Fcabinet%2Forders")
    );
  });
});

describe("readAuthSession", () => {
  it("prefers the refresh token from Set-Cookie", async () => {
    const response = jsonResponse(
      { user: { id: "u1" }, accessToken: "at", refreshToken: "body-rt" },
      { headers: { "Set-Cookie": `${AUTH_REFRESH_TOKEN_COOKIE}=cookie%20rt; Path=/; HttpOnly` } }
    );

    await expect(readAuthSession(response)).resolves.toEqual({
      user: { id: "u1" },
      tokens: { accessToken: "at", refreshToken: "cookie rt" },
    });
  });

  it("falls back to the body token and rejects incomplete sessions", async () => {
    await expect(
      readAuthSession(jsonResponse({ accessToken: "at", refreshToken: "rt" }))
    ).resolves.toMatchObject({ tokens: { refreshToken: "rt" } });
    await expect(readAuthSession(jsonResponse({ accessToken: "at" }))).resolves.toBeNull();
  });
});

describe("startAuthSessionHelper", () => {
  it("forwards visitor headers and stores the returned tokens", async () => {
    requestHeaders.set("user-agent", "UA");
    requestHeaders.set("x-real-ip", "9.9.9.9");
    const fetchMock = mockFetch(
      jsonResponse({ user: { id: "u1" }, accessToken: "at", refreshToken: "rt" })
    );

    await expect(startAuthSessionHelper("https://api.test/login", { code: "1" })).resolves.toEqual({
      ok: true,
      user: { id: "u1" },
    });

    const { init } = getFetchCall(fetchMock);
    expect(init.headers).toMatchObject({ "User-Agent": "UA", [AUTH_CLIENT_IP_HEADER]: "9.9.9.9" });
    expect(init.body).toBe(JSON.stringify({ code: "1" }));
    expect(cookieStore.get(AUTH_ACCESS_TOKEN_COOKIE)?.value).toBe("at");
  });

  it("returns the backend error for a failed sign-in", async () => {
    mockFetch(jsonResponse({ message: "Wrong code" }, { status: 400 }));

    await expect(startAuthSessionHelper("https://api.test/login", {})).resolves.toEqual({
      ok: false,
      status: 400,
      message: "Wrong code",
    });
  });

  it("reports a bad gateway when no tokens come back", async () => {
    mockFetch(jsonResponse({ user: null }));

    await expect(startAuthSessionHelper("https://api.test/login", {})).resolves.toEqual({
      ok: false,
      status: 502,
      message: null,
    });
    expect(cookieStore.set).not.toHaveBeenCalled();
  });
});
