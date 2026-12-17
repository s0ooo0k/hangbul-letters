#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -R dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$(cd - >/dev/null && git config user.name || echo deploy)" -c user.email="$(cd - >/dev/null && git config user.email || echo deploy@localhost)" commit -qm "deploy $(date +%Y-%m-%dT%H:%M)"
git push -f "$REMOTE" gh-pages
rm -rf "$TMP"
