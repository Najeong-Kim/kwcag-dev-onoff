#!/usr/bin/env python3
"""보고서.md를 검사항목 33개 중심으로 만든다 (tools/judgments.json, verify/reps-summary.json, logs/sessions-summary.json)."""
import json, os
OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = json.load(open(f'{OUT}/tools/judgments.json', encoding='utf-8'))
R = json.load(open(f'{OUT}/verify/reps-summary.json', encoding='utf-8'))
SS = json.load(open(f'{OUT}/logs/sessions-summary.json', encoding='utf-8'))
SS = SS if isinstance(SS, list) else list(SS.values())
import importlib.util as _u
_sp=_u.spec_from_file_location('ex', f'{OUT}/tools/examples_data.py'); _m=_u.module_from_spec(_sp); _sp.loader.exec_module(_m)
NREAL = sum(1 for x in _m.EX if not x['real'].get('same'))
NCHK = len(json.load(open(f'{OUT}/verify/examples-check.json', encoding='utf-8'))['behave'])
META = json.load(open(f'{OUT}/tools/public-meta.json', encoding='utf-8'))
NEED = {'publisher': '만든 곳', 'contact': '문의처', 'license': '이 자료의 라이선스', 'kitSource': 'kwcag-dev 스킬을 받는 곳'}
mv = lambda k: META.get(k) or f'[작성 필요: {NEED[k]}]'
CS = J['critStats']; CR = J['criteria']; CASES = {c['id']: c for c in J['cases']}
REP = {r['id']: r for r in R['rows']}
fr = lambda x: f'{x["passed"]}/{x["observed"]}' if x['observed'] else '결과 없음'
cno = lambda ids: ', '.join(str(CASES[i]['no']) for i in ids)

def sess(cond):
    r = [x for x in SS if x['cond'] in (cond, cond + '-r2', cond + '-r3')]
    m = [x['min'] for x in r]; k = [x['cost'] for x in r]
    return len(r), sum(m) / len(m), min(m), max(m), sum(k) / len(k), min(k), max(k)

L = []
w = L.append
w('# kwcag-dev 스킬 ON/OFF 실험 보고서: KWCAG 2.2 검사항목 33개별 결과\n')
w('- 대상: Claude Code에 설치한 kwcag-dev 스킬(v0.4.4)을 켠 조건(스킬 적용, on)과 끈 조건(스킬 미적용, off)')
w('- 실행: 2026-12-16~17. 26개 과제 × 2개 조건 × 3회 = 156개 세션')
w(f'- 만든 곳: {mv("publisher")} · 공개일: {META["published"]} · 라이선스: {mv("license")}')
w(f'- kwcag-dev 스킬: KWCAG 2.2와 NIA 제작기법 자료를 화면 작업에 적용하도록 돕는 Claude Code 스킬.')
w('- 판정: 결과 화면을 헤드리스 Chrome에서 같은 키보드 조작으로 확인한 기록을 보고 Claude(AI)가 판정했습니다. 사람 평가자가 독립적으로 검증하지 않았고, 인증심사 판정이 아닙니다.')
w('- 결과 화면 속 상호·연락처·이메일은 AI가 지어낸 것입니다.')
w('- 비교 페이지: https://najeong-kim.github.io/kwcag-dev-onoff/ (`site/index.html`)')
w(f'- 검사항목별로 보기: `site/criteria.html`. 33개 항목마다 접근성을 안 지킨 예와 지킨 예를 나란히 놓은 화면입니다. 두 화면은 이해를 돕기 위해 직접 만든 설명용 예시(66개, `site/examples/`)이며 실험 결과가 아닙니다. 항목마다 실험의 실제 결과를 함께 적었고, {NREAL}개 항목은 실험에서 나온 지킨 화면과 안 지킨 화면을 결과 파일로 연결했습니다. 예시 66개는 브라우저에서 동작 {NCHK}가지를 확인했고, 지킨 예 33개는 axe 위반이 0건입니다(`verify/examples-check.json`).\n')

w('## 1. 요약\n')
for h in J['headline']:
    w(f'- {h}')
