import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoCard } from "../components/info-card/info-card";
import { InfoCheckList } from "../components/info-check-list/info-check-list";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_RETURNS_PATH } from "../constants/info.constants";
import { ReturnsSteps } from "./components/returns-steps/returns-steps";
import { parseReturnsContentHelper } from "./helpers/parse-returns-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(PAGE_CONTENT_KEY.returns, parseReturnsContentHelper);

  return buildInfoMetadataHelper(INFO_RETURNS_PATH, title, lead);
};

const ReturnsPage = async () => {
  const content = await getPageContent(PAGE_CONTENT_KEY.returns, parseReturnsContentHelper);

  return (
    <>
      <InfoPageHeader title={content.title} lead={content.lead} />

      <ReturnsSteps steps={content.steps} />

      <div className="grid gap-3 md:grid-cols-2 lg:gap-4">
        <InfoCard title={content.allowedTitle}>
          <InfoCheckList items={content.allowed} />
        </InfoCard>

        <InfoCard title={content.excludedTitle} subtitle={content.excludedSubtitle}>
          <InfoCheckList items={content.excluded} variant="close" />
        </InfoCard>
      </div>

      <InfoCard title={content.defectTitle}>
        <p className="text-pretty text-sm leading-[1.65] text-muted">{content.defectText}</p>
      </InfoCard>
    </>
  );
};

export default ReturnsPage;
