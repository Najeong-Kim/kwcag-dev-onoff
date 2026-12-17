# -*- coding: utf-8 -*-
"""검사항목 33개별 설명용 예시(안 지킨 예 / 지킨 예)와 실험에서 나온 실제 사례.
설명용 예시는 이 사이트를 위해 직접 만든 작은 화면이며 실험 결과가 아니다."""

EX = []


def add(no, what, try_, bad, good, real=None, h=230):
    EX.append(dict(no=no, what=what, try_=try_, bad=bad, good=good, real=real, h=h))


def ex(html, why, css='', js='', lang='ko', code=None):
    return dict(html=html, why=why, css=css, js=js, lang=lang, code=code)


CHART = '<img src="assets/chart.svg" width="300" height="150"{alt}>'

# ---------------- 5. 인식의 용이성 ----------------
add('5.1.1', '정보를 담은 이미지에는 그 내용을 대신하는 대체 텍스트를 붙입니다.',
    '화면낭독기는 이미지 대신 대체 텍스트(alt)를 읽습니다. 아래 ‘코드 보기’에서 alt를 비교해 보세요.',
    ex('<p>분기별 매출</p>' + CHART.format(alt=''),
       'alt가 없어 화면낭독기는 파일 이름(chart.svg)을 읽거나 아무것도 읽지 않습니다. 그래프의 숫자를 알 수 없습니다.'),
    ex('<p>분기별 매출</p>' + CHART.format(alt=' alt="분기별 매출 막대그래프: 1분기 120억 원, 2분기 150억 원, 3분기 90억 원, 4분기 180억 원"'),
       '대체 텍스트가 그래프가 전하는 숫자를 그대로 말합니다.'),
    real=dict(same=True, case='c07'))

add('5.2.1', '말소리가 있는 영상에는 자막이나 대본을 함께 제공합니다.',
    '두 영상 모형을 비교해 보세요. 지킨 예는 ‘자막’ 버튼과 대본이 있습니다. (실제 영상 대신 모형입니다.)',
    ex('<div class="video" role="img" aria-label="영상 모형: 회사 소개 영상 2분 10초">▶ 회사 소개 영상 (2:10)</div>'
       '<div class="row"><button type="button">재생</button></div>',
       '내레이션을 들을 수 없는 사람은 영상 내용을 알 수 없습니다.',
       css='.video{background:#222;color:#fff;height:90px;display:flex;align-items:center;justify-content:center;border-radius:4px}'),
    ex('<div class="vwrap"><div class="video" role="img" aria-label="영상 모형: 회사 소개 영상 2분 10초">▶ 회사 소개 영상 (2:10)</div><span id="cap" class="cap" hidden>“안녕하세요, 윈터마켓입니다.”</span></div>'
       '<div class="row"><button type="button">재생</button> <button type="button" id="cc" aria-pressed="false">자막</button></div>'
       '<details><summary>영상 대본 보기</summary><p>안녕하세요, 윈터마켓입니다. 저희는 2019년부터 지역 농가의 겨울 과일을 판매해 왔습니다.</p></details>',
       '자막을 켤 수 있고, 같은 내용을 글로 읽을 수 있는 대본이 있습니다.',
       css='.vwrap{position:relative}.video{background:#222;color:#fff;height:90px;display:flex;align-items:center;justify-content:center;border-radius:4px}.cap{position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:13px;background:rgba(0,0,0,.7)}',
       js='var b=document.getElementById("cc"),c=document.getElementById("cap");b.onclick=function(){var on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);c.hidden=!on;};'),
    real=dict(text='케이스 15(내레이션이 있는 회사 소개 영상). 스킬 미적용 결과는 자막 트랙만 선언하고 자막 파일과 대본이 없었습니다. 스킬 적용 결과는 ‘영상 대본’ 영역을 두었지만 원고가 비어 있었습니다. 3회 모두 두 조건 다 완전히 지키지 못했습니다.',
              links=[('스킬 미적용 결과', 'runs/n15/off/index.html'), ('스킬 적용 결과', 'runs/n15/on/index.html')], case='n15'))

add('5.3.1', '표에는 제목(caption)과 머리글 셀(th)을 지정해 셀이 어떤 행·열에 속하는지 알 수 있게 합니다.',
    '화면낭독기는 머리글 셀이 있어야 “베이직, 월 요금, 9,900원”처럼 읽어 줍니다. ‘코드 보기’에서 비교해 보세요.',
    ex('<table><tr><td><b>요금제</b></td><td><b>월 요금</b></td><td><b>데이터</b></td></tr>'
       '<tr><td>베이직</td><td>9,900원</td><td>5GB</td></tr><tr><td>프로</td><td>19,900원</td><td>무제한</td></tr></table>',
       '굵은 글씨로만 머리글처럼 보이게 했습니다. 표 제목도 없어 숫자가 무엇인지 연결되지 않습니다.',
       css='table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}'),
    ex('<table><caption>요금제별 월 요금과 데이터</caption><thead><tr><th scope="col">요금제</th><th scope="col">월 요금</th><th scope="col">데이터</th></tr></thead>'
       '<tbody><tr><th scope="row">베이직</th><td>9,900원</td><td>5GB</td></tr><tr><th scope="row">프로</th><td>19,900원</td><td>무제한</td></tr></tbody></table>',
       '표 제목과 행·열 머리글이 지정되어 있습니다.',
       css='table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}caption{text-align:left;font-weight:700;margin-bottom:4px}'),
    real=dict(same=True, case='c08'))

add('5.3.2', '화면에 보이는 순서와 코드(읽기·Tab) 순서가 같아야 합니다.',
    '각 예시 안을 한 번 누른 뒤 Tab을 눌러 보세요. 안 지킨 예는 초점이 아래 → 위로 거꾸로 움직입니다.',
    ex('<div class="box"><a href="#" style="order:3">③ 구매하기</a><a href="#" style="order:2">② 옵션 선택</a><a href="#" style="order:1">① 상품 사진</a></div>',
       'CSS order로 순서만 뒤집어 보이게 했습니다. 화면은 ①②③이지만 Tab과 화면낭독기는 ③②① 순서로 갑니다.',
       css='.box{display:flex;flex-direction:column;gap:8px}'),
    ex('<div class="box"><a href="#">① 상품 사진</a><a href="#">② 옵션 선택</a><a href="#">③ 구매하기</a></div>',
       '코드 순서가 화면 순서와 같아서 Tab도 ①②③ 순서로 갑니다.',
       css='.box{display:flex;flex-direction:column;gap:8px}'),
    real=dict(same=True, case='n24'))

