#!/bin/bash
# usage: set-mode.sh on|off  -- toggles through the installed skill in its own Claude Code session
OUT="~/Documents/github/접근성 테스트/claude-code-onoff-1216"
SP=<임시폴더>/wd
wd="$SP/toggle-$(openssl rand -hex 3)"; mkdir -p "$wd"; cd "$wd"
claude -p "/kwcag-dev:kwcag-dev $1" --model claude-opus-5-5 --strict-mcp-config --add-dir ~/.kwcag-dev --output-format stream-json --verbose \
  --allowedTools "Read" "Write" "Bash(mkdir:*)" "Bash(mv:*)" "Bash(printf:*)" "Bash(echo:*)" "Bash(cat:*)" "Bash(mktemp:*)" \
  > "$OUT/logs/toggle-$1-$(date +%H%M%S).jsonl" 2>&1 < /dev/null
echo "mode file now: $(cat ~/.kwcag-dev/mode)"
