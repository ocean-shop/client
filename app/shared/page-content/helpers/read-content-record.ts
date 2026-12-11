import type { PageContentDocument } from "../types/page-content.types";

/** A plain JSON object, or `null` for anything else (arrays, strings, `null`). */
export const readContentRecordHelper = (value: unknown): PageContentDocument | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  return value as PageContentDocument;
};
