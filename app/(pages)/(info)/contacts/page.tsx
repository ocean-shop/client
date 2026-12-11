import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { InfoCard } from "../components/info-card/info-card";
import { InfoPageHeader } from "../components/info-page-header/info-page-header";
import { buildInfoMetadataHelper } from "../helpers/build-info-metadata";
import { INFO_CONTACTS_PATH } from "../constants/info.constants";
import { ContactsChannels } from "./components/contacts-channels/contacts-channels";
import { ContactsForm } from "./components/contacts-form/contacts-form";
import { ContactsMap } from "./components/contacts-map/contacts-map";
import { ContactsRequisites } from "./components/contacts-requisites/contacts-requisites";
import { parseContactsContentHelper } from "./helpers/parse-contacts-content";

export const generateMetadata = async () => {
  const { title, lead } = await getPageContent(
    PAGE_CONTENT_KEY.contacts,
    parseContactsContentHelper
  );

  return buildInfoMetadataHelper(INFO_CONTACTS_PATH, title, lead);
};

const ContactsPage = async () => {
  const content = await getPageContent(PAGE_CONTENT_KEY.contacts, parseContactsContentHelper);

  return (
    <>
      <InfoPageHeader title={content.title} lead={content.lead} />

      <ContactsChannels channels={content.channels} />

      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr] lg:gap-4">
        <InfoCard title={content.showroomTitle}>
          <ContactsMap />
          <address className="flex flex-col text-pretty text-sm not-italic leading-[1.65] text-muted">
            {content.showroomLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
        </InfoCard>

        <InfoCard title={content.formTitle}>
          <ContactsForm />
        </InfoCard>
      </div>

      <InfoCard title={content.requisitesTitle}>
        <ContactsRequisites requisites={content.requisites} />
      </InfoCard>
    </>
  );
};

export default ContactsPage;
