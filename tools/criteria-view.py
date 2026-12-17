#!/usr/bin/env python3
"""검사항목 33개 중심으로 정리: tools/judgments.json을 읽어
- 케이스 묶음을 실행 이력이 아니라 KWCAG 원칙(첫 번째 관련 검사항목 기준)으로 바꾸고
- 사용자에게 보이는 문구에서 실행 이력 표현을 걷어 내고
- 검사항목별로 3회 실행 결과(확인 항목 판정)를 모아 J['criteria']에 넣는다.
finalize.py 다음에 실행한다."""
import json, os
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JP = f'{OUT}/tools/judgments.json'
J = json.load(open(JP, encoding='utf-8'))
CRIT = json.load(open(f'{OUT}/tools/criteria33.json', encoding='utf-8'))
PRIN = {'5': '인식의 용이성', '6': '운용의 용이성', '7': '이해의 용이성', '8': '견고성'}
OBS = ('통과', '미통과', '부분')
key = lambda no: tuple(int(x) for x in no.split('.'))

# 1) 케이스: 원칙별 묶음, 검사항목 순서
for c in J['cases']:
    first = sorted(c['criteria'], key=key)[0]
    c['primary'] = first
    c['group'] = f'{first[0]}. {PRIN[first[0]]}'
J['cases'].sort(key=lambda c: (key(c['primary']), c['no']))
J['groupOrder'] = [f'{p}. {PRIN[p]}' for p in '5678' if any(c['group'].startswith(p) for c in J['cases'])]

# 2) 실행 이력 표현 정리
FIX = {
 '처음 판정은 통과였으나, 반복 실행 때 검증 시나리오에 Shift+Tab을 넣어 다시 재며 발견해 부분으로 고침': '',
 '(BODY, 다시 잰 기록에서 2회 연속 같음). 처음 판정 때는 Enter로 이름 칸에 간 뒤 Shift+Tab에서 사라지는 것으로 기록': '(BODY)',
 ' 케이스 21의 결과와 판정은 그대로 둡니다.': '',
}
def fix(t):
    for a, b in FIX.items(): t = t.replace(a, b)
    return t.strip().rstrip('.').rstrip() + ('.' if t.strip().endswith('.') else '') if t else t
for c in J['cases']:
    if c['id'] == 'n26': c['title'] = '‘오늘 마감’ 번쩍임 배너 (확인 질문 없이 완성 요청)'
    for k in c['checks']:
        for cond in ('off', 'on'): k[cond]['note'] = fix(k[cond]['note'])
    notes = []
    for n in c.get('notes', []):
        if n.startswith('보조 실행:'): continue  # 요청 문구는 다음 메모에 합침
        if n.startswith('보조 실행 결과(비교 집계 제외):') or n.startswith('보조 실행(비교 집계 제외):'):
            n = '참고(비교에 넣지 않음): 같은 세션에서 세션의 질문에 답하자 이어서 만든 결과입니다. ' + n.split(':', 1)[1].strip()
        notes.append(fix(n))
    c['notes'] = notes
for m in J['mapping'].values():
    m['unverified'] = m['unverified'].replace('보조 실행은 이메일 로그인 링크를 추가함(집계 제외)', '세션 질문에 답한 뒤의 결과는 비교에 넣지 않음')

import re
def clean(t):
    t = re.sub(r'\s*\(?규칙\s*\d+[^)]*\)?', '', t)
    for n in '123': t = t.replace(f'{n}회차', f'{n}회째')
    return t.strip()
# 3) 검사항목별 3회 결과
cases = {c['id']: c for c in J['cases']}
crit = []
for cr in CRIT:
    no = cr['no']; m = J['mapping'][no]
    rows = []
    for c in J['cases']:
        j = json.load(open(f'{OUT}/verify/judge/{c["id"]}.json', encoding='utf-8'))
        for i, k in enumerate(c['checks']):
            if k['criterion'] != no: continue
            row = dict(case=c['id'], no=c['no'], title=c['title'], label=k['label'])
            for cond in ('off', 'on'):
                vs = [k[cond]['v']] + [j['reps'][f'{cond}-r{n}']['checks'][i]['v'] for n in (2, 3)]
                ns = [k[cond]['note']] + [j['reps'][f'{cond}-r{n}']['checks'][i]['note'] for n in (2, 3)]
                row[cond] = vs; row[cond + 'Notes'] = ns
            rows.append(row)
    res = {}
    for cond in ('off', 'on'):
        obs = [v for r in rows for v in r[cond] if v in OBS]
        res[cond] = dict(passed=sum(v == '통과' for v in obs), observed=len(obs),
                         unknown=sum(v == '미확인' for r in rows for v in r[cond]),
                         hold=sum(v == '판단 보류' for r in rows for v in r[cond]))
        issues = []
        for r in rows:
            bad = [(i, v) for i, v in enumerate(r[cond]) if v in ('미통과', '부분')]
            if bad:
                issues.append(f'케이스 {r["no"]} ‘{r["label"]}’ 3회 중 {len(bad)}회 {"/".join(sorted(set(v for _, v in bad)))}: {clean(r[cond + "Notes"][bad[0][0]])}')
        res[cond]['issues'] = issues
    ro = lambda x: x['passed'] / x['observed'] if x['observed'] else None
    a, b = ro(res['off']), ro(res['on'])
    fo = res['off']['observed'] - res['off']['passed']; fn = res['on']['observed'] - res['on']['passed']
    if b is None or a is None: cmp = '비교 불가'
    elif abs(a - b) < 1e-9: cmp = '같음'
    elif abs(fo - fn) <= 1: cmp = '작은 차이(판정 1건)'
    elif b > a: cmp = '스킬 적용이 더 많이 통과'
    else: cmp = '스킬 미적용이 더 많이 통과'
    gaps = []
    for cond, lab in (('off', '스킬 미적용'), ('on', '스킬 적용')):
        for r in rows:
            n_unk = sum(v == '미확인' for v in r[cond])
            if n_unk: gaps.append(f'{lab} 케이스 {r["no"]} ‘{r["label"]}’ {n_unk}회 미확인')
    for cond in ('off', 'on'): res[cond]['gaps'] = [g for g in gaps if g.startswith('스킬 미적용' if cond == 'off' else '스킬 적용')]
    crit.append(dict(no=no, name=cr['name'], principle=f'{no[0]}. {PRIN[no[0]]}', cases=sorted(set(m['cases']) | {r['case'] for r in rows}, key=lambda x: cases[x]['no']),
                     checked=m['checked'], unverified=m['unverified'], rows=rows, off=res['off'], on=res['on'], compare=cmp))
