#!/bin/bash
# Adapts Claude Code's PreToolUse payload to the shared Cursor guard, which owns the rules.
# Exit code 2 blocks the command, so any failure here fails closed.
set -euo pipefail
trap 'echo "Database wipe guard failed to run; command blocked." >&2; exit 2' ERR

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
guard="$root/.cursor/hooks/block-dev-db-wipe.sh"

payload=$(jq -c '{command: (.tool_input.command // "")}')
result=$(printf '%s' "$payload" | "$guard")
permission=$(printf '%s' "$result" | jq -r '.permission')

case "$permission" in
  allow) exit 0 ;;
  deny)
    printf '%s' "$result" | jq -r '.user_message, .agent_message' >&2
    exit 2
    ;;
  *) false ;;
esac
