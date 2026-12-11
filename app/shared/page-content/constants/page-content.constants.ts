import { API_SHOP_ID } from "@/app/core/api/constants/api.constants";

/** Page documents the backend serves (`GET content/pages-client/:shopId/:pageKey`). */
export const PAGE_CONTENT_KEY = {
  site: "site",
  homeHero: "home-hero",
  homeAbout: "home-about",
  about: "about",
  contacts: "contacts",
  delivery: "delivery",
  faq: "faq",
  loyalty: "loyalty",
  returns: "returns",
  terms: "terms",
  privacy: "privacy",
  productPerks: "product-perks",
} as const;

/** Server-only: the published copy of one page, or its defaults when nothing is published. */
export const PAGE_CONTENT_API_URL = `${process.env.API_BASE_URL}/content/pages-client/${encodeURIComponent(API_SHOP_ID)}`;

/** `revalidateTag(PAGE_CONTENT_CACHE_TAG)` refreshes every page's copy at once. */
export const PAGE_CONTENT_CACHE_TAG = "page-content";

/**
 * A slow API must not hold up a render: past this the page renders with its built-in copy and
 * tries again on the next revalidation.
 */
export const PAGE_CONTENT_FETCH_TIMEOUT_MS = 3000;

/**
 * Icons the subset Material Symbols font ships for editable cards — the same list the admin picker
 * offers (`CONTENT_ICONS` in the API). Any other name would render as raw text, so it falls back
 * to `PAGE_CONTENT_FALLBACK_ICON`. Adding a name: add it to both lists, then `npm run icons:subset`.
 */
export const PAGE_CONTENT_ICONS: readonly string[] = [
  "autorenew",
  "cake",
  "calendar_month",
  "call",
  "chat",
  "contactless",
  "credit_card",
  "group_add",
  "handshake",
  "inventory_2",
  "local_post_office",
  "local_shipping",
  "mail",
  "payments",
  "rate_review",
  "receipt_long",
  "redeem",
  "schedule",
  "store",
  "storefront",
  "support_agent",
  "sync",
  "verified",
  "verified_user",
  "volunteer_activism",
];

export const PAGE_CONTENT_FALLBACK_ICON = "verified";

/** Links the copy may carry; anything else (e.g. `javascript:`) is dropped. */
export const PAGE_CONTENT_SAFE_HREF_PATTERN = /^(https:\/\/|tel:|mailto:)/;
