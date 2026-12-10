import type { ShopFeatures } from "@/app/shared/shop-settings/types/shop-settings.types";
import type { InfoFeatureItem } from "../../components/info-feature-list/types/info-feature-list.types";
import { DELIVERY_METHODS, DELIVERY_UKRPOSHTA_METHOD } from "../constants/delivery.constants";

/** The delivery methods to describe, leaving out Ukrposhta while it is off. */
export const getDeliveryMethodsHelper = (features: ShopFeatures): InfoFeatureItem[] => {
  return DELIVERY_METHODS.filter(
    (method) => features.isUkrposhtaEnabled || method !== DELIVERY_UKRPOSHTA_METHOD
  );
};
