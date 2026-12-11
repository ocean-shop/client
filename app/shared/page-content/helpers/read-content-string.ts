/** A non-blank string from the copy, or `fallback`. */
export const readContentStringHelper = (value: unknown, fallback: string): string => {
  return typeof value === "string" && value.trim() ? value : fallback;
};
