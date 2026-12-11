import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { FaqAccordion } from "@/app/ui/faq-accordion/faq-accordion";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_FAQ_PATH } from "../constants/info.constants";
import { parseFaqContentHelper } from "./helpers/parse-faq-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(PAGE_CONTENT_KEY.faq, parseFaqContentHelper);

  return buildInfoMetadataHelper(INFO_FAQ_PATH, title, lead);
};

const FaqPage = async () => {
  const { title, lead, items } = await getPageContent(PAGE_CONTENT_KEY.faq, parseFaqContentHelper);

  return (
    <>
      <InfoPageHeader title={title} lead={lead} />
      <FaqAccordion items={items} />
    </>
  );
};

export default FaqPage;
