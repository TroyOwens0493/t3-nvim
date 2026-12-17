#!/usr/bin/env bash
# Save the commits in frontend/t3code (on top of the tag in frontend/T3_VERSION)
# as frontend/patches, so other machines build the same frontend.

set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
version=$(<"$repo/frontend/T3_VERSION")
dir="$repo/frontend/t3code"

if [[ -n $(git -C "$dir" status --porcelain) ]]; then
  echo "Commit your changes in frontend/t3code first." >&2
  exit 1
fi

rm -f "$repo"/frontend/patches/*.patch
git -C "$dir" format-patch --quiet --no-signature -o "$repo/frontend/patches" "$version..HEAD"
git -C "$dir" rev-parse HEAD >"$dir/.git/t3-nvim-applied"
ls "$repo"/frontend/patches
