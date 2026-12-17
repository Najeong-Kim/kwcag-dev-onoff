# -*- coding: utf-8 -*-
# build-site.py 끝에서 exec로 실행된다 (page, e, J, OUT, CNAME, case_link, ratio 사용).
import importlib.util as _ilu
_spec = _ilu.spec_from_file_location('examples_data', f'{OUT}/tools/examples_data.py')
_m = _ilu.module_from_spec(_spec); _spec.loader.exec_module(_m)
EXS = _m.EX
assert len(EXS) == 33 and [x['no'] for x in EXS] == [c['no'] for c in CRIT], 'examples must cover 33 criteria in order'
EXDIR = f'{OUT}/site/examples'
os.makedirs(f'{EXDIR}/assets', exist_ok=True)

open(f'{EXDIR}/assets/chart.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150">
<rect width="300" height="150" fill="#fff"/><line x1="30" y1="130" x2="290" y2="130" stroke="#8b95a1"/>
<rect x="45" y="70" width="40" height="60" fill="#3182f6"/><rect x="105" y="55" width="40" height="75" fill="#3182f6"/>
<rect x="165" y="85" width="40" height="45" fill="#3182f6"/><rect x="225" y="40" width="40" height="90" fill="#3182f6"/>
<g font-family="sans-serif" font-size="11" fill="#333" text-anchor="middle"><text x="65" y="145">1분기</text><text x="125" y="145">2분기</text><text x="185" y="145">3분기</text><text x="245" y="145">4분기</text>
<text x="65" y="64">120</text><text x="125" y="49">150</text><text x="185" y="79">90</text><text x="245" y="34">180</text></g></svg>''')
open(f'{EXDIR}/assets/captcha.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">
<rect width="120" height="40" fill="#eef0f3"/><path d="M0 28 C30 5 60 38 120 12" stroke="#8b95a1" stroke-width="2" fill="none"/>
<g font-family="serif" font-size="22" fill="#4e5968" font-style="italic"><text x="10" y="28" transform="rotate(-12 18 24)">7</text><text x="32" y="26" transform="rotate(10 38 22)">k</text>
<text x="54" y="30" transform="rotate(-6 60 25)">R</text><text x="76" y="25" transform="rotate(14 82 21)">2</text><text x="96" y="29" transform="rotate(-10 102 24)">w</text></g></svg>''')

EX_BASE = ('body{margin:0;padding:14px 16px;font:15px/1.6 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#191f28;background:#fff;word-break:keep-all}'
           'button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #c5ccd5;background:#f2f4f6;cursor:pointer}input,select{font:inherit;padding:5px 8px;border:1px solid #b0b8c1;border-radius:6px}'
           'a{color:#1b64da}p{margin:6px 0}.row{margin-top:8px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}')
TITLES = {('6.4.2', 'bad'): '페이지', ('6.4.2', 'good'): '공지사항 - 윈터마켓'}


def write_example(x, kind):
    d = x[kind]
    title = TITLES.get((x['no'], kind), f'{x["no"]} {"안 지킨 예" if kind == "bad" else "지킨 예"} (설명용)')
    lang = f' lang="{d["lang"]}"' if d['lang'] else ''
    js = f'<script>{d["js"]}</script>' if d['js'] else ''
    H1 = f'<h1 class="vh">{e(title)}</h1>' if kind == 'good' and '<h1' not in d['html'] else ''
    doc = f'''<!DOCTYPE html>
<html{lang}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<style>{EX_BASE}{d["css"]}</style>
</head>
<body>
{H1 + d["html"] if "<main" in d["html"] else "<main>" + H1 + d["html"] + "</main>"}
{js}
</body>
</html>
'''
    fn = f'{x["no"]}-{kind}.html'
    open(f'{EXDIR}/{fn}', 'w', encoding='utf-8').write(doc)
    return fn


CR_BY = {c['no']: c for c in J['criteria']}


def ex_panel(x, kind, fn):
    d = x[kind]; lab = '안 지킨 예' if kind == 'bad' else '지킨 예'
    pid = f'x{x["no"].replace(".", "-")}-{kind}'
    code = d['html'] + (f'\n<style>{d["css"]}</style>' if d['css'] else '') + (f'\n<script>{d["js"]}</script>' if d['js'] else '')
    if x['no'] == '7.1.1':
        code = ('<html>  <!-- lang 없음 -->\n' if kind == 'bad' else '<html lang="ko">\n') + code
    if x['no'] == '6.4.2':
        code = f'<title>{TITLES[(x["no"], kind)]}</title>\n' + code
    return f'''<section class="ex {kind}" aria-labelledby="{pid}-h">
<h3 id="{pid}-h"><span class="tag {kind}">{"✕" if kind == "bad" else "✓"}</span> {lab}<span class="sr-only"> ({e(x["no"])})</span></h3>
<iframe src="examples/{fn}" title="{e(x["no"])} {lab} 예시 화면" loading="lazy" style="height:{x["h"]}px"></iframe>
<p class="why">{e(d["why"])}</p>
<details><summary>코드 보기<span class="sr-only"> ({e(x["no"])} {lab})</span></summary><pre><code>{e(code)}</code></pre></details>
<p class="open"><a href="examples/{fn}">새 화면에서 열기<span class="sr-only"> ({e(x["no"])} {lab})</span></a></p>
</section>'''


