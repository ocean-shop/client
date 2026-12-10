import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { getFirstSearchParamValue } from "@/app/core/search-params/helpers/get-first-search-param-value";
import { PRODUCT_CATEGORY_SEARCH_PARAM } from "@/app/shared/products/constants/products.constants";
import { buildProductHrefHelper } from "@/app/shared/products/helpers/build-product-href";
import { buildBreadcrumbJsonLdHelper } from "@/app/shared/seo/helpers/build-breadcrumb-json-ld";
import { JsonLd } from "@/app/ui/json-ld/json-ld";
import { getProductReviews } from "../api/get-product-reviews";
import { ProductLanding } from "../components/product-landing/product-landing";
import { ProductRelated } from "../components/product-related/product-related";
import { ProductView } from "../components/product-view/product-view";
import { buildProductBreadcrumbItemsHelper } from "../helpers/build-product-breadcrumb-items";
import { buildProductJsonLdHelper } from "../helpers/build-product-json-ld";
import { buildProductMetadataHelper } from "../helpers/build-product-metadata";
import { getProductByRouteParamHelper } from "../helpers/get-product-by-route-param";
import { PRODUCT_PAGE_CLASS_NAME } from "../constants/product.constants";

export const generateMetadata = async ({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  // Memoized with the page's own request, so the product is fetched once per render.
  const product = await getProductByRouteParamHelper(slug);

  return product ? buildProductMetadataHelper(product) : {};
};

const ProductPage = async ({ params, searchParams }: PageProps<"/product/[slug]">) => {
  const [{ slug }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const product = await getProductByRouteParamHelper(slug);

  if (!product) notFound();

  const categorySlug = getFirstSearchParamValue(
    resolvedSearchParams[PRODUCT_CATEGORY_SEARCH_PARAM]
  );

  // Links from before slugs carry the product id; they move to the slug address for good.
  if (product.slug !== slug) permanentRedirect(buildProductHrefHelper(product.slug, categorySlug));

  const [breadcrumbItems, reviews] = await Promise.all([
    buildProductBreadcrumbItemsHelper(product.name, categorySlug),
    getProductReviews(product.id),
  ]);

  return (
    <div className={PRODUCT_PAGE_CLASS_NAME}>
      <JsonLd data={buildProductJsonLdHelper(product)} />
      <JsonLd data={buildBreadcrumbJsonLdHelper(breadcrumbItems)} />
      <ProductView product={product} breadcrumbItems={breadcrumbItems} reviews={reviews} />
      <ProductLanding product={product} />
      {/* Streams in after the product itself, so related products never hold up the main content. */}
      <Suspense>
        <ProductRelated productId={product.id} />
      </Suspense>
    </div>
  );
};

export default ProductPage;