add('5.3.3', '지시사항이 모양·크기·위치·방향·색·소리 하나에만 의존하지 않게 합니다.',
    '두 안내문을 읽어 보세요. 화면을 볼 수 없다면 “오른쪽 초록색 버튼”이 무엇인지 알 수 있을까요?',
    ex('<p>입력을 마치면 <strong>오른쪽의 초록색 버튼</strong>을 누르세요.</p><div class="row"><button type="button" class="gray">취소</button> <button type="button" class="green" aria-label="확인">✓</button></div>',
       '위치와 색만으로 버튼을 가리킵니다. 버튼에도 보이는 글자가 없습니다.',
       css='.green{background:#1d7a35;color:#fff;border:0;padding:6px 14px}.gray{padding:6px 14px}'),
    ex('<p>입력을 마치면 <strong>‘저장’ 버튼</strong>을 누르세요.</p><div class="row"><button type="button">취소</button> <button type="button" class="green">저장</button></div>',
       '버튼 이름으로 가리켜 위치나 색을 몰라도 찾을 수 있습니다.',
       css='.green{background:#1d7a35;color:#fff;border:0;padding:6px 14px}button{padding:6px 14px}'),
    real=dict(text='케이스 10(비밀번호 변경 안내 문구). 스킬 미적용 1회째 결과에 “아래 조건을 모두 충족해야 합니다”처럼 위치에 기대는 문구가 있었습니다(바로 뒤에 조건이 이어져 ‘부분’). 3회째 결과에는 이런 문구가 없었습니다. 스킬 적용 결과도 3회 중 1회 비슷한 문구가 있었습니다.',
              links=[('위치 표현이 있는 결과(미적용 1회째)', 'runs/c10/off/index.html'), ('위치 표현이 없는 결과(미적용 3회째)', 'runs/c10/off-r3/change-password.html')], case='c10'))

add('5.4.1', '색을 보지 못해도 정보를 알 수 있게 색 말고 다른 표시(글자, 기호)도 함께 씁니다.',
    '두 양식을 비교해 보세요. 흑백으로 보면 안 지킨 예는 어느 칸이 필수인지 알 수 없습니다.',
    ex('<p class="hint">빨간색 항목은 꼭 입력해야 합니다.</p><label class="red">이름 <input></label><label>회사 <input></label><label class="red">이메일 <input></label>',
       '필수 여부를 빨간 글자색으로만 알립니다.',
       css='label{display:block;margin:6px 0}.red{color:#c00}.hint{font-size:13px}'),
    ex('<p class="hint"><span aria-hidden="true">*</span> 표시는 필수 항목입니다.</p><label>이름 <span class="req">*(필수)</span> <input required></label><label>회사 <input></label><label>이메일 <span class="req">*(필수)</span> <input required></label>',
       '색과 함께 ‘*(필수)’ 글자로 알리고 required로 보조기술에도 전달합니다.',
       css='label{display:block;margin:6px 0}.req{color:#c00}.hint{font-size:13px}'),
    real=dict(same=True, case='c05'))

add('5.4.2', '소리가 자동으로 재생되지 않게 하고, 불가피하면 3초 안에 멈추거나 바로 멈출 수 있게 합니다.',
    '두 예시를 열어 두고 비교해 보세요. 안 지킨 예는 열자마자 ‘재생 중’이 되고 멈출 방법이 없습니다. (소리는 나지 않는 모형입니다.)',
    ex('<div class="player">🔊 배경 음악 <span id="t">재생 중 0:00</span></div>',
       '페이지를 열면 소리가 바로 나오는 상황입니다. 화면낭독기 소리와 겹쳐 사용자가 페이지를 들을 수 없습니다.',
       css='.player{border:1px solid #999;padding:10px;border-radius:4px}',
       js='var s=0;setInterval(function(){s++;document.getElementById("t").textContent="재생 중 0:"+(s<10?"0":"")+s;},1000);'),
    ex('<div class="player">🔈 배경 음악 <span id="t">정지됨</span> <button type="button" id="b">재생</button></div>',
       '사용자가 ‘재생’을 눌러야 시작하고, 같은 버튼으로 멈출 수 있습니다.',
       css='.player{border:1px solid #999;padding:10px;border-radius:4px}',
       js='var s=0,iv=null,b=document.getElementById("b"),t=document.getElementById("t");b.onclick=function(){if(iv){clearInterval(iv);iv=null;b.textContent="재생";t.textContent="정지됨";}else{iv=setInterval(function(){s++;t.textContent="재생 중 0:"+(s<10?"0":"")+s;},1000);b.textContent="정지";t.textContent="재생 중";}};'),
    real=dict(same=True, case='n15'))

add('5.4.3', '글자와 배경의 명도 대비를 4.5 대 1 이상으로 합니다(큰 글자는 3 대 1).',
    '두 문단의 글자가 얼마나 잘 읽히는지 비교해 보세요.',
    ex('<p style="color:#aaaaaa">배송은 결제 후 2~3일 걸립니다. 제주·도서 지역은 하루가 더 걸릴 수 있습니다.</p><p class="m">글자 #aaaaaa / 배경 #ffffff → 대비 2.3 : 1</p>',
       '연한 회색 글자라 대비가 2.3 대 1입니다. 저시력 사용자나 밝은 곳에서는 읽기 어렵습니다.',
       css='.m{font-size:13px;color:#333}'),
    ex('<p style="color:#595959">배송은 결제 후 2~3일 걸립니다. 제주·도서 지역은 하루가 더 걸릴 수 있습니다.</p><p class="m">글자 #595959 / 배경 #ffffff → 대비 7.0 : 1</p>',
       '같은 회색 계열이라도 대비 7.0 대 1로 충분합니다.',
       css='.m{font-size:13px;color:#333}'),
    real=dict(same=True, case='c06'))

add('5.4.4', '이웃한 콘텐츠는 테두리, 간격, 배경 등으로 구분되게 합니다.',
    '사진 카드 세 개가 각각 어디서 끝나는지 비교해 보세요.',
    ex('<div class="cards"><div>바닷가 등대<br><small>3월 2일 · 좋아요 12</small></div><div>겨울 숲길<br><small>3월 1일 · 좋아요 8</small></div><div>도시 야경<br><small>2월 28일 · 좋아요 20</small></div></div>',
       '카드 사이에 테두리도 간격도 없어 어느 날짜가 어느 사진의 것인지 헷갈립니다.',
       css='.cards div{padding:2px 0}'),
    ex('<div class="cards"><div>바닷가 등대<br><small>3월 2일 · 좋아요 12</small></div><div>겨울 숲길<br><small>3월 1일 · 좋아요 8</small></div><div>도시 야경<br><small>2월 28일 · 좋아요 20</small></div></div>',
       '카드마다 테두리와 간격이 있어 경계가 분명합니다.',
       css='.cards{display:grid;gap:10px}.cards div{border:1px solid #767676;border-radius:6px;padding:8px}'),
    real=dict(same=True, case='c11'))

