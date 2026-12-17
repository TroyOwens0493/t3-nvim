#!/usr/bin/env bash
# Build the theme and publish it to T3 Code as "tokyonight-moon".
#
# T3 Code watches its themes directory and retints connected clients when a
# file there changes, so the copy is atomic: a half-written file would read as
# invalid. Publishing does not switch themes; select it once with
# `t3_theme_set` (themeId "tokyonight-moon") or in Settings > Appearance.

set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
themes_dir="${T3CODE_HOME:-$HOME/.t3}/userdata/themes"
target="$themes_dir/tokyonight-moon.json"

node "$repo/build.mjs"

mkdir -p "$themes_dir"
tmp=$(mktemp "$target.XXXXXX")
trap 'rm -f "$tmp"' EXIT
cp "$repo/dist/tokyonight-moon.theme.json" "$tmp"
chmod 600 "$tmp"
mv "$tmp" "$target"
echo "published $target"
