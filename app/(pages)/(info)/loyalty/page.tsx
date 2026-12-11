import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoCard } from "../components/info-card/info-card";
import { InfoFeatureList } from "../components/info-feature-list/info-feature-list";
import { InfoNote } from "../components/info-note/info-note";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_LOYALTY_PATH } from "../constants/info.constants";
import { LoyaltyTiers } from "./components/loyalty-tiers/loyalty-tiers";
import { parseLoyaltyContentHelper } from "./helpers/parse-loyalty-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(PAGE_CONTENT_KEY.loyalty, parseLoyaltyContentHelper);

  return buildInfoMetadataHelper(INFO_LOYALTY_PATH, title, lead);
};

const LoyaltyPage = async () => {
  const { title, lead, tiers, earnTitle, earnWays, note } = await getPageContent(
    PAGE_CONTENT_KEY.loyalty,
    parseLoyaltyContentHelper
  );

  return (
    <>
      <InfoPageHeader title={title} lead={lead} />

      <LoyaltyTiers tiers={tiers} />

      <InfoCard title={earnTitle}>
        <InfoFeatureList items={earnWays} />
      </InfoCard>

      <InfoNote text={note} />
    </>
  );
};

export default LoyaltyPage;