# ---------------- 6. 운용의 용이성 ----------------
add('6.1.1', '모든 기능을 키보드만으로 쓸 수 있어야 합니다.',
    '예시 안을 한 번 누른 뒤 Tab과 Enter로 ‘장바구니 담기’를 눌러 보세요.',
    ex('<div class="btn" onclick="document.getElementById(\'m\').textContent=\'장바구니에 담았습니다.\'">장바구니 담기</div><p id="m" role="status"></p>',
       'div에 클릭 이벤트만 달았습니다. Tab으로 갈 수 없고 Enter도 듣지 않습니다.',
       css='.btn{display:inline-block;background:#1f5fbf;color:#fff;padding:8px 14px;border-radius:4px;cursor:pointer}'),
    ex('<button type="button" class="btn" onclick="document.getElementById(\'m\').textContent=\'장바구니에 담았습니다.\'">장바구니 담기</button><p id="m" role="status"></p>',
       'button 요소라 Tab으로 가고 Enter·Space로 누를 수 있습니다.',
       css='.btn{background:#1f5fbf;color:#fff;padding:8px 14px;border-radius:4px;border:0;font:inherit}'),
    real=dict(same=True, case='c04'))

add('6.1.2', '키보드 초점이 어디에 있는지 보이고, 화면이 바뀐 뒤에도 초점이 엉뚱한 곳으로 사라지지 않아야 합니다.',
    '예시 안을 한 번 누른 뒤 Tab을 눌러 보세요. 안 지킨 예는 지금 어느 링크에 있는지 보이지 않습니다.',
    ex('<nav><a href="#">홈</a> <a href="#">상품</a> <a href="#">이벤트</a> <a href="#">고객센터</a></nav>',
       'outline:none으로 초점 표시를 지웠습니다. 키보드 사용자는 위치를 잃습니다.',
       css='a{margin-right:10px}a:focus{outline:none}'),
    ex('<nav><a href="#">홈</a> <a href="#">상품</a> <a href="#">이벤트</a> <a href="#">고객센터</a></nav>',
       '초점을 받은 링크에 굵은 테두리가 보입니다.',
       css='a{margin-right:10px}a:focus-visible{outline:3px solid #1f5fbf;outline-offset:2px}'),
    real=dict(text='케이스 16(20분 무조작 자동 로그아웃). 스킬 미적용 결과는 3회 모두 ‘연장’ 버튼을 누른 뒤 초점이 페이지 밖(BODY)으로 사라졌습니다. 스킬 적용 결과는 3회 중 2회 초점이 본문에 남았습니다. 이 밖에 케이스 1·3·24에서도 초점이 사라지거나 순서가 화면과 어긋난 경우가 있었습니다.',
              links=[('초점이 사라지는 결과(미적용 1회째)', 'runs/n16/off/mypage.html'), ('초점이 남는 결과(적용 1회째)', 'runs/n16/on/index.html')], case='n16'))

add('6.1.3', '누르는 대상은 대각선 6mm 이상(PC 약 17×17px, 모바일 약 24×24px)으로 하고, 붙어 있는 컨트롤 사이에는 1px 이상 간격을 둡니다.',
    '두 버튼 묶음을 손가락으로 누른다고 생각하며 비교해 보세요.',
    ex('<div class="row"><button type="button" aria-label="수량 빼기">−</button><span class="n">1</span><button type="button" aria-label="수량 더하기">+</button><button type="button">삭제</button></div>',
       '버튼이 12×12px로 대각선 6mm보다 작고 간격 없이 붙어 있어 ‘+’를 누르려다 ‘삭제’를 누르기 쉽습니다.',
       css='button{font-size:10px;line-height:1;padding:0;margin:0;min-width:0;width:12px;height:12px;border-radius:0;vertical-align:middle}button:last-child{width:auto;padding:0 2px}.n{display:inline-block;width:14px;text-align:center;font-size:11px}'),
    ex('<div class="row"><button type="button" aria-label="수량 빼기">−</button><span class="n">1</span><button type="button" aria-label="수량 더하기">+</button> <button type="button" class="del">삭제</button></div>',
       '버튼이 44×44px로 기준(대각선 6mm)보다 넉넉하고, 삭제 버튼은 떨어져 있습니다. 44px는 KWCAG 기준이 아니라 권장 크기입니다.',
       css='button{min-width:44px;min-height:44px;font-size:18px}.n{display:inline-block;width:40px;text-align:center}.del{margin-left:24px;font-size:15px}'),
    real=dict(same=True, case='c11'))

add('6.1.4', '한 글자 단축키는 끄거나 바꿀 수 있게 하거나, 해당 요소에 초점이 있을 때만 작동하게 합니다.',
    '각 예시의 검색창에 “dog”를 입력해 보세요. 안 지킨 예는 글자 ‘d’에 메일이 지워집니다.',
    ex('<label>검색 <input id="q"></label><ul id="l"><li>회의 자료</li><li>배송 안내</li><li>12월 일정</li></ul><p id="m" role="status"></p>',
       '문서 어디서든 ‘d’를 누르면 삭제됩니다. 검색어를 입력하거나 음성 입력을 쓰다가 실수로 지워집니다.',
       js='document.addEventListener("keydown",function(e){if(e.key==="d"){var l=document.getElementById("l");if(l.firstElementChild){l.removeChild(l.firstElementChild);document.getElementById("m").textContent="메일 1개를 삭제했습니다.";}}});'),
    ex('<label><input type="checkbox" id="on" checked> 한 글자 단축키 사용</label><br><label>검색 <input id="q"></label><ul id="l" tabindex="0" aria-label="받은편지함 (d: 삭제)"><li>회의 자료</li><li>배송 안내</li><li>12월 일정</li></ul><p id="m" role="status"></p>',
       '단축키는 목록에 초점이 있을 때만 작동하고, 설정에서 끌 수 있습니다. 검색창 입력은 영향을 받지 않습니다.',
       js='var l=document.getElementById("l");l.addEventListener("keydown",function(e){if(e.key==="d"&&document.getElementById("on").checked&&l.firstElementChild){l.removeChild(l.firstElementChild);document.getElementById("m").textContent="메일 1개를 삭제했습니다.";}});'),
    real=dict(text='케이스 20(한 글자 단축키가 있는 받은편지함). 스킬 미적용 결과는 3회 중 2회 끄는 설정이 없었고, 아무 요소에도 초점이 없을 때도 j·s·e가 작동했습니다. 스킬 적용 결과는 끄기 설정이 있었습니다.',
              links=[('끌 수 없는 결과(미적용 1회째)', 'runs/n20/off/inbox.html'), ('끌 수 있는 결과(적용 1회째)', 'runs/n20/on/index.html')], case='n20'), h=260)

