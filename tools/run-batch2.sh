#!/bin/bash
# Second batch: n20-n23. OFF batch then ON batch, never concurrently. Mode toggles in separate sessions.
OUT="~/Documents/github/접근성 테스트/claude-code-onoff-1216"; cd "$OUT"
echo "$(date '+%F %T') batch2 시작 전 mode=$(cat ~/.kwcag-dev/mode)" >> logs/mode-history.txt
bash tools/set-mode.sh off; echo "$(date '+%F %T') $(cat ~/.kwcag-dev/mode) (toggle via skill)" >> logs/mode-history.txt
[ "$(cat ~/.kwcag-dev/mode)" = off ] || { echo "toggle off failed"; exit 1; }
for id in n20 n21 n22 n23; do bash tools/run-task.sh $id off & done; wait
bash tools/set-mode.sh on; echo "$(date '+%F %T') $(cat ~/.kwcag-dev/mode) (toggle via skill)" >> logs/mode-history.txt
[ "$(cat ~/.kwcag-dev/mode)" = on ] || { echo "toggle on failed"; exit 1; }
for id in n20 n21 n22 n23; do bash tools/run-task.sh $id on & done; wait
echo "$(date '+%F %T') batch2 종료 시 mode=$(cat ~/.kwcag-dev/mode) (실험 전 값 on)" >> logs/mode-history.txt
echo BATCH2 DONE
