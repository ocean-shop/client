import type { CabinetSessionsTargetKind } from "../../../types/cabinet-sessions.types";

export const CABINET_SESSION_REVOKE_MODAL_TITLES: Record<CabinetSessionsTargetKind, string> = {
  one: "Розлогінити цю сесію?",
  others: "Розлогінити всі інші сесії?",
};

export const CABINET_SESSION_REVOKE_MODAL_ONE_TEXT =
  "На цьому пристрої потрібно буде увійти знову. Якщо ви не впізнаєте сесію, перевірте контакти в «Особистих даних».";

export const CABINET_SESSION_REVOKE_MODAL_LOCALE = "uk-UA";
/** "На 1 пристрої", "на 3 пристроях": the locative case has two forms. */
export const CABINET_SESSION_REVOKE_MODAL_DEVICE_WORD_FORMS: Partial<
  Record<Intl.LDMLPluralRule, string>
> = {
  one: "пристрої",
  other: "пристроях",
};
export const buildCabinetSessionRevokeModalOthersText = (count: number, devices: string): string =>
  `На ${count} ${devices} потрібно буде увійти знову. Поточна сесія на цьому пристрої залишиться активною.`;

export const CABINET_SESSION_REVOKE_MODAL_SUMMARY_SEPARATOR = " · ";
export const CABINET_SESSION_REVOKE_MODAL_SINCE_PREFIX = "з";

export const CABINET_SESSION_REVOKE_MODAL_CANCEL_LABEL = "Скасувати";
export const CABINET_SESSION_REVOKE_MODAL_CONFIRM_LABEL = "Розлогінити";

export const CABINET_SESSION_REVOKE_MODAL_FOOTER_CLASS_NAME =
  "border-t border-surface px-4.5 py-3.5 lg:px-6 lg:py-4";
