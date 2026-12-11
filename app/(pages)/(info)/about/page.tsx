import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoCard } from "../components/info-card/info-card";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_ABOUT_PATH } from "../constants/info.constants";
import { AboutStats } from "./components/about-stats/about-stats";
import { AboutValues } from "./components/about-values/about-values";
import { ABOUT_PHOTO_CAPTION } from "./constants/about.constants";
import { parseAboutContentHelper } from "./helpers/parse-about-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(PAGE_CONTENT_KEY.about, parseAboutContentHelper);

  return buildInfoMetadataHelper(INFO_ABOUT_PATH, title, lead);
};

const AboutPage = async () => {
  const { title, lead, stats, valuesTitle, values } = await getPageContent(
    PAGE_CONTENT_KEY.about,
    parseAboutContentHelper
  );

  return (
    <>
      <InfoPageHeader title={title} lead={lead} />

      {/* Placeholder until the team or warehouse photo arrives. */}
      <div className="flex h-[200px] items-end rounded-[18px] bg-surface-strong p-[18px] lg:h-[300px]">
        <span className="text-[13px] text-muted">{ABOUT_PHOTO_CAPTION}</span>
      </div>

      <AboutStats stats={stats} />

      <InfoCard title={valuesTitle}>
        <AboutValues values={values} />
      </InfoCard>
    </>
  );
};

export default AboutPage;
