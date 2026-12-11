import { readContentIconHelper } from "@/app/shared/page-content/helpers/read-content-icon";
import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { PRODUCT_DELIVERY_CARDS } from "../constants/product-delivery.constants";
import type { ProductDeliveryCard } from "../types/product-delivery.types";

const parseCard = (item: PageContentDocument): ProductDeliveryCard | null => {
  const title = readContentStringHelper(item.title, "");

  if (!title) return null;

  return {
    icon: readContentIconHelper(item.icon),
    title,
    note: readContentStringHelper(item.note, ""),
  };
};

/** The perk cards under the buy box, laid over the built-in ones. */
export const parseProductPerksContentHelper = (
  document: PageContentDocument | null
): ProductDeliveryCard[] => {
  return readContentListHelper(document?.cards, parseCard, PRODUCT_DELIVERY_CARDS);
};
