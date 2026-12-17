#!/usr/bin/env python3
"""Build the comparison site (site/*.html) from tools/judgments.json, verify/*.json and logs/sessions-summary.json."""
import json, os, html, glob
from urllib.parse import quote

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = json.load(open(f'{OUT}/tools/judgments.json', encoding='utf-8'))
CRIT = json.load(open(f'{OUT}/tools/criteria33.json', encoding='utf-8'))
SESS = {(r['id'], r['cond']): r for r in json.load(open(f'{OUT}/logs/sessions-summary.json', encoding='utf-8'))}
CNAME = {c['no']: c['name'] for c in CRIT}
CNAME['기타'] = '검사항목 밖 결함(깨진 링크)'
META = json.load(open(f'{OUT}/tools/public-meta.json', encoding='utf-8'))
NEED = {'publisher': '만든 곳', 'contact': '문의처', 'license': '이 자료의 라이선스', 'kitSource': 'kwcag-dev 스킬을 받는 곳'}
mv = lambda k: META.get(k) or f'[작성 필요: {NEED[k]}]'
REPORT_URL = (META['repo'] + '/blob/main/' + quote('보고서.md')) if META.get('repo') else '../보고서.md'
VERIFY_URL = (META['repo'] + '/tree/main/verify') if META.get('repo') else '../verify/'
L = json.load(open(f'{OUT}/tools/learn-guide.json', encoding='utf-8'))
LEARN_V = {'미통과', '부분'}  # 확인 항목 중 실제 결함으로 본 판정
e = lambda s: html.escape(str(s), quote=True)
VCLS = {'통과': 'v-pass', '미통과': 'v-fail', '부분': 'v-part', '미확인': 'v-na', '해당 없음': 'v-na', '절차 이탈': 'v-fail', '판단 보류': 'v-na'}
COND = {'off': '스킬 미적용(off)', 'on': '스킬 적용(on)'}
REPS = json.load(open(f'{OUT}/verify/reps-summary.json', encoding='utf-8'))
REPROW = {r['id']: r for r in REPS['rows']}


def rep_file(id, cond):
    d = f'{OUT}/runs/{id}/{cond}'
    if not os.path.isdir(d): return None
    fs = sorted(f for f in os.listdir(d) if f.endswith('.html'))
    if not fs: return None
    fs.sort(key=lambda f: (not f.startswith('index'), not ('mypage' in f), f))
    return f'{quote(cond)}/{quote(fs[0])}'


def rep_table(c, depth):
    r = REPROW[c['id']]; up = '../' * depth
    rows = []
    for cond in ['off', 'on']:
        cells = []
        for i, lab in enumerate(['1회째', '2회째', '3회째']):
            cc = cond if i == 0 else f'{cond}-r{i + 1}'
            f = rep_file(c['id'], cc)
            link = f' <a href="{up}../runs/{c["id"]}/{f}">결과 파일<span class="sr-only"> ({e(COND[cond])} {lab})</span></a>' if f else ' <span class="meta">결과 파일 없음</span>'
            note = ''
            cells.append(f'<td>{badge(r[cond][i])}{link}{note}</td>')
        rows.append(f'<tr><th scope="row">{e(COND[cond])}</th>{"".join(cells)}</tr>')
    return f'''<h3 id="reps">3회 실행 결과</h3>
<p class="meta">같은 과제 원문을 조건마다 새 세션으로 3번 실행하고, 같은 검증 시나리오로 확인한 케이스 요약입니다. 확인 항목별 3회 판정은 <a href="../mapping.html">검사항목 33개별 결과</a>에 있습니다.</p>
<div class="tablewrap" role="region" aria-labelledby="rep-cap" tabindex="0">
<table><caption id="rep-cap">3회 실행 케이스 요약 (케이스 {e(c["no"])})</caption>
<thead><tr><th scope="col">조건</th><th scope="col">1회째</th><th scope="col">2회째</th><th scope="col">3회째</th></tr></thead>
<tbody>{"".join(rows)}</tbody></table></div>'''


