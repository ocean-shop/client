"use client";

import { INFO_DOCUMENT_PRINT_BUTTON_LABEL } from "./constants/info-document-print-button.constants";
import { buildInfoDocumentPrintHtmlHelper } from "./helpers/build-info-document-print-html";
import { printHtmlDocumentHelper } from "./helpers/print-html-document";
import type { InfoDocumentPrintButtonProps } from "./types/info-document-print-button.types";

/**
 * No PDFs are published yet, so the browser's print dialog ("Save as PDF") stands in for them.
 * It prints a separate document with only the document's sections, not the page around them.
 */
export const InfoDocumentPrintButton = ({
  sections,
  documentTitle,
}: InfoDocumentPrintButtonProps) => {
  const handleClick = () => {
    printHtmlDocumentHelper(buildInfoDocumentPrintHtmlHelper(sections, documentTitle));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="font-semibold text-accent hover:text-accent-dark"
    >
      {INFO_DOCUMENT_PRINT_BUTTON_LABEL}
    </button>
  );
};
