import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { parseInfoIconCardHelper } from "../../helpers/parse-info-icon-card";
import type { AboutStat } from "../components/about-stats/types/about-stats.types";
import {
  ABOUT_LEAD,
  ABOUT_STATS,
  ABOUT_TITLE,
  ABOUT_VALUES,
  ABOUT_VALUES_TITLE,
} from "../constants/about.constants";
import type { AboutContent } from "../types/about.types";

const parseStat = (item: PageContentDocument): AboutStat | null => {
  const value = readContentStringHelper(item.value, "");
  const label = readContentStringHelper(item.label, "");

  return value && label ? { value, label } : null;
};

/** The "About" copy laid over the built-in text. */
export const parseAboutContentHelper = (document: PageContentDocument | null): AboutContent => {
  return {
    title: readContentStringHelper(document?.title, ABOUT_TITLE),
    lead: readContentStringHelper(document?.lead, ABOUT_LEAD),
    stats: readContentListHelper(document?.stats, parseStat, ABOUT_STATS),
    valuesTitle: readContentStringHelper(document?.valuesTitle, ABOUT_VALUES_TITLE),
    values: readContentListHelper(document?.values, parseInfoIconCardHelper, ABOUT_VALUES),
  };
};
