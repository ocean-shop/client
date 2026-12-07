import { InfoDocumentPrintButton } from "../components/info-document-print-button/info-document-print-button";
import { InfoDocumentSections } from "../components/info-document-sections/info-document-sections";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { INFO_PRIVACY_PATH } from "../constants/info.constants";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { PRIVACY_EDITION, PRIVACY_SECTIONS, PRIVACY_TITLE } from "./constants/privacy.constants";

export const metadata = buildInfoMetadataHelper(INFO_PRIVACY_PATH, PRIVACY_TITLE);

const PrivacyPage = () => {
  return (
    <>
      <InfoPageHeader
        title={PRIVACY_TITLE}
        meta={
          <>
            {PRIVACY_EDITION} ·{" "}
            <InfoDocumentPrintButton sections={PRIVACY_SECTIONS} documentTitle={PRIVACY_TITLE} />
          </>
        }
      />

      <InfoDocumentSections sections={PRIVACY_SECTIONS} />
    </>
  );
};

export default PrivacyPage;
