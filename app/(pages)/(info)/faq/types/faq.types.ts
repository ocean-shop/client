import type { FaqAccordionEntry } from "@/app/ui/faq-accordion/types/faq-accordion.types";

export type FaqContent = {
  title: string;
  lead: string;
  items: FaqAccordionEntry[];
};
