import { PRODUCT_LANDING_PAIRED_BLOCK_WIDTHS } from "../constants/product-landing.constants";
import type {
  ProductLandingBlock,
  ProductLandingMediaSide,
  ProductLandingSection,
} from "../types/product-landing.types";

/**
 * Lays the sections out as rows of the landing panel: numbers them, alternates the photo side
 * of consecutive photo rows (the AI's `imagePosition` is ignored, so two photos never stack on
 * the same side) and, when the landing has both specs and FAQ, puts them in one row, specs first.
 */
export const buildProductLandingBlocksHelper = (
  sections: ProductLandingSection[]
): ProductLandingBlock[] => {
  const faq = sections.find((section) => section.type === "faq");
  const isSpecsBesideFaq =
    faq !== undefined && sections.some((section) => section.type === "specs");
  const orderedSections = isSpecsBesideFaq
    ? sections
        .filter((section) => section.type !== "faq")
        .flatMap((section): ProductLandingSection[] =>
          section.type === "specs" ? [section, faq] : [section]
        )
    : sections;

  let photoRowCount = 0;

  return orderedSections.map((section, index) => {
    const mediaSide: ProductLandingMediaSide = photoRowCount % 2 === 0 ? "end" : "start";
    const hasPhoto =
      (section.type === "hero" || section.type === "highlight") && section.image !== null;

    if (hasPhoto) photoRowCount += 1;

    return {
      section,
      number: String(index + 1).padStart(2, "0"),
      mediaSide,
      width: (isSpecsBesideFaq && PRODUCT_LANDING_PAIRED_BLOCK_WIDTHS[section.type]) || "full",
    };
  });
};
