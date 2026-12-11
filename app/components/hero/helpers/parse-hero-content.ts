import { readContentIconHelper } from "@/app/shared/page-content/helpers/read-content-icon";
import { readContentImageUrlHelper } from "@/app/shared/page-content/helpers/read-content-image-url";
import { readContentListHelper } from "@/app/shared/page-content/helpers/read-content-list";
import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import { readContentStringListHelper } from "@/app/shared/page-content/helpers/read-content-string-list";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { DESKTOP_HERO_BENEFITS } from "../components/desktop-hero/components/desktop-hero-benefits/constants/desktop-hero-benefits.constants";
import type { DesktopHeroBenefit } from "../components/desktop-hero/components/desktop-hero-benefits/types/desktop-hero-benefits.types";
import {
  DESKTOP_HERO_CTA_LABEL,
  DESKTOP_HERO_DESCRIPTION,
  DESKTOP_HERO_HEADING_LINES,
  DESKTOP_HERO_IMAGE_URL,
} from "../components/desktop-hero/constants/desktop-hero.constants";
import { MOBILE_HERO_IMAGE_URL } from "../components/mobile-hero/constants/mobile-hero.constants";
import { HERO_EYEBROW_LABEL, HERO_IMAGE_ALT, HERO_PROMO_CODE } from "../constants/hero.constants";
import type { HeroContent } from "../types/hero.types";
import { formatHeroSaleEndsHelper } from "./format-hero-sale-ends";

const parseBenefit = (item: PageContentDocument): DesktopHeroBenefit | null => {
  const title = readContentStringHelper(item.title, "");

  return title ? { icon: readContentIconHelper(item.icon), title } : null;
};

/**
 * The hero copy laid over the built-in banner. Promo code and sale end are optional: once the
 * backend answers, leaving them empty in the admin removes them instead of restoring the defaults.
 * Images must sit on an allowed host, or the built-in image is kept.
 */
export const parseHeroContentHelper = (
  document: PageContentDocument | null,
  now: number
): HeroContent => {
  const imageUrl = readContentImageUrlHelper(document?.imageUrl, DESKTOP_HERO_IMAGE_URL);

  return {
    eyebrow: readContentStringHelper(document?.eyebrow, HERO_EYEBROW_LABEL),
    saleEndsLabel: formatHeroSaleEndsHelper(document?.saleEndsAt, now),
    headingLines: readContentStringListHelper(document?.headingLines, DESKTOP_HERO_HEADING_LINES),
    description: readContentStringHelper(document?.description, DESKTOP_HERO_DESCRIPTION),
    promoCode: document ? readContentStringHelper(document.promoCode, "") : HERO_PROMO_CODE,
    ctaLabel: readContentStringHelper(document?.ctaLabel, DESKTOP_HERO_CTA_LABEL),
    imageUrl,
    // Without a mobile crop the mobile layout reuses the desktop image.
    mobileImageUrl: document
      ? readContentImageUrlHelper(document.mobileImageUrl, imageUrl)
      : MOBILE_HERO_IMAGE_URL,
    imageAlt: readContentStringHelper(document?.imageAlt, HERO_IMAGE_ALT),
    benefits: readContentListHelper(document?.benefits, parseBenefit, DESKTOP_HERO_BENEFITS),
  };
};
