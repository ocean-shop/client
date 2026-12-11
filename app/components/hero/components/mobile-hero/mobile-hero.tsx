import type { HeroLayoutProps } from "../../types/hero.types";
import { HeroEyebrow } from "../hero-eyebrow/hero-eyebrow";
import { HeroPicture } from "../hero-picture/hero-picture";
import { HeroPromoText } from "../hero-promo-text/hero-promo-text";
import {
  MOBILE_HERO_IMAGE_HIDDEN_MEDIA,
  MOBILE_HERO_IMAGE_SIZES,
} from "./constants/mobile-hero.constants";

export const MobileHero = ({ content }: HeroLayoutProps) => {
  return (
    <section className="flex flex-col gap-3.5 bg-background px-4.5 pb-5 pt-3.5 lg:hidden">
      <div className="relative h-[190px] overflow-hidden rounded-xl border-8 border-border-soft bg-border-soft">
        <HeroPicture
          src={content.mobileImageUrl}
          alt={content.imageAlt}
          sizes={MOBILE_HERO_IMAGE_SIZES}
          hiddenMedia={MOBILE_HERO_IMAGE_HIDDEN_MEDIA}
        />
      </div>

      <div className="flex flex-col gap-2">
        <HeroEyebrow
          eyebrow={content.eyebrow}
          saleEndsLabel={content.saleEndsLabel}
          className="text-[11.5px] font-semibold uppercase tracking-[.12em] text-accent"
        />

        <h1 className="text-pretty font-heading text-[28px] font-semibold leading-[1.08] tracking-[-.03em] text-foreground">
          {content.headingLines.join(" ")}
        </h1>

        <HeroPromoText
          description={content.description}
          promoCode={content.promoCode}
          className="text-[13.5px] leading-[1.5] text-muted"
        />
      </div>
    </section>
  );
};
