import type { ShopFeatures } from "@/app/shared/shop-settings/types/shop-settings.types";
import type { DeliveryGatedItem } from "../types/delivery.types";

/** Leaves out items whose shop flag is off, e.g. Ukrposhta or Apple Pay / Google Pay. */
export const filterDeliveryItemsHelper = <T extends DeliveryGatedItem>(
  items: T[],
  features: ShopFeatures
): T[] => {
  return items.filter((item) => !item.requiredFeature || features[item.requiredFeature]);
};
