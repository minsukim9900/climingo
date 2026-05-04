#!/usr/bin/env bash

set -euo pipefail

full_verify=0

for arg in "$@"; do
  case "$arg" in
    --full)
      full_verify=1
      ;;
    *)
      printf 'Unknown option: %s\n' "$arg" >&2
      printf 'Usage: pnpm verify:changes -- [--full]\n' >&2
      exit 2
      ;;
  esac
done

repo_root="$(git rev-parse --show-toplevel)"
frontend_dir="$repo_root/frontend"

cd "$repo_root"

printf '\n== Frontend Worktree ==\n'
git status --short -- frontend

printf '\n== Frontend Diff Summary ==\n'
git diff --stat -- frontend
git diff --cached --stat -- frontend

if git diff --cached --name-only -- frontend | grep -Eq '(^|/)(\.env|\.env\..*|credentials\.json|.*secret.*|.*private.*)$'; then
  printf '\nRefusing verification: staged frontend files look like secrets or local credentials.\n' >&2
  exit 1
fi

mapfile -t changed_files < <(
  {
    git diff --name-only --diff-filter=ACMR -- frontend
    git diff --cached --name-only --diff-filter=ACMR -- frontend
    git ls-files --others --exclude-standard -- frontend
  } | sed 's#^frontend/##' | sort -u
)

cd "$frontend_dir"

printf '\n== Frontend Verification ==\n'
pnpm lint
pnpm typecheck

format_files=()
for file in "${changed_files[@]}"; do
  if [[ -f "$file" && "$file" =~ \.(css|js|jsx|json|md|mjs|ts|tsx)$ ]]; then
    format_files+=("$file")
  fi
done

if [ "${#format_files[@]}" -gt 0 ]; then
  pnpm prettier --check "${format_files[@]}"
else
  printf 'Skipped Prettier: no changed frontend files require formatting.\n'
fi

if [ "$full_verify" -eq 1 ]; then
  printf '\n== Frontend Build ==\n'
  pnpm build
fi

printf '\nFrontend verification completed. Review git diff -- frontend before committing.\n'
