import { readContentIconHelper } from "@/app/shared/page-content/helpers/read-content-icon";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import type { InfoIconCard } from "../types/info.types";

/** A card needs a title; without one it is skipped. */
export const parseInfoIconCardHelper = (item: PageContentDocument): InfoIconCard | null => {
  const title = readContentStringHelper(item.title, "");

  if (!title) return null;

  return {
    icon: readContentIconHelper(item.icon),
    title,
    text: readContentStringHelper(item.text, ""),
  };
};
