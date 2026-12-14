import { readFileSync } from "node:fs";

/**
 * Prints the Vitest coverage totals as a Markdown table. CI appends it to the job summary,
 * so the numbers are visible on the run page without downloading the report.
 */
const COVERAGE_SUMMARY_PATH = "coverage/coverage-summary.json";
const COVERAGE_THRESHOLD = 70;
const COVERAGE_METRICS = ["statements", "branches", "functions", "lines"];

const { total } = JSON.parse(readFileSync(COVERAGE_SUMMARY_PATH, "utf8"));

const rows = COVERAGE_METRICS.map((metric) => {
  const { pct, covered, total: count } = total[metric];
  const status = pct >= COVERAGE_THRESHOLD ? "✅" : "❌";

  return `| ${metric} | ${pct}% | ${covered} / ${count} | ${status} |`;
});

console.log(
  [
    `### Unit test coverage (threshold ${COVERAGE_THRESHOLD}%)`,
    "",
    "| Metric | Coverage | Covered | Status |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n")
);
