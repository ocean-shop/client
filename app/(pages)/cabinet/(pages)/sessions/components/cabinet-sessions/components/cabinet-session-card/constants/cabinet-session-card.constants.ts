export const CABINET_SESSION_CARD_IP_LABEL = "IP-адреса";
export const CABINET_SESSION_CARD_CREATED_LABEL = "Створено";
export const CABINET_SESSION_CARD_EXPIRES_LABEL = "Діє до";
export const CABINET_SESSION_CARD_DATE_TIME_SEPARATOR = ", ";
export const CABINET_SESSION_CARD_REVOKE_LABEL = "Розлогінити";

export const buildCabinetSessionCardRevokeAriaLabel = (deviceLabel: string): string =>
  `Розлогінити сесію ${deviceLabel}`;

export const CABINET_SESSION_CARD_ROW_CLASS_NAME =
  "flex justify-between gap-3 border-b border-dashed border-border-soft py-[7px] last:border-b-0";
export const CABINET_SESSION_CARD_TERM_CLASS_NAME = "text-muted-light";
export const CABINET_SESSION_CARD_VALUE_CLASS_NAME =
  "flex flex-col items-end text-right font-medium text-foreground";
export const CABINET_SESSION_CARD_HINT_CLASS_NAME = "text-xs font-normal text-muted-light";
