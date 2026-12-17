#!/usr/bin/env bash
# Build the t3-nvim frontend: T3 Code's web app at the tag in frontend/T3_VERSION,
# with frontend/patches applied, in frontend/t3code. Then choose the printed folder
# in the desktop app's View > Use Custom Frontend…; it reloads on each rebuild.
#
# A checkout that already has the patches is only rebuilt. One the script made
# for older patches is recreated. Anything else (uncommitted edits, commits not
# in frontend/patches) stops the script, so local work is never dropped.

set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
version=$(<"$repo/frontend/T3_VERSION")
dir="$repo/frontend/t3code"
applied_file="$dir/.git/t3-nvim-applied"
patches=("$repo"/frontend/patches/*.patch)

patch_ids() { git patch-id --stable | cut -d' ' -f1; }

if [[ ! -d $dir/.git ]]; then
  git clone --quiet --depth 1 --branch "$version" https://github.com/pingdotgg/t3code.git "$dir"
elif ! git -C "$dir" rev-parse --quiet --verify "refs/tags/$version" >/dev/null; then
  git -C "$dir" fetch --quiet --depth 1 origin tag "$version"
fi

want=$(cat "${patches[@]}" | patch_ids)
have=""
if git -C "$dir" merge-base --is-ancestor "$version" HEAD 2>/dev/null; then
  have=$(git -C "$dir" format-patch --stdout "$version..HEAD" | patch_ids)
fi

if [[ $have != "$want" ]]; then
  if [[ -n $(git -C "$dir" status --porcelain) ]]; then
    echo "frontend/t3code has uncommitted changes. Commit them and run scripts/export-frontend-patch.sh, or move them aside." >&2
    exit 1
  fi
  head=$(git -C "$dir" rev-parse HEAD)
  if [[ $head != "$(cat "$applied_file" 2>/dev/null)" && $head != "$(git -C "$dir" rev-parse "$version^{commit}")" ]]; then
    echo "frontend/t3code has commits that frontend/patches lacks. Run scripts/export-frontend-patch.sh, or move them aside." >&2
    exit 1
  fi
  git -C "$dir" checkout --quiet -B t3-nvim "$version"
  git -C "$dir" -c user.name=t3-nvim -c user.email=t3-nvim@users.noreply.github.com \
    am --quiet --no-verify "${patches[@]}"
fi
git -C "$dir" rev-parse HEAD >"$applied_file"

# T3 Code pins its Node and pnpm versions; mise supplies them without changing the system ones.
node_version=$(sed -n 's/.*"node": "\([0-9.]*\)".*/\1/p' "$dir/package.json" | head -n 1)
pnpm_version=$(sed -n 's/.*"packageManager": "pnpm@\([0-9.]*\)".*/\1/p' "$dir/package.json")
run=()
if command -v mise >/dev/null; then
  run=(mise exec "node@$node_version" "pnpm@$pnpm_version" --)
elif [[ $(node -v 2>/dev/null) != "v$node_version" || $(pnpm -v 2>/dev/null) != "$pnpm_version" ]]; then
  echo "Building needs mise, or Node $node_version and pnpm $pnpm_version on PATH." >&2
  exit 1
fi

(cd "$dir" && ${run[@]+"${run[@]}"} pnpm install --frozen-lockfile)
(cd "$dir/apps/web" && ${run[@]+"${run[@]}"} pnpm exec vp build)
echo "Built $dir/apps/web/dist"
