#!/usr/bin/env bash
# Runs the Telegram control bot detached on a box without systemd (e.g. a container).
#   bash tooling/daemons.sh start|stop|status
# It does not survive a container restart: run `start` again or add it to the entrypoint.
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
mkdir -p "$REPO/.cache"
up() { pgrep -f control-bot.mjs >/dev/null 2>&1; }
case "${1:-status}" in
  start)
    if up; then echo "bot: already running"; else
      setsid bash -c "exec bash '$REPO/tooling/bot.sh'" >"$REPO/.cache/bot.log" 2>&1 </dev/null & disown 2>/dev/null || true
      echo "bot: started"
    fi
    ;;
  stop) pkill -f control-bot.mjs 2>/dev/null || true; echo "stopped";;
  status) if up; then echo "bot: up"; else echo "bot: down"; fi;;
  *) echo "usage: daemons.sh start|stop|status"; exit 1;;
esac