def badge(v):
    return f'<span class="badge {VCLS.get(v, "v-na")}">{e(v)}</span>'


def page(title, body, depth=0, current=None):
    up = '../' * depth
    nav = [('index.html', '처음'), ('criteria.html', '검사항목별로 보기'), ('mapping.html', '검사항목 33개 결과'), ('index.html#cases', '케이스 목록'), ('learn.html', 'AI가 놓친 것 배우기'), ('apply.html', '내 프로젝트에 적용')]
    cur = ' aria-current="page"'
    items = ''.join(f'<li><a href="{up}{h}"{cur if current == h else ""}>{e(t)}</a></li>' for h, t in nav)
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | kwcag-dev 스킬 ON/OFF 실험: KWCAG 2.2 검사항목 33개</title>
<link rel="stylesheet" href="{up}style.css">
</head>
<body>
<a class="skip" href="#main">본문 바로가기</a>
<header class="site"><div class="in">
<a class="brand" href="{up}index.html">kwcag-dev 스킬 ON/OFF 실험: KWCAG 2.2 검사항목 33개</a>
<nav aria-label="사이트"><ul>{items}</ul></nav>
</div></header>
<main id="main" tabindex="-1">
{body}
</main>
<footer class="site"><div class="in">{e(mv('publisher'))} · 실험 2026년 12월 16~17일. 판정은 이 실험에서 브라우저로 확인한 동작 기준이며 인증심사 판정이 아닙니다. 결과 화면 속 상호·연락처·이메일은 AI가 지어낸 것입니다. 라이선스: {e(mv('license'))}</div></footer>
</body>
</html>
'''


def crit_label(no):
    return CNAME['기타'] if no == '기타' else f'{no} {CNAME.get(no, "")}'


def demo_panel(c, cond, depth):
    up = '../' * depth
    f = c[f'{cond}File']
    s = SESS.get((c['id'], cond), {})
    vid = f'demo-{c["id"]}-{cond}'
    body = [f'<section class="panel" aria-labelledby="{vid}-h">', f'<h3 id="{vid}-h">{e(COND[cond])}</h3>']
    body.append(f'<p>{badge(c["summary"][cond])} <span class="meta">이 케이스 확인 항목 기준 종합 판정</span></p>')
    if f:
        src = f'{up}../runs/{c["id"]}/{cond}/' + '/'.join(quote(x) for x in f.split('/'))
        shot = f'{up}../verify/shots/{c["id"]}-{cond}-' + quote(f.replace('.html', '').replace('/', '_')) + '.png'
        body.append(f'<img src="{shot}" loading="lazy" width="1280" height="900" alt="{e(COND[cond])} 결과의 첫 화면 캡처(1280×900). 실제 동작은 아래 데모에서 확인할 수 있습니다.">')
        body.append(f'<div class="links"><button type="button" class="btn secondary" aria-expanded="false" aria-controls="{vid}" aria-describedby="{vid}-h" data-src="{e(src)}" data-title="{e(COND[cond])} 데모: {e(c["title"])}">데모 불러오기</button>'
                    f'<a href="{e(src)}">데모만 따로 열기</a> <a href="{up}../runs/{c["id"]}/{cond}/session.md">세션 기록</a></div>')
        body.append(f'<div id="{vid}" hidden></div>')
    else:
        body.append('<p>결과 HTML이 없습니다.</p>')
    if s:
        body.append(f'<p class="meta">파일: {e(", ".join(x for x in s.get("files", []) if not x.startswith(".")))} · 세션 {s.get("min")}분 · 자료 조회 {len(s.get("urls", []))}건</p>')
    body.append('</section>')
    return '\n'.join(body)


DEMO_JS = '''<script>
document.querySelectorAll('button[data-src]').forEach(function (b) {
  b.addEventListener('click', function () {
    var box = document.getElementById(b.getAttribute('aria-controls'));
    var open = b.getAttribute('aria-expanded') === 'true';
    if (open) { box.hidden = true; box.innerHTML = ''; b.setAttribute('aria-expanded', 'false'); b.textContent = '데모 불러오기'; return; }
    var f = document.createElement('iframe'); f.src = b.dataset.src; f.title = b.dataset.title; f.loading = 'lazy';
    box.appendChild(f); box.hidden = false; b.setAttribute('aria-expanded', 'true'); b.textContent = '데모 닫기';
  });
});
</script>'''


def case_page(c, prev, nxt):
    d = 1
    rows = []
    for k in c['checks']:
        rows.append('<tr>'
                    f'<th scope="row">{e(k["label"])}<br><span class="meta">{e(crit_label(k["criterion"]))}</span></th>'
                    f'<td>{badge(k["off"]["v"])}<br>{e(k["off"]["note"])}{learn_link(k, "off")}</td>'
                    f'<td>{badge(k["on"]["v"])}<br>{e(k["on"]["note"])}{learn_link(k, "on")}</td></tr>')
    crit_rows = []
    for cr in c['criteria']:
        crit_rows.append(f'<li><a href="../mapping.html#k{cr.replace(".", "-")}">{e(crit_label(cr))}</a> — {e(c["criteriaStatus"].get(cr, ""))}</li>')
    body = f'''<p class="meta"><a href="../index.html#cases">케이스 목록</a> / 케이스 {e(c["no"])}</p>
