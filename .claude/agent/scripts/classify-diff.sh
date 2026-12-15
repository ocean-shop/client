#!/usr/bin/env bash
# Decides which conditional reviewers must run, from paths and added or removed lines of the branch diff.
# Removed lines count too: dropping an auth check, an input clamp or an encodeURIComponent is a
# security change.
#
# Usage: classify-diff.sh
# Output:
#   SECURITY_REVIEW=true|false
#   VISUAL_REVIEW=true|false
#   SCREENSHOTS=<number of screenshots from the last CI gate>
#   followed by the reasons, one per line.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$(git rev-parse --show-toplevel)" || exit 1
# shellcheck source=lib.sh
source "$SCRIPT_DIR/lib.sh"

# Added or removed lines that make a change security-relevant even outside the security paths.
SECURITY_CODE_PATTERN='dangerouslySetInnerHTML|innerHTML|"use server"|process\.env|NEXT_PUBLIC_|cookies\(\)|authFetch|getAuthUser|requireAuthUser|access_token|refresh_token|Authorization|Bearer|localStorage|sessionStorage|document\.cookie|postMessage|BroadcastChannel|window\.open|target="_blank"|redirect\(|encodeURIComponent|clamp|eval\(|new Function|remotePatterns|http://|https://'

security_reasons=()
visual_reasons=()

is_security_path() {
  case "$1" in
    proxy.ts | next.config.ts | package.json | package-lock.json) return 0 ;;
    app/shared/auth/* | app/core/providers/auth-user-provider/*) return 0 ;;
    app/core/api/* | app/core/local-storage/* | app/core/images/*) return 0 ;;
    "app/(pages)/login/"* | "app/(pages)/checkout/"* | app/shared/orders/*) return 0 ;;
    app/ui/json-ld/* | app/shared/seo/helpers/escape-html*) return 0 ;;
    # Server actions are the trust boundary: every argument comes from the browser.
    */actions/*) return 0 ;;
    # Route handlers and the sitemap read env and request data directly.
    */route.ts | */route.tsx) return 0 ;;
  esac
  return 1
}

# What the user sees: components, their copy and class names, global styles, shared UI, the layout
# chrome, the icon font and the e2e scenarios.
is_visual_path() {
  local file="$1"
  case "$file" in
    *.test.ts | *.test.tsx) return 1 ;;
    */actions/* | */api/* | */types/*) return 1 ;;
    app/globals.css | "$ICON_FONT_PATH") return 0 ;;
    app/*.tsx) return 0 ;;
    app/*/constants/*.constants.ts) return 0 ;;
    e2e/specs/*) return 0 ;;
  esac
  return 1
}

merge_base="$(git merge-base "$AGENT_BASE_REF" HEAD 2>/dev/null || echo "$AGENT_BASE_REF")"

# The file's diff against the merge base, working tree included. An untracked file counts as all added;
# a deleted file shows up as all removed.
file_diff() {
  local file="$1"
  git diff -U0 "$merge_base" -- "$file" 2>/dev/null
  if [[ -f "$file" ]] && ! git ls-files --error-unmatch -- "$file" >/dev/null 2>&1; then
    sed 's/^/+/' "$file"
  fi
}

# Comma-separated security patterns found on the diff lines (stdin) that start with the given sign: + or -.
security_matches() {
  local sign="$1"
  grep -E "^[$sign]" | grep -vE '^(\+\+\+|---) (a/|b/|/dev/null)' |
    grep -oiE "$SECURITY_CODE_PATTERN" | sort -u | paste -sd, -
}

while read -r file; do
  [[ -z "$file" ]] && continue
  if is_security_path "$file"; then
    security_reasons+=("security: path \`$file\`")
  elif [[ "$file" == app/*.ts || "$file" == app/*.tsx ]] && [[ "$file" != *.test.ts && "$file" != *.test.tsx ]]; then
    diff="$(file_diff "$file")"
    added="$(security_matches '+' <<<"$diff")"
    removed="$(security_matches '-' <<<"$diff")"
    changes=()
    [[ -n "$added" ]] && changes+=("adds $added")
    [[ -n "$removed" ]] && changes+=("removes $removed")
    if [[ ${#changes[@]} -gt 0 ]]; then
      security_reasons+=("security: \`$file\` $(printf '%s; ' "${changes[@]}" | sed 's/; $//')")
    fi
  fi
  if is_visual_path "$file"; then
    visual_reasons+=("visual: path \`$file\`")
  fi
done <<<"$(all_changed_files)"

screenshots=0
if [[ -d "$AGENT_SCREENSHOTS_DIR" ]]; then
  screenshots="$(find "$AGENT_SCREENSHOTS_DIR" -name '*.png' | wc -l | tr -d ' ')"
fi

echo "SECURITY_REVIEW=$([[ ${#security_reasons[@]} -gt 0 ]] && echo true || echo false)"
echo "VISUAL_REVIEW=$([[ ${#visual_reasons[@]} -gt 0 ]] && echo true || echo false)"
echo "SCREENSHOTS=$screenshots"
printf '%s\n' "${security_reasons[@]}" "${visual_reasons[@]}" | sed '/^$/d'
