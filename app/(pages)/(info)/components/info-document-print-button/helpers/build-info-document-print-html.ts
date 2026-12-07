import type { InfoDocumentSection } from "../../../types/info.types";
import { INFO_DOCUMENT_PRINT_STYLES } from "../constants/info-document-print-button.constants";
import { escapeHtmlHelper } from "./escape-html";

/** Standalone HTML with only the document's sections, for printing to PDF. */
export const buildInfoDocumentPrintHtmlHelper = (
  sections: InfoDocumentSection[],
  documentTitle: string
): string => {
  const body = sections
    .map(
      (section) =>
        `<section><h2>${escapeHtmlHelper(section.title)}</h2><p>${escapeHtmlHelper(section.text)}</p></section>`
    )
    .join("");

  return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>${escapeHtmlHelper(
    documentTitle
  )}</title><style>${INFO_DOCUMENT_PRINT_STYLES}</style></head><body>${body}</body></html>`;
};