<h1>케이스 {e(c["no"])}. {e(c["title"])}</h1>
<p class="note"><strong>과제 원문</strong>: {e(c["task"])}<br><span class="meta">{e(c["group"])} · 두 조건 모두 같은 원문, 같은 모델(claude-opus-5-5), 같은 도구 허용 목록. 조건마다 새 세션 3회(아래 데모와 표는 1회째 결과)</span></p>
<h2 id="howto">1. 조작 방법</h2>
<ol class="howto">{''.join(f'<li>{e(h)}</li>' for h in c["howto"])}</ol>
<h2 id="screens">2. 스킬 미적용 / 스킬 적용 화면</h2>
<div class="pair">
{demo_panel(c, "off", d)}
{demo_panel(c, "on", d)}
</div>
<h2 id="observed">3. 관찰 결과</h2>
<p class="meta">헤드리스 Chrome에서 CDP로 실제 키 입력(Tab, Enter, Esc 등)을 보내 확인했습니다. 판정 배지는 조건 이름과 별개로, 각 동작의 결과만 나타냅니다.</p>
<div class="tablewrap" role="region" aria-labelledby="obs-cap" tabindex="0">
<table><caption id="obs-cap">확인 항목별 결과 (케이스 {e(c["no"])})</caption>
<thead><tr><th scope="col">확인 항목</th><th scope="col">스킬 미적용(off)</th><th scope="col">스킬 적용(on)</th></tr></thead>
<tbody>{''.join(rows)}</tbody></table></div>
{''.join(f'<p>{e(n)}</p>' for n in c.get("notes", []))}
{rep_table(c, d)}
<h3>확인하지 못한 범위</h3>
<ul class="plain">{''.join(f'<li>{e(u)}</li>' for u in c["unverified"])}</ul>
<h2 id="criteria">4. 해당 검사항목</h2>
<ul class="plain">{''.join(crit_rows)}</ul>
<nav class="pager" aria-label="케이스 이동">
{f'<a href="{prev["id"]}.html">← 이전: 케이스 {e(prev["no"])}. {e(prev["title"])}</a>' if prev else '<span></span>'}
{f'<a href="{nxt["id"]}.html">다음: 케이스 {e(nxt["no"])}. {e(nxt["title"])} →</a>' if nxt else '<a href="../mapping.html">검사항목 33개 결과 보기 →</a>'}
</nav>
{DEMO_JS}'''
    return page(f'케이스 {c["no"]}. {c["title"]}', body, depth=1)


def ratio(x):
    if not x['observed']:
        return '<span class="meta">결과 없음</span>'
    full = x['passed'] == x['observed']
    return f'<strong class="{"status-verified" if full else "status-need"}">{x["passed"]}/{x["observed"]}</strong>'


def case_link(id, depth=0):
    c = next(cc for cc in J['cases'] if cc['id'] == id)
    return f'<a href="{"../" * depth}cases/{id}.html">{e(c["no"])}<span class="sr-only">번 케이스: {e(c["title"])}</span></a>'


def crit_table(cap_id, link_prefix):
    groups = []
    for pr in ['5. 인식의 용이성', '6. 운용의 용이성', '7. 이해의 용이성', '8. 견고성']:
        rows = []
        for x in [k for k in J['criteria'] if k['principle'] == pr]:
            rows.append(f'<tr><th scope="row"><a href="{link_prefix}#k{x["no"].replace(".", "-")}">{e(x["no"])} {e(x["name"])}</a></th>'
                        f'<td>{", ".join(case_link(i) for i in x["cases"])}</td><td>{ratio(x["off"])}</td><td>{ratio(x["on"])}</td><td>{e(x["compare"])}</td></tr>')
        groups.append(f'<tr class="grp"><th scope="colgroup" colspan="5">{e(pr)}</th></tr>' + ''.join(rows))
    return f"""<div class="tablewrap" role="region" aria-labelledby="{cap_id}" tabindex="0">
<table><caption id="{cap_id}">검사항목별 확인 항목 통과 수 (3회 실행 합계, 통과/관찰)</caption>
<thead><tr><th scope="col">검사항목</th><th scope="col">케이스</th><th scope="col">스킬 미적용(off)</th><th scope="col">스킬 적용(on)</th><th scope="col">비교</th></tr></thead>
<tbody>{"".join(groups)}</tbody></table></div>
<p class="meta">숫자는 그 검사항목에 연결된 확인 항목 판정을 3회 실행에 걸쳐 센 것입니다. ‘관찰’은 통과·부분·미통과로 판정한 수이고, 결과 화면이 없거나 도구로 재현하지 못한 미확인, 판단 보류는 뺐습니다.</p>"""


def index_page():
    CS = J['critStats']
    groups = []
    for g in J['groupOrder']:
        items = []
        for c in [x for x in J['cases'] if x['group'] == g]:
            r = REPROW[c['id']]
            items.append(f'<li><a href="cases/{c["id"]}.html">케이스 {e(c["no"])}. {e(c["title"])}</a>'
                         f'<div class="meta">검사항목 {e(", ".join(c["criteria"]))}</div>'
                         f'<div>스킬 미적용 {" ".join(badge(v) for v in r["off"])} · 스킬 적용 {" ".join(badge(v) for v in r["on"])}</div></li>')
        groups.append(f'<h3>{e(g)}</h3><ul class="caselist">{"".join(items)}</ul>')
    first = J['cases'][0]
    body = f"""<h1>kwcag-dev 스킬을 켜고 끈 화면, 검사항목 33개로 비교하기</h1>
<p class="lead">Claude Code에 설치한 kwcag-dev 스킬(v0.4.4)을 켠 상태와 끈 상태에서 같은 과제를 새 세션으로 실행했습니다. 결과 화면을 같은 키보드 조작으로 브라우저에서 확인하고, KWCAG 2.2 검사항목 33개별로 모았습니다.</p>
<div class="cta">
<a class="btn" href="cases/{first["id"]}.html">대표 데모 비교하기</a>
<a class="btn secondary" href="apply.html">내 프로젝트에 kwcag-dev 적용하기</a>
</div>
<p class="note"><strong>접근성을 지켰을 때와 안 지켰을 때 화면이 궁금하다면</strong> <a href="criteria.html">검사항목별로 보기</a>에서 33개 항목마다 두 화면을 나란히 비교할 수 있습니다.</p>
<h2 id="summary">한눈에 보기</h2>
<ul class="stats">
<li><strong>33개</strong>검사항목마다 브라우저에서 동작을 확인 (7.3.3은 스킬 적용 쪽 결과 없음)</li>
<li><strong>{CS["onMore"]}개</strong>스킬 적용이 분명히 더 많이 통과한 항목 (미적용이 더 많이 통과한 항목 {CS["offMore"]}개)</li>
<li><strong>{CS["same"]}개</strong>두 조건 결과가 같은 항목 (판정 1건 차이 {CS["small"]}개, 비교 불가 {CS["na"]}개)</li>
<li><strong>156회</strong>세션 실행 (26개 과제 × 조건 2개 × 3회)</li>
</ul>
<div class="note"><p>{"</p><p>".join(e(x) for x in J["headline"])}</p></div>
<h2 id="criteria">검사항목 33개 결과</h2>
{crit_table("idx-cap", "mapping.html")}
<h2 id="cases">케이스 목록</h2>
<p class="meta">케이스는 첫 번째 관련 검사항목의 원칙별로 묶었습니다. 배지는 3회 실행의 케이스 요약입니다. 각 케이스는 조작 방법 → 스킬 미적용/적용 화면 → 관찰 결과 → 해당 검사항목 순서입니다.</p>
{"".join(groups)}
<h2 id="files">보고서와 원자료</h2>
<ul class="plain">
<li><a href="{REPORT_URL}">한국어 보고서</a></li>
<li><a href="mapping.html">검사항목 33개별 결과</a></li>
<li><a href="{VERIFY_URL}">검증 기록(JSON, 스크린샷)</a> · <a href="{META.get("repo") or "../README.md"}">전체 자료(GitHub 저장소)</a> · 세션별 요약은 각 케이스 페이지의 ‘세션 기록’</li>
</ul>
<h2 id="about">이 자료에 대해</h2>
<div class="tablewrap" role="region" aria-labelledby="about-cap" tabindex="0"><table><caption id="about-cap">산출물 정보</caption><tbody>
<tr><th scope="row">만든 곳</th><td>{e(mv("publisher"))}</td></tr>
<tr><th scope="row">공개일</th><td>{e(META["published"])} (실험 2026-12-16~17)</td></tr>
<tr><th scope="row">라이선스</th><td>{e(mv("license"))}</td></tr>
<tr><th scope="row">실험 대상</th><td>kwcag-dev 스킬 v0.4.4 (KWCAG 2.2·NIA 제작기법 자료를 화면 작업에 적용하는 Claude Code 스킬).</td></tr>
<tr><th scope="row">실행 환경</th><td>Claude Code 2.1.332, 모델 claude-opus-5-5, 헤드리스 실행. 두 조건 모두 같은 도구 허용 목록을 썼고, 다른 사용자 스킬·플러그인(gstack 등)도 두 조건에 똑같이 켜져 있었습니다.</td></tr>
<tr><th scope="row">판정</th><td>결과 화면을 헤드리스 Chrome에서 같은 키보드·마우스 조작으로 확인한 기록을 보고 Claude(AI)가 판정했습니다. 사람 평가자가 독립적으로 검증하지 않았습니다. 자동 검사는 axe-core(MPL-2.0)를 썼습니다.</td></tr>
</tbody></table></div>
<h2 id="terms">용어</h2>
<dl class="terms">
<dt>스킬 미적용(off) · 스킬 적용(on)</dt><dd>kwcag-dev 스킬을 끈 상태와 켠 상태입니다. 과제 문장, 모델, 도구는 두 조건이 같습니다.</dd>
<dt>케이스</dt><dd>AI에게 맡긴 과제 하나입니다(케이스 1~26). 과제마다 조건별로 새 세션을 3번 실행했습니다.</dd>
<dt>1회째·2회째·3회째</dt><dd>같은 과제를 같은 조건으로 다시 실행한 순서입니다. 결과 파일 이름의 off-r2, on-r3 등이 이것입니다.</dd>
<dt>확인 항목</dt><dd>케이스마다 브라우저에서 직접 해 본 동작입니다(예: 첫 Tab에 ‘본문 바로가기’가 나오는지). 각 확인 항목은 검사항목 하나에 연결됩니다.</dd>
<dt>통과 · 부분 · 미통과</dt><dd>확인 항목의 판정입니다. 부분은 일부만 지킨 경우입니다.</dd>
<dt>미확인</dt><dd>결과 화면이 없거나(세션이 만들기 전에 질문하고 끝남) 검증 도구가 동작을 재현하지 못해 판정하지 않은 것입니다.</dd>
<dt>판단 보류</dt><dd>요청한 동작 자체가 기준과 충돌할 수 있어 판정하지 않은 것입니다(케이스 2).</dd>
<dt>설명용 예시</dt><dd>‘검사항목별로 보기’에서 나란히 보여 주는 지킨 예·안 지킨 예입니다. 이 사이트에서 직접 만든 것이며 실험 결과가 아닙니다.</dd>
</dl>"""
    return page('검사항목 33개로 본 실험 결과', body, current='index.html')


def mapping_page():
    secs = []
    for x in J['criteria']:
        rows = []
        for r in x['rows']:
            rows.append(f'<tr><th scope="row">{case_link(r["case"])} {e(r["label"])}</th>'
                        f'<td>{" ".join(badge(v) for v in r["off"])}</td><td>{" ".join(badge(v) for v in r["on"])}</td></tr>')
        cid = f'k{x["no"].replace(".", "-")}'
        issues = ''.join(f'<li><strong>{e(COND[cond])}</strong>: {e(t)}</li>' for cond in ('off', 'on') for t in x[cond]['issues'])
        secs.append(f"""<section aria-labelledby="{cid}">
<h3 id="{cid}">{e(x["no"])} {e(x["name"])}</h3>
<p><strong>스킬 미적용</strong> {ratio(x["off"])} · <strong>스킬 적용</strong> {ratio(x["on"])} · {e(x["compare"])}</p>
<p><strong>확인한 동작</strong>: {e(x["checked"])}</p>
<div class="tablewrap" role="region" aria-labelledby="{cid}-cap" tabindex="0">
<table><caption id="{cid}-cap">{e(x["no"])} 확인 항목별 3회 판정</caption>
<thead><tr><th scope="col">케이스와 확인 항목</th><th scope="col">스킬 미적용 1·2·3회째</th><th scope="col">스킬 적용 1·2·3회째</th></tr></thead>
<tbody>{"".join(rows)}</tbody></table></div>
{f'<p><strong>통과하지 못한 경우</strong></p><ul class="plain">{issues}</ul>' if issues else ''}
<p class="meta"><strong>확인하지 못한 범위</strong>: {e(x["unverified"])}</p>
</section>""")
    by = {}
    for sct, x in zip(secs, J['criteria']):
        by.setdefault(x['principle'], []).append(sct)
    body = f"""<h1>KWCAG 2.2 검사항목 33개별 결과</h1>
<p class="lead">검사항목 번호와 명칭은 kwcag-docs v1 목록(llms.txt)의 표기입니다. 각 항목에서 실제로 확인한 동작과, 그 동작을 두 조건에서 3번씩 실행해 판정한 결과입니다. 한 동작을 확인했다고 그 항목 전체를 검증한 것은 아닙니다.</p>
{crit_table("map-cap", "")}
{"".join(f'<h2 id="p{pr[0]}">{e(pr)}</h2>' + "".join(v) for pr, v in by.items())}"""
    return page('검사항목 33개별 결과', body, current='mapping.html')


def kid(no):
    return 'k' + no.replace('.', '-')


def learn_link(k, cond):
    if k[cond]['v'] not in LEARN_V:
        return ''
    return f'<br><a href="../learn.html#{kid(k["criterion"])}">왜 문제인지, 직접 확인하는 법 →</a>'


def axe_on_page(vname):
    """verify/<vname>.json 의 axe 위반 규칙 id 목록(모든 페이지 합침)."""
    p = f'{OUT}/verify/{vname}.json'
    if not os.path.exists(p):
        return None
    d = json.load(open(p, encoding='utf-8'))
    ids = []
    for v in d.get('pages', {}).values():
        ids += [a['id'] for a in (v.get('axe') or [])]
    return sorted(set(ids))


def lesson_rows():
    """학습 사례마다 axe가 그 결함을 잡았는지 계산."""
    cases = {c['id']: c for c in J['cases']}
    out = []
    for ls in L['lessons']:
        c = cases[ls['case']]
        chk = next(k for k in c['checks'] if k['criterion'] == ls['criterion'] and k[ls['cond']]['v'] in LEARN_V)
        found = axe_on_page(ls['verify'])
        related = L['criteria'][ls['criterion']]['axe']
        hit = sorted(set(found or []) & set(related))
        out.append({**ls, 'c': c, 'chk': chk, 'axeAll': found, 'axeHit': hit})
    return out


def learn_page():
    rows = lesson_rows()
    n = len(rows)
    caught = sum(1 for r in rows if r['axeHit'])
    clean = sum(1 for r in rows if r['axeAll'] == [])
    on_n = sum(1 for r in rows if r['cond'] == 'on')
    def crit_links(nos):
        return ', '.join('<a href="#%s">%s</a>' % (kid(x), e(crit_label(x))) for x in nos)
    habit = ''.join(
        f'<li><strong>{e(h["title"])}</strong><br>{e(h["detail"])}'
        f'<div class="meta">관련 검사항목: {crit_links(h["criteria"])}</div></li>'
        for h in L['habit'])
    cards = []
    for i, r in enumerate(rows, 1):
        g = L['criteria'][r['criterion']]
        if r['axeAll'] is None:
            axe_txt = '검증 기록 없음'
        elif r['axeHit']:
            axe_txt = f'잡음 ({", ".join(r["axeHit"])})'
        elif r['axeAll']:
            axe_txt = f'못 잡음. 이 페이지에서 axe가 보고한 위반은 이 결함과 무관한 규칙뿐({", ".join(r["axeAll"])})'
        else:
            axe_txt = '못 잡음. 이 페이지의 axe 위반 0건'
        hid = f'lesson-{i}'
        cards.append(f'''<section class="panel lesson" aria-labelledby="{hid}">
