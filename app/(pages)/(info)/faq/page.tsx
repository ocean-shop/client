import { FaqAccordion } from "@/app/ui/faq-accordion/faq-accordion";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_FAQ_PATH } from "../constants/info.constants";
import { FAQ_ITEMS, FAQ_LEAD, FAQ_TITLE } from "./constants/faq.constants";

export const metadata = buildInfoMetadataHelper(INFO_FAQ_PATH, FAQ_TITLE, FAQ_LEAD);

const FaqPage = () => {
  return (
    <>
      <InfoPageHeader title={FAQ_TITLE} lead={FAQ_LEAD} />
      <FaqAccordion items={FAQ_ITEMS} />
    </>
  );
};

export default FaqPage;
