import type { PageContentDocument } from "../types/page-content.types";
import { readContentRecordHelper } from "./read-content-record";

/**
 * A list of items from the copy. Broken items are skipped; if none is left, the built-in list is
 * shown instead of an empty section.
 */
export const readContentListHelper = <T>(
  value: unknown,
  parseItem: (item: PageContentDocument) => T | null,
  fallback: T[]
): T[] => {
  if (!Array.isArray(value)) return fallback;

  const items = value.flatMap((entry) => {
    const record = readContentRecordHelper(entry);
    const item = record ? parseItem(record) : null;

    return item === null ? [] : [item];
  });

  return items.length ? items : fallback;
};