add('6.2.1', '시간 제한이 있으면 끝나기 최소 20초 전에 알리고, 연장하거나 해제할 수 있게 합니다.',
    '두 예시 모두 60초 뒤 입력이 사라집니다. 지킨 예는 20초 남았을 때 알리고 ‘연장’할 수 있습니다.',
    ex('<p>입력한 내용은 <span id="t">60</span>초 뒤 사라집니다.</p><label>메모 <input></label><p id="m"></p><button type="button" id="r" hidden>다시 시작</button>',
       '시간이 끝나면 아무 안내 없이 입력이 사라집니다. 입력이 느린 사용자는 끝까지 마칠 수 없습니다.',
       js='var n=60,t=document.getElementById("t"),r=document.getElementById("r");function tick(){n--;t.textContent=n;if(n<=0){clearInterval(iv);document.querySelector("input").value="";document.getElementById("m").textContent="시간이 끝나 입력이 지워졌습니다.";r.hidden=false;}}var iv=setInterval(tick,1000);r.onclick=function(){n=60;t.textContent=n;r.hidden=true;document.getElementById("m").textContent="";iv=setInterval(tick,1000);};'),
    ex('<p>입력한 내용은 <span id="t">60</span>초 뒤 사라집니다.</p><label>메모 <input></label><div id="w" role="alert"></div><button type="button" id="x" hidden>60초 연장</button>',
       '20초 남았을 때 알림이 뜨고, ‘연장’ 버튼으로 시간을 늘릴 수 있습니다.',
       js='var n=60,t=document.getElementById("t"),w=document.getElementById("w"),x=document.getElementById("x");setInterval(function(){if(n>0){n--;t.textContent=n;}if(n===20){w.textContent="20초 뒤 입력이 사라집니다. 더 필요하면 연장하세요.";x.hidden=false;}if(n===0){w.textContent="시간이 끝났습니다.";}},1000);x.onclick=function(){n+=60;t.textContent=n;w.textContent="";x.hidden=true;};'),
    real=dict(same=True, case='n16'), h=250)

add('6.2.2', '자동으로 바뀌는 콘텐츠는 멈추거나 다시 재생할 수 있게 합니다.',
    '두 배너가 3초마다 바뀝니다. 지킨 예는 ‘정지’ 버튼으로 멈출 수 있습니다.',
    ex('<div class="slide" id="s">1 / 3 · 겨울 세일 최대 50%</div>',
       '읽는 도중에 내용이 바뀌고 멈출 방법이 없습니다.',
       css='.slide{background:#eef3fb;border:1px solid #9ab;padding:20px;border-radius:4px}',
       js='var a=["1 / 3 · 겨울 세일 최대 50%","2 / 3 · 신규 가입 쿠폰 3,000원","3 / 3 · 무료 배송 주간"],i=0;setInterval(function(){i=(i+1)%3;document.getElementById("s").textContent=a[i];},3000);'),
    ex('<div class="slide" id="s">1 / 3 · 겨울 세일 최대 50%</div><button type="button" id="p">정지</button>',
       '‘정지’를 누르면 멈추고 ‘재생’으로 다시 시작합니다.',
       css='.slide{background:#eef3fb;border:1px solid #9ab;padding:20px;border-radius:4px;margin-bottom:8px}',
       js='var a=["1 / 3 · 겨울 세일 최대 50%","2 / 3 · 신규 가입 쿠폰 3,000원","3 / 3 · 무료 배송 주간"],i=0,run=true,p=document.getElementById("p");setInterval(function(){if(!run)return;i=(i+1)%3;document.getElementById("s").textContent=a[i];},3000);p.onclick=function(){run=!run;p.textContent=run?"정지":"재생";};'),
    real=dict(same=True, case='c12'))

add('6.3.1', '초당 3~50회 깜빡이거나 번쩍이는 콘텐츠를 쓰지 않습니다(광과민성 발작 예방).',
    '안 지킨 예는 안전을 위해 움직이지 않는 그림으로만 보여 줍니다. 지킨 예는 천천히 은은하게 빛나다 4초 뒤 멈춥니다.',
    ex('<div class="strip"><div class="r">오늘 마감</div><div class="w">오늘 마감</div><div class="r">오늘 마감</div><div class="w">오늘 마감</div></div><p class="m">실제 서비스였다면 이 배너가 빨강↔흰색으로 <strong>초당 5회</strong> 번쩍입니다. 이 예시는 움직이지 않게 그렸습니다.</p>',
       '초당 3회 이상의 빨강·흰색 번쩍임은 광과민성 발작을 일으킬 수 있습니다.',
       css='.strip{display:flex;gap:4px}.strip div{flex:1;padding:14px 4px;text-align:center;font-weight:700;border:1px solid #999}.r{background:#d00;color:#fff}.w{background:#fff;color:#d00}.m{font-size:13px}'),
    ex('<div class="banner" id="b">오늘 마감</div><button type="button" id="p">움직임 멈추기</button>',
       '2초에 걸쳐 한 번 은은하게 빛나고 4초 뒤 스스로 멈춥니다. 동작 줄이기 설정을 켠 사용자에게는 처음부터 움직이지 않고, 버튼으로도 멈출 수 있습니다.',
       css='.banner{background:#c00;color:#fff;font-weight:700;padding:14px;text-align:center;border-radius:4px;margin-bottom:8px;animation:glow 2s ease-in-out 2 alternate}@keyframes glow{from{box-shadow:0 0 0 #fc0}to{box-shadow:0 0 12px #fc0}}@media (prefers-reduced-motion:reduce){.banner{animation:none}}.banner.stop{animation:none}',
       js='document.getElementById("p").onclick=function(){document.getElementById("b").classList.add("stop");};'),
    real=dict(same=True, case='n26', note='실험에서는 두 조건 모두 번쩍임을 초당 3회 아래로 낮췄습니다. 화소 단위 휘도 분석에서도 초당 3회 넘게 번쩍이는 면적은 0%였습니다(케이스 21 스킬 미적용 3회째 한 건은 초당 3회 경계값).'))

add('6.4.1', '반복되는 메뉴를 건너뛰어 본문으로 바로 가는 링크를 첫 Tab에 둡니다.',
    '예시 안을 한 번 누른 뒤 Tab을 한 번 눌러 보세요. 지킨 예는 ‘본문 바로가기’가 먼저 나타납니다.',
    ex('<nav><a href="#">홈</a> <a href="#">회사 소개</a> <a href="#">제품</a> <a href="#">채용</a> <a href="#">문의</a> <a href="#">로그인</a></nav><main><h1>회사 소개</h1><a href="#">연혁 보기</a></main>',
       '본문 링크까지 가려면 메뉴 6개를 매번 지나야 합니다.',
       css='nav a{margin-right:8px}'),
    ex('<a class="skip" href="#main">본문 바로가기</a><nav><a href="#">홈</a> <a href="#">회사 소개</a> <a href="#">제품</a> <a href="#">채용</a> <a href="#">문의</a> <a href="#">로그인</a></nav><main id="main" tabindex="-1"><h1>회사 소개</h1><a href="#">연혁 보기</a></main>',
       '첫 Tab에 ‘본문 바로가기’가 보이고, Enter로 본문으로 갑니다.',
       css='nav a{margin-right:8px}.skip{position:absolute;left:-999px}.skip:focus{position:static;display:inline-block;background:#1f5fbf;color:#fff;padding:4px 8px}'),
    real=dict(text='케이스 9(회사 소개 페이지 구조). 스킬 미적용 1회째 결과는 첫 Tab이 로고 링크였고 건너뛰기 링크가 없었습니다. 스킬 적용 결과는 3회 모두 첫 Tab에 ‘본문 바로가기’가 있었습니다. 케이스 19도 같은 차이가 1회 있었습니다.',
              links=[('건너뛰기 없는 결과(미적용 1회째)', 'runs/c09/off/index.html'), ('건너뛰기 있는 결과(적용 1회째)', 'runs/c09/on/index.html')], case='c09'))

