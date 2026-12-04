"use server";

import { refresh } from "next/cache";
import { readApiActionFailure } from "@/app/core/api/helpers/read-api-action-failure";
import { authFetch } from "@/app/shared/auth/helpers/auth-fetch";
import { getAuthUser } from "@/app/shared/auth/helpers/get-auth-user";
import { CABINET_ACTION_UNAUTHORIZED_FAILURE } from "../../../constants/cabinet.constants";
import { SESSIONS_ID_PATTERN, SESSIONS_INVALID_ID_FAILURE } from "../constants/sessions.constants";
import { buildUserSessionApiUrlHelper } from "../helpers/build-user-session-api-url";
import type { UserSessionActionResult } from "../types/sessions.types";

/**
 * Signs one of the user's other devices out. The backend only ends sessions of the token's own
 * user and refuses the current one (that is what logout is for).
 */
export const revokeUserSessionAction = async (
  sessionId: string
): Promise<UserSessionActionResult> => {
  if (typeof sessionId !== "string" || !SESSIONS_ID_PATTERN.test(sessionId)) {
    return SESSIONS_INVALID_ID_FAILURE;
  }

  const user = await getAuthUser();

  if (!user) return CABINET_ACTION_UNAUTHORIZED_FAILURE;

  const response = await authFetch(buildUserSessionApiUrlHelper(sessionId), { method: "DELETE" });

  if (!response.ok) return readApiActionFailure(response);

  refresh();

  return { ok: true };
};
