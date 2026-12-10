import { FaqAccordion } from "@/app/ui/faq-accordion/faq-accordion";
import {
  PRODUCT_LANDING_SECTION_CLASS_NAME,
  PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME,
  PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME,
} from "../../constants/product-landing.constants";
import { ProductLandingEyebrow } from "../product-landing-eyebrow/product-landing-eyebrow";
import type { ProductLandingFaqProps } from "./types/product-landing-faq.types";

/** Buyer questions answered from the product facts, in the same accordion as the FAQ page. */
export const ProductLandingFaq = ({ section, number }: ProductLandingFaqProps) => {
  return (
    <div className={PRODUCT_LANDING_SECTION_CLASS_NAME}>
      <div className={PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME}>
        <ProductLandingEyebrow number={number} type={section.type} />
        <h3 className={PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME}>{section.title}</h3>
      </div>

      {/* The landing panel is already the white surface, so the accordion drops its own card. */}
      <FaqAccordion items={section.items} variant="plain" />
    </div>
  );
};