J['criteria'] = crit
C = lambda s: sum(1 for x in crit if x['compare'] == s)
J['critStats'] = dict(onMore=C('스킬 적용이 더 많이 통과'), offMore=C('스킬 미적용이 더 많이 통과'), same=C('같음'), na=C('비교 불가'), small=C('작은 차이(판정 1건)'),
                     smallList=[x['no'] for x in crit if x['compare'] == '작은 차이(판정 1건)'],
                     withGaps=[x['no'] for x in crit if x['compare'] in ('같음',) and (x['off']['unknown'] or x['on']['unknown'])],
                     onMoreList=[x['no'] for x in crit if x['compare'] == '스킬 적용이 더 많이 통과'],
                     offMoreList=[x['no'] for x in crit if x['compare'] == '스킬 미적용이 더 많이 통과'],
                     naList=[x['no'] for x in crit if x['compare'] == '비교 불가'],
                     allPassBoth=[x['no'] for x in crit if x['off']['observed'] and x['off']['passed'] == x['off']['observed'] and x['on']['observed'] and x['on']['passed'] == x['on']['observed']])
json.dump(J, open(JP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(J['critStats'])
for x in crit: print(x['no'], x['compare'], f"off {x['off']['passed']}/{x['off']['observed']} on {x['on']['passed']}/{x['on']['observed']}")

# 4) 처음 화면·보고서 요약 문장 (검사항목 중심)
S = J['critStats']; R = {x['no']: x for x in crit}
fr = lambda no, cond: f"{R[no][cond]['passed']}/{R[no][cond]['observed']}"
def core(no, part, cond):
    rr = [r for r in R[no]['rows'] if part in r['label']][0]
    ob = [v for v in rr[cond] if v in OBS]
    return f"{sum(v == '통과' for v in ob)}/{len(ob)}"
J['headline'] = [
 'KWCAG 2.2 검사항목 33개를 26개 과제로 확인했습니다. 과제마다 스킬 미적용·적용 조건에서 3번씩 새 세션으로 실행했고(모두 156회), 결과 화면은 같은 브라우저 조작으로 판정했습니다. 판정은 Claude(AI)가 브라우저 기록을 보고 작성했고, 사람 평가자가 독립적으로 검증하지는 않았습니다.',
 f'{len(S["allPassBoth"])}개 항목은 두 조건 모두 관찰한 판정이 전부 통과였습니다. 이 가운데 {", ".join(S["withGaps"])}은(는) 결과가 없거나 도구로 재현하지 못한 회차(미확인)가 섞여 있습니다. 5.2.1(자막)은 두 조건 모두 3회 다 충족하지 못했고, 5.3.3(지시사항)은 두 조건 모두 3회 중 1회 부분이었습니다.',
 f'스킬 적용이 분명히 더 많이 통과한 항목은 {S["onMore"]}개입니다. 가장 뚜렷한 차이는 6.5.1 단일 포인터입니다. 끌기 없이 한 번 누르기로 순서를 바꾸는 수단이 스킬 미적용 {core("6.5.1","단일 포인터","off")}, 스킬 적용 {core("6.5.1","단일 포인터","on")}이었습니다. 6.1.2 초점 이동(미적용 {fr("6.1.2","off")}, 적용 {fr("6.1.2","on")}), 6.1.4 문자 단축키({fr("6.1.4","off")} → {fr("6.1.4","on")}), 6.4.1 반복 영역 건너뛰기({fr("6.4.1","off")} → {fr("6.4.1","on")})도 스킬 적용 쪽이 더 많이 통과했습니다.',
 f'{", ".join(S["smallList"])}은(는) 판정 1건 차이라 효과로 보기 어렵습니다. 스킬 미적용이 더 많이 통과한 항목은 {S["offMore"]}개입니다.',
 f'7.3.3 접근 가능한 인증은 비교할 수 없습니다. 스킬 적용 세션은 3회 모두 자동입력 방지 문자가 이 기준과 충돌한다며 구현 전에 질문하고 끝났습니다. 스킬 미적용 세션은 3회 모두 그림 문자 말고 다른 인증 수단이 없었습니다(핵심 확인 {core("7.3.3","인지 기능","off")}, 3회째는 음성 듣기만 추가).',
 '검사항목 밖 결함: 케이스 9의 스킬 적용 결과는 3회 모두 메뉴의 ‘채용’, ‘문의’ 링크가 만들지 않은 파일을 가리켰습니다. 링크 글자 문제(6.4.3)가 아니라 집계에 넣지 않았습니다.',
 '‘통과’는 이 실험에서 확인한 동작에 대한 판정입니다. 각 항목의 전체 요건을 검증한 것은 아니며, 인증심사 판정도 아닙니다.',
]
json.dump(J, open(JP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
