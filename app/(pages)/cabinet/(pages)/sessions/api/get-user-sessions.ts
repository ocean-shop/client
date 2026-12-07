import { readApiResponse } from "@/app/core/api/helpers/read-api-response";
import { authFetch } from "@/app/shared/auth/helpers/auth-fetch";
import { SESSIONS_CLIENT_API_URL } from "../constants/sessions.constants";
import type { UserSession } from "../types/sessions.types";

/**
 * Live sessions of the signed-in user, newest first. The backend takes the user from the access
 * token, so no id is sent. Server-only, since it needs the access token cookie.
 */
export const getUserSessions = async (): Promise<UserSession[]> => {
  const response = await authFetch(SESSIONS_CLIENT_API_URL);

  return readApiResponse<UserSession[]>(response);
};
