#!/bin/bash
# Repeats 2 and 3 of all 26 tasks. Per repeat: OFF toggle -> all OFF runs -> ON toggle -> all ON runs.
# ON and OFF never overlap; mode toggles run in their own sessions. Repeat 1 = the existing runs/<id>/off|on.
OUT="~/Documents/github/접근성 테스트/claude-code-onoff-1216"; cd "$OUT"
IDS=$(cut -f1 tools/tasks.tsv)
P=13
echo "$(date '+%F %T') reps 시작 전 mode=$(cat ~/.kwcag-dev/mode)" >> logs/mode-history.txt
for rep in 2 3; do
  bash tools/set-mode.sh off; echo "$(date '+%F %T') $(cat ~/.kwcag-dev/mode) (toggle via skill, rep$rep)" >> logs/mode-history.txt
  [ "$(cat ~/.kwcag-dev/mode)" = off ] || { echo "toggle off failed"; exit 1; }
  printf '%s\n' $IDS | xargs -P $P -I{} bash tools/run-task.sh {} off-r$rep
  bash tools/set-mode.sh on; echo "$(date '+%F %T') $(cat ~/.kwcag-dev/mode) (toggle via skill, rep$rep)" >> logs/mode-history.txt
  [ "$(cat ~/.kwcag-dev/mode)" = on ] || { echo "toggle on failed"; exit 1; }
  printf '%s\n' $IDS | xargs -P $P -I{} bash tools/run-task.sh {} on-r$rep
  echo "$(date '+%F %T') rep$rep done mode=$(cat ~/.kwcag-dev/mode)" >> logs/mode-history.txt
done
echo "$(date '+%F %T') reps 종료 시 mode=$(cat ~/.kwcag-dev/mode) (실험 전 값 on)" >> logs/mode-history.txt
echo REPS DONE
