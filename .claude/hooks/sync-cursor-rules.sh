#!/bin/bash
# Claude Code loads rules only from real .md files, so mirror the always-on Cursor
# guidelines into .claude/rules/cursor/. That folder is generated; edit .cursor/ instead.
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
target="$root/.claude/rules/cursor"
mkdir -p "$target"

expected=" icr-lore.md "
sync_file() {
  cmp -s "$1" "$target/$2" || cp "$1" "$target/$2"
}

sync_file "$root/.cursor/icr.mdx" icr-lore.md
for rule in "$root"/.cursor/rules/*.mdc; do
  grep -q '^alwaysApply: true' "$rule" || continue
  name="$(basename "$rule" .mdc).md"
  sync_file "$rule" "$name"
  expected+="$name "
done

# Drop mirrors of rules that were removed or are no longer always-on.
for mirror in "$target"/*.md; do
  [[ "$expected" == *" $(basename "$mirror") "* ]] || rm -- "$mirror"
done
