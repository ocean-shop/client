import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import { InfoCard } from "../components/info-card/info-card";
import { InfoFeatureList } from "../components/info-feature-list/info-feature-list";
import { InfoNote } from "../components/info-note/info-note";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_DELIVERY_PATH } from "../constants/info.constants";
import { DeliveryPayments } from "./components/delivery-payments/delivery-payments";
import { filterDeliveryItemsHelper } from "./helpers/filter-delivery-items";
import { parseDeliveryContentHelper } from "./helpers/parse-delivery-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(
    PAGE_CONTENT_KEY.delivery,
    parseDeliveryContentHelper
  );

  return buildInfoMetadataHelper(INFO_DELIVERY_PATH, title, lead);
};

const DeliveryPage = async () => {
  const [{ features }, content] = await Promise.all([
    getShopSettings(),
    getPageContent(PAGE_CONTENT_KEY.delivery, parseDeliveryContentHelper),
  ]);

  return (
    <>
      <InfoPageHeader title={content.title} lead={content.lead} />

      <InfoCard title={content.methodsTitle}>
        <InfoFeatureList items={filterDeliveryItemsHelper(content.methods, features)} />
      </InfoCard>

      <InfoCard title={content.paymentsTitle}>
        <DeliveryPayments methods={filterDeliveryItemsHelper(content.payments, features)} />
      </InfoCard>

      <InfoNote text={content.note} />
    </>
  );
};

export default DeliveryPage;
