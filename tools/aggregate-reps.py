#!/usr/bin/env python3
# 1~3회차 판정 집계: 케이스 요약·확인 항목 판정이 회차마다 얼마나 같은지
import json, os
from collections import Counter
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = json.load(open(f'{OUT}/tools/judgments.json', encoding='utf-8'))
cases = J['cases']
P = '통과'
rows, checkFlips = [], {'off': [0, 0], 'on': [0, 0]}
for c in cases:
    j = json.load(open(f'{OUT}/verify/judge/{c["id"]}.json', encoding='utf-8'))
    row = dict(id=c['id'], no=c['no'], title=c['title'], criteria=c['criteria'])
    for cond in ['off', 'on']:
        r1 = dict(summary=c['summary'][cond], checks=[k[cond]['v'] for k in c['checks']])
        reps = [r1] + [dict(summary=j['reps'][f'{cond}-r{n}']['summary'], checks=[x['v'] for x in j['reps'][f'{cond}-r{n}']['checks']]) for n in (2, 3)]
        row[cond] = [r['summary'] for r in reps]
        row[cond + 'Notes'] = [j['reps'][f'{cond}-r{n}'].get('diff', '') for n in (2, 3)]
        # check-level agreement: only checks observed (not 미확인) in all three runs
        for i in range(len(c['checks'])):
            vs = [r['checks'][i] for r in reps]
            if '미확인' in vs: continue
            checkFlips[cond][0] += 1
            if len(set(vs)) > 1: checkFlips[cond][1] += 1
    rows.append(row)

def passes(cond, i): return sum(1 for r in rows if r[cond][i] == P)
stats = dict(
    perRep={cond: [passes(cond, i) for i in range(3)] for cond in ['off', 'on']},
    allThreePass={cond: sum(1 for r in rows if all(s == P for s in r[cond])) for cond in ['off', 'on']},
    anyPass={cond: sum(1 for r in rows if any(s == P for s in r[cond])) for cond in ['off', 'on']},
    stable={cond: sum(1 for r in rows if len(set(r[cond])) == 1) for cond in ['off', 'on']},
    unknownRuns={cond: sum(s == '미확인' for r in rows for s in r[cond]) for cond in ['off', 'on']},
    checkAgreement={cond: dict(compared=checkFlips[cond][0], changed=checkFlips[cond][1]) for cond in ['off', 'on']},
    onBetterAll3=[r['id'] for r in rows if all(s == P for s in r['on']) and not any(s == P for s in r['off'])],
    offBetterAll3=[r['id'] for r in rows if all(s == P for s in r['off']) and not any(s == P for s in r['on'])],
)
json.dump(dict(rows=rows, stats=stats), open(f'{OUT}/verify/reps-summary.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(stats, ensure_ascii=False, indent=1))
for r in rows: print(r['id'], '/'.join(r['off']), '|', '/'.join(r['on']))
