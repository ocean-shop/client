import type { Metadata } from "next";
import { Suspense } from "react";
import { getSiteSeo } from "./shared/seo/api/get-site-seo";
import { buildSeoDefaultOpenGraphHelper } from "./shared/seo/helpers/build-seo-default-open-graph";
import { Hero } from "./components/hero/hero";
import { HomeAbout } from "./components/home-about/home-about";
import { PopularGrid } from "./components/popular-grid/popular-grid";
import { PopularGridSkeleton } from "./components/popular-grid/components/popular-grid-skeleton/popular-grid-skeleton";

// Title and description stay the root layout defaults; only the address needs pinning here.
export const generateMetadata = async (): Promise<Metadata> => {
  return {
    alternates: { canonical: "/" },
    openGraph: { ...buildSeoDefaultOpenGraphHelper(await getSiteSeo()), url: "/" },
  };
};

const Home = () => {
  return (
    <div className="flex flex-1 flex-col">
      <Hero />
      {/* Its own Suspense boundary streams the grid in after the hero (skeleton meanwhile) and
          lets React hydrate it in a separate, shorter task. */}
      <Suspense fallback={<PopularGridSkeleton />}>
        <PopularGrid />
      </Suspense>
      <HomeAbout />
    </div>
  );
};

export default Home;