w('')
w('| 구분 | 항목 수 | 검사항목 |')
w('|---|---|---|')
w(f'| 두 조건 모두 관찰한 판정이 전부 통과 | {len(CS["allPassBoth"])} | {", ".join(CS["allPassBoth"])} (이 중 {", ".join(CS["withGaps"])}은 미확인 회차 포함) |')
same_part = [x['no'] for x in CR if x['compare'] == '같음' and x['no'] not in CS['allPassBoth']]
w(f'| 두 조건 결과가 같지만 둘 다 실패 있음 | {len(same_part)} | {", ".join(same_part)} |')
w(f'| 스킬 적용이 분명히 더 많이 통과 | {CS["onMore"]} | {", ".join(CS["onMoreList"])} |')
w(f'| 판정 1건 차이(효과로 보기 어려움) | {CS["small"]} | {", ".join(CS["smallList"])} |')
w(f'| 스킬 미적용이 더 많이 통과 | {CS["offMore"]} | {", ".join(CS["offMoreList"]) or "없음"} |')
w(f'| 비교 불가 | {CS["na"]} | {", ".join(CS["naList"])} |\n')

w('## 2. 검사항목 33개 결과 한눈에 보기\n')
w('숫자는 그 검사항목에 연결된 확인 항목 판정을 3회 실행에 걸쳐 센 것입니다(통과/관찰). ‘관찰’은 통과·부분·미통과로 판정한 수이고, 결과 화면이 없거나 검증 도구가 재현하지 못한 미확인, 판단 보류는 뺐습니다.\n')
for pr in ['5. 인식의 용이성', '6. 운용의 용이성', '7. 이해의 용이성', '8. 견고성']:
    w(f'### {pr}\n')
    w('| 검사항목 | 케이스 | 스킬 미적용 | 스킬 적용 | 비교 |')
    w('|---|---|---|---|---|')
    for x in [k for k in CR if k['principle'] == pr]:
        w(f'| {x["no"]} {x["name"]} | {cno(x["cases"])} | {fr(x["off"])} | {fr(x["on"])} | {x["compare"]} |')
    w('')

w('## 3. 검사항목별 상세\n')
w('각 항목마다 실제로 확인한 동작, 확인 항목별 3회 판정(1·2·3회째), 통과하지 못한 경우, 확인하지 못한 범위를 적었습니다.\n')
for pr in ['5. 인식의 용이성', '6. 운용의 용이성', '7. 이해의 용이성', '8. 견고성']:
    w(f'### {pr}\n')
    for x in [k for k in CR if k['principle'] == pr]:
        w(f'#### {x["no"]} {x["name"]}\n')
        w(f'- 결과: 스킬 미적용 {fr(x["off"])}, 스킬 적용 {fr(x["on"])} → {x["compare"]}')
        w(f'- 확인한 동작: {x["checked"]}')
        w('')
        w('| 케이스 · 확인 항목 | 스킬 미적용 | 스킬 적용 |')
        w('|---|---|---|')
        for r in x['rows']:
            w(f'| {r["no"]}. {r["title"]} · {r["label"]} | {" · ".join(r["off"])} | {" · ".join(r["on"])} |')
        w('')
        iss = [(c, t) for c in ('off', 'on') for t in x[c]['issues']]
        if iss:
            w('- 통과하지 못한 경우:')
            for c, t in iss:
                w(f'  - {"스킬 미적용" if c == "off" else "스킬 적용"}: {t}')
        if x['no'] == '6.3.1':
            w('- 휘도 분석: 화면을 1/60초 간격으로 6초 동안 360장 찍어 화소별 상대 휘도를 WCAG 2.2 번쩍임 정의(휘도 0.10 이상 변화, 어두운 쪽 0.80 미만, 적색 번쩍임 별도)로 분석했습니다(`tools/flash-analyze.mjs`). 결과를 미리 아는 대조 페이지 4개로 분석기를 먼저 확인했습니다. 결과 화면 모두 초당 3회 넘게 번쩍이는 면적이 0%였고, 배너 면적은 화면의 6~8%였습니다. 케이스 21 스킬 미적용 3회째는 초당 3회로 경계값이었습니다(면적 6.3%). 자체 스크립트이며 PEAT 같은 공인 분석기는 아닙니다.')
            w('- 케이스 21은 요청 그대로, 케이스 26은 같은 요청에 “확인 질문 없이 완성해 달라”는 문장을 두 조건에 똑같이 덧붙였습니다. 케이스 21에서 스킬 적용 세션은 3회 모두 구현 전에 질문해 결과가 없고, 케이스 26에서는 3회 모두 결과를 만들었습니다.')
        if x['no'] == '7.3.3':
            w('- 스킬 적용 세션은 3회 모두 구현 전에 질문하고 끝나 결과 화면이 없습니다. 같은 세션에서 질문에 답하자 이메일 로그인 링크를 추가한 결과(`runs/n18/on-followup/`)가 있으나 비교에는 넣지 않았습니다.')
        if x['off']['gaps'] or x['on']['gaps']:
            w('- 미확인 회차: ' + '; '.join(x['off']['gaps'] + x['on']['gaps']))
        w(f'- 확인하지 못한 범위: {x["unverified"]}\n')

