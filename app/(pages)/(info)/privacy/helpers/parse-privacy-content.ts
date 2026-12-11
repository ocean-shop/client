import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseInfoDocumentContentHelper } from "../../helpers/parse-info-document-content";
import type { InfoDocumentContent } from "../../types/info.types";
import { PRIVACY_EDITION, PRIVACY_SECTIONS, PRIVACY_TITLE } from "../constants/privacy.constants";

export const parsePrivacyContentHelper = (
  document: PageContentDocument | null
): InfoDocumentContent => {
  return parseInfoDocumentContentHelper(document, {
    title: PRIVACY_TITLE,
    edition: PRIVACY_EDITION,
    sections: PRIVACY_SECTIONS,
  });
};
