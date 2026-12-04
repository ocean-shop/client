import { SESSIONS_EMPTY_VALUE } from "../constants/sessions.constants";
import type { UserSession, UserSessionView } from "../types/sessions.types";
import { formatSessionDateHelper } from "./format-session-date";
import { formatSessionLocationHelper } from "./format-session-location";
import { formatSessionTimeLeftHelper } from "./format-session-time-left";
import { getSessionDeviceHelper } from "./get-session-device";

/** Turns the backend's sessions into what the page shows, the current one first. */
export const toUserSessionViewsHelper = (sessions: UserSession[]): UserSessionView[] => {
  const now = Date.now();

  return sessions
    .map((session) => ({
      id: session.id,
      device: getSessionDeviceHelper(session.userAgent),
      userAgent: session.userAgent || SESSIONS_EMPTY_VALUE,
      ipAddress: session.ipAddress || SESSIONS_EMPTY_VALUE,
      location: formatSessionLocationHelper(session.location),
      created: formatSessionDateHelper(session.createdAt),
      expires: formatSessionDateHelper(session.expiresAt),
      timeLeft: formatSessionTimeLeftHelper(session.expiresAt, now),
      isCurrent: session.isCurrent,
    }))
    .sort((first, second) => Number(second.isCurrent) - Number(first.isCurrent));
};
