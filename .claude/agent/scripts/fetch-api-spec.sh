#!/usr/bin/env bash
# Saves the backend's OpenAPI spec for the agents (runs in GitHub Actions before Claude, no LLM).
# Agents have no network access, so this is how the investigator and coder see the real routes,
# params and response shapes instead of guessing them (see "Workflow Rules" in .claude/CLAUDE.md).
#
# Env: API_DOCS_URL   base URL of a backend that serves Swagger (repository variable; production has it
#                    off), falling back to API_BASE_URL
# Writes .agent/run/openapi.json, pretty-printed so Grep finds one route or schema per few lines.
# Never fails the job: without the spec the agents fall back to the existing code and the issue.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$(git rev-parse --show-toplevel)" || exit 0
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

ensure_run_dir
target="$AGENT_RUN_DIR/openapi.json"
raw="$AGENT_RUN_DIR/openapi.raw.json"

docs_base="${API_DOCS_URL:-${API_BASE_URL:-}}"

if [[ -z "$docs_base" ]]; then
  echo "Neither API_DOCS_URL nor API_BASE_URL is set: no OpenAPI spec for this run."
  exit 0
fi

if curl -fsS --max-time 30 "${docs_base%/}/docs-json" -o "$raw" &&
  node -e '
    const fs = require("fs");
    const spec = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    if (!spec.paths) throw new Error("not an OpenAPI document");
    fs.writeFileSync(process.argv[2], JSON.stringify(spec, null, 2));
    console.log(`OpenAPI spec saved: ${Object.keys(spec.paths).length} paths.`);
  ' "$raw" "$target"; then
  rm -f "$raw"
else
  rm -f "$raw" "$target"
  echo "::warning title=OpenAPI spec unavailable::${docs_base%/}/docs-json could not be read; agents use the existing code and the issue. Set the API_DOCS_URL repository variable to a backend with Swagger enabled."
fi
exit 0
