import { getMainBannerProduct } from "@/app/shared/products/api/get-main-banner-product";
import { buildProductHrefHelper } from "@/app/shared/products/helpers/build-product-href";
import { ButtonLink } from "@/app/ui/button-link/button-link";
import { HERO_CTA_ICON } from "../../constants/hero.constants";
import type { HeroLayoutProps } from "../../types/hero.types";
import { HeroEyebrow } from "../hero-eyebrow/hero-eyebrow";
import { HeroPicture } from "../hero-picture/hero-picture";
import { HeroPromoText } from "../hero-promo-text/hero-promo-text";
import { DesktopHeroBenefits } from "./components/desktop-hero-benefits/desktop-hero-benefits";
import {
  DESKTOP_HERO_IMAGE_CLASS_NAME,
  DESKTOP_HERO_IMAGE_HIDDEN_MEDIA,
  DESKTOP_HERO_IMAGE_SIZES,
} from "./constants/desktop-hero.constants";

export const DesktopHero = async ({ content }: HeroLayoutProps) => {
  const mainBannerProduct = await getMainBannerProduct();

  return (
    <section className="hidden lg:block bg-background">
      <div className="mx-auto grid max-w-page grid-cols-2 items-center gap-12 px-10 pb-16 pt-[72px]">
        <div className="flex flex-col gap-[22px]">
          <HeroEyebrow
            eyebrow={content.eyebrow}
            saleEndsLabel={content.saleEndsLabel}
            className="text-[12.5px] font-semibold uppercase tracking-[.14em] text-accent"
          />

          <h1 className="text-pretty font-heading text-[54px] font-semibold leading-[1.03] tracking-[-.035em] text-foreground">
            {content.headingLines.map((line, index) => (
              <span key={`${index}-${line}`}>
                {line}
                {index < content.headingLines.length - 1 && <br />}
              </span>
            ))}
          </h1>

          <HeroPromoText
            description={content.description}
            promoCode={content.promoCode}
            className="max-w-[420px] text-pretty text-base leading-[1.6] text-muted"
          />

          {mainBannerProduct && (
            <div className="flex pt-2">
              <ButtonLink
                href={buildProductHrefHelper(mainBannerProduct.slug)}
                size="lg"
                trailingIcon={HERO_CTA_ICON}
              >
                {content.ctaLabel}
              </ButtonLink>
            </div>
          )}
        </div>

        <div className="relative h-[400px] overflow-hidden rounded-[14px] border-[10px] border-border-soft bg-border-soft">
          <HeroPicture
            src={content.imageUrl}
            alt={content.imageAlt}
            sizes={DESKTOP_HERO_IMAGE_SIZES}
            hiddenMedia={DESKTOP_HERO_IMAGE_HIDDEN_MEDIA}
            className={DESKTOP_HERO_IMAGE_CLASS_NAME}
          />
        </div>
      </div>

      <DesktopHeroBenefits benefits={content.benefits} />
    </section>
  );
};