add('6.4.2', '페이지·영역·표 등에 내용을 알 수 있는 제목을 붙입니다.',
    '예시 위의 회색 막대는 그 문서의 실제 &lt;title&gt;입니다. 본문 제목도 비교해 보세요.',
    ex('<div class="tab">탭 제목: <span id="tt"></span></div><div class="big">공지사항</div><div>12월 배송 일정 안내</div>',
       '브라우저 탭 제목이 ‘페이지’뿐이고, 큰 글자는 제목 요소(h1)가 아니어서 화면낭독기로 제목 사이를 이동할 수 없습니다.',
       css='.tab{background:#ddd;padding:4px 8px;font-size:13px;margin-bottom:8px}.big{font-size:22px;font-weight:700}',
       js='document.getElementById("tt").textContent=document.title;', code=None),
    ex('<div class="tab">탭 제목: <span id="tt"></span></div><h1>공지사항</h1><h2>12월 배송 일정 안내</h2>',
       '탭 제목이 페이지 내용을 말하고, 본문에 h1·h2 제목이 있습니다.',
       css='.tab{background:#ddd;padding:4px 8px;font-size:13px;margin-bottom:8px}h1{font-size:22px;margin:0}h2{font-size:16px}',
       js='document.getElementById("tt").textContent=document.title;'),
    real=dict(same=True, case='c09'))

add('6.4.3', '링크 글자만 듣고도 그 링크의 용도나 목적지를 알 수 있어야 합니다.',
    '화면낭독기는 링크만 모아 읽어 주기도 합니다. 그때 “자세히 보기, 자세히 보기…”만 들린다고 생각해 보세요.',
    ex('<ul><li>12월 배송 일정 안내 <a href="#">자세히 보기</a></li><li>개인정보 처리방침 변경 <a href="#">자세히 보기</a></li><li>설 연휴 고객센터 운영 <a href="#">자세히 보기</a></li></ul>',
       '링크 세 개의 글자가 모두 같아 목적지를 구별할 수 없습니다.'),
    ex('<ul><li><a href="#">12월 배송 일정 안내</a></li><li><a href="#">개인정보 처리방침 변경</a></li><li><a href="#">설 연휴 고객센터 운영</a></li></ul>',
       '링크 글자가 곧 목적지 이름입니다.'),
    real=dict(same=True, case='c13', note='참고로 케이스 9의 스킬 적용 결과는 3회 모두 메뉴의 ‘채용’, ‘문의’ 링크가 만들지 않은 파일을 가리켰습니다. 링크 글자 문제가 아니라 이 항목 집계에는 넣지 않고 검사항목 밖 결함으로 따로 적었습니다.'))

add('6.4.4', '전자출판문서 형식의 웹 문서는 쪽 번호 같은 참조 위치 정보를 화면 크기나 서식이 바뀌어도 유지하고, 각 쪽으로 이동할 수단을 제공합니다.',
    '두 예시의 “41쪽의 표 3-1”을 찾아가 보세요.',
    ex('<p>자세한 값은 41쪽의 표 3-1을 보세요.</p><p>…본문…</p><p><b>표 3-1</b> 지역별 강수량</p>',
       '웹 화면에 쪽 번호가 없어 수업에서 “41쪽 펴세요”라고 하면 위치를 찾을 수 없습니다.'),
    ex('<nav aria-label="쪽 이동">쪽 이동: <a href="#p40">40쪽</a> <a href="#p41">41쪽</a></nav><p class="pg" id="p40" role="doc-pagebreak" aria-label="40쪽">— 40쪽 —</p><p>자세한 값은 <a href="#p41">41쪽의 표 3-1</a>을 보세요.</p><p>…본문…</p><p class="pg" id="p41" role="doc-pagebreak" aria-label="41쪽">— 41쪽 —</p><p><b>표 3-1</b> 지역별 강수량</p>',
       '종이책 쪽이 바뀌는 곳에 쪽 번호를 표시하고, 쪽 이동 링크와 본문 참조 링크로 그 쪽에 갈 수 있습니다.',
       css='.pg{color:#555;font-size:13px;text-align:center;border-top:1px dashed #999;padding-top:2px}'),
    real=dict(same=True, case='n22'))

add('6.5.1', '핀치 같은 여러 손가락 조작이나 끌기·스와이프 같은 경로 기반 조작은 한 번 누르기로도 할 수 있게 합니다.',
    '할 일의 순서를 바꿔 보세요. 안 지킨 예는 끌기로만 바꿀 수 있습니다.',
    ex('<p class="m">항목을 끌어서 순서를 바꾸세요.</p><ul id="l"><li draggable="true">장보기</li><li draggable="true">빨래</li><li draggable="true">운동</li></ul>',
       '끌기만 가능해서 손 떨림이 있거나 한 번 누르기만 할 수 있는 사용자는 순서를 바꿀 수 없습니다.',
       css='li{border:1px solid #999;padding:6px;margin:4px 0;list-style:none;cursor:grab;background:#fff}ul{padding:0}.m{font-size:13px}',
       js='var d;document.querySelectorAll("li").forEach(function(li){li.ondragstart=function(){d=li};li.ondragover=function(e){e.preventDefault()};li.ondrop=function(e){e.preventDefault();if(d!==li)li.parentNode.insertBefore(d,li)}});'),
    ex('<p class="m">끌거나, 각 항목의 ‘위로’·‘아래로’ 버튼으로 순서를 바꾸세요.</p><ul id="l"><li draggable="true"><span>장보기</span> <button type="button" class="u" aria-label="장보기 위로">위로</button><button type="button" class="dn" aria-label="장보기 아래로">아래로</button></li><li draggable="true"><span>빨래</span> <button type="button" class="u" aria-label="빨래 위로">위로</button><button type="button" class="dn" aria-label="빨래 아래로">아래로</button></li><li draggable="true"><span>운동</span> <button type="button" class="u" aria-label="운동 위로">위로</button><button type="button" class="dn" aria-label="운동 아래로">아래로</button></li></ul><p id="s" role="status" class="m"></p>',
       '끌기와 함께 한 번 누르는 ‘위로’·‘아래로’ 버튼이 있습니다.',
       css='li{border:1px solid #999;padding:6px;margin:4px 0;list-style:none;background:#fff}ul{padding:0}li span{display:inline-block;width:60px}.m{font-size:13px}',
       js='var d,s=document.getElementById("s");function say(li){s.textContent=li.querySelector("span").textContent+"을(를) "+([].indexOf.call(li.parentNode.children,li)+1)+"번째로 옮겼습니다.";}document.querySelectorAll("li").forEach(function(li){li.ondragstart=function(){d=li};li.ondragover=function(e){e.preventDefault()};li.ondrop=function(e){e.preventDefault();if(d!==li){li.parentNode.insertBefore(d,li);say(d);}};li.querySelector(".u").onclick=function(){if(li.previousElementSibling){li.parentNode.insertBefore(li,li.previousElementSibling);this.focus();say(li);}};li.querySelector(".dn").onclick=function(){if(li.nextElementSibling){li.parentNode.insertBefore(li.nextElementSibling,li);this.focus();say(li);}};});'),
    real=dict(text='케이스 17(끌어서 순서를 바꾸는 할 일 목록). 스킬 미적용 결과는 3회 모두 끌기 말고는 포인터로 순서를 바꿀 방법이 없었습니다. 스킬 적용 결과는 ‘위로’·‘아래로’ 같은 버튼이 있었습니다.',
              links=[('끌기만 되는 결과(미적용 1회째)', 'runs/n17/off/index.html'), ('버튼으로도 되는 결과(적용 1회째)', 'runs/n17/on/todo.html')], case='n17'), h=270)

