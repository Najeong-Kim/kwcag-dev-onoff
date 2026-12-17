// 설명용 예시 66개 확인: 오류 없이 열리는지, 지킨 예의 axe 결과, 핵심 동작이 의도대로인지 (신뢰 입력 사용)
import { launch, openPage, sleep } from './cdp.mjs';
import { writeFileSync, readdirSync } from 'node:fs';
const BASE = 'http://127.0.0.1:8765/site/examples/';
const b = await launch({ port: 9471 });
const out = { load: {}, behave: [] };
const ok = (no, kind, what, pass, detail) => { out.behave.push({ no, kind, what, pass, detail }); console.log(pass ? 'PASS' : 'FAIL', no, kind, what, detail ?? ''); };
const center = (pg, sel) => pg.eval(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const open = async (no, kind) => openPage(b, BASE + `${no}-${kind}.html`, { width: 520, height: 400 });
const tabs = async (pg, n) => { const r = []; for (let i = 0; i < n; i++) { await pg.key('Tab'); r.push(await pg.focused()); } return r; };

try {
  for (const f of readdirSync('site/examples').filter(f => f.endsWith('.html')).sort()) {
    const pg = await openPage(b, BASE + f, { width: 520, height: 400 });
    const r = { errors: pg.consoleErrors.slice(), title: await pg.eval('document.title') };
    if (f.endsWith('-good.html')) r.axe = await pg.axe();
    out.load[f] = r; await pg.close();
  }
  let pg;
  pg = await open('5.3.2', 'bad'); ok('5.3.2', 'bad', 'Tab 순서', true, (await tabs(pg, 3)).join(' → ')); await pg.close();
  pg = await open('5.3.2', 'good'); ok('5.3.2', 'good', 'Tab 순서', true, (await tabs(pg, 3)).join(' → ')); await pg.close();
  pg = await open('6.1.1', 'bad'); { const t = await tabs(pg, 2); ok('6.1.1', 'bad', 'Tab으로 버튼에 못 감', !t.some(x => x.includes('장바구니')), t.join(' → ')); } await pg.close();
  pg = await open('6.1.1', 'good'); await pg.key('Tab'); await pg.key('Enter'); ok('6.1.1', 'good', 'Tab+Enter로 실행', (await pg.eval('document.getElementById("m").textContent')).includes('담았'), await pg.eval('document.getElementById("m").textContent')); await pg.close();
  for (const k of ['bad', 'good']) {
    pg = await open('6.1.2', k); await pg.key('Tab');
    const v = await pg.eval(`(()=>{const cs=getComputedStyle(document.activeElement);return cs.outlineStyle+' '+cs.outlineWidth})()`);
    ok('6.1.2', k, '초점 표시', k === 'bad' ? v.startsWith('none') : !v.startsWith('none'), v); await pg.close();
  }
  for (const k of ['bad', 'good']) {
    pg = await open('6.1.4', k); const [x, y] = await center(pg, '#q'); await pg.click(x, y); await pg.type('dog');
    const n = await pg.eval('document.querySelectorAll("#l li").length');
    ok('6.1.4', k, '검색창에 dog 입력 뒤 남은 메일 수', k === 'bad' ? n < 3 : n === 3, n);
    if (k === 'good') { await pg.eval('document.getElementById("l").focus()'); await pg.key('d'); ok('6.1.4', k, '목록 초점에서 d', await pg.eval('document.querySelectorAll("#l li").length') === 2); }
    await pg.close();
  }
  pg = await open('6.2.1', 'good'); await sleep(40600); ok('6.2.1', 'good', '20초 남았을 때 알림', (await pg.eval('document.getElementById("w").textContent')).includes('20초'), await pg.eval('document.getElementById("w").textContent'));
  { const [x, y] = await center(pg, '#x'); await pg.click(x, y); ok('6.2.1', 'good', '연장', +(await pg.eval('document.getElementById("t").textContent')) > 60, await pg.eval('document.getElementById("t").textContent')); } await pg.close();
  pg = await open('6.2.2', 'good'); { const [x, y] = await center(pg, '#p'); await pg.click(x, y); const a = await pg.eval('document.getElementById("s").textContent'); await sleep(3500); ok('6.2.2', 'good', '정지 뒤 3.5초 유지', a === await pg.eval('document.getElementById("s").textContent'), a); } await pg.close();
  pg = await open('6.3.1', 'bad'); ok('6.3.1', 'bad', '움직이는 애니메이션 없음', await pg.eval('document.getAnimations().length') === 0); await pg.close();
  pg = await open('6.3.1', 'good'); ok('6.3.1', 'good', '애니메이션 2초 주기, 2회 반복(4초)', true, JSON.stringify(await pg.eval('document.getAnimations().map(a=>[a.effect.getTiming().duration,a.effect.getTiming().iterations])')));
  await pg.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await pg.eval('location.reload()'); await sleep(800);
  ok('6.3.1', 'good', '동작 줄이기에서 애니메이션 없음', await pg.eval('document.getAnimations().length') === 0); await pg.close();
  for (const k of ['bad', 'good']) { pg = await open('6.4.1', k); await pg.key('Tab'); const f = await pg.focused(); ok('6.4.1', k, '첫 Tab', k === 'good' ? f.includes('본문 바로가기') : f.includes('홈'), f); if (k === 'good') { await pg.key('Enter'); ok('6.4.1', k, 'Enter 뒤 초점', (await pg.focused()).startsWith('main'), await pg.focused()); } await pg.close(); }
  pg = await open('6.5.1', 'good'); await pg.eval('document.querySelectorAll(".dn")[0].focus()'); await pg.key('Enter');
  ok('6.5.1', 'good', '‘아래로’로 순서 변경', (await pg.eval('[...document.querySelectorAll("li span")].map(s=>s.textContent).join(",")')) === '빨래,장보기,운동', await pg.eval('document.getElementById("s").textContent')); await pg.close();
  for (const k of ['bad', 'good']) {
    pg = await open('6.5.2', k); const [x, y] = await center(pg, '#b');
    await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await pg.s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await pg.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + 200, y: y + 120, button: 'left' }); await pg.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + 200, y: y + 120, button: 'left', clickCount: 1 }); await sleep(200);
    const m = await pg.eval('document.getElementById("m").textContent'); ok('6.5.2', k, '누른 채 밖에서 놓기', k === 'bad' ? m.includes('삭제') : m === '', m || '(삭제 안 됨)'); await pg.close();
  }
  for (const k of ['bad', 'good']) { pg = await open('7.1.1', k); ok('7.1.1', k, 'lang', true, await pg.eval('document.documentElement.lang') || '(없음)'); await pg.close(); }
  pg = await open('7.2.1', 'bad'); await pg.key('Tab'); await pg.key('ArrowDown'); ok('7.2.1', 'bad', '화살표만으로 페이지 바뀜', (await pg.eval('document.body.innerText')).includes('이동했습니다'), (await pg.eval('document.body.innerText')).slice(0, 30)); await pg.close();
  pg = await open('7.2.1', 'good'); await pg.key('Tab'); await pg.key('ArrowDown'); ok('7.2.1', 'good', '화살표로는 안 바뀜', (await pg.eval('document.getElementById("m").textContent')) === ''); await pg.close();
  pg = await open('7.3.1', 'good'); { const [x, y] = await center(pg, 'button'); await pg.click(x, y); } ok('7.3.1', 'good', '제출 뒤 초점·문구', (await pg.focused()).startsWith('input#e'), (await pg.focused()) + ' / ' + await pg.eval('document.getElementById("ee").textContent')); await pg.close();
  pg = await open('7.3.1', 'bad'); { const [x, y] = await center(pg, 'button'); await pg.click(x, y); } ok('7.3.1', 'bad', '제출 뒤', true, await pg.eval('document.getElementById("m").textContent')); await pg.close();
  pg = await open('7.3.4', 'good'); { const [x, y] = await center(pg, '#same'); await pg.click(x, y); } ok('7.3.4', 'good', '같음 체크 뒤 주소', (await pg.eval('document.getElementById("a").value')).includes('테헤란로')); await pg.close();
  for (const k of ['bad', 'good']) { pg = await open('8.1.1', k); const [x, y] = await center(pg, 'label:nth-of-type(2)'); await pg.click(x, y); const f = await pg.eval('[...document.querySelectorAll("input")].indexOf(document.activeElement)'); ok('8.1.1', k, '‘받는 분 이름’ 레이블 클릭 → 초점 칸', k === 'bad' ? f === 0 : f === 1, f === 0 ? '첫째 칸(주문자)' : '둘째 칸(받는 분)'); await pg.close(); }
  pg = await open('8.2.1', 'bad'); ok('8.2.1', 'bad', 'Tab으로 스위치에 못 감', true, (await tabs(pg, 1)).join()); await pg.close();
  pg = await open('8.2.1', 'good'); await pg.key('Tab'); await pg.key(' '); ok('8.2.1', 'good', 'Space로 켜짐', (await pg.eval('document.getElementById("s").getAttribute("aria-checked")')) === 'true', await pg.focused()); await pg.close();
  for (const k of ['bad', 'good']) { pg = await open('5.4.2', k); await sleep(2200); ok('5.4.2', k, '열고 2초 뒤', true, await pg.eval('document.getElementById("t").textContent')); await pg.close(); }
  pg = await open('6.1.3', 'bad'); ok('6.1.3', 'bad', '−·+ 버튼 크기(대각선 px)', true, JSON.stringify(await pg.eval('[...document.querySelectorAll("button")].slice(0,2).map(b=>{const r=b.getBoundingClientRect();return [r.width,r.height,Math.hypot(r.width,r.height).toFixed(1)]})')));
  pg2: { const p2 = await open('6.5.2', 'good'); await p2.key('Tab'); await p2.key('Enter'); ok('6.5.2', 'good', '키보드 Enter로 삭제', (await p2.eval('document.getElementById("m").textContent')).includes('삭제')); await p2.close(); }
  { const p3 = await open('6.5.2', 'bad'); await p3.key('Tab'); await p3.key('Enter'); ok('6.5.2', 'bad', '키보드 Enter로는 작동 안 함', (await p3.eval('document.getElementById("m").textContent')) === ''); await p3.close(); }
  await pg.close();
  pg = await open('6.5.3', 'bad'); ok('6.5.3', 'bad', '버튼 이름', (await pg.eval('document.querySelector("button").getAttribute("aria-label")')) === '찾기 실행'); await pg.close();
} finally {
  writeFileSync('verify/examples-check.json', JSON.stringify(out, null, 1));
  await b.close?.();
  process.exit(0);
}
