"use server";

import { refresh } from "next/cache";
import { readApiActionFailure } from "@/app/core/api/helpers/read-api-action-failure";
import { authFetch } from "@/app/shared/auth/helpers/auth-fetch";
import { getAuthUser } from "@/app/shared/auth/helpers/get-auth-user";
import { CABINET_ACTION_UNAUTHORIZED_FAILURE } from "../../../constants/cabinet.constants";
import { SESSIONS_REVOKE_OTHERS_API_URL } from "../constants/sessions.constants";
import type { UserSessionActionResult } from "../types/sessions.types";

/** Signs every other device out; the session this request is made with stays active. */
export const revokeOtherUserSessionsAction = async (): Promise<UserSessionActionResult> => {
  const user = await getAuthUser();

  if (!user) return CABINET_ACTION_UNAUTHORIZED_FAILURE;

  const response = await authFetch(SESSIONS_REVOKE_OTHERS_API_URL, { method: "POST" });

  if (!response.ok) return readApiActionFailure(response);

  refresh();

  return { ok: true };
};
