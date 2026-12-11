import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoDocumentPrintButton } from "../components/info-document-print-button/info-document-print-button";
import { InfoDocumentSections } from "../components/info-document-sections/info-document-sections";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { INFO_TERMS_PATH } from "../constants/info.constants";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { parseTermsContentHelper } from "./helpers/parse-terms-content";

export const generateMetadata = async () => {
  const { title } = await getPageContent(PAGE_CONTENT_KEY.terms, parseTermsContentHelper);

  return buildInfoMetadataHelper(INFO_TERMS_PATH, title);
};

const TermsPage = async () => {
  const { title, edition, sections } = await getPageContent(
    PAGE_CONTENT_KEY.terms,
    parseTermsContentHelper
  );

  return (
    <>
      <InfoPageHeader
        title={title}
        meta={
          <>
            {edition} · <InfoDocumentPrintButton sections={sections} documentTitle={title} />
          </>
        }
      />

      <InfoDocumentSections sections={sections} />
    </>
  );
};

export default TermsPage;
