// Check the comparison site itself: axe, titles, 375px overflow, focus visibility, keyboard-only journey.
import { launch, openPage, sleep } from './cdp.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8765/site/';
const IDS = ['c03', 'c04', 'c07', 'c09', 'c12', 'c01', 'c02', 'c05', 'c06', 'c08', 'c10', 'c11', 'c13', 'c14', 'n15', 'n16', 'n17', 'n18', 'n19', 'n20', 'n21', 'n22', 'n23', 'n24', 'n25', 'n26'];
const PAGES = ['index.html', 'criteria.html', 'learn.html', 'mapping.html', 'apply.html', ...IDS.map(i => `cases/${i}.html`)];
const out = { pages: {}, journey: [] };
const b = await launch({ port: 9466 });
const log = (...a) => { out.journey.push(a.join(' ')); console.log(...a); };

const FOCUS_INFO = `(()=>{const a=document.activeElement;if(!a||a===document.body)return {el:'BODY'};const cs=getComputedStyle(a);
 const vis=(parseFloat(cs.outlineWidth)>0&&cs.outlineStyle!=='none')||cs.boxShadow!=='none';
 return {el:a.tagName.toLowerCase()+(a.id?'#'+a.id:''),name:(a.getAttribute('aria-label')||a.innerText||a.title||'').trim().replace(/\\s+/g,' ').slice(0,50),vis}})()`;

try {
  for (const p of (process.env.JOURNEY_ONLY ? [] : PAGES)) {
    const r = {};
    let pg = await openPage(b, BASE + p);
    r.title = await pg.eval('document.title');
    r.lang = await pg.eval('document.documentElement.lang');
    r.axe = await pg.axe();
    // focus visibility over the first 25 Tab stops
    const notVisible = [];
    for (let i = 0; i < 25; i++) { await pg.key('Tab'); const f = await pg.eval(FOCUS_INFO); if (f.el !== 'BODY' && !f.vis) notVisible.push(f.el + ' ' + f.name); }
    r.focusNotVisible = [...new Set(notVisible)];
    r.consoleErrors = pg.consoleErrors;
    await pg.close();
    pg = await openPage(b, BASE + p, { width: 375, height: 812, mobile: true });
    r.mobile = await pg.eval(`({sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth,
      wide:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>document.documentElement.clientWidth+1 && !e.closest('.tablewrap')}).slice(0,5).map(e=>e.tagName+'.'+e.className),
      smallTargets:[...document.querySelectorAll('a,button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.height<24||r.width<24)}).slice(0,6).map(e=>e.tagName+' '+(e.innerText||'').trim().slice(0,20)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)),
      fontPx:parseFloat(getComputedStyle(document.body).fontSize)})`);
    if (p === 'cases/n26.html' || p === 'index.html') { mkdirSync('verify/site', { recursive: true }); await pg.shot(`verify/site/mobile-${p.replace('/', '_').replace('.html', '')}.png`); }
    await pg.close();
    out.pages[p] = r;
    console.log(p, '| title:', r.title, '| axe:', r.axe.map(v => v.id + '×' + v.n).join(',') || 0, '| focus-invisible:', r.focusNotVisible.length, '| mobile sw:', r.mobile.sw, '| errors:', r.consoleErrors.length);
  }

  // Keyboard-only journey
  const pg = await openPage(b, BASE + 'index.html');
  const f = () => pg.eval(FOCUS_INFO);
  const url = () => pg.eval('location.pathname+location.hash');
  const waitNav = async () => { await sleep(900); };
  await pg.key('Tab'); log('1 첫 Tab:', JSON.stringify(await f()));
  await pg.key('Enter'); await sleep(200); log('2 Enter 뒤:', JSON.stringify(await f()));
  let found = false;
  for (let i = 0; i < 20; i++) { await pg.key('Tab'); const x = await f(); if (x.name === '대표 데모 비교하기') { found = true; log(`3 Tab ${i + 1}회 만에 CTA:`, JSON.stringify(x)); break; } }
  if (!found) log('3 CTA 도달 실패');
  await pg.key('Enter'); await waitNav(); log('4 Enter → 이동:', await url());
  // move to first demo button
  found = false;
  for (let i = 0; i < 40; i++) { await pg.key('Tab'); const x = await f(); if (x.name === '데모 불러오기') { found = true; log(`5 Tab ${i + 1}회 만에 데모 버튼:`, JSON.stringify(x)); break; } }
  await pg.key('Enter'); await sleep(1500);
  log('6 Enter 뒤 aria-expanded:', await pg.eval(`document.querySelector('button[data-src]').getAttribute('aria-expanded')`), 'iframe title:', await pg.eval(`document.querySelector('iframe')?.title`));
  // Tab through: expect to enter iframe and come back out to the next panel's demo button
  const seq = [];
  let reachedNext = false;
  for (let i = 0; i < 60; i++) {
    await pg.key('Tab');
    const x = await f();
    seq.push(x.el === 'iframe' ? 'iframe' : x.name || x.el);
    if (x.name === '데모 불러오기') { reachedNext = true; break; }
  }
  log('7 데모 안을 지나 다음 패널 버튼에 도달:', reachedNext, '| 거친 초점 수:', seq.length, '| iframe 안 초점 횟수:', seq.filter(s => s === 'iframe').length);
  // close the first demo again with Shift+Tab back? just verify toggle closes
  await pg.eval(`document.querySelector('button[data-src]').focus()`);
  await pg.key('Enter'); await sleep(200);
  log('8 다시 Enter → 닫힘:', await pg.eval(`document.querySelector('button[data-src]').getAttribute('aria-expanded')+' / iframe 수 '+document.querySelectorAll('iframe').length`));
  // pager: walk through all cases via 'next' links using keyboard
  let visited = [await url()];
  for (let n = 0; n < 30; n++) {
    let ok = false;
    for (let i = 0; i < 80; i++) { await pg.key('Tab'); const x = await f(); if (/^다음: |검사항목 33개 결과 보기/.test(x.name)) { ok = true; break; } }
    if (!ok) { log('pager 링크 도달 실패 at', await url()); break; }
    await pg.key('Enter'); await waitNav();
    const u = await url(); visited.push(u);
    if (u.endsWith('mapping.html')) break;
  }
  log('9 키보드로 다음 링크를 따라 방문:', visited.map(u => u.split('/').pop()).join(' → '));
  // last case: open both demos by keyboard
  await pg.eval(`location.href='${BASE}cases/n25.html'`); await waitNav();
  let opened = 0;
  for (let i = 0; i < 60 && opened < 2; i++) { await pg.key('Tab'); const x = await f(); if (x.name === '데모 불러오기') { await pg.key('Enter'); await sleep(1200); opened++; } }
  log('10 마지막 케이스(n25) 데모 두 개 열기:', opened, '| iframe 로드:', await pg.eval(`[...document.querySelectorAll('iframe')].map(f=>{try{return f.contentDocument.title}catch(e){return 'cross'}}).join(' | ')`));
  // nav back to case list by keyboard
  await pg.eval(`document.activeElement.blur(); window.scrollTo(0,0)`);
  await pg.eval(`location.href='${BASE}cases/n25.html'`); await waitNav();
  for (let i = 0; i < 10; i++) { await pg.key('Tab'); const x = await f(); if (x.name === '케이스 목록') { await pg.key('Enter'); await waitNav(); break; } }
  log('11 머리말 ‘케이스 목록’ 링크 → ', await url());
  await pg.close();
} finally { b.close(); }
writeFileSync(process.env.JOURNEY_ONLY ? 'verify/site-check-journey.json' : 'verify/site-check.json', JSON.stringify(out, null, 1));
