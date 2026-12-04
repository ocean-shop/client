import {
  SESSIONS_DATE_FORMAT,
  SESSIONS_DATE_PART_SEPARATOR,
  SESSIONS_DATE_PART_TYPES,
  SESSIONS_EMPTY_VALUE,
  SESSIONS_LOCALE,
  SESSIONS_TIME_FORMAT,
} from "../constants/sessions.constants";
import type { UserSessionDateParts } from "../types/sessions.types";

const dateFormat = new Intl.DateTimeFormat(SESSIONS_LOCALE, SESSIONS_DATE_FORMAT);
const timeFormat = new Intl.DateTimeFormat(SESSIONS_LOCALE, SESSIONS_TIME_FORMAT);

/** "2 груд. 2026" and "09:14" in Kyiv time; dashes for a date the backend sent malformed. */
export const formatSessionDateHelper = (value: string): UserSessionDateParts => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: SESSIONS_EMPTY_VALUE, time: SESSIONS_EMPTY_VALUE };
  }

  return {
    date: dateFormat
      .formatToParts(date)
      .filter(({ type }) => SESSIONS_DATE_PART_TYPES.includes(type))
      .map(({ value: part }) => part)
      .join(SESSIONS_DATE_PART_SEPARATOR),
    time: timeFormat.format(date),
  };
};
