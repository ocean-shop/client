import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import { readContentStringListHelper } from "@/app/shared/page-content/helpers/read-content-string-list";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseInfoFeatureItemHelper } from "../../helpers/parse-info-feature-item";
import type { LoyaltyTierData } from "../components/loyalty-tiers/types/loyalty-tiers.types";
import {
  LOYALTY_EARN_TITLE,
  LOYALTY_EARN_WAYS,
  LOYALTY_LEAD,
  LOYALTY_NOTE,
  LOYALTY_TIERS,
  LOYALTY_TITLE,
} from "../constants/loyalty.constants";
import type { LoyaltyContent } from "../types/loyalty.types";

const parseTier = (item: PageContentDocument): LoyaltyTierData | null => {
  const name = readContentStringHelper(item.name, "");

  if (!name) return null;

  return {
    name,
    threshold: readContentStringHelper(item.threshold, ""),
    rate: readContentStringHelper(item.rate, ""),
    perks: readContentStringListHelper(item.perks, []),
    isFeatured: item.isFeatured === true,
  };
};

/** The Ocean Club copy laid over the built-in text. */
export const parseLoyaltyContentHelper = (document: PageContentDocument | null): LoyaltyContent => {
  return {
    title: readContentStringHelper(document?.title, LOYALTY_TITLE),
    lead: readContentStringHelper(document?.lead, LOYALTY_LEAD),
    tiers: readContentListHelper(document?.tiers, parseTier, LOYALTY_TIERS),
    earnTitle: readContentStringHelper(document?.earnTitle, LOYALTY_EARN_TITLE),
    earnWays: readContentListHelper(
      document?.earnWays,
      parseInfoFeatureItemHelper,
      LOYALTY_EARN_WAYS
    ),
    note: readContentStringHelper(document?.note, LOYALTY_NOTE),
  };
};
