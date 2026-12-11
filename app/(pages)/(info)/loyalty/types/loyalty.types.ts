import type { InfoFeatureItem } from "../../components/info-feature-list/types/info-feature-list.types";
import type { LoyaltyTierData } from "../components/loyalty-tiers/types/loyalty-tiers.types";

export type LoyaltyContent = {
  title: string;
  lead: string;
  tiers: LoyaltyTierData[];
  earnTitle: string;
  earnWays: InfoFeatureItem[];
  note: string;
};
