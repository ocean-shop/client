import type { AboutStat } from "../components/about-stats/types/about-stats.types";
import type { AboutValue } from "../components/about-values/types/about-values.types";

export type AboutContent = {
  title: string;
  lead: string;
  stats: AboutStat[];
  valuesTitle: string;
  values: AboutValue[];
};