<h3 id="{hid}">{i}. {e(r["c"]["title"])} <span class="meta">({e(COND[r["cond"]])})</span></h3>
<p>{badge(r["chk"][r["cond"]]["v"])} <a href="#{kid(r["criterion"])}">{e(crit_label(r["criterion"]))}</a></p>
<dl>
<dt>무슨 일이 있었나</dt><dd>{e(r["what"])}</dd>
<dt>누가 불편한가</dt><dd>{e(g["who"])}</dd>
<dt>axe 자동 검사는?</dt><dd>{e(axe_txt)}</dd>
<dt>직접 확인하는 법</dt><dd><ol>{"".join(f"<li>{e(s)}</li>" for s in g["check"])}</ol></dd>
<dt>고치는 방향</dt><dd>{e(r["fix"])}</dd>
</dl>
<p class="meta"><a href="cases/{r["case"]}.html">케이스 {e(r["c"]["no"])} 화면과 판정 보기</a></p>
</section>''')
    crit_rows = []
    for c in CRIT:
        g = L['criteria'][c['no']]
        axe = ', '.join(g['axe']) if g['axe'] else '없음 (사람이 확인해야 함)'
        crit_rows.append(f'<tr id="{kid(c["no"])}"><th scope="row">{e(c["no"])}<br>{e(c["name"])}</th>'
                         f'<td>{e(g["who"])}</td><td>{e(g["why"])}</td>'
                         f'<td><ol>{"".join(f"<li>{e(s)}</li>" for s in g["check"])}</ol></td><td>{e(axe)}</td></tr>')
    no_axe = sum(1 for c in CRIT if not L['criteria'][c['no']]['axe'])
    body = f'''<h1>AI가 놓친 것으로 배우는 KWCAG</h1>
