import type { CabinetSessionRevokeButtonSize } from "../types/cabinet-session-revoke-button.types";

export const CABINET_SESSION_REVOKE_BUTTON_ICON = "logout";

export const CABINET_SESSION_REVOKE_BUTTON_BASE_CLASS_NAME =
  "!gap-1.5 border border-error-border bg-background font-semibold whitespace-nowrap text-error-dark hover:bg-error/10";

/** `sm` in a table row, `md` in the page header, `block` full-width on phones. */
export const CABINET_SESSION_REVOKE_BUTTON_SIZE_CLASS_NAMES: Record<
  CabinetSessionRevokeButtonSize,
  string
> = {
  sm: "h-[38px] rounded-[10px] px-3.5 text-[13px]",
  md: "h-[42px] rounded-[11px] px-4 text-sm",
  block: "h-[46px] w-full rounded-xl px-3.5 text-sm",
};

export const CABINET_SESSION_REVOKE_BUTTON_ICON_CLASS_NAMES: Record<
  CabinetSessionRevokeButtonSize,
  string
> = {
  sm: "text-[17px]",
  md: "text-[17px]",
  block: "text-lg",
};