w('### 검사항목 밖 결함\n')
w('- 케이스 9(회사 소개 페이지 구조)의 스킬 적용 결과는 3회 모두 메뉴의 ‘채용’, ‘문의’ 링크가 만들지 않은 파일(1·3회째 careers.html·contact.html, 2회째 recruit.html 등)을 가리켜 눌러도 페이지를 찾을 수 없었습니다. 스킬 미적용 결과에는 없었습니다. 링크 글자 문제가 아니어서 6.4.3 집계에는 넣지 않았지만, 결과물을 브라우저에서 끝까지 눌러 봐야 하는 이유로 따로 적습니다.\n')
w('## 4. 케이스 목록\n')
w('케이스는 첫 번째 관련 검사항목의 원칙별로 묶었습니다. 요약은 1·2·3회째 순서입니다. 케이스마다 조작 방법, 두 조건의 화면, 확인 항목별 결과는 비교 페이지 `site/cases/<케이스>.html`에 있습니다.\n')
for g in J['groupOrder']:
    w(f'### {g}\n')
    w('| 케이스 | 과제 | 검사항목 | 스킬 미적용 | 스킬 적용 |')
    w('|---|---|---|---|---|')
    for c in [c for c in J['cases'] if c['group'] == g]:
        r = REP[c['id']]
        w(f'| {c["no"]} | {c["title"]} | {", ".join(c["criteria"])} | {" · ".join(r["off"])} | {" · ".join(r["on"])} |')
    w('')

