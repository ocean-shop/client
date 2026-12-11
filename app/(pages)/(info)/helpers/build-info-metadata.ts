import type { Metadata } from "next";
import { getSiteSeo } from "@/app/shared/seo/api/get-site-seo";
import { buildSeoMetadataHelper } from "@/app/shared/seo/helpers/build-seo-metadata";

/** Reads the site name itself; the request is shared with the layout of the same render. */
export const buildInfoMetadataHelper = async (
  path: string,
  title: string,
  description?: string
): Promise<Metadata> => {
  return buildSeoMetadataHelper({ site: await getSiteSeo(), title, description, path });
};
