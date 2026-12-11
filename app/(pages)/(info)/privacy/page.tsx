import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoDocumentPrintButton } from "../components/info-document-print-button/info-document-print-button";
import { InfoDocumentSections } from "../components/info-document-sections/info-document-sections";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { INFO_PRIVACY_PATH } from "../constants/info.constants";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { parsePrivacyContentHelper } from "./helpers/parse-privacy-content";

export const generateMetadata = async () => {
  const { title } = await getPageContent(PAGE_CONTENT_KEY.privacy, parsePrivacyContentHelper);

  return buildInfoMetadataHelper(INFO_PRIVACY_PATH, title);
};

const PrivacyPage = async () => {
  const { title, edition, sections } = await getPageContent(
    PAGE_CONTENT_KEY.privacy,
    parsePrivacyContentHelper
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

export default PrivacyPage;
