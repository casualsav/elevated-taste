#!/usr/bin/env bash
# Captures, distills and validates one site, then prints the files to commit. Pushes nothing.
#   bash tooling/ingest.sh <url> <slug> <production|expressive> [--settle 6000]
# The slug's entry must already be in corpus/<corpus>/sources.json: its tags are a judgment call.
set -euo pipefail
cd "$(dirname "$0")/.."

url=${1:?usage: ingest.sh <url> <slug> <corpus> [--settle ms]}
slug=${2:?missing slug}
corpus=${3:?missing corpus (production|expressive)}
shift 3
settle=6000
[ "${1:-}" = "--settle" ] && settle=$2

grep -q "\"slug\": \"$slug\"" "corpus/$corpus/sources.json" \
  || { echo "✗ add the $slug entry to corpus/$corpus/sources.json first (see tooling/distill-prompt.md vocabulary)"; exit 1; }

node tooling/capture.mjs --url "$url" --slug "$slug" --corpus "$corpus" --settle "$settle"
# A real desktop capture is never tiny; a bot wall is.
size=$(stat -c%s "corpus/$corpus/screenshots/$slug/desktop.png")
[ "$size" -gt 200000 ] || { echo "✗ desktop.png is only ${size}B — likely a bot wall/blank; inspect it and retry with a realistic UA"; exit 1; }

node tooling/distill.mjs --slug "$slug" --corpus "$corpus" --url "$url"
npm run validate
npm run index:build

echo
echo "✓ $slug ingested. Review the distilled exemplar, then commit + push:"
git status --short -- corpus/ | sed 's/^/    /'
