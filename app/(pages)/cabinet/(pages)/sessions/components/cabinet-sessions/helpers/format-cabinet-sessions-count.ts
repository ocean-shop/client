import {
  CABINET_SESSIONS_COUNT_WORD_FORMS,
  CABINET_SESSIONS_LOCALE,
} from "../constants/cabinet-sessions.constants";

const pluralRules = new Intl.PluralRules(CABINET_SESSIONS_LOCALE);

/** "5 активних сесій", with the matching Ukrainian plural form. */
export const formatCabinetSessionsCountHelper = (count: number): string => {
  const word =
    CABINET_SESSIONS_COUNT_WORD_FORMS[pluralRules.select(count)] ??
    CABINET_SESSIONS_COUNT_WORD_FORMS.other;

  return `${count} ${word}`;
};
