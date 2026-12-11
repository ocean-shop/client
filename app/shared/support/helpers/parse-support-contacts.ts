import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_PHONE } from "../constants/support.constants";
import type { SupportContacts } from "../types/support.types";

/** Support phone, email and hours of the `site` copy, laid over the built-in ones. */
export const parseSupportContactsHelper = (
  document: PageContentDocument | null
): SupportContacts => {
  return {
    phone: readContentStringHelper(document?.phone, SUPPORT_PHONE),
    email: readContentStringHelper(document?.email, SUPPORT_EMAIL),
    hours: readContentStringHelper(document?.supportHours, SUPPORT_HOURS),
  };
};