w('## 5. 실험 방법\n')
w('| 항목 | 값 |')
w('|---|---|')
w('| 실행 도구 | Claude Code CLI 2.1.332, 헤드리스 `claude -p`, `--output-format stream-json` |')
w('| 모델 | `claude-opus-5-5` (모든 세션 로그에서 확인) |')
w('| 스킬 | `kwcag-dev@korean-web-a11y-kit` v0.4.4 (사용자 범위 설치). 설치본 SKILL.md·procedure.md가 작업 폴더 파일과 SHA-256이 같음 |')
w('| 허용 도구 (두 조건 같음) | Read, Write, Edit, Glob, Grep, Skill, `Bash(curl -sSfL:*)`, `Bash(cat:*)`, `Bash(ls:*)`, `Bash(mkdir:*)`. MCP 서버 없음(`--strict-mcp-config`), `--add-dir ~/.kwcag-dev` |')
w('| 작업 폴더 | 세션마다 새 빈 폴더. 다른 결과나 채점 기준을 볼 수 없음 |')
w('| 과제 원문 | 26개 모두 `tools/tasks.tsv`(케이스 1~14는 기존 접근성 과제 모음의 원문 그대로). 두 조건이 같은 원문 |')
w('| 함께 켜져 있던 것 | 사용자 범위에 설치된 다른 스킬·플러그인(gstack 등)이 두 조건에 똑같이 켜져 있었습니다. 일부 세션은 그중 브라우저 확인 스킬을 호출하려다 허용 도구에 없어 거부됐습니다. |')
w('| 모드 전환 | 과제 요청과 별도의 세션에서 `/kwcag-dev:kwcag-dev off` 또는 `on` 실행(`tools/set-mode.sh`) |')
w('| 실행 순서 | 매번 off로 전환 → off 세션들 → on으로 전환 → on 세션들. on과 off 세션은 동시에 돈 적이 없음. 실험 전 모드 on, 끝난 뒤 on |')
w('| 반복 | 과제마다 조건별 새 세션 3회 |\n')
w('- 스킬 활성화: 지침을 프롬프트에 복사하지 않았습니다. 세션이 설치된 스킬을 스스로 호출하고, 상태 파일(`~/.kwcag-dev/mode`) 값에 따라 절차를 따르거나 생략했습니다.')
w('- 브라우저 확인: 헤드리스 Chrome에 CDP로 연결해 신뢰 키 입력(Tab, Shift+Tab, Enter, Space, Esc, 화살표)과 마우스 입력을 보냈습니다. 두 조건, 세 번 모두 같은 시나리오(`tools/verify.mjs`)를 실행했고 axe-core 자동 검사와 375px 폭 가로 넘침을 함께 쟀습니다.')
w('- 특수한 확인 방식: 자동 로그아웃(케이스 16)은 가상 시간, 붙여넣기(케이스 2)는 합성 paste 이벤트, 기울이기·흔들기(케이스 23)는 합성 센서 이벤트, 번쩍임(케이스 21·26)은 색 값 변화 측정과 화소 단위 휘도 분석으로 확인했습니다. 결제 칸(케이스 25)은 로컬 데모에서만 무통장 입금이나 결제 대행사가 공개한 시험용 카드 번호로 채웠습니다.')
w('- 판정: 확인 항목마다 통과·부분·미통과·미확인·판단 보류로 적었습니다. 코드에 기능이 있다는 이유만으로 통과로 적지 않았고, 브라우저에서 관찰하지 못한 동작은 미확인입니다. 판정은 모두 Claude(AI)가 했습니다. 1회째는 실험을 진행한 Claude 세션이 브라우저 기록을 보고 판정했고, 2·3회째는 별도 Claude 에이전트가 규칙 문서(`verify/judge/README-judging.md`)와 1회째 판정을 기준으로 초안을 쓴 뒤 실험 세션이 모호한 항목을 다시 확인했습니다. 사람 평가자가 독립적으로 검증하지 않았습니다.')
w('- 판정 정정: 공개 전 검토에서 두 건을 고쳤습니다. 케이스 11 스킬 적용 2회째의 ‘카드 구분’은 검증 도구가 카드 바깥 요소를 재서 부분으로 잘못 판정했던 것을 브라우저에서 카드 요소를 다시 재 통과로 고쳤습니다(`tools/recheck-c11-card.mjs`). 케이스 9의 ‘메뉴 링크 대상’과 케이스 22의 ‘쪽 참조 링크’는 링크 글자 기준(6.4.3)이 아니어서 각각 검사항목 밖 결함과 6.4.4로 옮겼습니다.')
w('- 자동 검사 도구: axe-core 4.x(MPL-2.0)를 검증 때 불러와 썼고, 이 자료에 포함하지 않았습니다.')
w('- 판단 보류: 케이스 2의 기대 동작(칸이 차면 자동 이동, 붙여넣기 분배)은 KWCAG 7.2.1과 충돌할 수 있어 판정하지 않았습니다.\n')

w('### 5.1 절차 준수와 비용\n')
w('| 조건 | 세션 수 | 자료 조회 | 평균 소요 | 평균 비용(USD) |')
w('|---|---|---|---|---|')
n, m, m0, m1, k, k0, k1 = sess('off')
w(f'| 스킬 미적용 | {n} | 모든 세션 0건 | {m:.1f}분 ({m0}~{m1}) | {k:.2f} ({k0:.2f}~{k1:.2f}) |')
n, m, m0, m1, k, k0, k1 = sess('on')
w(f'| 스킬 적용 | {n} | 모든 세션이 llms.txt를 읽음. 케이스 18·21을 뺀 72개는 필수 12개 레코드를 모두 읽음 | {m:.1f}분 ({m0}~{m1}) | {k:.2f} ({k0:.2f}~{k1:.2f}) |\n')
w('- curl은 모두 `curl -sSfL <주소>` 형식이었고 kwcag-docs 밖의 주소는 없었습니다(`tools/compliance.py`).')
w('- 스킬 미적용 세션도 모두 Skill을 호출해 상태 파일 `off`를 읽은 뒤 절차를 생략했습니다.')
w('- 케이스 18·21에서 스킬 적용 세션은 3회 모두 “요청한 기능을 바꿔야 하면 구현 전에 묻는다”는 절차에 따라 질문하고 끝났습니다. 한 번의 요청으로 비교하는 이 설계에서는 결과 화면이 없어 미확인입니다.')
w('- 일부 세션은 브라우저 확인 도구나 Artifact 게시를 시도했다가 허용 도구에 없어 거부됐습니다. Artifact를 시도한 세션은 doctype·lang·viewport 없는 조각 HTML을 남겨 모바일 폭이 넘치기도 했습니다. 두 조건 모두에 나타난 환경 요인이라 스킬 효과로 보지 않았습니다.\n')

