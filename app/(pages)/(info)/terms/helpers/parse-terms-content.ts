import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseInfoDocumentContentHelper } from "../../helpers/parse-info-document-content";
import type { InfoDocumentContent } from "../../types/info.types";
import { TERMS_EDITION, TERMS_SECTIONS, TERMS_TITLE } from "../constants/terms.constants";

export const parseTermsContentHelper = (
  document: PageContentDocument | null
): InfoDocumentContent => {
  return parseInfoDocumentContentHelper(document, {
    title: TERMS_TITLE,
    edition: TERMS_EDITION,
    sections: TERMS_SECTIONS,
  });
};
