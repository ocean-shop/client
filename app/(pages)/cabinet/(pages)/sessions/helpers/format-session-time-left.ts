import {
  SESSIONS_DAY_WORD_FORMS,
  SESSIONS_EMPTY_VALUE,
  SESSIONS_LOCALE,
  SESSIONS_MS_PER_DAY,
  SESSIONS_TIME_LEFT_PREFIX,
  SESSIONS_TIME_LEFT_UNDER_DAY,
} from "../constants/sessions.constants";

const pluralRules = new Intl.PluralRules(SESSIONS_LOCALE);

/** How long a session has before it expires: "ще 5 днів", or "менше доби" on its last day. */
export const formatSessionTimeLeftHelper = (expiresAt: string, now: number): string => {
  const expiresAtMs = new Date(expiresAt).getTime();

  if (Number.isNaN(expiresAtMs)) return SESSIONS_EMPTY_VALUE;

  const days = Math.floor((expiresAtMs - now) / SESSIONS_MS_PER_DAY);

  if (days < 1) return SESSIONS_TIME_LEFT_UNDER_DAY;

  const word = SESSIONS_DAY_WORD_FORMS[pluralRules.select(days)] ?? SESSIONS_DAY_WORD_FORMS.other;

  return `${SESSIONS_TIME_LEFT_PREFIX} ${days} ${word}`;
};
