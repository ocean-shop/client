import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import type { InfoFeatureItem } from "../components/info-feature-list/types/info-feature-list.types";
import { parseInfoIconCardHelper } from "./parse-info-icon-card";

/** An icon card with a highlighted value on the right (price, bonuses). */
export const parseInfoFeatureItemHelper = (item: PageContentDocument): InfoFeatureItem | null => {
  const card = parseInfoIconCardHelper(item);

  if (!card) return null;

  return {
    ...card,
    value: readContentStringHelper(item.value, ""),
    caption: readContentStringHelper(item.caption, ""),
  };
};