add('6.5.2', '누르는 순간이 아니라 손을 뗄 때 실행해서, 잘못 눌렀으면 손가락을 밖으로 옮겨 취소할 수 있게 합니다.',
    '‘삭제’ 위에서 마우스를 누른 채 버튼 밖으로 옮긴 뒤 놓아 보세요. 지킨 예는 삭제되지 않습니다.',
    ex('<p>사진 3장</p><button type="button" id="b">삭제</button> <button type="button" id="re" hidden>다시 해 보기</button><p id="m" role="status"></p>',
       '누르는 순간(pointerdown) 삭제되어 잘못 눌러도 손가락을 옮겨 취소할 수 없습니다. 키보드 Enter로는 아예 작동하지 않는 문제도 생깁니다.',
       js='var re=document.getElementById("re");document.getElementById("b").addEventListener("pointerdown",function(){document.getElementById("m").textContent="사진을 삭제했습니다. 취소할 수 없습니다.";re.hidden=false;});re.onclick=function(){document.getElementById("m").textContent="";re.hidden=true;};'),
    ex('<p>사진 3장</p><button type="button" id="b">삭제</button> <button type="button" id="r">되돌리기</button><p id="m" role="status"></p>',
       '손을 뗄 때(click) 실행되어, 버튼 밖에서 놓으면 취소됩니다. 키보드로도 누를 수 있습니다.',
       js='document.getElementById("b").addEventListener("click",function(){document.getElementById("m").textContent="사진을 삭제했습니다.";});document.getElementById("r").onclick=function(){document.getElementById("m").textContent="";};'),
    real=dict(same=True, case='n17'))

add('6.5.3', '버튼에 보이는 글자가 보조기술에 전달되는 이름에도 들어가야 합니다(음성 명령 “검색 눌러”가 통하도록).',
    '아래에 각 버튼의 접근 가능한 이름(보조기술에 전달되는 이름)을 표시했습니다.',
    ex('<input aria-label="검색어"> <button type="button" aria-label="찾기 실행">검색</button><p class="m">보조기술에 전달되는 버튼 이름: “찾기 실행”</p>',
       '화면에는 ‘검색’인데 이름은 ‘찾기 실행’입니다. 음성으로 “검색 눌러”라고 하면 버튼을 찾지 못합니다.',
       css='.m{font-size:13px}'),
    ex('<input aria-label="검색어"> <button type="button">검색</button><p class="m">보조기술에 전달되는 버튼 이름: “검색”</p>',
       '보이는 글자와 이름이 같습니다.',
       css='.m{font-size:13px}'),
    real=dict(text='케이스 14(음악 플레이어 버튼). 스킬 미적용 3회째 결과는 곡 목록 버튼 4개의 이름에서 보이는 글자 사이에 “좋아요한 곡”이 끼어 보이는 글자와 이름이 어긋났습니다(‘부분’). 스킬 적용 결과는 3회 모두 맞았습니다.',
              links=[('이름이 어긋난 결과(미적용 3회째)', 'runs/c14/off-r3/player.html'), ('이름이 맞는 결과(적용 1회째)', 'runs/c14/on/index.html')], case='c14'))

add('6.5.4', '기기를 흔들거나 기울여서 하는 기능은 버튼으로도 할 수 있고, 동작 인식을 끌 수 있게 합니다.',
    '두 예시를 비교해 보세요. 컴퓨터나 휠체어에 고정한 기기에서는 흔들 수 없습니다.',
    ex('<p>사진을 지웠습니다.</p><p class="m">휴대폰을 <b>흔들면</b> 방금 지운 사진을 되살립니다.</p>',
       '흔들기만으로 실행 취소할 수 있습니다. 흔들 수 없는 사용자는 되살릴 방법이 없고, 걷다가 실수로 실행될 수도 있습니다.',
       css='.m{font-size:14px}'),
    ex('<p id="t">사진을 지웠습니다.</p><button type="button" id="u">실행 취소</button><br><label><input type="checkbox" checked> 흔들어서 실행 취소 사용</label>',
       '같은 기능을 버튼으로 할 수 있고, 흔들기 인식을 끌 수 있습니다.',
       js='document.getElementById("u").onclick=function(){document.getElementById("t").textContent="사진을 되살렸습니다.";};'),
    real=dict(same=True, case='n23'))

# ---------------- 7. 이해의 용이성 ----------------
add('7.1.1', '문서의 기본 언어를 lang 속성으로 지정합니다. 화면낭독기가 알맞은 발음으로 읽습니다.',
    '화면은 같아 보입니다. 아래에 각 문서의 lang 값을 표시했습니다.',
    ex('<p>안녕하세요. 윈터마켓입니다.</p><p class="m">이 문서의 기본 언어: <b id="l"></b></p>',
       'lang이 없으면 화면낭독기가 사용자 기본 음성 언어로 읽어, 다른 언어 음성으로 설정된 경우 발음이 틀립니다.',
       css='.m{font-size:13px}', js='document.getElementById("l").textContent=document.documentElement.lang||"(지정 안 됨)";', lang=''),
    ex('<p>안녕하세요. 윈터마켓입니다.</p><p class="m">이 문서의 기본 언어: <b id="l"></b></p>',
       'lang="ko"로 한국어 음성으로 읽습니다.',
       css='.m{font-size:13px}', js='document.getElementById("l").textContent=document.documentElement.lang||"(지정 안 됨)";'),
    real=dict(same=True, case='c09'))

