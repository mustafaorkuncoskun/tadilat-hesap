#!/bin/sh
# dist klasörünü gh-pages dalına tek commit olarak gönderir; GitHub Pages bu daldan yayınlar.
set -e
cd dist
touch .nojekyll
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -q -f "$(git -C .. remote get-url origin)" gh-pages
rm -rf .git
