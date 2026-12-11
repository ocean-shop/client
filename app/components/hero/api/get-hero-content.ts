import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { parseHeroContentHelper } from "../helpers/parse-hero-content";
import type { HeroContent } from "../types/hero.types";

/**
 * Server-only: the hero copy as of this render. The sale end is compared with the render time,
 * which ISR refreshes every few minutes, so an ended sale drops off without client code.
 */
export const getHeroContent = (): Promise<HeroContent> => {
  const now = Date.now();

  return getPageContent(PAGE_CONTENT_KEY.homeHero, (document) =>
    parseHeroContentHelper(document, now)
  );
};