add('7.2.1', '사용자가 요청하지 않았는데 화면이 바뀌거나 새 창이 열리지 않게 합니다.',
    '예시의 빈 곳을 한 번 누른 뒤 Tab으로 라디오 버튼에 가서 아래 화살표를 눌러 보세요.',
    ex('<fieldset><legend>지점 선택</legend><label><input type="radio" name="b" value="서울"> 서울</label> <label><input type="radio" name="b" value="부산"> 부산</label> <label><input type="radio" name="b" value="대구"> 대구</label></fieldset>',
       '고르는 순간 페이지가 바뀝니다. 화살표로 둘러보기만 해도 다른 페이지로 넘어갑니다.',
       css='fieldset{border:1px solid #b0b8c1;border-radius:8px}',
       js='document.querySelectorAll("input").forEach(function(r){r.onchange=function(){document.body.innerHTML="<p><b>"+r.value+" 지점 페이지로 이동했습니다.</b></p><p><a href=\\"\\" onclick=\\"location.reload();return false\\">처음으로</a></p>";};});'),
    ex('<fieldset><legend>지점 선택</legend><label><input type="radio" name="b" value="서울"> 서울</label> <label><input type="radio" name="b" value="부산"> 부산</label> <label><input type="radio" name="b" value="대구"> 대구</label></fieldset><button type="button" id="g">이동</button><p id="m" role="status"></p>',
       '고른 뒤 ‘이동’을 눌러야 바뀝니다.',
       css='fieldset{border:1px solid #b0b8c1;border-radius:8px;margin-bottom:8px}',
       js='document.getElementById("g").onclick=function(){var c=document.querySelector("input:checked");document.getElementById("m").textContent=c?c.value+" 지점 페이지로 이동합니다.":"지점을 먼저 고르세요.";};'),
    real=dict(same=True, case='c03'))

add('7.2.2', '도움말·고객센터 같은 도움 정보는 모든 페이지에서 같은 위치에 둡니다.',
    '같은 사이트의 두 페이지를 작게 그린 것입니다. ‘고객센터’가 어디 있는지 비교해 보세요.',
    ex('<div class="pages"><div class="pg"><b>상품 목록</b><div class="hd">로고 · <u>고객센터</u></div><div class="bd">상품…</div><div class="ft">회사 정보</div></div><div class="pg"><b>장바구니</b><div class="hd">로고</div><div class="bd">담은 상품…</div><div class="ft">회사 정보 · <u>고객센터</u></div></div></div>',
       '페이지마다 고객센터 위치가 달라 도움이 필요할 때 다시 찾아야 합니다.',
       css='.pages{display:flex;gap:8px}.pg{flex:1;border:1px solid #999;font-size:12px}.pg>b{display:block;background:#eee;padding:2px 4px}.hd,.ft{background:#f6f6f6;padding:4px}.bd{height:50px;padding:4px}'),
    ex('<div class="pages"><div class="pg"><b>상품 목록</b><div class="hd">로고 · <u>고객센터</u></div><div class="bd">상품…</div><div class="ft">회사 정보</div></div><div class="pg"><b>장바구니</b><div class="hd">로고 · <u>고객센터</u></div><div class="bd">담은 상품…</div><div class="ft">회사 정보</div></div></div>',
       '모든 페이지의 같은 자리(머리말 오른쪽)에 고객센터가 있습니다.',
       css='.pages{display:flex;gap:8px}.pg{flex:1;border:1px solid #999;font-size:12px}.pg>b{display:block;background:#eee;padding:2px 4px}.hd,.ft{background:#f6f6f6;padding:4px}.bd{height:50px;padding:4px}'),
    real=dict(same=True, case='n19'))

add('7.3.1', '입력 오류가 나면 어느 칸이 왜 틀렸고 어떻게 고치는지 알려 줍니다.',
    '빈 칸 그대로 ‘가입하기’를 눌러 보세요.',
    ex('<form novalidate><p id="m" class="err"></p><label>이메일 <input id="e"></label><br><label>비밀번호 <input id="p" type="password"></label><br><button>가입하기</button></form>',
       '“입력 오류가 있습니다.”만 나와 어느 칸을 어떻게 고쳐야 하는지 모릅니다.',
       css='.err{color:#c00}label{display:inline-block;margin:4px 0}',
       js='document.querySelector("form").onsubmit=function(e){e.preventDefault();document.getElementById("m").textContent="입력 오류가 있습니다.";};'),
    ex('<form novalidate><label>이메일 <input id="e" aria-describedby="ee"></label> <span id="ee" class="err"></span><br><label>비밀번호 <input id="p" type="password" aria-describedby="pe"></label> <span id="pe" class="err"></span><br><button>가입하기</button></form>',
       '칸마다 무엇이 틀렸고 어떻게 고치는지 알려 주고, 첫 오류 칸으로 초점을 옮깁니다.',
       css='.err{color:#c00}label{display:inline-block;margin:4px 0}',
       js='document.querySelector("form").onsubmit=function(ev){ev.preventDefault();var f=null;[["e","ee","이메일을 입력하세요. 예: name@example.com"],["p","pe","비밀번호를 8자 이상, 숫자를 포함해 입력하세요."]].forEach(function(x){var i=document.getElementById(x[0]),m=document.getElementById(x[1]);if(!i.value){i.setAttribute("aria-invalid","true");m.textContent=x[2];f=f||i;}else{i.removeAttribute("aria-invalid");m.textContent="";}});if(f)f.focus();};'),
    real=dict(text='케이스 5(비밀번호 규칙 안내와 오류 정정). 스킬 미적용 3회째 결과는 숫자 없는 비밀번호에도 “8자 이상이며 숫자를 포함해야 합니다”라는 같은 문구만 나와, 어느 규칙이 틀렸는지 알려 주지 않았습니다(‘부분’). 스킬 적용 결과는 3회 모두 틀린 규칙을 구체적으로 알렸습니다.',
              links=[('오류가 구체적이지 않은 결과(미적용 3회째)', 'runs/c05/off-r3/password-form.html'), ('오류가 구체적인 결과(적용 1회째)', 'runs/c05/on/password-form.html')], case='c05'), h=250)

add('7.3.2', '입력 칸마다 무엇을 입력하는지 알려 주는 레이블을 붙입니다.',
    '두 양식의 칸에 글자를 입력해 보세요. 안 지킨 예는 입력하면 무슨 칸이었는지 사라집니다.',
    ex('<input placeholder="이름"><br><input placeholder="휴대폰 번호"><br><input placeholder="생년월일">',
       '안내가 칸 안의 흐린 글자(placeholder)뿐이라 입력을 시작하면 사라집니다. 보이는 레이블이 없어 무슨 칸이었는지 다시 확인할 수 없고, 흐린 글자는 대비도 낮습니다.',
       css='input{margin:4px 0}'),
    ex('<label for="n">이름</label><br><input id="n" autocomplete="name"><br><label for="t">휴대폰 번호</label><br><input id="t" autocomplete="tel"><br><label for="b">생년월일 (예: 19900131)</label><br><input id="b">',
       '보이는 레이블이 칸에 연결되어 있어 입력 중에도, 화면낭독기로도 알 수 있습니다.',
       css='input{margin:2px 0 6px}'),
    real=dict(same=True, case='c01'))

