#!/bin/sh
# Rebuild the site's copy of Sveltia CMS in public/admin/cms/, with the change in
# cms/search-bulk-delete.patch: checkboxes, Select All and Delete on search results.
#
#   sh scripts/build-cms.sh 5.27.1
#
# To update the editor, give a newer version from https://github.com/sveltia/sveltia-cms/releases.
# If the patch no longer applies, this stops and leaves the current copy alone.
set -eu
version=${1:?Give a Sveltia CMS version, such as 5.27.1}
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

curl -fsSL "https://github.com/sveltia/sveltia-cms/archive/refs/tags/v$version.tar.gz" | tar xz -C "$work" --strip-components=1
cd "$work"
git init -q
git apply --verbose "$root/cms/search-bulk-delete.patch"
npx -y pnpm@11 install --frozen-lockfile
npx -y pnpm@11 build

out="$root/public/admin/cms"
rm -rf "$out"
mkdir -p "$out"
cp -R package/dist/sveltia-cms.js package/dist/chunks LICENSE.txt "$out/"
find "$out" -name '*.map' -delete
find "$out" -name '*.js' -exec sed -i.bak '/^\/\/# sourceMappingURL=/d' {} +
find "$out" -name '*.bak' -delete
echo "$version" > "$out/VERSION"
echo "Built Sveltia CMS $version into public/admin/cms/"
