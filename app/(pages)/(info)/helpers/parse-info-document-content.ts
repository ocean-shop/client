import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { INFO_DOCUMENT_SECTION_ID_PATTERN } from "../constants/info.constants";
import type { InfoDocumentContent, InfoDocumentSection } from "../types/info.types";

/** A section needs an anchor-safe id and a title. */
const parseSection = (item: PageContentDocument): InfoDocumentSection | null => {
  const id = readContentStringHelper(item.id, "");
  const title = readContentStringHelper(item.title, "");

  if (!INFO_DOCUMENT_SECTION_ID_PATTERN.test(id) || !title) return null;

  return { id, title, text: readContentStringHelper(item.text, "") };
};

/** Copy of a legal document page (terms, privacy) laid over its built-in text. */
export const parseInfoDocumentContentHelper = (
  document: PageContentDocument | null,
  fallback: InfoDocumentContent
): InfoDocumentContent => {
  return {
    title: readContentStringHelper(document?.title, fallback.title),
    edition: readContentStringHelper(document?.edition, fallback.edition),
    sections: readContentListHelper(document?.sections, parseSection, fallback.sections),
  };
};
