#!/usr/bin/env bash
# pre-public-hygiene.sh — one-pass scan before making the repo public.
# Usage: ./scripts/pre-public-hygiene.sh
# Exit 0 = no CRITICAL hits; exit 1 = review CRITICAL section before publishing.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

RED='\033[0;31m'
YEL='\033[1;33m'
GRN='\033[0;32m'
CYN='\033[0;36m'
DIM='\033[2m'
NC='\033[0m'

CRITICAL=0
WARN=0
INFO=0

section() { echo -e "\n${CYN}━━━ $1 ━━━${NC}"; }
hit_critical() { CRITICAL=$((CRITICAL + 1)); echo -e "${RED}[CRITICAL]${NC} $*"; }
hit_warn()     { WARN=$((WARN + 1));     echo -e "${YEL}[WARN]${NC} $*"; }
hit_info()     { INFO=$((INFO + 1));     echo -e "${DIM}[INFO]${NC} $*"; }

# Files to scan (tracked + common untracked that might get committed)
HYGIENE_SELF="scripts/pre-public-hygiene.sh"
should_skip_file() {
  [[ "${1:-}" == "$HYGIENE_SELF" ]]
}

SCAN_FILES=()
while IFS= read -r f; do
  should_skip_file "$f" && continue
  SCAN_FILES+=("$f")
done < <(git ls-files 2>/dev/null)
for f in .env .env.local .env.production .env.development; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done

scan_pattern() {
  local label="$1"
  local severity="$2"
  local pattern="$3"
  local exclude="${4:-}"

  local hits
  hits=$(printf '%s\n' "${SCAN_FILES[@]}" | sort -u | while read -r file; do
    [[ -f "$file" ]] || continue
    [[ -n "$exclude" ]] && [[ "$file" == *"$exclude"* ]] && continue
    if [[ "$file" =~ \.(png|jpe?g|gif|webp|ico|woff2?)$ ]]; then continue; fi
    grep -nE "$pattern" "$file" 2>/dev/null || true
  done)

  if [[ -n "$hits" ]]; then
    case "$severity" in
      critical) hit_critical "$label" ;;
      info)     hit_info "$label" ;;
      *)        hit_warn "$label" ;;
    esac
    echo "$hits" | head -40
    local count
    count=$(echo "$hits" | wc -l | tr -d ' ')
    [[ "$count" -gt 40 ]] && echo "  … ($count lines total, truncated)"
    echo
  fi
}

echo -e "${CYN}Pre-public hygiene scan${NC} — $(date '+%Y-%m-%d %H:%M')"
echo "Repo: $ROOT"
echo "Branch: $(git branch --show-current 2>/dev/null || echo '?')"

# ─────────────────────────────────────────────────────────────────────────────
section "1. Environment & secret files (tracked)"
# ─────────────────────────────────────────────────────────────────────────────
# Tracked secret *filenames* only (not docs that mention ".env.local")
while IFS= read -r f; do
  case "$f" in
    .env|.env.*|*/.env|*/.env.*) hit_critical "Tracked env file: $f"; echo "  $f" ;;
    *.pem|*.p12|*.pfx|*.keystore) hit_critical "Tracked cert/key: $f"; echo "  $f" ;;
    id_rsa|id_ed25519|id_ecdsa|credentials.json|secrets.json|.npmrc)
      hit_critical "Tracked sensitive file: $f"; echo "  $f" ;;
  esac
done < <(git ls-files 2>/dev/null)
untracked_env=$(find . -maxdepth 2 -name '.env*' ! -path './node_modules/*' 2>/dev/null || true)
if [[ -n "$untracked_env" ]]; then
  hit_info "Untracked env files present (OK if gitignored):"
  echo "$untracked_env"
fi

# ─────────────────────────────────────────────────────────────────────────────
section "2. High-confidence secret patterns"
# ─────────────────────────────────────────────────────────────────────────────
scan_pattern "Private key blocks" critical 'BEGIN (RSA |OPENSSH |EC |DSA )?PRIVATE KEY'
scan_pattern "AWS keys" critical '(AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16})'
scan_pattern "GitHub tokens" critical 'ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}'
scan_pattern "Generic API keys (assigned)" critical '(api[_-]?key|apikey|secret|password|auth[_-]?token)\s*[:=]\s*['\''"]?[a-zA-Z0-9_\-]{12,}'
scan_pattern "Bearer / Basic auth literals" critical '(Bearer|Basic)\s+[A-Za-z0-9_\-\.=]{20,}'
scan_pattern "Stripe / Slack / npm tokens" critical '(sk_live_[A-Za-z0-9]{10,}|sk_test_[A-Za-z0-9]{10,}|xox[baprs]-[A-Za-z0-9-]{10,}|npm_[A-Za-z0-9]{36,})'
scan_pattern "OpenAI-style keys" critical 'sk-[A-Za-z0-9]{20,}'
scan_pattern "JWT-like blobs" critical 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.'

# ─────────────────────────────────────────────────────────────────────────────
section "3. Local machine paths & home directories"
# ─────────────────────────────────────────────────────────────────────────────
scan_pattern "Absolute /Users/… paths" warn '/Users/[a-zA-Z0-9._-]+'
scan_pattern "Windows user paths" warn '[C-Z]:\\Users\\'
scan_pattern "Tilde home paths in config" warn '~/' 

# ─────────────────────────────────────────────────────────────────────────────
section "4. Stale / internal tooling references"
# ─────────────────────────────────────────────────────────────────────────────
scan_pattern "GEMINI / genai (removed from app?)" warn '(GEMINI_API_KEY|@google/genai|genai)'
scan_pattern "localhost / 127.0.0.1 (dev config — OK)" info 'localhost|127\.0\.0\.1'
scan_pattern "Internal Vercel team URLs" warn 'dmos-5811|vercel\.com/dmos'
scan_pattern "Private Obsidian vault paths" warn 'work remote vault|_private/'

