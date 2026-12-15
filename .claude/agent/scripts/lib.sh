#!/usr/bin/env bash
# Shared helpers for the agent pipeline scripts. Source this file, don't execute it.

AGENT_RUN_DIR="${AGENT_RUN_DIR:-.agent/run}"
AGENT_BASE_REF="${AGENT_BASE_REF:-origin/develop}"
AGENT_BASE_BRANCH="${AGENT_BASE_BRANCH:-develop}"
AGENT_SCREENSHOTS_DIR="$AGENT_RUN_DIR/screenshots"

LABEL_TRIGGER="agent"
LABEL_IN_PROGRESS="agent:in-progress"
LABEL_DONE="agent:done"
LABEL_BLOCKED="agent:blocked"

AGENT_BRANCH_PREFIX="claude/issue-"

# The only generated file the pipeline may change, and only through the CI gate (`npm run icons:subset`).
ICON_FONT_PATH="app/core/fonts/material-symbols-outlined.woff2"

ensure_run_dir() {
  mkdir -p "$AGENT_RUN_DIR"
}

# Every file this branch touches: committed since the merge base, staged, unstaged and untracked.
all_changed_files() {
  {
    git diff --name-only "$AGENT_BASE_REF"...HEAD 2>/dev/null || true
    git diff --name-only --cached
    git diff --name-only
    git ls-files --others --exclude-standard
  } | sed '/^$/d' | sort -u
}

# Changes made after the last checkpoint (`git add -A`): unstaged and untracked files.
# The pipeline stages accepted work, so this is exactly what the last agent changed.
unstaged_files() {
  {
    git diff --name-only
    git ls-files --others --exclude-standard
  } | sed '/^$/d' | sort -u
}

range_files() {
  git diff --name-only "$1"
}

# Files owned by qa: Vitest unit tests, the shared unit-test fixtures and helpers,
# Playwright specs and their API mocks.
is_test_file() {
  case "$1" in
    test/setup.ts) return 1 ;;
    *.test.ts | *.test.tsx | test/* | e2e/specs/* | e2e/mocks/*) return 0 ;;
  esac
  return 1
}

# Paths no agent may change during an unattended run: secrets, CI, the pipeline itself, dependencies,
# every config that could weaken a check (coverage thresholds, lint rules, test setup, the e2e guard
# rails, the test proxy switch) and generated files.
is_forbidden_path() {
  local file="$1"
  case "$file" in
    "$ICON_FONT_PATH") return 1 ;;
    .env | .env.*) return 0 ;;
    .github/* | .claude/* | .gitattributes | .gitignore | AGENTS.md) return 0 ;;
    package.json | package-lock.json) return 0 ;;
    next.config.ts | tsconfig*.json | eslint.config.mjs | postcss.config.mjs | vitest.config.mts) return 0 ;;
    .prettierrc | .prettierignore | .editorconfig | next-env.d.ts | *.tsbuildinfo) return 0 ;;
    playwright.config.ts | e2e/fixtures/* | e2e/constants/* | e2e/types/* | test/setup.ts) return 0 ;;
    scripts/* | certificates/* | app/core/fonts/*) return 0 ;;
    .next/* | .next-e2e/* | out/* | build/* | coverage/* | node_modules/*) return 0 ;;
    test-results/* | playwright-report/* | blob-report/* | .idea/* | .cursor/*) return 0 ;;
  esac
  return 1
}

# Prints a JSON field of a file, or nothing when the file or field is missing.
json_field() {
  local file="$1" field="$2"
  node -e '
    try {
      const data = require(require("path").resolve(process.argv[1]));
      const value = data[process.argv[2]];
      if (value !== undefined && value !== null) process.stdout.write(String(value));
    } catch {}
  ' "$file" "$field"
}
