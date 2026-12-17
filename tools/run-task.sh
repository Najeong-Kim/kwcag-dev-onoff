#!/bin/bash
# usage: run-task.sh <caseid> <cond-label>   (cond-label is recorded only outside the session)
set -u
OUT="~/Documents/github/접근성 테스트/claude-code-onoff-1216"
SP=<임시폴더>/wd
id="$1"; cond="$2"
prompt=$(awk -F'\t' -v k="$id" '$1==k{print $2}' "$OUT/tools/tasks.tsv")
[ -z "$prompt" ] && { echo "no task $id"; exit 1; }
wd="$SP/$(openssl rand -hex 4)"; mkdir -p "$wd"
dest="$OUT/runs/$id/$cond"; mkdir -p "$dest"
printf '%s\t%s\t%s\t%s\t%s\n' "$id" "$cond" "$wd" "$(date '+%F %T')" "$(cat ~/.kwcag-dev/mode)" >> "$OUT/logs/runs.tsv"
cd "$wd"
claude -p "$prompt" --model claude-opus-5-5 --strict-mcp-config --add-dir ~/.kwcag-dev \
  --output-format stream-json --verbose \
  --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "Skill" "Bash(curl -sSfL:*)" "Bash(cat:*)" "Bash(ls:*)" "Bash(mkdir:*)" \
  > "$OUT/logs/$id-$cond.jsonl" 2> "$OUT/logs/$id-$cond.err" < /dev/null
echo "exit=$?" >> "$OUT/logs/$id-$cond.err"
cp -R "$wd"/. "$dest"/
hex=$(basename "$wd")
for sp in <임시폴더>; do [ -d "$sp" ] && cp -R "$sp"/. "$dest"/ && echo "collected session scratchpad $sp" >> "$OUT/logs/$id-$cond.err"; done
echo "done $id $cond -> $(ls "$dest" | tr '\n' ' ')"
