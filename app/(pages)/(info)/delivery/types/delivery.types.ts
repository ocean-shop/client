import type { ShopFeatures } from "@/app/shared/shop-settings/types/shop-settings.types";
import type { InfoFeatureItem } from "../../components/info-feature-list/types/info-feature-list.types";
import type { DeliveryPaymentMethod } from "../components/delivery-payments/types/delivery-payments.types";

/** Shop flags a delivery or payment item can depend on. */
export type DeliveryFeatureFlag = keyof Pick<
  ShopFeatures,
  "isUkrposhtaEnabled" | "isAutomaticPaymentEnabled"
>;

/** An item listed only while its shop flag is on; without a flag it is always listed. */
export type DeliveryGatedItem = {
  requiredFeature?: DeliveryFeatureFlag;
};

export type DeliveryMethodItem = InfoFeatureItem & DeliveryGatedItem;

export type DeliveryPaymentItem = DeliveryPaymentMethod & DeliveryGatedItem;

export type DeliveryContent = {
  title: string;
  lead: string;
  methodsTitle: string;
  methods: DeliveryMethodItem[];
  paymentsTitle: string;
  payments: DeliveryPaymentItem[];
  note: string;
};
