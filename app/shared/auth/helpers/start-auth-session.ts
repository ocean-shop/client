import { cookies, headers } from "next/headers";
import { API_JSON_HEADERS } from "@/app/core/api/constants/api.constants";
import { getApiErrorMessage } from "@/app/core/api/helpers/get-api-error-message";
import { AUTH_MISSING_SESSION_STATUS } from "../constants/auth.constants";
import type { AuthSessionActionResult } from "../types/auth.types";
import { setAuthSessionCookies } from "./auth-session-cookies";
import { buildClientIpHeaderHelper } from "./build-client-ip-header";
import { buildUserAgentHeader } from "./build-user-agent-header";
import { readAuthSession } from "./read-auth-session";
import { readClientIpHelper } from "./read-client-ip";

/**
 * Posts to one of the backend's sign-in routes (`verify-otp`, `google`, `facebook`) and keeps the
 * returned tokens in httpOnly cookies on the shop's domain. The backend's `refresh_token` cookie
 * never reaches the browser through this server-to-server call, so its value is read from the
 * response and stored again here. Server-only: call it from a server action.
 */
export const startAuthSessionHelper = async (
  url: string,
  body: object
): Promise<AuthSessionActionResult> => {
  const requestHeaders = await headers();

  const response = await fetch(url, {
    method: "POST",
    headers: {
      ...API_JSON_HEADERS,
      ...buildUserAgentHeader(requestHeaders.get("user-agent")),
      ...buildClientIpHeaderHelper(readClientIpHelper(requestHeaders)),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    return { ok: false, status: response.status, message: await getApiErrorMessage(response) };
  }

  const session = await readAuthSession(response);

  if (!session) {
    return { ok: false, status: AUTH_MISSING_SESSION_STATUS, message: null };
  }

  setAuthSessionCookies(await cookies(), session.tokens);

  return { ok: true, user: session.user };
};
