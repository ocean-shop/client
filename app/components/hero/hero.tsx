import { getHeroContent } from "./api/get-hero-content";
import { DesktopHero } from "./components/desktop-hero/desktop-hero";
import { MobileHero } from "./components/mobile-hero/mobile-hero";

/**
 * Read once on the server for both layouts. The images keep their eager, high-priority `<picture>`
 * (the LCP element), so editable copy adds no client code and no extra round trip.
 */
export const Hero = async () => {
  const content = await getHeroContent();

  return (
    <>
      <MobileHero content={content} />
      <DesktopHero content={content} />
    </>
  );
};
