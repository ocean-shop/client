import type { FaqAccordionVariant } from "../types/faq-accordion.types";

/** The first answer starts open, showing that the questions expand. */
export const FAQ_ACCORDION_INITIAL_OPEN_INDEX = 0;

export const FAQ_ACCORDION_DEFAULT_VARIANT: FaqAccordionVariant = "card";

export const FAQ_ACCORDION_VARIANT_CLASS_NAMES: Record<FaqAccordionVariant, string> = {
  card: "flex flex-col rounded-2xl bg-background px-[18px] py-1 lg:px-6 lg:py-1.5",
  plain: "-my-4 flex flex-col lg:-my-[18px]",
};
