import type { CabinetSessionsTargetKind } from "../types/cabinet-sessions.types";

export const CABINET_SESSIONS_TITLE = "Активні сесії";
export const CABINET_SESSIONS_TEXT_PREFIX =
  "Пристрої та браузери, з яких виконано вхід у ваш акаунт";
export const CABINET_SESSIONS_TEXT_SEPARATOR = " · ";

export const CABINET_SESSIONS_LOCALE = "uk-UA";
/** Ukrainian needs three forms: 1 активна сесія, 3 активні сесії, 5 активних сесій. */
export const CABINET_SESSIONS_COUNT_WORD_FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "активна сесія",
  few: "активні сесії",
  many: "активних сесій",
  other: "активної сесії",
};

export const buildCabinetSessionsRevokeOthersLabel = (count: number): string =>
  `Розлогінити всі інші (${count})`;

export const CABINET_SESSIONS_NO_OTHERS_TEXT =
  "Інших активних сесій немає — увійти у ваш акаунт можна лише з цього пристрою.";

export const CABINET_SESSIONS_NOTE_ICON = "shield_lock";
/** The refresh token lives 7 days and is renewed on every visit, so an idle session ends after a week. */
export const CABINET_SESSIONS_NOTE_TEXT =
  "Сесія завершується, якщо 7 днів не було активності. Не впізнаєте пристрій чи місто — розлогіньте сесію та перевірте контакти в «Особистих даних».";

export const buildCabinetSessionsRevokedOneMessage = (deviceLabel: string): string =>
  `Сесію «${deviceLabel}» завершено.`;
export const CABINET_SESSIONS_REVOKED_OTHERS_MESSAGE =
  "Усі інші сесії завершено. Активною лишилась тільки поточна.";

export const CABINET_SESSIONS_ERROR_TOAST_TITLES: Record<CabinetSessionsTargetKind, string> = {
  one: "Не вдалося завершити сесію",
  others: "Не вдалося завершити інші сесії",
};
