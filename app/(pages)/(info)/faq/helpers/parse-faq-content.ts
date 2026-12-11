import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import type { FaqAccordionEntry } from "@/app/ui/faq-accordion/types/faq-accordion.types";
import { FAQ_ITEMS, FAQ_LEAD, FAQ_TITLE } from "../constants/faq.constants";
import type { FaqContent } from "../types/faq.types";

const parseItem = (item: PageContentDocument): FaqAccordionEntry | null => {
  const question = readContentStringHelper(item.question, "");
  const answer = readContentStringHelper(item.answer, "");

  return question && answer ? { question, answer } : null;
};

/** The FAQ copy laid over the built-in questions. */
export const parseFaqContentHelper = (document: PageContentDocument | null): FaqContent => {
  return {
    title: readContentStringHelper(document?.title, FAQ_TITLE),
    lead: readContentStringHelper(document?.lead, FAQ_LEAD),
    items: readContentListHelper(document?.items, parseItem, FAQ_ITEMS),
  };
};
