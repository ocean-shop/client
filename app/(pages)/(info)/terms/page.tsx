import { InfoDocumentPrintButton } from "../components/info-document-print-button/info-document-print-button";
import { InfoDocumentSections } from "../components/info-document-sections/info-document-sections";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { INFO_TERMS_PATH } from "../constants/info.constants";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { TERMS_EDITION, TERMS_SECTIONS, TERMS_TITLE } from "./constants/terms.constants";

export const metadata = buildInfoMetadataHelper(INFO_TERMS_PATH, TERMS_TITLE);

const TermsPage = () => {
  return (
    <>
      <InfoPageHeader
        title={TERMS_TITLE}
        meta={
          <>
            {TERMS_EDITION} ·{" "}
            <InfoDocumentPrintButton sections={TERMS_SECTIONS} documentTitle={TERMS_TITLE} />
          </>
        }
      />

      <InfoDocumentSections sections={TERMS_SECTIONS} />
    </>
  );
};

export default TermsPage;
