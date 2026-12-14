#!/usr/bin/env bash

# Vercel skips a deployment only when this exits 0. Any missing Git object or
# comparison error must fall through to a build instead of failing deployment.
root="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 1
previous_sha="${VERCEL_GIT_PREVIOUS_SHA:-}"

if [ -z "$previous_sha" ] || ! git -C "$root" cat-file -e "${previous_sha}^{commit}" 2>/dev/null; then
  echo "Previous deployment commit is unavailable; continuing with build."
  exit 1
fi

if git -C "$root" diff --quiet "$previous_sha" HEAD -- "$@"; then
  echo "No relevant files changed; skipping deployment."
  exit 0
fi

echo "Relevant files changed or Git comparison failed; continuing with build."
exit 1