# ─────────────────────────────────────────────────────────────────────────────
section "5. Personal contact (expected on portfolio — review only)"
# ─────────────────────────────────────────────────────────────────────────────
scan_pattern "Email addresses (public contact — OK for portfolio)" info '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
# Exclude wiki-link timestamps like 20260108000843
scan_pattern "Phone numbers (US-style)" warn '(^|[^0-9])\(?[2-9][0-9]{2}\)?[-. ][0-9]{3}[-. ][0-9]{4}([^0-9]|$)'

# ─────────────────────────────────────────────────────────────────────────────
section "6. Git history — secret pickaxe (last 500 commits)"
# ─────────────────────────────────────────────────────────────────────────────
if git rev-parse HEAD >/dev/null 2>&1; then
  history_hits=$(git log -500 -p --all -- . ":(exclude)$HYGIENE_SELF" 2>/dev/null \
    | grep -E '(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk_live_|sk_test_[A-Za-z0-9]{10,}|BEGIN OPENSSH PRIVATE KEY|GEMINI_API_KEY=[a-zA-Z0-9_\-]{8,})' \
    | grep -vE 'your-key-here|your-api-key-here|scan_pattern|grep -E' \
    | head -20 || true)
  if [[ -n "$history_hits" ]]; then
    hit_critical "Possible secrets in git history (consider BFG/filter-repo)"
    echo "$history_hits"
  else
    hit_info "No high-confidence secret patterns in recent history diff"
  fi

  section "6b. Git author emails (visible when public)"
  git log --format='%ae' | sort -u | while read -r email; do
    case "$email" in
      *@users.noreply.github.com) hit_info "noreply GitHub email: $email" ;;
      *@Mac.*|*local*) hit_warn "Machine-local email in history: $email" ;;
      *) hit_info "Author email: $email" ;;
    esac
  done
else
  hit_warn "Not a git repo — skipping history scan"
fi

# ─────────────────────────────────────────────────────────────────────────────
section "7. Optional external scanners"
# ─────────────────────────────────────────────────────────────────────────────
if command -v gitleaks >/dev/null 2>&1; then
  echo "Running gitleaks…"
  gitleaks detect --source "$ROOT" --no-banner -v 2>&1 | head -50 || hit_critical "gitleaks reported findings (see above)"
else
  hit_info "Install gitleaks for deeper scan: brew install gitleaks"
fi

if command -v trufflehog >/dev/null 2>&1; then
  echo "Running trufflehog git…"
  trufflehog git file://"$ROOT" --only-verified 2>&1 | head -30 || true
else
  hit_info "Install trufflehog for verified secrets: brew install trufflesecurity/trufflehog/trufflehog"
fi

# ─────────────────────────────────────────────────────────────────────────────
section "8. Repo hygiene checklist"
# ─────────────────────────────────────────────────────────────────────────────
[[ -f .gitignore ]] && hit_info ".gitignore present" || hit_warn "Missing .gitignore"
grep -q '\.env' .gitignore 2>/dev/null && hit_info ".env* gitignored" || hit_warn "Add .env* to .gitignore"
grep -q 'node_modules' .gitignore 2>/dev/null && hit_info "node_modules gitignored" || hit_warn "Add node_modules to .gitignore"
grep -q '\.vercel' .gitignore 2>/dev/null && hit_info ".vercel gitignored" || hit_warn "Add .vercel to .gitignore"

if git ls-files node_modules 2>/dev/null | grep -q .; then
  hit_critical "node_modules is tracked — remove before publishing"
fi
if git ls-files .vercel 2>/dev/null | grep -q .; then
  hit_warn ".vercel directory tracked"
fi

large=$(git ls-files -z 2>/dev/null | xargs -0 -I{} sh -c 'test -f "{}" && wc -c < "{}" | awk -v f="{}" "{if(\$1>500000) print \$1, f}"' 2>/dev/null | sort -rn | head -5)
if [[ -n "$large" ]]; then
  hit_warn "Files >500KB tracked:"
  echo "$large"
fi

remote=$(git remote get-url origin 2>/dev/null || echo "none")
hit_info "origin: $remote"

# ─────────────────────────────────────────────────────────────────────────────
section "9. Internal vault/ folder (should not be tracked)"
# ─────────────────────────────────────────────────────────────────────────────
if git ls-files vault 2>/dev/null | grep -q .; then
  hit_warn "vault/ is still tracked — git rm -r vault && add vault/ to .gitignore"
elif [[ -d vault ]]; then
  hit_info "vault/ exists locally but is gitignored (OK)"
else
  hit_info "No vault/ directory"
fi

# ─────────────────────────────────────────────────────────────────────────────
section "SUMMARY"
# ─────────────────────────────────────────────────────────────────────────────
echo -e "  ${RED}CRITICAL:${NC} $CRITICAL   ${YEL}WARN:${NC} $WARN   ${DIM}INFO:${NC} $INFO"
echo
if [[ $CRITICAL -gt 0 ]]; then
  echo -e "${RED}Do not publish until CRITICAL items are resolved.${NC}"
  exit 1
elif [[ $WARN -gt 0 ]]; then
  echo -e "${YEL}No secrets detected, but review WARN items (paths, stale docs, history emails).${NC}"
  exit 0
else
  echo -e "${GRN}Looks clean for a public portfolio repo.${NC}"
  exit 0
fi
