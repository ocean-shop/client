import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import { readContentStringListHelper } from "@/app/shared/page-content/helpers/read-content-string-list";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import type { ReturnsStep } from "../components/returns-steps/types/returns-steps.types";
import {
  RETURNS_ALLOWED,
  RETURNS_ALLOWED_TITLE,
  RETURNS_DEFECT_TEXT,
  RETURNS_DEFECT_TITLE,
  RETURNS_EXCLUDED,
  RETURNS_EXCLUDED_SUBTITLE,
  RETURNS_EXCLUDED_TITLE,
  RETURNS_LEAD,
  RETURNS_STEPS,
  RETURNS_TITLE,
} from "../constants/returns.constants";
import type { ReturnsContent } from "../types/returns.types";

const parseStep = (item: PageContentDocument): ReturnsStep | null => {
  const title = readContentStringHelper(item.title, "");

  return title ? { title, text: readContentStringHelper(item.text, "") } : null;
};

/** The returns copy laid over the built-in text. */
export const parseReturnsContentHelper = (document: PageContentDocument | null): ReturnsContent => {
  return {
    title: readContentStringHelper(document?.title, RETURNS_TITLE),
    lead: readContentStringHelper(document?.lead, RETURNS_LEAD),
    steps: readContentListHelper(document?.steps, parseStep, RETURNS_STEPS),
    allowedTitle: readContentStringHelper(document?.allowedTitle, RETURNS_ALLOWED_TITLE),
    allowed: readContentStringListHelper(document?.allowed, RETURNS_ALLOWED),
    excludedTitle: readContentStringHelper(document?.excludedTitle, RETURNS_EXCLUDED_TITLE),
    excludedSubtitle: readContentStringHelper(
      document?.excludedSubtitle,
      RETURNS_EXCLUDED_SUBTITLE
    ),
    excluded: readContentStringListHelper(document?.excluded, RETURNS_EXCLUDED),
    defectTitle: readContentStringHelper(document?.defectTitle, RETURNS_DEFECT_TITLE),
    defectText: readContentStringHelper(document?.defectText, RETURNS_DEFECT_TEXT),
  };
};
