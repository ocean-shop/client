import { HERO_SALE_ENDS_SEPARATOR } from "../../constants/hero.constants";
import type { HeroEyebrowProps } from "./types/hero-eyebrow.types";

/** "Сезонний сейл · до 31 грудня"; the date part is left out when no sale end is running. */
export const HeroEyebrow = ({ eyebrow, saleEndsLabel, className }: HeroEyebrowProps) => {
  return (
    <span className={className}>
      {eyebrow}
      {saleEndsLabel && `${HERO_SALE_ENDS_SEPARATOR}${saleEndsLabel}`}
    </span>
  );
};
