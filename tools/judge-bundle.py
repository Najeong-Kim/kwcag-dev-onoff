#!/usr/bin/env python3
# 회차 2·3 판정을 위한 케이스별 묶음: 과제, 확인 항목과 1회차 판정·근거, 1~3회차 브라우저 검증 기록, 세션 마지막 답변 요약
import json, os
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cases = json.load(open(f'{OUT}/tools/judgments-partial.json', encoding='utf-8'))['cases']
os.makedirs(f'{OUT}/verify/judge', exist_ok=True)

def steps(id, cond):
    p = f'{OUT}/verify/{id}-{cond}.json'
    if not os.path.exists(p): return '(검증 기록 없음)'
    d = json.load(open(p, encoding='utf-8'))
    lines = [f'- 파일: {", ".join(d.get("files", [])) or "없음"}']
    lines += [f'- {s["step"]}: {s["obs"]}' for s in d['steps']]
    return '\n'.join(lines)

def final(id, cond):
    p = f'{OUT}/logs/{id}-{cond}.jsonl'
    if not os.path.exists(p): return ''
    for l in open(p, encoding='utf-8'):
        try: m = json.loads(l)
        except Exception: continue
        if m.get('type') == 'result': return (m.get('result') or '')[:1500]
    return ''

for c in cases:
    id = c['id']
    md = [f'# 케이스 {c["no"]} ({id}) {c["title"]}', '', f'과제: {c["task"]}', '', f'관련 검사항목: {", ".join(c["criteria"])}', '',
          '## 확인 항목과 1회차 판정 (기준 예시)', '']
    for i, k in enumerate(c['checks'], 1):
        md.append(f'{i}. **{k["label"]}** ({k["criterion"]})')
        md.append(f'   - off 1회차: {k["off"]["v"]} — {k["off"]["note"]}')
        md.append(f'   - on 1회차: {k["on"]["v"]} — {k["on"]["note"]}')
    md += ['', f'1회차 케이스 요약: off={c["summary"]["off"]}, on={c["summary"]["on"]}', '', '1회차 메모:'] + [f'- {n}' for n in c.get('notes', [])]
    for cond in ['off', 'on', 'off-r2', 'on-r2', 'off-r3', 'on-r3']:
        md += ['', f'## 브라우저 검증 기록: {cond}', '', steps(id, cond)]
        f = final(id, cond)
        if cond.endswith(('r2', 'r3')) and f:
            md += ['', f'세션의 마지막 답변(앞부분, 참고용. 판정 근거로 쓰지 말 것):', '', '> ' + f.replace('\n', '\n> ')]
    open(f'{OUT}/verify/judge/{id}.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print(len(cases), 'bundles')
