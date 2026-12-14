import { describe, expect, it } from "vitest";
import { getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { getSiteSeo } from "./api/get-site-seo";
import { SITE_DESCRIPTION, SITE_NAME } from "./constants/seo.constants";
import { buildBreadcrumbJsonLdHelper } from "./helpers/build-breadcrumb-json-ld";
import { buildSeoMetadataHelper } from "./helpers/build-seo-metadata";
import { buildSiteJsonLdHelper } from "./helpers/build-site-json-ld";
import { parseSiteSeoHelper } from "./helpers/parse-site-seo";
import { truncateSeoDescriptionHelper } from "./helpers/truncate-seo-description";

const site = { siteName: "Ocean", description: "Магазин" };

describe("truncateSeoDescriptionHelper", () => {
  it("collapses whitespace and keeps short text", () => {
    expect(truncateSeoDescriptionHelper(" Опис\n\nтовару ")).toBe("Опис товару");
  });

  it("cuts long text on a word boundary", () => {
    const result = truncateSeoDescriptionHelper(`${"слово ".repeat(40)}кінець`);

    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith("слово…")).toBe(true);
    expect(truncateSeoDescriptionHelper("x".repeat(200))).toBe(`${"x".repeat(159)}…`);
  });
});

describe("buildSeoMetadataHelper", () => {
  it("derives metadata from the page content", () => {
    const metadata = buildSeoMetadataHelper({
      site,
      title: "FAQ",
      description: "Питання",
      path: "/faq",
    });

    expect(metadata).toMatchObject({
      title: { absolute: "FAQ | Ocean" },
      description: "Питання",
      alternates: { canonical: "/faq" },
      robots: undefined,
      twitter: { card: "summary", images: ["/og-image"] },
    });
  });

  it("lets admin overrides and own images win", () => {
    const metadata = buildSeoMetadataHelper({
      site,
      title: "Сіль",
      path: "/product/salt",
      metaTitle: "Купити сіль",
      metaDescription: "Найкраща сіль",
      canonicalUrl: "https://shop.test/salt",
      noIndex: true,
      images: [{ url: "https://cdn.test/a.jpg", alt: "a" }],
    });

    expect(metadata).toMatchObject({
      title: { absolute: "Купити сіль | Ocean" },
      description: "Найкраща сіль",
      alternates: { canonical: "https://shop.test/salt" },
      robots: { index: false, follow: true },
      openGraph: { images: [{ url: "https://cdn.test/a.jpg", alt: "a" }] },
      twitter: { card: "summary_large_image", images: ["https://cdn.test/a.jpg"] },
    });
  });
});

describe("JSON-LD builders", () => {
  it("builds breadcrumbs with absolute links", () => {
    expect(
      buildBreadcrumbJsonLdHelper([{ label: "Головна", href: "/" }, { label: "Сіль" }])
        .itemListElement
    ).toEqual([
      { "@type": "ListItem", position: 1, name: "Головна", item: "https://shop.test/" },
      { "@type": "ListItem", position: 2, name: "Сіль", item: undefined },
    ]);
  });

  it("describes the organization and site search", () => {
    const jsonLd = buildSiteJsonLdHelper(site, { phone: "1", email: "a@b.c", hours: "24/7" });
    const [organization, website] = jsonLd["@graph"] as Record<string, unknown>[];

    expect(organization).toMatchObject({ name: "Ocean", email: "a@b.c", telephone: "1" });
    expect(website).toMatchObject({
      potentialAction: {
        target: "https://shop.test/catalog/search?query={search_term_string}",
      },
    });
  });
});

describe("site SEO copy", () => {
  it("falls back to the built-in name and description", () => {
    expect(parseSiteSeoHelper(null)).toEqual({
      siteName: SITE_NAME,
      description: SITE_DESCRIPTION,
    });
    expect(parseSiteSeoHelper({ siteName: "Shop", seoDescription: " " })).toEqual({
      siteName: "Shop",
      description: SITE_DESCRIPTION,
    });
  });

  it("reads the editable site copy", async () => {
    const fetchMock = mockFetch(jsonResponse({ siteName: "Edited" }));

    await expect(getSiteSeo()).resolves.toMatchObject({ siteName: "Edited" });
    expect(getFetchCall(fetchMock).url).toBe(
      "https://api.test/content/pages-client/shop-test/site"
    );
  });
});
