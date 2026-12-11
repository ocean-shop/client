import type { ReturnsStep } from "../components/returns-steps/types/returns-steps.types";

export type ReturnsContent = {
  title: string;
  lead: string;
  steps: ReturnsStep[];
  allowedTitle: string;
  allowed: string[];
  excludedTitle: string;
  excludedSubtitle: string;
  excluded: string[];
  defectTitle: string;
  defectText: string;
};
