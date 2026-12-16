/** A swipe rail: positioned so the active tab can be scrolled into view by its offsetLeft. */
export const CABINET_MOBILE_NAV_CLASS_NAME =
  "relative flex gap-1 overflow-x-auto rounded-xl bg-surface p-1 [scrollbar-width:none]";

/** Tabs share any spare width but never shrink below their label, so the rail scrolls instead. */
export const CABINET_MOBILE_NAV_SEGMENT_CLASS_NAME =
  "flex h-10 flex-auto items-center justify-center whitespace-nowrap rounded-[9px] px-3.5 text-[12.5px] font-semibold";

export const CABINET_MOBILE_NAV_SEGMENT_ACTIVE_CLASS_NAME =
  "bg-background text-accent-dark shadow-[0_1px_3px_rgba(17,28,45,.08)]";
export const CABINET_MOBILE_NAV_SEGMENT_IDLE_CLASS_NAME = "text-muted";