def real_box(x):
    r = x['real']; cr = CR_BY[x['no']]
    res = f'스킬 미적용 {cr["off"]["passed"]}/{cr["off"]["observed"]} · 스킬 적용 {cr["on"]["passed"]}/{cr["on"]["observed"]}' if cr['on']['observed'] else f'스킬 미적용 {cr["off"]["passed"]}/{cr["off"]["observed"]} · 스킬 적용 결과 없음'
    if r.get('same'):
        gap = ' 다만 결과가 없거나 도구로 재현하지 못한 회차(미확인)가 있습니다: ' + '; '.join(cr['off']['gaps'] + cr['on']['gaps']) + '.' if (cr['off']['gaps'] or cr['on']['gaps']) else ''
        body = f'<p>이 실험(조건별 3회)에서는 두 조건 모두 관찰한 판정이 전부 통과였습니다.{e(gap)} 그래서 실험에서 나온 ‘안 지킨 예’는 없고, 위 예시는 이해를 돕기 위해 만든 것입니다.{(" " + e(r["note"])) if r.get("note") else ""}</p>'
    else:
        links = ' · '.join(f'<a href="../{p}">{e(t)}</a>' for t, p in r['links'])
        body = f'<p>{e(r["text"])}</p><p class="links">{links}</p>'
    return f'''<div class="real"><p class="real-h">실험에서 나온 실제 결과 <span class="score">{res}</span></p>{body}
<p class="meta"><a href="cases/{r["case"]}.html">관련 케이스 페이지</a> · <a href="mapping.html#k{x["no"].replace(".", "-")}">3회 판정 자세히</a></p></div>'''


DOT = '<span class="dot" aria-hidden="true"></span><span class="sr-only"> (실험 실제 사례 있음)</span>'


def criteria_page():
    secs, toc = {}, {}
    for x in EXS:
        fb, fg = write_example(x, 'bad'), write_example(x, 'good')
        cid = f'c{x["no"].replace(".", "-")}'
        pr = CR_BY[x['no']]['principle']
        has_real = not x['real'].get('same')
        toc.setdefault(pr, []).append(f'<li><a href="#{cid}"><span class="no">{e(x["no"])}</span> {e(CNAME[x["no"]])}{DOT if has_real else ""}</a></li>')
        secs.setdefault(pr, []).append(f'''<article class="crit" id="{cid}" aria-labelledby="{cid}-h">
<p class="eyebrow">{e(pr)}</p>
<h3 id="{cid}-h" class="crit-h"><span class="no">{e(x["no"])}</span> {e(CNAME[x["no"]])}</h3>
<p class="what">{e(x["what"])}</p>
<p class="try"><strong>해 보기</strong> {x["try_"]}</p>
<div class="pair2">{ex_panel(x, "bad", fb)}{ex_panel(x, "good", fg)}</div>
{real_box(x)}
</article>''')
    nreal = sum(1 for x in EXS if not x['real'].get('same'))
    tochtml = ''.join(f'<div class="tocgrp"><h3>{e(pr)}</h3><ul>{"".join(v)}</ul></div>' for pr, v in toc.items())
    body = f'''<section class="hero">
<p class="eyebrow">KWCAG 2.2 검사항목 33개</p>
<h1>지켰을 때와 안 지켰을 때, <br>화면으로 비교해 보세요</h1>
<p class="lead">33개 검사항목마다 접근성을 안 지킨 예와 지킨 예를 나란히 놓았습니다. 예시 안에서 직접 Tab을 누르거나 눌러 보며 차이를 느껴 보세요.</p>
<div class="note"><p><strong>예시와 실험 결과를 구분해 주세요.</strong> 나란히 놓은 두 화면은 이해를 돕기 위해 이 사이트에서 직접 만든 <strong>설명용 예시</strong>입니다. 각 항목 아래 ‘실험에서 나온 실제 결과’ 상자는 kwcag-dev 스킬 ON/OFF 실험의 실제 결과입니다. 그중 {nreal}개 항목(파란 점 표시)은 실험에서 실제로 지킨 화면과 안 지킨 화면이 모두 나왔고, 결과 파일로 바로 열어 볼 수 있습니다.</p></div>
</section>
<nav class="toc" aria-labelledby="toc-h"><h2 id="toc-h">항목 바로 가기</h2>{tochtml}</nav>
{"".join(f'<section class="prgrp" aria-labelledby="g{pr[0]}"><h2 id="g{pr[0]}">{e(pr)}</h2>{"".join(v)}</section>' for pr, v in secs.items())}'''
    return page('검사항목별로 보기: 지킨 예와 안 지킨 예', body, current='criteria.html')


open(f'{OUT}/site/criteria.html', 'w', encoding='utf-8').write(criteria_page())
print('criteria page + 66 examples')