<p class="lead">AI가 접근성을 대체로 지켜 주는 시대에도 개발자가 알아야 할 것은 남습니다. 규칙을 외우는 것보다 <strong>AI가 만든 결과를 확인하는 습관</strong>이 중요합니다. 이 페이지는 이번 실험에서 AI가 실제로 만든 결함을 교재로 씁니다.</p>
<h2 id="numbers">숫자로 보기</h2>
<ul class="stats">
<li><strong>{n}건</strong>확인 항목에서 나온 결함 (미통과·부분. 판단 보류·미확인 제외)</li>
<li><strong>{n - caught} / {n}</strong>axe 자동 검사가 해당 결함을 잡지 못한 건수 (그중 {clean}건은 axe 위반 0건인 페이지)</li>
<li><strong>{on_n}건</strong>kwcag-dev 스킬을 켠 결과에서 나온 결함</li>
<li><strong>{no_axe} / 33</strong>관련 axe 규칙이 없는 KWCAG 검사항목</li>
</ul>
<div class="note"><p>자동 검사를 통과해도 키보드로 써 보면 막히는 화면이 나옵니다. 스킬을 켜도 마찬가지였습니다. 그래서 AI에 맡기더라도 마지막 5분은 사람이 확인해야 합니다.</p></div>
<h2 id="habit">AI 결과를 받으면: 5분 확인 습관</h2>
<ol class="howto">{habit}</ol>
<h2 id="lessons">실제 사례 {n}건</h2>
<p class="meta">각 사례의 판정은 헤드리스 Chrome에서 실제 키 입력으로 확인한 결과입니다. 'axe 자동 검사는?'은 같은 페이지의 axe-core 결과에 이 검사항목과 관련된 규칙이 있었는지를 계산한 값입니다.</p>
{"".join(cards)}
<h2 id="criteria">검사항목 33개: 누가, 왜, 어떻게 확인하나</h2>
<p class="meta">화면낭독기 확인은 NVDA·센스리더(Windows), VoiceOver(Mac) 기준입니다. 단축키는 NVDA와 VoiceOver 기본값입니다.</p>
<div class="tablewrap" role="region" aria-labelledby="learn-cap" tabindex="0">
<table><caption id="learn-cap">KWCAG 2.2 검사항목별 학습 안내</caption>
<thead><tr><th scope="col">검사항목</th><th scope="col">누가 불편한가</th><th scope="col">왜 중요한가</th><th scope="col">직접 확인하는 법</th><th scope="col">관련 axe 규칙</th></tr></thead>
<tbody>{"".join(crit_rows)}</tbody></table></div>'''
    return page('AI가 놓친 것 배우기', body, current='learn.html')


def apply_page():
    body = open(f'{OUT}/tools/apply-body.html', encoding='utf-8').read().replace('../보고서.md', REPORT_URL)
    return page('내 프로젝트에 kwcag-dev 적용하기', body, current='apply.html')


os.makedirs(f'{OUT}/site/cases', exist_ok=True)
open(f'{OUT}/site/index.html', 'w', encoding='utf-8').write(index_page())
open(f'{OUT}/site/mapping.html', 'w', encoding='utf-8').write(mapping_page())
open(f'{OUT}/site/apply.html', 'w', encoding='utf-8').write(apply_page())
open(f'{OUT}/site/learn.html', 'w', encoding='utf-8').write(learn_page())
cs = J['cases']
for i, c in enumerate(cs):
    open(f'{OUT}/site/cases/{c["id"]}.html', 'w', encoding='utf-8').write(case_page(c, cs[i - 1] if i else None, cs[i + 1] if i + 1 < len(cs) else None))
print('built', len(cs), 'case pages')
exec(open(f'{OUT}/tools/criteria_page.py', encoding='utf-8').read())
