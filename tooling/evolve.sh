#!/usr/bin/env bash
# One evolve pass on this box, started by the control bot's /run. Distillation uses the box's
# `claude` login, so the subscription and not a paid API key.
# systemd starts with a minimal PATH, so claude, gh and node would not resolve without the export.
set -euo pipefail

export PATH="$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:${PATH:-}"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO"

# Optional: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, CLAUDE_BIN, DISTILL_MODEL. Keep it chmod 600.
[ -f "$HOME/.config/taste/evolve.env" ] && set -a && . "$HOME/.config/taste/evolve.env" && set +a

mkdir -p "$REPO/.cache"
LOG="$REPO/.cache/evolve-$(date +%F).log"
{
  echo "=== evolve run $(date -Iseconds) ==="
  node tooling/evolve.mjs
  echo "=== done $(date -Iseconds) ==="
} >>"$LOG" 2>&1
