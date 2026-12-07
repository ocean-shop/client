import type { InfoDocumentSection } from "../../../types/info.types";

export type InfoDocumentPrintButtonProps = {
  sections: InfoDocumentSection[];
  /** Title of the print document, which browsers suggest as the PDF file name. */
  documentTitle: string;
};
