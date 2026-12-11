/** A list of lines from the copy; blank lines are skipped and an empty result falls back. */
export const readContentStringListHelper = (value: unknown, fallback: string[]): string[] => {
  if (!Array.isArray(value)) return fallback;

  const lines = value.filter(
    (line): line is string => typeof line === "string" && Boolean(line.trim())
  );

  return lines.length ? lines : fallback;
};
