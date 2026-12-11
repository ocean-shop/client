import { readContentHrefHelper } from "@/app/shared/page-content/helpers/read-content-href";
import { readContentIconHelper } from "@/app/shared/page-content/helpers/read-content-icon";
import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import { readContentStringListHelper } from "@/app/shared/page-content/helpers/read-content-string-list";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import type { ContactsChannel } from "../components/contacts-channels/types/contacts-channels.types";
import type { ContactsRequisite } from "../components/contacts-requisites/types/contacts-requisites.types";
import {
  CONTACTS_CHANNELS,
  CONTACTS_FORM_TITLE,
  CONTACTS_LEAD,
  CONTACTS_REQUISITES,
  CONTACTS_REQUISITES_TITLE,
  CONTACTS_SHOWROOM_LINES,
  CONTACTS_SHOWROOM_TITLE,
  CONTACTS_TITLE,
} from "../constants/contacts.constants";
import type { ContactsContent } from "../types/contacts-content.types";

/** A channel needs a value and a safe link (`https:`, `tel:`, `mailto:`). */
const parseChannel = (item: PageContentDocument): ContactsChannel | null => {
  const value = readContentStringHelper(item.value, "");
  const href = readContentHrefHelper(item.href);

  if (!value || !href) return null;

  return {
    icon: readContentIconHelper(item.icon),
    label: readContentStringHelper(item.label, ""),
    value,
    href,
    note: readContentStringHelper(item.note, ""),
  };
};

const parseRequisite = (item: PageContentDocument): ContactsRequisite | null => {
  const label = readContentStringHelper(item.label, "");
  const value = readContentStringHelper(item.value, "");

  return label && value ? { label, value } : null;
};

/** The contacts copy laid over the built-in text. */
export const parseContactsContentHelper = (
  document: PageContentDocument | null
): ContactsContent => {
  return {
    title: readContentStringHelper(document?.title, CONTACTS_TITLE),
    lead: readContentStringHelper(document?.lead, CONTACTS_LEAD),
    channels: readContentListHelper(document?.channels, parseChannel, CONTACTS_CHANNELS),
    showroomTitle: readContentStringHelper(document?.showroomTitle, CONTACTS_SHOWROOM_TITLE),
    showroomLines: readContentStringListHelper(document?.showroomLines, CONTACTS_SHOWROOM_LINES),
    formTitle: readContentStringHelper(document?.formTitle, CONTACTS_FORM_TITLE),
    requisitesTitle: readContentStringHelper(document?.requisitesTitle, CONTACTS_REQUISITES_TITLE),
    requisites: readContentListHelper(document?.requisites, parseRequisite, CONTACTS_REQUISITES),
  };
};
