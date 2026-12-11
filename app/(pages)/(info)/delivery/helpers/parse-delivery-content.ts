import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseInfoFeatureItemHelper } from "../../helpers/parse-info-feature-item";
import { parseInfoIconCardHelper } from "../../helpers/parse-info-icon-card";
import {
  DELIVERY_LEAD,
  DELIVERY_METHODS,
  DELIVERY_METHODS_TITLE,
  DELIVERY_NOTE,
  DELIVERY_PAYMENT_METHODS,
  DELIVERY_PAYMENTS_TITLE,
  DELIVERY_REQUIRED_FEATURES,
  DELIVERY_TITLE,
} from "../constants/delivery.constants";
import type {
  DeliveryContent,
  DeliveryGatedItem,
  DeliveryMethodItem,
  DeliveryPaymentItem,
} from "../types/delivery.types";

const readRequiredFeature = (item: PageContentDocument): DeliveryGatedItem => {
  const requiredFeature =
    typeof item.requiresFeature === "string"
      ? DELIVERY_REQUIRED_FEATURES[item.requiresFeature]
      : undefined;

  return requiredFeature ? { requiredFeature } : {};
};

const parseMethod = (item: PageContentDocument): DeliveryMethodItem | null => {
  const method = parseInfoFeatureItemHelper(item);

  return method ? { ...method, ...readRequiredFeature(item) } : null;
};

const parsePayment = (item: PageContentDocument): DeliveryPaymentItem | null => {
  const payment = parseInfoIconCardHelper(item);

  return payment ? { ...payment, ...readRequiredFeature(item) } : null;
};

/** The delivery and payment copy laid over the built-in text. */
export const parseDeliveryContentHelper = (
  document: PageContentDocument | null
): DeliveryContent => {
  return {
    title: readContentStringHelper(document?.title, DELIVERY_TITLE),
    lead: readContentStringHelper(document?.lead, DELIVERY_LEAD),
    methodsTitle: readContentStringHelper(document?.methodsTitle, DELIVERY_METHODS_TITLE),
    methods: readContentListHelper(document?.methods, parseMethod, DELIVERY_METHODS),
    paymentsTitle: readContentStringHelper(document?.paymentsTitle, DELIVERY_PAYMENTS_TITLE),
    payments: readContentListHelper(document?.payments, parsePayment, DELIVERY_PAYMENT_METHODS),
    note: readContentStringHelper(document?.note, DELIVERY_NOTE),
  };
};
