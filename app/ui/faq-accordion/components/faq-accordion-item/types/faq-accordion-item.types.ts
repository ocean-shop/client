import type { FaqAccordionEntry } from "../../../types/faq-accordion.types";

export type FaqAccordionItemProps = {
  entry: FaqAccordionEntry;
  isOpen: boolean;
  onToggle: () => void;
};
