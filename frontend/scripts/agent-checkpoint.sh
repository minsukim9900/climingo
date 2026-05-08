#!/usr/bin/env bash

set -euo pipefail

command="create"
message=""

if [ "${1:-}" = "--" ]; then
  shift
fi

usage() {
  printf 'Usage:\n'
  printf '  pnpm checkpoint -- [message]\n'
  printf '  pnpm checkpoint -- create [message]\n'
  printf '  pnpm checkpoint -- list\n'
  printf '  pnpm checkpoint -- show [stash]\n'
  printf '  pnpm checkpoint -- apply [stash]\n'
}

if [ "$#" -gt 0 ]; then
  case "$1" in
    create)
      command="create"
      shift
      ;;
    list|show|apply)
      command="$1"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      command="create"
      ;;
  esac
fi

if [ "$#" -gt 0 ]; then
  message="$*"
fi

repo_root="$(git rev-parse --show-toplevel)"

cd "$repo_root"

case "$command" in
  list)
    git stash list --grep='frontend checkpoint:'
    exit 0
    ;;
  show)
    git stash show --stat "${message:-stash@{0}}"
    exit 0
    ;;
  apply)
    git stash apply "${message:-stash@{0}}"
    exit 0
    ;;
esac

mapfile -t changed_paths < <(
  {
    git diff --name-only --diff-filter=ACMR -- frontend
    git diff --cached --name-only --diff-filter=ACMR -- frontend
    git ls-files --others --exclude-standard -- frontend
  } | sort -u
)

if [ "${#changed_paths[@]}" -eq 0 ]; then
  printf 'No frontend changes to checkpoint.\n'
  exit 0
fi

if printf '%s\n' "${changed_paths[@]}" | grep -Eq '(^|/)(\.env|\.env\..*|credentials\.json|.*secret.*|.*private.*)$'; then
  printf 'Refusing checkpoint: frontend changes look like secrets or local credentials.\n' >&2
  exit 1
fi

if [ -z "$message" ]; then
  branch="$(git branch --show-current)"
  timestamp="$(date '+%Y-%m-%d %H:%M:%S')"
  message="frontend checkpoint: ${branch:-detached} ${timestamp}"
fi

printf '\n== Frontend Checkpoint ==\n'
git stash push -u -m "$message" -- frontend

printf '\nCheckpoint saved. Inspect with `pnpm checkpoint -- list`; restore with `pnpm checkpoint -- apply stash@{0}`.\n'
