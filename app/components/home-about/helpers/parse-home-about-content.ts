import { readContentIconHelper } from "@/app/shared/page-content/helpers/read-content-icon";
import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { HOME_ABOUT_FEATURES } from "../components/home-about-features/constants/home-about-features.constants";
import type { HomeAboutFeature } from "../components/home-about-features/types/home-about-features.types";
import { HOME_ABOUT_STATS } from "../components/home-about-stats/constants/home-about-stats.constants";
import type { HomeAboutStat } from "../components/home-about-stats/types/home-about-stats.types";
import {
  HOME_ABOUT_DESCRIPTION,
  HOME_ABOUT_EYEBROW_LABEL,
  HOME_ABOUT_TITLE,
} from "../constants/home-about.constants";
import type { HomeAboutContent } from "../types/home-about.types";

const parseStat = (item: PageContentDocument): HomeAboutStat | null => {
  const value = readContentStringHelper(item.value, "");
  const label = readContentStringHelper(item.label, "");

  return value && label ? { value, label } : null;
};

const parseFeature = (item: PageContentDocument): HomeAboutFeature | null => {
  const title = readContentStringHelper(item.title, "");

  if (!title) return null;

  return {
    icon: readContentIconHelper(item.icon),
    title,
    text: readContentStringHelper(item.text, ""),
  };
};

/** The home "About" block copy laid over the built-in text; its photo stays a placeholder. */
export const parseHomeAboutContentHelper = (
  document: PageContentDocument | null
): HomeAboutContent => {
  return {
    eyebrow: readContentStringHelper(document?.eyebrow, HOME_ABOUT_EYEBROW_LABEL),
    title: readContentStringHelper(document?.title, HOME_ABOUT_TITLE),
    description: readContentStringHelper(document?.description, HOME_ABOUT_DESCRIPTION),
    stats: readContentListHelper(document?.stats, parseStat, HOME_ABOUT_STATS),
    features: readContentListHelper(document?.features, parseFeature, HOME_ABOUT_FEATURES),
  };
};
