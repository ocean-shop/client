import {
  PAGE_CONTENT_FALLBACK_ICON,
  PAGE_CONTENT_ICONS,
} from "../constants/page-content.constants";

/** An icon the subset font can draw; an unknown name would render as raw text. */
export const readContentIconHelper = (value: unknown): string => {
  return typeof value === "string" && PAGE_CONTENT_ICONS.includes(value)
    ? value
    : PAGE_CONTENT_FALLBACK_ICON;
};
