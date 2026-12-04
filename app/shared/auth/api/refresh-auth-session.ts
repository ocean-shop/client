import { AUTH_CLIENT_API_URL, AUTH_REFRESH_REUSE_MS } from "../constants/auth.constants";
import { buildAuthRefreshCookieHeader } from "../helpers/build-auth-refresh-cookie-header";
import { buildClientIpHeaderHelper } from "../helpers/build-client-ip-header";
import { buildUserAgentHeader } from "../helpers/build-user-agent-header";
import { readAuthSession } from "../helpers/read-auth-session";
import type { AuthTokens } from "../types/auth.types";

const pendingRefreshes = new Map<string, Promise<AuthTokens | null>>();

const requestRefresh = async (
  refreshToken: string,
  userAgent: string | null,
  clientIp: string | null
) => {
  try {
    const response = await fetch(`${AUTH_CLIENT_API_URL}/refresh`, {
      method: "POST",
      headers: {
        ...buildAuthRefreshCookieHeader(refreshToken),
        ...buildUserAgentHeader(userAgent),
        ...buildClientIpHeaderHelper(clientIp),
      },
      cache: "no-store",
    });

    if (!response.ok) return null;

    return (await readAuthSession(response))?.tokens ?? null;
  } catch {
    return null;
  }
};

/**
 * Trades the refresh token for a new pair, or `null` once it is no longer valid. The backend
 * rotates the token on every call, so concurrent requests holding the same one share a single
 * refresh instead of racing and invalidating each other.
 */
export const refreshAuthSession = (
  refreshToken: string,
  userAgent: string | null,
  clientIp: string | null
) => {
  const pending = pendingRefreshes.get(refreshToken);

  if (pending) return pending;

  const refresh = requestRefresh(refreshToken, userAgent, clientIp);

  pendingRefreshes.set(refreshToken, refresh);
  refresh.finally(() =>
    setTimeout(() => pendingRefreshes.delete(refreshToken), AUTH_REFRESH_REUSE_MS)
  );

  return refresh;
};
