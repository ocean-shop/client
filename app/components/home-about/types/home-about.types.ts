import type { HomeAboutFeature } from "../components/home-about-features/types/home-about-features.types";
import type { HomeAboutStat } from "../components/home-about-stats/types/home-about-stats.types";

export type HomeAboutContent = {
  eyebrow: string;
  title: string;
  description: string;
  stats: HomeAboutStat[];
  features: HomeAboutFeature[];
};
