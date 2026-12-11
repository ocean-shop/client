import { HERO_SALE_ENDS_FORMAT, HERO_SALE_ENDS_PREFIX } from "../constants/hero.constants";

/**
 * "до 31 грудня" for a sale still running, otherwise empty. Pages re-render every few minutes, so
 * an ended sale drops off without any client code.
 */
export const formatHeroSaleEndsHelper = (value: unknown, now: number): string => {
  if (typeof value !== "string") return "";

  const endsAt = new Date(value);

  if (Number.isNaN(endsAt.getTime()) || endsAt.getTime() <= now) return "";

  return `${HERO_SALE_ENDS_PREFIX} ${HERO_SALE_ENDS_FORMAT.format(endsAt)}`;
};
