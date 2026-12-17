#!/bin/bash
# Browser-verify repeats 2 and 3 with the same scenarios as repeat 1. 4 Chrome instances in parallel, distinct ports.
OUT="~/Documents/github/접근성 테스트/claude-code-onoff-1216"; cd "$OUT"
i=0
for id in $(cut -f1 tools/tasks.tsv); do for c in off-r2 on-r2 off-r3 on-r3; do i=$((i+1)); echo "$id $c $((9500 + i))"; done; done |
  xargs -P 4 -L 1 bash -c 'timeout 300 node tools/verify.mjs "$0" "$1" "$2" > "verify/logs-$0-$1.txt" 2>&1; echo "verified $0 $1 exit=$?"'
echo VERIFY DONE
