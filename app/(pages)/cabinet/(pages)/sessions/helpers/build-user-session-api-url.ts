import { SESSIONS_CLIENT_API_URL } from "../constants/sessions.constants";

export const buildUserSessionApiUrlHelper = (sessionId: string): string =>
  `${SESSIONS_CLIENT_API_URL}/${encodeURIComponent(sessionId)}`;
