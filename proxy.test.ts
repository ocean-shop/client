import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { refreshAuthSession } from "./app/shared/auth/api/refresh-auth-session";
import {
  AUTH_ACCESS_TOKEN_COOKIE,
  AUTH_REFRESH_TOKEN_COOKIE,
} from "./app/shared/auth/constants/auth.constants";
import { config, proxy } from "./proxy";

vi.mock("./app/shared/auth/api/refresh-auth-session", () => ({
  refreshAuthSession: vi.fn(),
}));

const buildRequest = (path: string, cookies: Record<string, string> = {}) => {
  const request = new NextRequest(`https://shop.test${path}`, {
    headers: { "user-agent": "UA", "x-real-ip": "1.1.1.1" },
  });

  Object.entries(cookies).forEach(([name, value]) => request.cookies.set(name, value));

  return request;
};

const isPassThrough = (response: Response) => response.headers.get("x-middleware-next") === "1";

describe("proxy", () => {
  it("lets guests through public pages and sends them to login from protected ones", async () => {
    expect(isPassThrough(await proxy(buildRequest("/catalog")))).toBe(true);

    const response = await proxy(buildRequest("/cabinet/orders?page=2"));

    expect(response.headers.get("location")).toBe(
      "https://shop.test/login?redirect=%2Fcabinet%2Forders%3Fpage%3D2"
    );
  });

  it("does nothing while the access token is still valid", async () => {
    const response = await proxy(
      buildRequest("/cabinet", {
        [AUTH_ACCESS_TOKEN_COOKIE]: "at",
        [AUTH_REFRESH_TOKEN_COOKIE]: "rt",
      })
    );

    expect(isPassThrough(response)).toBe(true);
    expect(refreshAuthSession).not.toHaveBeenCalled();
  });

  it("refreshes an expired access token before rendering", async () => {
    vi.mocked(refreshAuthSession).mockResolvedValue({ accessToken: "at2", refreshToken: "rt2" });

    const response = await proxy(buildRequest("/cabinet", { [AUTH_REFRESH_TOKEN_COOKIE]: "rt" }));

    expect(refreshAuthSession).toHaveBeenCalledWith("rt", "UA", "1.1.1.1");
    expect(response.cookies.get(AUTH_ACCESS_TOKEN_COOKIE)?.value).toBe("at2");
    expect(response.cookies.get(AUTH_REFRESH_TOKEN_COOKIE)?.value).toBe("rt2");
  });

  it("clears a dead session and redirects only on protected pages", async () => {
    vi.mocked(refreshAuthSession).mockResolvedValue(null);

    const protectedResponse = await proxy(
      buildRequest("/cabinet", { [AUTH_REFRESH_TOKEN_COOKIE]: "rt" })
    );
    const publicResponse = await proxy(buildRequest("/", { [AUTH_REFRESH_TOKEN_COOKIE]: "rt" }));

    expect(protectedResponse.headers.get("location")).toContain("/login?redirect=%2Fcabinet");
    expect(isPassThrough(publicResponse)).toBe(true);
    expect(publicResponse.cookies.get(AUTH_REFRESH_TOKEN_COOKIE)?.value).toBe("");
  });

  it("skips static assets", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);

    expect(matcher.test("/catalog")).toBe(true);
    expect(matcher.test("/_next/static/chunk.js")).toBe(false);
    expect(matcher.test("/logo.png")).toBe(false);
  });
});
