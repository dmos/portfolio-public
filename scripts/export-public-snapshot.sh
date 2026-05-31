#!/usr/bin/env bash
# export-public-snapshot.sh — create a fresh git tree for a public showcase repo.
#
# Usage:
#   ./scripts/export-public-snapshot.sh [output-dir]
#
# Default output: ../portfolio-public (sibling of this repo)
#
# After export:
#   1. cd to output dir, review files
#   2. cp README.public.md README.md  (or merge manually)
#   3. git init && git add -A && git commit -m "Portfolio + blog source snapshot"
#   4. gh repo create dmos/portfolio-public --public --source=. --remote=origin --push
#      (or push to any new empty public repo)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$(dirname "$ROOT")/portfolio-public}"
SNAPSHOT_DATE="$(date +%Y-%m-%d)"

echo "Exporting public snapshot → $OUT"
echo "Snapshot date: $SNAPSHOT_DATE"
echo

rm -rf "$OUT"
mkdir -p "$OUT"

rsync -a \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'dist/' \
  --exclude 'dist-ssr/' \
  --exclude '.vercel/' \
  --exclude 'vault/' \
  --exclude 'publishing/dist/' \
  --exclude 'publishing/.astro/' \
  --exclude '.DS_Store' \
  --exclude '*.local' \
  --exclude '.env' \
  --exclude '.env.*' \
  "$ROOT/" "$OUT/"

# Public README: replace private-repo deployment narrative
if [[ -f "$ROOT/scripts/README.public.md" ]]; then
  cp "$ROOT/scripts/README.public.md" "$OUT/README.md"
  echo "Applied scripts/README.public.md"
fi

# Drop internal-only agent prompt if present (optional hygiene)
rm -f "$OUT/publishing/CLOUD_AGENT_PROMPT.md"

cat <<EOF

Done. Next steps:

  cd "$OUT"
  ./scripts/pre-public-hygiene.sh
  git init
  git add -A
  git commit -m "Portfolio and blog source snapshot ($SNAPSHOT_DATE)"

Create a new public repo (example):

  gh repo create dmos/portfolio-public --public --description "Source for alexzeh.com — curated snapshot" \\
    --source=. --remote=origin --push

Keep dmos/portfolio private. Point Vercel at the private repo only.
Link the public repo from your site README or LinkedIn if you want.

EOF
