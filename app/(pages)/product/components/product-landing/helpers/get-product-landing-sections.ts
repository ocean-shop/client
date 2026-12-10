import type { ProductDetails, ProductImage } from "@/app/shared/products/types/products.types";
import { PRODUCT_LANDING_CONTENT_VERSION } from "../constants/product-landing.constants";
import type { ProductLandingSection } from "../types/product-landing.types";

/**
 * Turns the product's AI landing into sections ready to render: unknown, empty or repeated
 * sections are dropped, the hero goes first and image indexes become the product's own photos.
 * Returns an empty list — no landing — when there is none or its format version is unknown,
 * so bad data never breaks the product page.
 */
export const getProductLandingSectionsHelper = (
  product: ProductDetails
): ProductLandingSection[] => {
  const content = product.aiLanding?.content;

  if (content?.version !== PRODUCT_LANDING_CONTENT_VERSION || !Array.isArray(content.sections)) {
    return [];
  }

  const resolveImage = (index: number | null): ProductImage | null =>
    index !== null && Number.isInteger(index) ? (product.images[index] ?? null) : null;

  const seenTypes = new Set<string>();
  const sections = content.sections.flatMap((section): ProductLandingSection[] => {
    if (!section?.title || seenTypes.has(section.type)) return [];

    seenTypes.add(section.type);

    switch (section.type) {
      case "hero":
      case "highlight":
        return [{ ...section, image: resolveImage(section.imageIndex) }];
      case "features":
        return Array.isArray(section.items) && section.items.length > 0 ? [section] : [];
      case "specs":
        return Array.isArray(section.rows) && section.rows.length > 0 ? [section] : [];
      case "faq":
        return Array.isArray(section.items) && section.items.length > 0 ? [section] : [];
      default:
        return [];
    }
  });

  // The API asks for the hero first but does not enforce it; the page opens the landing with it.
  return [...sections].sort(
    (first, second) => Number(second.type === "hero") - Number(first.type === "hero")
  );
};
