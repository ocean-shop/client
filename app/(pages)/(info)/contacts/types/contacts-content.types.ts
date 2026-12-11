import type { ContactsChannel } from "../components/contacts-channels/types/contacts-channels.types";
import type { ContactsRequisite } from "../components/contacts-requisites/types/contacts-requisites.types";

export type ContactsContent = {
  title: string;
  lead: string;
  channels: ContactsChannel[];
  showroomTitle: string;
  showroomLines: string[];
  formTitle: string;
  requisitesTitle: string;
  requisites: ContactsRequisite[];
};