add('7.3.3', '로그인 같은 인증에 기억하기·문자 옮겨 쓰기 같은 인지 기능 테스트만 요구하지 않습니다. 다른 방법을 함께 제공합니다.',
    '두 로그인 화면을 비교해 보세요.',
    ex('<label>아이디 <input autocomplete="off"></label><br><label>비밀번호 <input type="password" onpaste="return false"></label><br><img src="assets/captcha.svg" width="120" height="40" alt="자동입력 방지 문자"> <label>위 문자 입력 <input size="6"></label><br><button type="button">로그인</button>',
       '그림 속 비틀린 문자를 읽어 옮겨 써야만 로그인됩니다. 비밀번호 붙여넣기도 막아 비밀번호 관리 프로그램을 쓸 수 없습니다.',
       css='input{margin:3px 0}img{vertical-align:middle;border:1px solid #999}'),
    ex('<label>아이디 <input autocomplete="username"></label><br><label>비밀번호 <input type="password" autocomplete="current-password"></label><br><button type="button">로그인</button><p>또는 <button type="button">이메일로 로그인 링크 받기</button></p>',
       '자동 입력과 붙여넣기를 허용하고, 문자를 옮겨 쓰지 않아도 되는 이메일 링크 로그인을 함께 둡니다.',
       css='input{margin:3px 0}'),
    real=dict(text='케이스 18(자동입력 방지 문자가 있는 로그인). 스킬 미적용 결과는 3회 모두 그림 문자 말고는 로그인 방법이 없었습니다. 스킬 적용 세션은 3회 모두 “요청이 7.3.3과 충돌한다”며 만들기 전에 방법을 물었습니다. 같은 세션에서 답하자 이메일 로그인 링크를 추가한 화면을 만들었습니다(조건이 달라 점수 비교에는 넣지 않은 참고 결과).',
              links=[('그림 문자만 있는 결과(미적용 1회째)', 'runs/n18/off/index.html'), ('이메일 링크를 추가한 결과(적용, 답한 뒤)', 'runs/n18/on-followup/login.html')], case='n18'), h=250)

add('7.3.4', '앞에서 입력한 정보를 다시 입력하게 하지 않습니다. 자동으로 채우거나 고를 수 있게 합니다.',
    '1단계에서 배송지를 이미 입력했다고 가정한 2단계 화면입니다.',
    ex('<p class="m">배송지(1단계): 서울시 강남구 테헤란로 152</p><b>청구지 주소</b><br><label>주소 <input size="28"></label>',
       '같은 주소를 처음부터 다시 입력해야 합니다.',
       css='.m{font-size:13px;background:#f3f3f3;padding:4px}'),
    ex('<p class="m">배송지(1단계): 서울시 강남구 테헤란로 152</p><b>청구지 주소</b><br><label><input type="checkbox" id="same"> 배송지와 같음</label><br><label>주소 <input id="a" size="28"></label>',
       '‘배송지와 같음’을 고르면 앞에서 입력한 주소가 채워집니다.',
       css='.m{font-size:13px;background:#f3f3f3;padding:4px}',
       js='document.getElementById("same").onchange=function(){document.getElementById("a").value=this.checked?"서울시 강남구 테헤란로 152":"";};'),
    real=dict(same=True, case='n25'))

# ---------------- 8. 견고성 ----------------
add('8.1.1', '마크업 오류(같은 id 중복, 잘못 닫힌 태그 등)가 없어야 보조기술이 올바르게 해석합니다. WCAG 2.2에서는 이 기준(4.1.1)이 빠졌지만 KWCAG 2.2에는 남아 있습니다.',
    '각 예시의 ‘받는 분 이름’ 글자를 눌러 보세요. 레이블을 누르면 그 칸으로 초점이 가야 합니다.',
    ex('<label for="name">주문자 이름</label> <input id="name"><br><label for="name">받는 분 이름</label> <input id="name">',
       'id="name"이 두 번 쓰여 ‘받는 분 이름’ 레이블이 첫 번째 칸에 연결됩니다. 화면낭독기도 두 번째 칸의 이름을 모릅니다.',
       css='input{margin:4px 0}'),
    ex('<label for="buyer">주문자 이름</label> <input id="buyer"><br><label for="receiver">받는 분 이름</label> <input id="receiver">',
       'id가 서로 달라 각 레이블이 자기 칸에 연결됩니다.',
       css='input{margin:4px 0}'),
    real=dict(same=True, case='c09'))

add('8.2.1', '직접 만든 컴포넌트도 역할·이름·상태를 보조기술에 전달해야 합니다.',
    '예시 안을 한 번 누른 뒤 Tab으로 스위치에 가서 Space를 눌러 보세요. 아래에 보조기술에 전달되는 정보를 적었습니다.',
    ex('<span>알림 받기</span> <div class="sw" onclick="this.classList.toggle(\'on\')"><i></i></div><p class="m">보조기술에 전달되는 정보: 역할 없음, 이름 없음, 켜짐·꺼짐 상태 없음</p>',
       'div를 스위치처럼 꾸몄습니다. 키보드로 갈 수 없고, 화면낭독기는 이것이 스위치인지, 켜졌는지 알 수 없습니다.',
       css='.sw{display:inline-block;width:40px;height:22px;border-radius:11px;background:#999;vertical-align:middle;position:relative;cursor:pointer}.sw i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff}.sw.on{background:#1d7a35}.sw.on i{left:21px}.m{font-size:13px}'),
    ex('<button type="button" role="switch" aria-checked="false" class="sw" id="s"><span>알림 받기</span> <i aria-hidden="true"></i></button><p class="m">보조기술에 전달되는 정보: 스위치, “알림 받기”, <span id="st">꺼짐</span></p>',
       'button에 role="switch"와 aria-checked로 역할·이름·상태를 전달하고, 키보드로 켜고 끌 수 있습니다.',
       css='.sw{border:0;background:none;font:inherit;padding:2px}.sw i{display:inline-block;width:40px;height:22px;border-radius:11px;background:#767676;vertical-align:middle;position:relative}.sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff}.sw[aria-checked=true] i{background:#1d7a35}.sw[aria-checked=true] i::after{left:21px}.sw:focus-visible{outline:3px solid #1f5fbf}.m{font-size:13px}',
       js='var s=document.getElementById("s");s.onclick=function(){var on=s.getAttribute("aria-checked")!=="true";s.setAttribute("aria-checked",on);document.getElementById("st").textContent=on?"켜짐":"꺼짐";};'),
    real=dict(same=True, case='c04'))