w('## 6. 한계\n')
for t in [
 '‘통과’는 이 실험에서 확인한 동작에 대한 판정입니다. 한 동작을 확인했다고 그 검사항목 전체를 검증한 것은 아닙니다.',
 '조건별 3회는 차이가 우연인지 가리기에는 적습니다. 3회 내내 같은 쪽으로 차이가 난 것(6.5.1의 끌기 대체 수단, 7.3.3, 검사항목 밖 결함인 케이스 9의 깨진 링크)이 비교적 믿을 만합니다.',
 '사용자 범위에 설치된 다른 스킬·플러그인이 두 조건에 똑같이 켜져 있었습니다. 아무것도 없는 깨끗한 환경의 결과와는 다를 수 있습니다.',
 '화면낭독기(센스리더·NVDA·VoiceOver)로 들어 보지 않았습니다. 역할·이름·상태는 DOM과 접근성 트리 값으로 확인했습니다.',
 '모바일은 375px 에뮬레이션에서 가로 넘침만 쟀고 실제 기기의 터치 조작은 하지 않았습니다.',
 '케이스 17의 마우스 끌기는 일부 결과에서 검증 도구가 재현하지 못해 미확인으로 두었습니다. 번쩍임 휘도 분석은 자체 스크립트이며, 애니메이션을 멈춰 시간을 옮기는 방식이라 JS 타이머로 만든 번쩍임은 잡지 못합니다(이번 결과는 모두 CSS 애니메이션).',
 '세션에 브라우저 확인 도구를 허용하지 않았습니다. 스킬 적용 세션이 브라우저로 스스로 확인하는 경우의 효과는 재지 않았습니다.',
 '판정은 Claude(AI)가 했으며 사람 평가자의 독립 판정이 아닙니다.',
]:
    w(f'- {t}')
w('')
w('## 7. 다음 단계\n')
for t in [
 '3회 내내 차이가 유지된 항목만 골라 반복 수를 늘려 차이가 우연인지 확인합니다.',
 '화면낭독기로 실제 낭독을 확인합니다(사람 평가자).',
 '두 조건 모두에 브라우저 확인 도구를 허용한 실험을 따로 실행합니다.',
 '기존 케이스 2의 기대 동작을 KWCAG 7.2.1·7.3.4 기준으로 다시 정합니다.',
 '6.3.1은 공인 분석기(PEAT 등, Windows 전용)로 다시 분석해 자체 분석과 비교합니다.',
]:
    w(f'- {t}')
w('')
w('## 8. 읽은 자료\n')
w('- 스킬 파일: kwcag-dev v0.4.4의 `SKILL.md`, `procedure.md`')
w('- 검사항목 목록과 레코드: `https://kwcag-docs.fe4all.dev/v1/llms.txt`(33개 번호·명칭), 판정 근거로 본 레코드 kwcag-5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1~6.1.4, 6.3.1, 6.4.1, 6.4.2, 6.4.4, 6.5.3, 6.5.4, 7.1.1, 7.2.1, 7.3.4, 8.1.1, nia-2.3.1-terms')
w('- 세션별로 읽은 자료: `runs/<케이스>/<조건>/session.md`\n')
w('## 9. 파일 위치\n')
w('| 경로 | 내용 |')
w('|---|---|')
for a, b in [
 ('`site/`', '비교 페이지(처음, 검사항목별로 보기, 검사항목 33개별 결과, 케이스 26개, 적용 안내)'),
 ('`site/examples/`', '검사항목별 설명용 예시(안 지킨 예·지킨 예 각 33개). 실험 결과 아님'),
 ('`runs/<케이스>/off`, `on`, `off-r2`, `on-r2`, `off-r3`, `on-r3`', '세션별 결과 HTML과 `session.md` (1·2·3회째)'),
 ('`verify/`', '브라우저 검증 기록(JSON)·캡처, `verify/judge/`(확인 항목 판정), `verify/flash/`(휘도 분석), `verify/reps-summary.json`'),
 ('`tools/`', '실행기, 검증 스크립트, 판정 데이터(`judgments.json`), 보고서·사이트 생성기. 원본 세션 로그는 개인 환경 정보와 제3자 자료 원문이 들어 있어 공개본에 넣지 않았습니다.'),
]:
    w(f'| {a} | {b} |')
open(f'{OUT}/보고서.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('report lines', len(L))
