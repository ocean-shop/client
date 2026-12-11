import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseSupportContactsHelper } from "@/app/shared/support/helpers/parse-support-contacts";
import {
  FOOTER_BRAND_DESCRIPTION,
  FOOTER_COPYRIGHT,
  FOOTER_SUPPORT,
} from "../constants/footer.constants";
import type { FooterContent } from "../types/footer.types";

/** The shop-wide `site` copy the footer shows, laid over the built-in text. */
export const parseFooterContentHelper = (document: PageContentDocument | null): FooterContent => {
  return {
    description: readContentStringHelper(document?.footerDescription, FOOTER_BRAND_DESCRIPTION),
    copyright: readContentStringHelper(document?.copyright, FOOTER_COPYRIGHT),
    support: { title: FOOTER_SUPPORT.title, ...parseSupportContactsHelper(document) },
  };
};
