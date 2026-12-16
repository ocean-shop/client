import type { CountBadgeSize } from "../types/count-badge.types";

export const COUNT_BADGE_BASE_CLASS_NAME =
  "flex items-center justify-center rounded-full bg-accent font-bold leading-none tabular-nums text-white";

/** Even heights keep the badge on whole pixels when centered in an even-height row (crisp digit). */
export const COUNT_BADGE_SIZE_CLASS_NAMES: Record<CountBadgeSize, string> = {
  sm: "h-[16px] min-w-[16px] px-1 text-[10.5px]",
  md: "h-5 min-w-5 px-[5px] text-[11px]",
  lg: "h-5 min-w-5 px-1.5 text-[11px]",
};
