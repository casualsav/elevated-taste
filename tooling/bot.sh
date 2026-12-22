#!/usr/bin/env bash
# Runs the Telegram control bot; the taste-bot systemd service starts it.
# systemd starts with a minimal PATH, so node and gh would not resolve without the export.
set -euo pipefail
export PATH="$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:${PATH:-}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO"
[ -f "$HOME/.config/taste/evolve.env" ] && set -a && . "$HOME/.config/taste/evolve.env" && set +a
exec node tooling/control-bot.mjs
