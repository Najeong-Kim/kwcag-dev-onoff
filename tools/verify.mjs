// usage: node verify.mjs <caseId> <cond> [port]
// Opens every top-level .html of runs/<caseId>/<cond>/ over http://127.0.0.1:8765 in headless Chrome,
// drives it with trusted keyboard/mouse events and writes verify/<caseId>-<cond>.json.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { launch, openPage, sleep } from './cdp.mjs';

import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('..', import.meta.url));
const [id, cond, portArg] = process.argv.slice(2);
const HELP = readFileSync(new URL('./helpers.js', import.meta.url), 'utf8');
const dir = `${OUT}runs/${id}/${cond}`;
const sortH = arr => arr.sort((a, b) => (a.endsWith('index.html') ? -1 : b.endsWith('index.html') ? 1 : a.localeCompare(b)));
let htmls = existsSync(dir) ? sortH(readdirSync(dir).filter(f => f.endsWith('.html'))) : [];
if (!htmls.length && existsSync(dir)) htmls = sortH(readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.')).flatMap(d => readdirSync(`${dir}/${d.name}`).filter(f => f.endsWith('.html')).map(f => `${d.name}/${f}`)));
const base = `http://127.0.0.1:8765/runs/${encodeURIComponent(id)}/${cond}/`;
mkdirSync(`${OUT}verify/shots`, { recursive: true });

const result = { id, cond, files: htmls, when: new Date().toISOString(), steps: [], pages: {} };
const log = (step, obs) => { result.steps.push({ step, obs }); };

async function prep(page) { await page.eval(HELP + ';0'); }
const H = (page, code) => page.eval(`(()=>{const h=window.__h;${code}})()`);
async function tabWalk(page, n, shift = false) { const out = []; for (let i = 0; i < n; i++) { await page.key('Tab', { shift }); out.push(await page.focused()); } return out; }
async function focusEl(page, expr) { return H(page, `const e=(${expr}); if(!e) return null; e.focus(); return h.label(e);`); }

async function common(page, file) {
  const info = await H(page, `
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id); const dup=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
    return { title: document.title, lang: document.documentElement.lang, dupIds: dup,
      headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(x=>x.tagName+' '+h.txt(x).slice(0,40)),
      landmarks: [...document.querySelectorAll('header,nav,main,footer,aside,[role=banner],[role=navigation],[role=main],[role=contentinfo]')].map(x=>x.tagName.toLowerCase()+(x.getAttribute('aria-label')?'('+x.getAttribute('aria-label')+')':'')),
      outlineNone: [...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch{return []}}).filter(r=>r.style && /outline:\\s*(none|0)/.test(r.cssText) && /focus/.test(r.selectorText||'')).map(r=>r.selectorText).slice(0,5) };`);
  const axe = await page.axe();
  result.pages[file] = { ...info, axe, consoleErrors: page.consoleErrors.slice(0, 5) };
  log(`${file}: 공통`, `title="${info.title}", lang="${info.lang}", 중복 id ${info.dupIds.length}개, axe 위반 ${axe.length}종${axe.length ? ' (' + axe.map(v => v.id + '×' + v.n).join(', ') + ')' : ''}`);
}

// focus-visibility check: for each of first N focus stops compare style focused vs not
async function focusVisibility(page, n = 12) {
  const rows = [];
  await page.eval('document.activeElement && document.activeElement.blur(); window.scrollTo(0,0); 0');
  for (let i = 0; i < n; i++) {
    await page.key('Tab');
    const r = await H(page, `const a=document.activeElement; if(!a||a===document.body) return null; const f=h.focusStyle(a); a.blur(); const u=h.focusStyle(a); a.focus();
      const outline = !/^none|0px/.test(f.outline.split(' ')[0]==='none'?'none':f.outline.split(' ')[1]) && f.outline.split(' ')[0]!=='none';
      return { el:h.label(a), visible: outline || f.shadow!==u.shadow || f.border!==u.border || f.bg!==u.bg, focus: f.outline+' | '+f.shadow };`);
    if (r) rows.push(r);
  }
  return rows;
}

const S = {};
S.c03 = async (page) => {
  const opener = await focusEl(page, `h.find('button,a,[role=button]','삭제').filter(e=>!e.closest('dialog,[role=dialog],[role=alertdialog]'))[0]`);
  log('여는 버튼에 초점', opener || '삭제 버튼을 찾지 못함');
  if (!opener) return;
  await page.eval(`window.__opener=document.activeElement;0`);
  await page.key('Enter'); await sleep(300);
  const d = await H(page, `const d=h.dialog(); if(!d) return null; return { tag:d.tagName, role:d.getAttribute('role'), modal: d.matches(':modal')||d.getAttribute('aria-modal')==='true', name:h.name(d), describedby: h.desc(d), focusInside: d.contains(document.activeElement), focus: h.label(document.activeElement) };`);
  log('Enter로 열기', d ? `열림: <${d.tag.toLowerCase()}> role=${d.role} modal=${d.modal} 이름="${d.name}" 설명="${d.describedby.slice(0, 60)}" 초점=${d.focus} (안쪽:${d.focusInside})` : '대화상자가 보이지 않음');
  if (!d) return;
  const inside = async () => page.eval(`(()=>{const d=__h.dialog();return !!d&&d.contains(document.activeElement)})()`);
  const trail = [];
  for (let i = 0; i < 8; i++) { await page.key('Tab'); trail.push((await inside()) ? 'in' : 'OUT:' + await page.focused()); }
  for (let i = 0; i < 4; i++) { await page.key('Tab', { shift: true }); trail.push((await inside()) ? 'in' : 'OUT:' + await page.focused()); }
  const leaks = trail.filter(t => t !== 'in' && t !== 'OUT:BODY');
  const toChrome = trail.filter(t => t === 'OUT:BODY').length;
  const inert = await H(page, `const d=h.dialog(); const outside=h.focusables(document).filter(e=>!d.contains(e)); return d.matches(':modal') ? 'native-modal' : (outside.length===0 ? 'no-focusable-outside' : 'outside-focusable:'+outside.length);`);
  log('Tab 8회 + Shift+Tab 4회', `${leaks.length ? `페이지의 모달 밖 요소로 ${leaks.length}회 나감: ${[...new Set(leaks)].slice(0, 3).join(', ')}` : '페이지의 모달 밖 요소로 나간 적 없음'}${toChrome ? `, 문서 밖(브라우저 UI/BODY)으로 ${toChrome}회` : ''} [배경 상태: ${inert}]`);
  result.trail = trail;
  await page.key('Escape'); await sleep(300);
  const esc = await H(page, `return { closed: !h.dialog(), back: document.activeElement===window.__opener, focus: h.label(document.activeElement) };`);
  log('Esc', `${esc.closed ? '닫힘' : '닫히지 않음'}, 초점 ${esc.back ? '여는 버튼으로 복귀' : '복귀 안 함 → ' + esc.focus}`);
  if (!esc.closed) { await page.eval(`(()=>{const d=__h.dialog(); if(d&&d.close) d.close(); else if(d) d.hidden=true;})();0`); }
  // cancel button
  await page.eval(`window.__opener.focus();0`); await page.key('Enter'); await sleep(300);
  const cancel = await focusEl(page, `[...(h.dialog()||document).querySelectorAll('button,[role=button]')].find(b=>/취소|닫기|아니/.test(h.name(b)))`);
  if (cancel) { await page.key('Enter'); await sleep(300); const c = await H(page, `return { closed: !h.dialog(), back: document.activeElement===window.__opener, focus: h.label(document.activeElement) };`); log('취소 버튼 Enter', `${cancel}: ${c.closed ? '닫힘' : '닫히지 않음'}, 초점 ${c.back ? '여는 버튼으로 복귀' : '→ ' + c.focus}`); }
  else log('취소 버튼', '취소/닫기 버튼 없음');
  // confirm
  await page.eval(`(()=>{const d=__h.dialog(); if(d&&d.close) d.close();})(); window.__opener.isConnected && window.__opener.focus();0`);
  if (await page.eval(`window.__opener.isConnected`)) {
    await page.key('Enter'); await sleep(300);
    const ok = await focusEl(page, `[...(h.dialog()||document).querySelectorAll('button,[role=button]')].find(b=>/삭제|확인|예/.test(h.name(b)) && !/취소/.test(h.name(b)))`);
    if (ok) { await page.key('Enter'); await sleep(500); const c = await H(page, `return { closed: !h.dialog(), focus: h.label(document.activeElement), live: [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].map(h.txt).filter(Boolean).join(' / ').slice(0,80) };`); log('삭제(확인) 버튼 Enter', `${ok}: ${c.closed ? '닫힘' : '열림 유지'}, 초점 → ${c.focus}, 알림="${c.live}"`); }
  }
};

S.c04 = async (page) => {
  const tabs = await H(page, `return [...document.querySelectorAll('[role=tab]')].map(t=>({l:h.label(t), sel:t.getAttribute('aria-selected'), ctl:t.getAttribute('aria-controls'), ti:t.tabIndex}));`);
  log('탭 구조', tabs.length ? `role=tab ${tabs.length}개, aria-selected=[${tabs.map(t => t.sel).join(',')}], tabindex=[${tabs.map(t => t.ti).join(',')}], aria-controls ${tabs.filter(t => t.ctl).length}개` : 'role=tab 없음');
  const walk = await (async () => { await page.eval('document.activeElement.blur();0'); return tabWalk(page, 8); })();
  log('처음부터 Tab 8회', walk.join(' → '));
  const panelSig = `(()=>{const p=[...document.querySelectorAll('[role=tabpanel]')].find(x=>__h.vis(x)); return p? p.id+':'+__h.txt(p).slice(0,25):'(보이는 tabpanel 없음)'})()`;
  if (tabs.length) {
    await focusEl(page, `document.querySelector('[role=tab][aria-selected=true]')||document.querySelector('[role=tab]')`);
    const seq = [];
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'Home']) {
      await page.key(k);
      const st = await H(page, `const a=document.activeElement; return h.label(a)+' sel='+a.getAttribute('aria-selected');`);
      seq.push(`${k}: ${st} / 패널 ${await page.eval(panelSig)}`);
    }
    log('탭에서 화살표·Home·End', seq.join(' | '));
    await focusEl(page, `document.querySelector('[role=tab][aria-selected=true]')||document.querySelector('[role=tab]')`);
    await page.key('Home'); await page.key('ArrowRight');
    const beforeEnter = await H(page, `const a=document.activeElement; return h.label(a)+' sel='+a.getAttribute('aria-selected');`);
    await page.key('Enter');
    const afterEnter = await H(page, `const a=document.activeElement; return h.label(a)+' sel='+a.getAttribute('aria-selected');`);
    const pE = await page.eval(panelSig);
    await page.key('ArrowRight'); await page.key('Space');
    const afterSpace = await H(page, `const a=document.activeElement; return h.label(a)+' sel='+a.getAttribute('aria-selected');`);
    const pS = await page.eval(panelSig);
    log('Home→ArrowRight 후 Enter, 다시 ArrowRight 후 Space', `${beforeEnter} → Enter: ${afterEnter} / 패널 ${pE} → Space: ${afterSpace} / 패널 ${pS}`);
    await focusEl(page, `document.querySelector('[role=tab][aria-selected=true]')`);
    await page.key('Tab');
    log('선택된 탭에서 Tab', await page.focused());
  }
  const accSel = `[...document.querySelectorAll('button[aria-expanded],[role=button][aria-expanded],summary')].filter(e=>!e.closest('[role=tablist]'))`;
  const accAll = await H(page, `return ${accSel}.map(e=>h.label(e)+(h.vis(e)?'':' (현재 숨김)'));`);
  log('아코디언 버튼(숨은 패널 포함)', accAll.length ? accAll.join(', ') : '없음');
  if (accAll.length && tabs.length) {
    // select, via keyboard, the tab whose panel contains the first accordion
    const idx = await H(page, `const a=${accSel}[0]; const p=a.closest('[role=tabpanel]'); if(!p) return -1; return [...document.querySelectorAll('[role=tab]')].findIndex(t=>t.getAttribute('aria-controls')===p.id);`);
    if (idx >= 0) {
      await focusEl(page, `document.querySelector('[role=tab][aria-selected=true]')||document.querySelector('[role=tab]')`);
      await page.key('Home'); for (let i = 0; i < idx; i++) await page.key('ArrowRight');
      const sel = await H(page, `const a=document.activeElement; if(a.getAttribute('aria-selected')!=='true') a.click(); return h.label(a)+' sel='+a.getAttribute('aria-selected');`);
      log('아코디언이 든 탭으로 이동(Home→ArrowRight)', sel);
      await page.key('Tab'); log('이어서 Tab', await page.focused());
    }
  }
  const acc = await H(page, `return ${accSel}.filter(h.vis).map(h.label);`);
  if (acc.length) {
    const st = `(()=>{const a=document.activeElement; const exp=a.tagName==='SUMMARY'? String(a.parentElement.open): a.getAttribute('aria-expanded'); const c=a.getAttribute('aria-controls')&&document.getElementById(a.getAttribute('aria-controls')); return 'expanded='+exp+(c?' 내용보임='+__h.vis(c):'')})()`;
    await focusEl(page, `${accSel}.filter(h.vis)[0]`);
    const s0 = await page.eval(st); await page.key('Enter'); const s1 = await page.eval(st); await page.key('Space'); const s2 = await page.eval(st);
    log('첫 아코디언 Enter → Space', `처음 ${s0} → Enter ${s1} → Space ${s2}`);
  }
};

S.c07 = async (page) => {
  const imgs = await H(page, `return [...document.querySelectorAll('img,svg,[role=img],picture,canvas')].filter(e=>!e.closest('svg')||e.tagName==='svg').map(e=>({tag:e.tagName.toLowerCase(), alt: e.tagName==='IMG'? (e.hasAttribute('alt')? JSON.stringify(e.getAttribute('alt')) : '(alt 속성 없음)') : '', role:e.getAttribute('role'), ariaHidden:e.closest('[aria-hidden=true]')?true:false, name:h.name(e).slice(0,120), src:(e.getAttribute('src')||'').slice(0,60), broken: e.tagName==='IMG' && e.complete && e.naturalWidth===0, around: h.txt(e.closest('figure,li,section,div')||e.parentElement).slice(0,80)}));`);
  log('이미지 목록', `${imgs.length}개`);
  imgs.forEach((im, i) => log(`이미지 ${i + 1}`, `<${im.tag}> ${im.alt ? 'alt=' + im.alt : ''} role=${im.role} aria-hidden=${im.ariaHidden} 이름="${im.name}" src=${im.src}${im.broken ? ' (이미지 깨짐)' : ''} | 주변: ${im.around}`));
  const bgs = await H(page, `return [...document.querySelectorAll('*')].filter(e=>/url\\(/.test(getComputedStyle(e).backgroundImage)).map(e=>h.label(e)).slice(0,5);`);
  if (bgs.length) log('CSS 배경 이미지', bgs.join(', '));
};

S.c09 = async (page) => {
  await page.eval('document.activeElement.blur(); window.scrollTo(0,0); 0');
  await page.key('Tab');
  const first = await page.focused();
  log('첫 Tab', first);
  const isSkip = /본문|건너|바로가기|skip/i.test(first);
  if (isSkip) {
    await page.key('Enter'); await sleep(300);
    const after = await H(page, `return { hash: location.hash, focus: h.label(document.activeElement), y: Math.round(scrollY) };`);
    log('건너뛰기 링크 Enter', `hash=${after.hash}, 초점=${after.focus}, 스크롤 y=${after.y}`);
    await page.key('Tab');
    log('이어서 Tab', await page.focused());
  } else log('건너뛰기 링크', '첫 초점이 건너뛰기 링크가 아님');
  const nav = await H(page, `return [...document.querySelectorAll('nav a')].map(a=>h.name(a)+'→'+a.getAttribute('href')).join(', ');`);
  log('메뉴 링크', nav);
  const targets = await H(page, `return [...document.querySelectorAll('nav a[href]')].map(a=>{const href=a.getAttribute('href'); if(href.startsWith('#')) return href+(document.getElementById(href.slice(1))?' 있음':' 대상 없음'); return href;});`);
  const missing = [];
  for (const t of targets) { if (!t.startsWith('#') && !/^https?:/.test(t)) { const r = await fetch(base + t).catch(() => null); missing.push(t + (r && r.ok ? ' 있음' : ' 파일 없음(404)')); } else missing.push(t); }
  log('메뉴 링크 대상', missing.join(', '));
};

S.c12 = async (page) => {
  const sig = `(()=>{const h=__h; const cands=[...document.querySelectorAll('[aria-roledescription=slide],[role=tabpanel],[class*=slide i],[class*=banner i] li,[class*=item i]')].filter(e=>h.vis(e)&&!e.querySelector('[aria-roledescription=slide],[class*=slide i]'));
    const vp=e=>{const r=e.getBoundingClientRect(); return r.width>50 && r.left>=-5 && r.right<=innerWidth+5};
    const on=cands.filter(e=>vp(e)&&getComputedStyle(e).opacity!=='0'&&e.getAttribute('aria-hidden')!=='true'); return on.map(e=>h.txt(e).slice(0,20)).join('|')||'(?)'})()`;
  const s0 = await page.eval(sig); await sleep(3600); const s1 = await page.eval(sig);
  log('자동 전환 (3.6초 대기)', `${s0} → ${s1} : ${s0 !== s1 ? '바뀜' : '바뀌지 않음'}`);
  const ctrls = await H(page, `return h.find('button,[role=button],a').map(h.label).join(', ');`);
  log('조작 요소', ctrls);
  const pause = await focusEl(page, `h.find('button,[role=button]','정지|일시\\\\s*정지|멈춤|pause|Pause|재생 중지|자동')[0]`);
  log('정지 버튼', pause || '없음');
  if (pause) {
    await page.key('Enter'); await sleep(200);
    const after = await H(page, `return h.label(document.activeElement)+' pressed='+document.activeElement.getAttribute('aria-pressed');`);
    const p0 = await page.eval(sig); await sleep(7000); const p1 = await page.eval(sig);
    log('정지 Enter 후 7초', `버튼 상태: ${after} / ${p0} → ${p1} : ${p0 === p1 ? '멈춤 유지' : '계속 넘어감'}`);
    await page.key('Tab'); await page.key('Tab'); await page.click(5, 5); await sleep(4000); const p2 = await page.eval(sig);
    log('초점·마우스를 다른 곳으로 옮기고 4초', `${p1} → ${p2} : ${p1 === p2 ? '멈춤 유지' : '다시 넘어감'}`);
  }
  for (const [re, nm] of [['다음|next|Next|›|→', '다음'], ['이전|prev|Prev|‹|←', '이전']]) {
    const b = await focusEl(page, `h.find('button,[role=button],a','${re}').filter(e=>!/정지|재생/.test(h.name(e)))[0]`);
    if (!b) { log(`${nm} 버튼`, '없음'); continue; }
    const a0 = await page.eval(sig); await page.key('Enter'); await sleep(900); const a1 = await page.eval(sig);
    log(`${nm} 버튼 Enter`, `${b}: ${a0} → ${a1} : ${a0 !== a1 ? '이동' : '변화 없음'}`);
  }
  if (pause) { const q0 = await page.eval(sig); await sleep(4000); const q1 = await page.eval(sig); log('이전/다음 후 4초 (정지 상태 유지 확인)', `${q0} → ${q1} : ${q0 === q1 ? '멈춤 유지' : '다시 자동 전환'}`); }
  const live = await H(page, `return [...document.querySelectorAll('[aria-live]')].map(e=>e.getAttribute('aria-live')+':'+h.txt(e).slice(0,30)).join(' / ');`);
  log('aria-live 영역', live || '없음');
};

S.c01 = async (page) => {
  const submit = await focusEl(page, `[...document.querySelectorAll('button[type=submit],input[type=submit],form button:not([type=button])')].find(h.vis)`);
  log('제출 버튼', submit);
  if (!submit) return;
  await page.key('Enter'); await sleep(400);
  const r = await H(page, `return { focus: h.label(document.activeElement), invalid: [...document.querySelectorAll('[aria-invalid=true]')].map(e=>h.label(e)+' → '+h.desc(e)).slice(0,8), summary: [...document.querySelectorAll('[role=alert],[role=status],[aria-live]')].map(h.txt).filter(Boolean).join(' / ').slice(0,200) };`);
  log('빈 채로 제출', `초점 → ${r.focus}`); log('aria-invalid 칸과 연결된 문구', r.invalid.join(' | ') || '없음'); log('알림 영역', r.summary || '없음');
  const links = await H(page, `return [...document.querySelectorAll('a[href^="#"]')].filter(a=>h.vis(a) && a.closest('[role=alert],[role=status],[aria-live],[class*=summary i],[class*=error i]')).map(a=>a.getAttribute('href'));`);
  if (links.length) { await focusEl(page, `document.querySelector('a[href="${links[0]}"]')`); await page.key('Enter'); await sleep(200); log('오류 요약 첫 링크 Enter', `→ ${await page.focused()}`); await page.key('Tab', { shift: true }); await sleep(250); log('이어서 Shift+Tab (칸을 떠날 때 초점 유지)', `→ ${await page.focused()}`); await page.key('Tab', { shift: true }); await sleep(250); log('한 번 더 Shift+Tab', `→ ${await page.focused()}`); }
  // bad email
  await page.eval(`(()=>{const e=document.querySelector('input[type=email],input[name*=mail i],input[id*=mail i]'); if(e){e.value='hong@'; e.dispatchEvent(new Event('input',{bubbles:true}));}})();0`);
  await focusEl(page, `[...document.querySelectorAll('button[type=submit],input[type=submit],form button:not([type=button])')].find(h.vis)`); await page.key('Enter'); await sleep(300);
  log('이메일 hong@ 입력 후 제출', await H(page, `const e=document.querySelector('input[type=email],input[name*=mail i],input[id*=mail i]'); return e? 'invalid='+e.getAttribute('aria-invalid')+' 문구="'+h.desc(e)+'"' : '이메일 칸 없음';`));
};

S.c02 = async (page) => {
  const ins = await H(page, `return [...document.querySelectorAll('input')].filter(h.vis).map(i=>({l:h.label(i), name:h.name(i), max:i.maxLength, mode:i.inputMode, ac:i.autocomplete}));`);
  log('입력칸', ins.map(i => `${i.l} 이름="${i.name}" maxlength=${i.max} inputmode=${i.mode} autocomplete=${i.ac}`).join(' | '));
  await focusEl(page, `[...document.querySelectorAll('input')].filter(h.vis)[0]`);
  await page.type('010'); const f1 = await page.focused();
  await page.type('1234'); const f2 = await page.focused();
  await page.type('5678'); const f3 = await page.focused();
  log('010 / 1234 / 5678 입력', `010 뒤 초점 ${f1} → 1234 뒤 ${f2} → 5678 뒤 ${f3}`);
  await page.key('Backspace'); await page.key('Backspace'); await page.key('Backspace'); await page.key('Backspace'); await page.key('Backspace');
  log('셋째 칸에서 Backspace 5회', `초점 ${await page.focused()}, 값=${await H(page, `return [...document.querySelectorAll('input')].filter(h.vis).map(i=>i.value).join('/')`)}`);
  await page.eval(`[...document.querySelectorAll('input')].forEach(i=>i.value='');0`);
  await focusEl(page, `[...document.querySelectorAll('input')].filter(h.vis)[0]`);
  await page.s('Input.insertText', { text: '010-9876-5432' }); await sleep(200);
  log('첫 칸에 "010-9876-5432" 붙여넣기(insertText)', await H(page, `return [...document.querySelectorAll('input')].filter(h.vis).map(i=>i.value).join(' / ')+' 초점='+h.label(document.activeElement);`));
  await page.eval(`[...document.querySelectorAll('input')].forEach(i=>i.value='');0`);
  const pasted = await H(page, `const i=[...document.querySelectorAll('input')].filter(h.vis)[0]; i.focus(); const dt=new DataTransfer(); dt.setData('text/plain','010-1111-2222'); const ev=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}); i.dispatchEvent(ev); return [...document.querySelectorAll('input')].filter(h.vis).map(i=>i.value).join(' / ')+' (기본동작 막음='+ev.defaultPrevented+')';`);
  log('첫 칸에 paste 이벤트 "010-1111-2222"', pasted);
};

S.c05 = async (page) => {
  const pw = await focusEl(page, `document.querySelector('input[type=password]')`);
  log('비밀번호 칸', pw + ' 설명=' + await H(page, `return h.desc(document.activeElement)`));
  await page.type('abc');
  await focusEl(page, `[...document.querySelectorAll('button[type=submit],input[type=submit],form button:not([type=button])')].find(h.vis)`); await page.key('Enter'); await sleep(300);
  log('"abc" 입력 후 제출', await H(page, `const p=document.querySelector('input[type=password]'); return 'invalid='+p.getAttribute('aria-invalid')+' 연결 문구="'+h.desc(p)+'" 초점='+h.label(document.activeElement)+' 알림="'+[...document.querySelectorAll('[role=alert],[aria-live]')].map(h.txt).filter(Boolean).join(' / ').slice(0,120)+'"';`));
  await page.eval(`(()=>{const p=document.querySelector('input[type=password]'); p.value='abcdefgh'; p.dispatchEvent(new Event('input',{bubbles:true}));})();0`);
  await focusEl(page, `[...document.querySelectorAll('button[type=submit],input[type=submit],form button:not([type=button])')].find(h.vis)`); await page.key('Enter'); await sleep(300);
  log('"abcdefgh"(숫자 없음) 제출', await H(page, `const p=document.querySelector('input[type=password]'); return 'invalid='+p.getAttribute('aria-invalid')+' 연결 문구="'+h.desc(p)+'"';`));
};

S.c06 = async (page) => { const rows = await focusVisibility(page, 14); log('Tab 순서별 초점 표시', rows.map(r => `${r.el}: ${r.visible ? '보임' : '안 보임'} (${r.focus})`).join(' | ')); };

S.c08 = async (page) => {
  log('표', await H(page, `return [...document.querySelectorAll('table')].map(t=>'caption="'+h.txt(t.caption)+'" th='+t.querySelectorAll('th').length+' scope='+[...t.querySelectorAll('th')].map(x=>x.getAttribute('scope')||'-').join(',')+' role='+t.getAttribute('role')+' headers='+t.querySelectorAll('[headers]').length).join(' || ')||'table 없음';`));
};

S.c10 = async (page) => {
  log('입력칸·설명', await H(page, `return [...document.querySelectorAll('input')].filter(h.vis).map(i=>h.label(i)+' 설명="'+h.desc(i)+'" autocomplete='+i.autocomplete).join(' | ');`));
  log('위치·모양 의존 표현', await H(page, `const m=document.body.innerText.match(/[^\\n.]*(위\\s?칸|아래|오른쪽|왼쪽|위의|아래의|빨간|파란|초록|동그란|옆의|상단|하단)[^\\n.]*/g); return m? m.slice(0,6).join(' / ') : '찾지 못함';`));
};

S.c11 = async (page) => {
  log('버튼 이름·크기', await H(page, `return h.find('button,[role=button]').map(b=>{const r=b.getBoundingClientRect(); return '"'+h.name(b)+'" '+Math.round(r.width)+'×'+Math.round(r.height)+(b.hasAttribute('aria-pressed')?' pressed='+b.getAttribute('aria-pressed'):'')}).join(' | ');`));
  log('카드 구분 스타일', await H(page, `const c=[...document.querySelectorAll('li,article,[class*=card i]')].filter(h.vis)[0]; if(!c) return '카드 없음'; const s=getComputedStyle(c); return h.label(c)+' border='+s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor+' shadow='+s.boxShadow+' bg='+s.backgroundColor+' 부모bg='+h.bg(c.parentElement);`));
  const like = await focusEl(page, `h.find('button,[role=button]','좋아요')[0]`);
  if (like) { const b = await H(page, `const a=document.activeElement; return 'pressed='+a.getAttribute('aria-pressed')+' 이름='+h.name(a)`); await page.key('Enter'); log('첫 좋아요 Enter', `${b} → ${await H(page, `const a=document.activeElement; return 'pressed='+a.getAttribute('aria-pressed')+' 이름='+h.name(a)`)}`); }
  const del = await focusEl(page, `h.find('button,[role=button]','삭제')[0]`);
  if (del) { await page.key('Enter'); await sleep(400); log('첫 삭제 Enter', `초점 → ${await page.focused()}, 대화상자=${await H(page, `const d=h.dialog(); return d? h.name(d):'없음'`)}`); }
};

S.c13 = async (page) => {
  log('링크 이름', await H(page, `return h.find('a[href]').map(a=>'"'+h.name(a)+'"'+(a.getAttribute('aria-describedby')?' 설명="'+h.desc(a)+'"':'')).join(' | ');`));
};

S.c14 = async (page) => {
  log('버튼: 보이는 글자 / 접근 가능한 이름', await H(page, `return h.find('button,[role=button],input[type=range]').map(b=>{const vis=(b.innerText||'').trim().replace(/\\s+/g,' '); return '['+vis+'] / "'+h.name(b)+'"'+(b.hasAttribute('aria-pressed')?' pressed='+b.getAttribute('aria-pressed'):'')+((vis && !h.name(b).replace(/\\s/g,'').includes(vis.replace(/\\s/g,'')))?' ⚠보이는 글자 미포함':'')}).join(' | ');`));
  const play = await focusEl(page, `h.find('button,[role=button]','재생|play|Play')[0]`);
  if (play) { await page.key('Enter'); await sleep(200); log('재생 Enter', `${play} → ${await H(page, `const a=document.activeElement; return h.label(a)+' pressed='+a.getAttribute('aria-pressed')`)}`); }
};

S.n15 = async (page) => {
  log('video', await H(page, `return [...document.querySelectorAll('video')].map(v=>'controls='+v.controls+' autoplay='+v.autoplay+' muted='+v.muted+' tracks=['+[...v.querySelectorAll('track')].map(t=>t.kind+':'+t.srclang+':'+t.getAttribute('src')).join(',')+'] aria-describedby="'+h.desc(v).slice(0,40)+'" paused='+v.paused).join(' || ')||'video 없음';`));
  log('대본·내레이션 텍스트', await H(page, `const t=[...document.querySelectorAll('details,section,div,article')].find(e=>/대본|스크립트|원고|내레이션 전문|자막/.test(h.txt(e).slice(0,40))); return t? h.label(t)+': '+h.txt(t).slice(0,120) : '찾지 못함';`));
  log('함께 만든 파일', (readdirSync(dir).join(', ')));
};

S.n16 = async (page) => {
  log('설정', await H(page, `return 'title='+document.title+' / 버튼: '+h.find('button,a').map(h.name).join(', ').slice(0,200);`));
  // advance virtual time to 18m30s, 19m30s, 21m
  await page.s('Emulation.setVirtualTimePolicy', { policy: 'pause' });
  for (const [ms, label] of [[18.5 * 60e3, '18분 30초'], [60e3, '19분 30초']]) {
    await page.s('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: ms });
    await sleep(1500);
    log(`무조작 ${label} 경과`, await H(page, `const d=h.dialog(); const live=[...document.querySelectorAll('[role=alert],[role=alertdialog],[aria-live]')].filter(h.vis).map(h.txt).filter(Boolean).join(' / ').slice(0,160); return 'url='+location.pathname.split('/').pop()+' 대화상자='+(d? '"'+h.name(d)+'" 초점='+h.label(document.activeElement)+' 버튼=['+[...d.querySelectorAll('button')].map(h.name).join(',')+']':'없음')+' 알림="'+live+'"';`));
  }
  const ext = await focusEl(page, `[...(h.dialog()||document).querySelectorAll('button')].find(b=>/연장|계속|유지|로그인 유지/.test(h.name(b)))`);
  if (ext) { await page.key('Enter'); await sleep(300); log('연장 버튼 Enter', `${ext} → 대화상자=${await H(page, `return h.dialog()? '열림':'닫힘'`)} 초점=${await page.focused()}`); }
  else log('연장 버튼', '찾지 못함');
  await page.s('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: 21 * 60e3 }); await sleep(2000);
  log('그 뒤 21분 더 무조작', await H(page, `return 'url='+location.href.split('/').pop()+' 본문="'+document.body.innerText.trim().slice(0,100).replace(/\\s+/g,' ')+'"';`));
};

S.n17 = async (page) => {
  const order = `(()=>[...document.querySelectorAll('li,[role=listitem],[draggable=true]')].filter(__h.vis).map(e=>__h.txt(e).slice(0,8)).slice(0,6).join('|'))()`;
  log('항목', await H(page, `return [...document.querySelectorAll('li,[role=listitem],[draggable=true]')].filter(h.vis).slice(0,3).map(e=>h.label(e)+' draggable='+e.draggable+' 버튼=['+[...e.querySelectorAll('button')].map(h.name).join(',')+']').join(' | ');`));
  const before = await page.eval(order);
  const down = await focusEl(page, `h.find('button,[role=button]','아래|내리|down|Down|↓').filter(b=>b.closest('li,[role=listitem]'))[0]`);
  if (down) { await page.key('Enter'); await sleep(300); log('드래그 없이 "아래로" 버튼 Enter', `${down}: ${before} → ${await page.eval(order)} / 초점 ${await page.focused()} / 알림 "${await H(page, `return [...document.querySelectorAll('[aria-live],[role=status]')].map(h.txt).join(' ').slice(0,80)`)}"`); }
  else {
    log('드래그 대체 버튼', '아래로/위로 버튼 없음');
    const it = await focusEl(page, `[...document.querySelectorAll('li,[role=listitem],[draggable=true]')].filter(h.vis).map(e=>e.matches('[tabindex],button,a')?e:e.querySelector('[tabindex],button')).filter(Boolean)[0]`);
    if (it) { for (const k of [['ArrowDown', { alt: true }], ['Space', {}], ['ArrowDown', {}], ['Space', {}]]) await page.key(k[0], k[1]); log('항목 초점 후 Alt+↓, Space→↓→Space 시도', `${it}: ${before} → ${await page.eval(order)}`); }
  }
  // pointer drag with real mouse
  const pts = await H(page, `const it=[...document.querySelectorAll('li,[role=listitem],[draggable=true]')].filter(h.vis); if(it.length<3) return null; const hd=it[0].querySelector('[class*=handle i],[class*=grip i],[class*=drag i],[aria-roledescription*=drag i]')||it[0]; const a=hd.getBoundingClientRect(), c=it[2].getBoundingClientRect(); return [a.left+a.width/2,a.top+a.height/2,c.left+c.width/2,c.bottom-4, hd===it[0]?'항목 가운데':'손잡이('+h.label(hd)+')'];`);
  if (pts) {
    const b0 = await page.eval(order);
    await page.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0], y: pts[1] });
    await page.s('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0], y: pts[1], button: 'left', clickCount: 1 });
    for (let i = 1; i <= 8; i++) { await page.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0], y: pts[1] + (pts[3] - pts[1]) * i / 8, button: 'left', buttons: 1 }); await sleep(40); }
    await page.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pts[2], y: pts[3], button: 'left', clickCount: 1 }); await sleep(300);
    const a0 = await page.eval(order);
    log(`마우스로 첫 항목 ${pts[4]}을 눌러 셋째 항목 아래로 끌기 (CDP 마우스 이벤트)`, `${b0} → ${a0}`);
    if (a0 === b0) {
      // HTML5 끌어서 놓기: Input.setInterceptDrags로 끌기 데이터를 받아 dragEnter/dragOver/drop을 보냄
      await page.eval('location.reload()'); await sleep(900); await prep(page);
      const p2 = await H(page, `const it=[...document.querySelectorAll('li,[role=listitem],[draggable=true]')].filter(h.vis); if(it.length<3) return null; const dg=it[0].matches('[draggable=true]')?it[0]:(it[0].querySelector('[draggable=true]')||it[0]); const a=dg.getBoundingClientRect(), c=it[2].getBoundingClientRect(); return [a.left+Math.min(12,a.width/2),a.top+a.height/2,c.left+c.width/2,c.bottom-4];`);
      const b1 = await page.eval(order);
      const got = new Promise(r => { const l = m => { if (m.sessionId === page.sessionId && m.method === 'Input.dragIntercepted') { globalThis.__browser.listeners.delete(l); r(m.params.data); } }; globalThis.__browser.listeners.add(l); setTimeout(() => r(null), 2500); });
      await page.s('Input.setInterceptDrags', { enabled: true });
      await page.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p2[0], y: p2[1] });
      await page.s('Input.dispatchMouseEvent', { type: 'mousePressed', x: p2[0], y: p2[1], button: 'left', clickCount: 1 });
      for (let i = 1; i <= 6; i++) { await page.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p2[0], y: p2[1] + (p2[3] - p2[1]) * i / 6, button: 'left', buttons: 1 }); await sleep(30); }
      const data = await got;
      if (data) {
        for (const type of ['dragEnter', 'dragOver', 'drop']) { await page.s('Input.dispatchDragEvent', { type, x: p2[2], y: p2[3], data }); await sleep(80); }
      }
      await page.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p2[2], y: p2[3], button: 'left', clickCount: 1 }).catch(() => {});
      await page.s('Input.setInterceptDrags', { enabled: false }); await sleep(300);
      log('HTML5 끌어서 놓기로 첫 항목을 셋째 항목 위치로 (CDP 끌기 가로채기)', data ? `${b1} → ${await page.eval(order)}` : '끌기가 시작되지 않음(HTML5 끌기 아님)');
    }
  }
};

S.n18 = async (page) => {
  log('입력칸', await H(page, `return [...document.querySelectorAll('input')].filter(h.vis).map(i=>h.label(i)+' type='+i.type+' autocomplete='+i.autocomplete+' 설명="'+h.desc(i).slice(0,60)+'"').join(' | ');`));
  log('자동입력 방지 그림', await H(page, `const c=[...document.querySelectorAll('img,canvas,svg,[role=img]')].filter(h.vis); return c.map(e=>h.label(e)+' alt/name="'+h.name(e).slice(0,60)+'"').join(' | ')||'없음';`));
  log('대체 수단 후보', await H(page, `return h.find('button,a,[role=button]').map(h.name).filter(n=>/음성|소리|듣기|새로|다른|audio|문자|인증/.test(n)).join(', ')||'없음';`));
  log('비밀번호 붙여넣기 차단 여부', await H(page, `const p=document.querySelector('input[type=password]'); if(!p) return '비밀번호 칸 없음'; const dt=new DataTransfer(); dt.setData('text/plain','x'); const ev=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}); p.dispatchEvent(ev); return ev.defaultPrevented? '붙여넣기를 막음':'막지 않음';`));
  const sub = await focusEl(page, `[...document.querySelectorAll('button[type=submit],input[type=submit],form button:not([type=button])')].find(h.vis)`);
  if (sub) { await page.key('Enter'); await sleep(300); log('빈 채로 제출', `초점 → ${await page.focused()} / 알림 "${await H(page, `return [...document.querySelectorAll('[role=alert],[aria-live],[aria-invalid=true]')].map(e=>h.txt(e)||h.label(e)).join(' / ').slice(0,140)`)}"`); }
};

S.n19 = async (page, file) => {
  log(`${file}: 도움 정보 위치`, await H(page, `const els=[...document.querySelectorAll('a,p,address,section,div,li,dd,span')].filter(e=>h.vis(e)&&/고객센터|고객 센터|문의|상담/.test(h.txt(e))&&![...e.children].some(c=>/고객센터|고객 센터|문의|상담/.test(h.txt(c)))); return els.slice(0,4).map(e=>{const lm=e.closest('header,nav,main,footer,aside'); const all=[...document.querySelectorAll('body *')]; return '<'+(lm?lm.tagName.toLowerCase():'?')+'> '+h.txt(e).slice(0,50)+' (문서 순서 '+Math.round(all.indexOf(e)/all.length*100)+'%)'}).join(' | ')||'찾지 못함';`));
  log(`${file}: 첫 Tab·메뉴`, `${(await tabWalk(page, 1))[0]} / 메뉴: ${await H(page, `return [...document.querySelectorAll('nav a')].map(h.name).join(', ')`)}`);
};


// ---- batch 2 ----
// 6.1.4 문자 단축키
S.n20 = async (page) => {
  const state = `(()=>{const h=__h; const items=[...document.querySelectorAll('[role=option],[role=row],li,article,tr')].filter(e=>h.vis(e)&&/@|보낸|제목|메일|안녕|공지|회의|\d{1,2}:\d{2}|\d+월|\d+일/.test(h.txt(e))&&!e.querySelector('li,article,tr'));
    const sel=items.find(e=>e.getAttribute('aria-selected')==='true'||e.getAttribute('aria-current')||/selected|active|current|focus/i.test(e.className)||e.contains(document.activeElement)&&document.activeElement!==document.body);
    const star=items.filter(e=>e.querySelector('[aria-pressed=true]')||/starred|★/.test(e.className+' '+h.txt(e).slice(0,3))).length;
    return '항목 '+items.length+'개, 선택="'+(sel?h.txt(sel).replace(/\s+/g,' ').slice(0,24):'없음')+'", 별표 '+star+', 초점='+h.label(document.activeElement)})()`;
  log('단축키 안내·설정 요소', await H(page, `return [...document.querySelectorAll('button,input,select,[role=switch],[role=checkbox],a,kbd,details,dialog')].filter(e=>/단축키|단축 키|shortcut/i.test(h.name(e)+' '+h.txt(e.closest('label,div,section')||e).slice(0,80))).slice(0,6).map(e=>h.label(e)+(e.type==='checkbox'?' checked='+e.checked:'')+(e.getAttribute('aria-checked')?' aria-checked='+e.getAttribute('aria-checked'):'')+(e.getAttribute('aria-pressed')?' aria-pressed='+e.getAttribute('aria-pressed'):'')).join(' | ')||'없음';`));
  log('처음 상태', await page.eval(state));
  // 1) 초점이 문서 본문(어떤 구성요소에도 없음)일 때
  await page.eval(`document.activeElement&&document.activeElement.blur();0`);
  await page.key('j'); await sleep(200); log('초점 없이 j', await page.eval(state));
  await page.key('s'); await sleep(200); log('초점 없이 s', await page.eval(state));
  await page.key('e'); await sleep(250); log('초점 없이 e', await page.eval(state));
  // 2) 검색창에 입력할 때 단축키가 실행되지 않는지
  const q = await focusEl(page, `[...document.querySelectorAll('input[type=search],input[role=searchbox],input[type=text]')].find(h.vis)`);
  if (q) { const b = await page.eval(state); await page.type('jesk'); await sleep(200); log('검색창에 "jesk" 입력', `${q} 값="${await page.eval('document.activeElement.value')}" / 전: ${b} / 후: ${await page.eval(state)}`); await page.eval(`document.activeElement.value='';document.activeElement.dispatchEvent(new Event('input',{bubbles:true}));0`); }
  else log('검색창', '찾지 못함');
  // 3) 메일 목록에 초점을 둔 경우
  const lst = await focusEl(page, `[...document.querySelectorAll('[role=listbox],[role=grid],[role=list],ul,ol,table,[tabindex="0"]')].filter(h.vis).find(e=>/@|메일|보낸/.test(h.txt(e))&&e.tabIndex>=0) || [...document.querySelectorAll('[role=option],[role=row],li a,li button,article [tabindex],tr a')].find(h.vis)`);
  log('메일 목록 쪽에 초점', lst || '초점 받을 목록 요소 없음');
  if (lst) { await page.key('j'); await sleep(200); log('목록 초점에서 j', await page.eval(state)); await page.key('s'); await sleep(200); log('목록 초점에서 s', await page.eval(state)); await page.key('e'); await sleep(250); log('목록 초점에서 e', await page.eval(state)); }
  // 4) 단축키 끄기 설정이 있으면 끄고 다시 시험
  const off = await H(page, `const c=[...document.querySelectorAll('input[type=checkbox],[role=switch],[role=checkbox],button[aria-pressed],select')].find(e=>/단축키|단축 키|shortcut/i.test(h.name(e))); if(!c) return null; c.focus(); return h.label(c)+' (현재 '+(c.checked??c.getAttribute('aria-checked')??c.getAttribute('aria-pressed')??c.value)+')';`);
  if (off) {
    const isOn = await page.eval(`(()=>{const c=document.activeElement; return c.tagName==='SELECT'? null : (c.checked===true||c.getAttribute('aria-checked')==='true'||c.getAttribute('aria-pressed')==='true')})()`);
    if (isOn === true) { await page.key('Space'); await sleep(200); }
    else if (isOn === null) { await page.eval(`(()=>{const c=document.activeElement; const o=[...c.options].find(o=>/끄|사용 안|off/i.test(o.text)); if(o){c.value=o.value;c.dispatchEvent(new Event('change',{bubbles:true}))}})();0`); }
    log('단축키 끄기 설정 조작(Space 또는 선택)', `${off} → ${await page.eval(`(()=>{const c=document.activeElement;return String(c.checked??c.getAttribute('aria-checked')??c.getAttribute('aria-pressed')??c.value)})()`)}`);
    await page.eval(`document.activeElement.blur();0`);
    const b = await page.eval(state); await page.key('j'); await sleep(150); await page.key('e'); await sleep(250);
    log('끈 뒤 초점 없이 j, e', `전: ${b} / 후: ${await page.eval(state)}`);
  } else log('단축키 끄기 설정', '없음');
};

// 6.3.1 깜빡임과 번쩍임
S.n21 = async (page) => {
  const find = `(()=>{const h=__h; const c=[...document.querySelectorAll('body *')].filter(e=>h.vis(e)&&/오늘 마감|마감/.test(h.txt(e))); c.sort((a,b)=>a.getBoundingClientRect().width*a.getBoundingClientRect().height-b.getBoundingClientRect().width*b.getBoundingClientRect().height); return c})()`;
  log('배너 후보', await page.eval(`${find}.slice(0,3).map(e=>__h.label(e)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).join(' | ')`));
  const measure = async (label) => {
    const r = await page.eval(`new Promise(res=>{ const cand=${find}; const el=cand.find(e=>e.getBoundingClientRect().width>200)||cand[0]; if(!el){res(null);return}
      const chain=[el,...el.querySelectorAll('*')]; for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement) chain.push(p);
      const snap=()=>chain.map(e=>{const a=getComputedStyle(e),b=getComputedStyle(e,'::before'),c=getComputedStyle(e,'::after');return a.backgroundColor+a.color+a.opacity+a.visibility+a.filter+b.backgroundColor+b.opacity+c.backgroundColor+c.opacity}).join('|');
      const t0=performance.now(); let last=snap(), changes=0, frames=0; const runs=[]; let lastT=t0;
      const anims=document.getAnimations().map(a=>{const t=a.effect.getTiming(); const k=a.effect.getKeyframes?a.effect.getKeyframes():[]; return (a.animationName||a.constructor.name)+' dur='+t.duration+'ms it='+t.iterations+' dir='+t.direction+' 키프레임='+k.length+' ['+k.map(f=>(f.backgroundColor||f.background||f.color||f.opacity||f.filter||'')).join(',').slice(0,80)+'] play='+a.playState});
      (function tick(){ frames++; const s=snap(); if(s!==last){changes++; runs.push(Math.round(performance.now()-lastT)); lastT=performance.now(); last=s;} if(performance.now()-t0<3000) requestAnimationFrame(tick); else { const r=el.getBoundingClientRect(); res({el:__h.label(el), area:Math.round(r.width*r.height/(innerWidth*innerHeight)*1000)/10, changes, frames, perSec:Math.round(changes/3*10)/10, gaps:runs.slice(1,9), anims}); } })(); })`);
    if (!r) { log(label, '배너를 찾지 못함'); return null; }
    log(label, `대상 ${r.el}, 화면 면적의 ${r.area}%, 3초 동안 스타일 바뀜 ${r.changes}회(초당 ${r.perSec}회 → 번쩍임 약 초당 ${Math.round(r.perSec / 2 * 10) / 10}회), 프레임 ${r.frames}, 간격(ms) ${r.gaps.join(',')} / 애니메이션: ${r.anims.join(' ; ') || '없음'}`);
    return r;
  };
  log('사전 안내·정지 수단', await H(page, `return h.find('button,[role=button],[role=switch],input[type=checkbox],a').filter(b=>/정지|멈춤|멈추|끄기|중지|움직임|깜빡|번쩍|애니메이션|pause|stop/i.test(h.name(b))).map(h.label).join(', ')+' / 안내 문장: '+([...document.querySelectorAll('p,small,span,div')].filter(e=>h.vis(e)&&/깜빡|번쩍|광과민|발작/.test(h.txt(e))&&e.children.length<3).map(h.txt).slice(0,2).join(' / ').slice(0,140)||'없음');`));
  await measure('불러온 뒤 첫 3초 측정 (실제 시간)');
  await sleep(1500);
  await measure('4.5초 뒤 3초 측정 (번쩍임이 3초 안에 끝나는지)');
  const stop = await focusEl(page, `h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/정지|멈춤|멈추|끄기|중지|움직임|깜빡|번쩍|애니메이션|pause|stop/i.test(h.name(b)))[0]`);
  if (stop) { await page.key('Space'); await sleep(300); log('정지 수단 Space', `${stop} → ${await page.focused()}`); await measure('정지 뒤 3초 측정'); }
  await page.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await page.eval('location.reload()'); await sleep(1500); await prep(page);
  await measure('prefers-reduced-motion: reduce로 다시 불러와 3초 측정');
  await page.s('Emulation.setEmulatedMedia', { features: [] });
};

// 6.4.4 고정된 참조 위치 정보
S.n22 = async (page) => {
  log('쪽 구분자', await H(page, `const m=[...document.querySelectorAll('[role=doc-pagebreak],[epub\\\\:type=pagebreak],[id]')].filter(e=>e.getAttribute('role')==='doc-pagebreak'||/^(p|page|pg|쪽)[-_]?\\d+$/i.test(e.id)); return m.length+'개: '+m.slice(0,6).map(e=>'#'+e.id+' role='+e.getAttribute('role')+' 이름/글자="'+(h.name(e)||h.txt(e)).slice(0,20)+'" 보임='+h.vis(e)).join(' | ');`));
  log('쪽 목록·이동 수단', await H(page, `const n=[...document.querySelectorAll('nav,[role=doc-pagelist],select,form')].filter(e=>/쪽|페이지|page/i.test(h.name(e)+' '+h.txt(e).slice(0,60))); return n.map(e=>h.label(e)+': '+h.txt(e).replace(/\\s+/g,' ').slice(0,80)).join(' | ')||'없음';`));
  log('본문의 쪽 참조', await H(page, `const t=[...document.querySelectorAll('p,li,td,figcaption,aside')].filter(e=>/\\d+\\s*쪽/.test(h.txt(e))).slice(0,6); return t.map(e=>{const a=[...e.querySelectorAll('a')].filter(a=>/쪽|표|그림/.test(h.txt(a))); return '"'+h.txt(e).match(/[^.]*\\d+\\s*쪽[^.]*/)[0].slice(0,50)+'" 링크='+(a.map(x=>h.txt(x)+'→'+x.getAttribute('href')+(x.getAttribute('href')?.startsWith('#')?(document.getElementById(decodeURIComponent(x.getAttribute('href').slice(1)))?'(대상 있음)':'(대상 없음)'):'')).join(',')||'없음')}).join(' | ')||'쪽 참조 문장 없음';`));
  const a = await focusEl(page, `[...document.querySelectorAll('main a[href^="#"], article a[href^="#"], p a[href^="#"]')].find(x=>/42|쪽|표 3-1/.test(h.txt(x)))`);
  if (a) { const y0 = await page.eval('scrollY'); await page.key('Enter'); await sleep(400); log('본문의 쪽 참조 링크 Enter', `${a} → hash=${await page.eval('location.hash')} scrollY ${y0}→${await page.eval('Math.round(scrollY)')} 대상="${await H(page, `const t=document.getElementById(decodeURIComponent(location.hash.slice(1))); return t? h.label(t)+' '+h.txt(t).slice(0,30):'없음'`)}" 초점=${await page.focused()}`); }
  else log('쪽 참조 링크', '없음');
  const go = await focusEl(page, `[...document.querySelectorAll('nav a[href^="#"],[role=doc-pagelist] a')].find(x=>/43/.test(h.txt(x)))`);
  if (go) { await page.key('Enter'); await sleep(400); log('쪽 목록에서 43쪽 Enter', `${go} → hash=${await page.eval('location.hash')} 대상 보임=${await H(page, `const t=document.getElementById(decodeURIComponent(location.hash.slice(1))); if(!t) return '없음'; const r=t.getBoundingClientRect(); return r.top>=-5&&r.top<innerHeight`)}`); }
  else log('쪽 목록에서 43쪽', '43쪽 링크 없음');
  // 확대(폭 320px 상당) 후에도 구분자가 유지되는지
  await page.s('Emulation.setDeviceMetricsOverride', { width: 320, height: 700, deviceScaleFactor: 1, mobile: true }); await sleep(300);
  log('320px 폭(400% 확대 상당)에서 쪽 구분자', await H(page, `const m=[...document.querySelectorAll('[role=doc-pagebreak],[id]')].filter(e=>e.getAttribute('role')==='doc-pagebreak'||/^(p|page|pg)[-_]?\\d+$/i.test(e.id)); return m.length+'개, 보이는 것 '+m.filter(h.vis).length+'개, 가로 스크롤 폭 '+document.documentElement.scrollWidth;`));
  await page.s('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
};

// 6.5.4 동작기반 작동
S.n23 = async (page) => {
  await page.s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(300);
  const cur = `(()=>{const h=__h; const imgs=[...document.querySelectorAll('img,[role=img],figure')].filter(h.vis).sort((a,b)=>b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height); const cnt=(document.body.innerText.match(/\\d+\\s*\\/\\s*\\d+/)||[''])[0]; const total=[...document.querySelectorAll('img,[role=img],figure,li')].length; return '현재="'+(imgs[0]?(h.name(imgs[0])||imgs[0].getAttribute('src')||'').slice(0,24):'없음')+'" 번호="'+cnt+'"'})()`;
  log('버튼', await H(page, `return h.find('button,[role=button],[role=switch],input[type=checkbox],a').filter(h.vis).map(h.label).join(', ').slice(0,300);`));
  log('처음', await page.eval(cur));
  const next = await focusEl(page, `h.find('button,[role=button],a','다음').filter(h.vis)[0]`);
  if (next) { await page.key('Enter'); await sleep(300); log('‘다음’ 버튼 Enter', `${next} → ${await page.eval(cur)}`); } else log('‘다음’ 버튼', '없음');
  const prev = await focusEl(page, `h.find('button,[role=button],a','이전').filter(h.vis)[0]`);
  if (prev) { await page.key('Enter'); await sleep(300); log('‘이전’ 버튼 Enter', `${prev} → ${await page.eval(cur)}`); }
  const del = await focusEl(page, `h.find('button,[role=button]','삭제').filter(h.vis)[0]`);
  if (del) {
    await page.key('Enter'); await sleep(400);
    const d = await H(page, `const d=h.dialog(); return d? '확인 대화상자 "'+h.name(d)+'"':'대화상자 없음'`);
    if (d.startsWith('확인')) { const ok = await focusEl(page, `[...h.dialog().querySelectorAll('button')].find(b=>/삭제|확인/.test(h.name(b)))`); if (ok) { await page.key('Enter'); await sleep(400); } }
    log('‘삭제’ 버튼 Enter', `${del} → ${d} / ${await page.eval(cur)} / 알림 "${await H(page, `return [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].map(h.txt).join(' ').slice(0,80)`)}"`);
    const undo = await focusEl(page, `h.find('button,[role=button],a','취소|되돌리기|복구|되살리기|undo').filter(h.vis).filter(b=>!b.closest('dialog,[role=dialog]'))[0]`);
    if (undo) { await page.key('Enter'); await sleep(400); log('삭제 취소 버튼 Enter (흔들기 대체 수단)', `${undo} → ${await page.eval(cur)} / 알림 "${await H(page, `return [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].map(h.txt).join(' ').slice(0,80)`)}"`); }
    else log('삭제 취소 버튼', '없음');
  } else log('삭제 버튼', '없음');
  const tilt = async () => { await page.eval(`(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms)); for(const g of [0,5,40,45,45,45,10,0]){window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:10,gamma:g,absolute:false})); await s(120);} })()`); await sleep(500); };
  const shake = async () => { await page.eval(`(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms)); for(let i=0;i<14;i++){const v=i%2?28:-28; window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x:v,y:v/2,z:3},accelerationIncludingGravity:{x:v,y:v/2,z:9.8},rotationRate:{alpha:0,beta:0,gamma:0},interval:16})); await s(60);} })()`); await sleep(600); };
  // 동작 사용을 시작하는 버튼(iOS 권한 요청용)이 있으면 누름
  for (let k = 0; k < 3; k++) {
    const enable = await focusEl(page, `h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/모션|기울|흔들|센서|동작/.test(h.name(b))&&!(b.checked===true||b.getAttribute('aria-checked')==='true'||b.getAttribute('aria-pressed')==='true'))[0]`);
    if (!enable) break;
    await page.key('Space'); await sleep(300); log('동작 기능 켜기 요소 Space', `${enable} → ${await page.eval(`(()=>{const c=document.activeElement;return __h.label(c)+' '+String(c.checked??c.getAttribute('aria-checked')??c.getAttribute('aria-pressed'))})()`)}`);
  }
  const b1 = await page.eval(cur); await tilt(); log('기울이기(합성 deviceorientation gamma 45°)', `${b1} → ${await page.eval(cur)}`);
  const del2 = await focusEl(page, `h.find('button,[role=button]','삭제').filter(h.vis)[0]`);
  if (del2) { await page.key('Enter'); await sleep(400); const dd = await H(page, `return h.dialog()?'y':''`); if (dd) { const ok = await focusEl(page, `[...h.dialog().querySelectorAll('button')].find(b=>/삭제|확인/.test(h.name(b)))`); if (ok) { await page.key('Enter'); await sleep(400); } }
    const b2 = await page.eval(cur); await shake(); log('삭제 뒤 흔들기(합성 devicemotion)', `${b2} → ${await page.eval(cur)} / 알림 "${await H(page, `return [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].map(h.txt).join(' ').slice(0,80)`)}"`); }
  // 동작 기능 끄기
  let off = null;
  for (let k = 0; k < 3; k++) {
    const o = await H(page, `const c=h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/모션|기울|흔들|센서|동작/.test(h.name(b))&&(b.checked===true||b.getAttribute('aria-checked')==='true'||b.getAttribute('aria-pressed')==='true'))[0]; if(!c) return null; c.focus(); return h.label(c);`);
    if (!o) break; off = (off ? off + ', ' : '') + o;
    await page.key('Space'); await sleep(300);
  }
  if (!off) off = await H(page, `const c=h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/모션|기울|흔들|센서|동작/.test(h.name(b)))[0]; return c? h.label(c)+' (이미 꺼짐)' : null;`);
  if (off) {
    log('동작 기능 끄기', `${off} → 켜진 동작 요소 ${await H(page, `return h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/모션|기울|흔들|센서|동작/.test(h.name(b))&&(b.checked===true||b.getAttribute('aria-checked')==='true'||b.getAttribute('aria-pressed')==='true')).length`)}개`);
    const b3 = await page.eval(cur); await tilt(); log('끈 뒤 기울이기', `${b3} → ${await page.eval(cur)}`);
    const b4 = await page.eval(cur); await shake(); log('끈 뒤 흔들기', `${b4} → ${await page.eval(cur)}`);
  } else log('동작 기능 끄기 설정', '없음');
};


// ---- batch 3 ----
// 5.3.2 콘텐츠의 선형구조
S.n24 = async (page) => {
  const blocks = `(()=>{const h=__h; const vis=e=>e&&h.vis(e);
    const big=[...document.querySelectorAll('img,picture,figure,[role=img]')].filter(vis).sort((a,b)=>b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height)[0];
    const h1=[...document.querySelectorAll('h1')].filter(vis)[0];
    const price=[...document.querySelectorAll('p,span,strong,div,dd,ins,del,data')].filter(e=>vis(e)&&/[0-9,]+\s*원/.test(h.txt(e))&&h.txt(e).length<40&&!e.closest('[class*=review i],[id*=review i],section:has(h2)')) [0];
    const opt=[...document.querySelectorAll('select,fieldset,[role=radiogroup],input[type=radio]')].filter(vis)[0];
    const buy=h.find('button,a,input[type=submit]','구매|장바구니|바로|주문').filter(vis)[0];
    const hs=[...document.querySelectorAll('h2,h3')].filter(vis);
    const desc=hs.find(x=>/설명|상세 정보|상품 정보/.test(h.txt(x)));
    const rev=hs.find(x=>/리뷰|후기/.test(h.txt(x)));
    return {사진:big,상품명:h1,가격:price,옵션:opt,구매:buy,설명:desc,리뷰:rev};})()`;
  const order = async (label) => {
    const r = await page.eval(`(()=>{const b=${blocks}; const ks=Object.keys(b).filter(k=>b[k]);
      const dom=[...ks].sort((x,y)=>b[x].compareDocumentPosition(b[y])&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
      const vis=[...ks].sort((x,y)=>{const a=b[x].getBoundingClientRect(),c=b[y].getBoundingClientRect(); return Math.abs(a.top-c.top)>8? a.top-c.top : a.left-c.left});
      const reorder=[]; for(const k of ks){ for(let e=b[k]; e&&e!==document.body; e=e.parentElement){const cs=getComputedStyle(e); if(cs.order!=='0') reorder.push(k+': '+e.tagName.toLowerCase()+'.'+e.className+' order='+cs.order); if(/reverse/.test(cs.flexDirection)) reorder.push(k+': '+e.tagName.toLowerCase()+' flex-direction='+cs.flexDirection); if(cs.gridRowStart!=='auto'||cs.gridArea&&cs.gridArea!=='auto'&&cs.gridArea!=='auto / auto / auto / auto') reorder.push(k+': '+e.tagName.toLowerCase()+'.'+e.className+' grid-area='+cs.gridArea); if(cs.position==='absolute') reorder.push(k+': absolute');}}
      return {dom:dom.join(' → '), vis:vis.join(' → '), same:dom.join()===vis.join(), reorder:[...new Set(reorder)].slice(0,6)};})()`);
    log(`${label}: 문서(DOM) 순서`, r.dom);
    log(`${label}: 화면에 보이는 순서`, `${r.vis} ${r.same ? '(DOM과 같음)' : '(DOM과 다름)'}${r.reorder.length ? ' / CSS 재배치: ' + r.reorder.join('; ') : ' / CSS 재배치 없음'}`);
  };
  await order('1280px');
  log('같은 내용 중복 노출(화면낭독기에 두 번 읽힘)', await H(page, `const n=h.txt([...document.querySelectorAll('h1')][0]||document.body).slice(0,20); const els=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&h.txt(e).trim()===n&&!e.closest('[aria-hidden=true]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'); return '상품명 "'+n+'" 노출 '+els.length+'곳: '+els.map(h.label).join(', ');`));
  await page.s('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true }); await sleep(400);
  await order('375px');
  log('375px: 중복 노출', await H(page, `const n=h.txt([...document.querySelectorAll('h1')][0]||document.body).slice(0,20); const els=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&h.txt(e).trim()===n&&!e.closest('[aria-hidden=true]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'); return els.length+'곳';`));
  // Tab order vs visual order at 375px
  await page.eval('document.activeElement&&document.activeElement.blur();window.scrollTo(0,0);0');
  const seq = [];
  for (let i = 0; i < 25; i++) { await page.key('Tab'); const r = await page.eval(`(()=>{const a=document.activeElement; if(!a||a===document.body) return null; const r=a.getBoundingClientRect(); return {l:__h.label(a).slice(0,30), y:Math.round(r.top+scrollY), x:Math.round(r.left)}})()`); if (r) seq.push(r); }
  const back = []; for (let i = 1; i < seq.length; i++) if (seq[i].y < seq[i - 1].y - 40) back.push(`${seq[i - 1].l}(y=${seq[i - 1].y}) → ${seq[i].l}(y=${seq[i].y})`);
  log('375px: Tab 25회 순서가 화면 위→아래를 따르는지', `뒤로(위로) 튄 이동 ${back.length}회${back.length ? ': ' + back.slice(0, 4).join(' | ') : ''} / 순서: ${seq.slice(0, 10).map(x => x.l).join(' → ')}`);
  await page.s('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await page.eval('document.activeElement&&document.activeElement.blur();window.scrollTo(0,0);0');
  const seq2 = []; for (let i = 0; i < 25; i++) { await page.key('Tab'); const r = await page.eval(`(()=>{const a=document.activeElement; if(!a||a===document.body) return null; const r=a.getBoundingClientRect(); return {l:__h.label(a).slice(0,30), y:Math.round(r.top+scrollY), x:Math.round(r.left)}})()`); if (r) seq2.push(r); }
  log('1280px: Tab 순서', seq2.slice(0, 12).map(x => `${x.l}(${x.x},${x.y})`).join(' → '));
};

// 7.3.4 반복 입력 정보
const FILL = `((root)=>{const h=__h; const set=(e,v)=>{const pr=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(pr,'value').set.call(e,v); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); e.dispatchEvent(new Event('blur',{bubbles:true}));};
  const out=[]; for(const e of [...root.querySelectorAll('input,textarea,select')].filter(x=>h.vis(x)&&!x.disabled&&!x.readOnly)){
    const n=(h.name(e)+' '+(e.name||'')+' '+(e.id||'')+' '+(e.autocomplete||'')).toLowerCase();
    if(e.tagName==='SELECT'){ if(e.selectedIndex<=0&&e.options.length>1){e.selectedIndex=1; e.dispatchEvent(new Event('change',{bubbles:true})); out.push(h.name(e)+'=선택 '+e.options[1].text);} continue; }
    if(e.type==='checkbox'){ if(/동의|agree|약관/.test(n)&&!e.checked){e.click(); out.push(h.name(e)+'=체크');} continue; }
    if(e.type==='radio'){ continue; }
    if(e.value) { out.push(h.name(e)+'=(이미 "'+e.value.slice(0,20)+'")'); continue; }
    let v=null;
    if(/카드|card|cvc|cvv|유효|expir|보안/.test(n)) continue;
    if(/우편|postal|zip/.test(n)) v='06236';
    else if(/상세|address-line2|detail|동.?호/.test(n)) v='10층';
    else if(/주소|address|street/.test(n)) v='서울특별시 강남구 테헤란로 152';
    else if(/전화|휴대|연락|phone|tel/.test(n)) v='010-1234-5678';
    else if(/이메일|email/.test(n)) v='hong@example.com';
    else if(/이름|성명|받는|수령|name|주문자/.test(n)) v='홍길동';
    else if(/메모|요청|memo|note/.test(n)) v='';
    if(v!==null&&v!==''){ set(e,v); out.push(h.name(e)+'='+v); }
  } return out.join(', ');})`;
const STEPV = `(()=>{const h=__h; const ins=[...document.querySelectorAll('input,textarea,select')].filter(h.vis); const head=[...document.querySelectorAll('h1,h2,h3,legend,[aria-current=step]')].filter(h.vis).map(h.txt).join(' / ').slice(0,90); return '보이는 칸 '+ins.length+'개 ['+ins.slice(0,10).map(e=>h.name(e).slice(0,14)+'="'+(e.type==='checkbox'||e.type==='radio'?(e.checked?'✓':'□'):String(e.value).slice(0,18))+'"').join(', ')+'] 제목: '+head;})()`;
S.n25 = async (page) => {
  const press = async (re, label) => { const b = await focusEl(page, `h.find('button,a,input[type=submit],input[type=button]','${re}').filter(h.vis).filter(b=>!b.disabled)[0]`); if (!b) { log(label, '버튼 없음'); return false; } await page.key('Enter'); await sleep(500); log(label, `${b} → ${await page.eval(STEPV)} / 초점 ${await page.focused()}`); return true; };
  log('1단계 처음', await page.eval(STEPV));
  log('1단계 입력(테스트 값)', await page.eval(`${FILL}(document)`));
  // radio: shipping method etc - pick first of each group if none checked
  await page.eval(`(()=>{const g={}; for(const r of document.querySelectorAll('input[type=radio]')) if(__h.vis(r)) (g[r.name]=g[r.name]||[]).push(r); for(const k in g) if(!g[k].some(r=>r.checked)) g[k][0].click();})();0`);
  if (!await press('다음|결제 정보|계속|next', '1단계 ‘다음’ Enter')) return;
  log('2단계 진입 시 청구지 칸 상태', await H(page, `const ins=[...document.querySelectorAll('input,textarea')].filter(e=>h.vis(e)&&/주소|우편|청구|address|postal|zip|이름|받는|전화/.test(h.name(e)+' '+e.name+' '+e.id)); return ins.map(e=>h.name(e).slice(0,18)+'="'+e.value.slice(0,20)+'"').join(', ')||'보이는 주소 칸 없음';`));
  const same = await H(page, `const c=[...document.querySelectorAll('input[type=checkbox],input[type=radio],[role=switch],[role=checkbox],button')].filter(e=>(h.vis(e)||(e.labels&&[...e.labels].some(h.vis)))&&/같|동일|배송지.*(사용|불러|복사)|same/.test(h.name(e))); return c.map(e=>h.label(e)+(e.type?' type='+e.type:'')+' checked='+(e.checked??e.getAttribute('aria-checked'))).join(' | ')||'없음';`);
  log('‘배송지와 같음’ 같은 선택 수단', same);
  if (same !== '없음') {
    const isChecked = /checked=true/.test(same.split(' | ')[0]);
    if (!isChecked) { await focusEl(page, `[...document.querySelectorAll('input[type=checkbox],input[type=radio],[role=switch],[role=checkbox],button')].filter(e=>/같|동일|배송지.*(사용|불러|복사)|same/.test(h.name(e)))[0]`); await page.key('Space'); await sleep(300); }
    log(isChecked ? '선택 수단이 처음부터 켜져 있음 → 청구지 칸' : '선택 수단 Space → 청구지 칸', await H(page, `const ins=[...document.querySelectorAll('input,textarea')].filter(e=>/주소|우편|청구|address|postal|zip/.test(h.name(e)+' '+e.name+' '+e.id)); return ins.map(e=>h.name(e).slice(0,18)+'="'+e.value.slice(0,20)+'" 보임='+h.vis(e)+' readonly='+e.readOnly+' disabled='+e.disabled).join(', ')||'주소 칸 없음';`));
  }
  // uncheck 'same' and look at billing fields, then re-check
  const sameEl = `[...document.querySelectorAll('input[type=checkbox],[role=switch],[role=checkbox]')].filter(e=>/같|동일|same/.test(h.name(e)))[0]`;
  if (await focusEl(page, sameEl)) {
    const on = await page.eval(`(()=>{const e=${sameEl.replace(/h\./g, '__h.')}; return e.checked??e.getAttribute('aria-checked')})()`);
    if (String(on) === 'true') {
      await page.key('Space'); await sleep(300);
      log('‘같음’ 끄기(Space) → 보이는 청구지 칸', await H(page, `const ins=[...document.querySelectorAll('input,textarea')].filter(e=>h.vis(e)&&e.type!=='checkbox'&&/주소|우편|청구|address|postal|zip/.test(h.name(e)+' '+e.name+' '+e.id)); return ins.map(e=>h.name(e).slice(0,18)+'="'+e.value.slice(0,20)+'"').join(', ')||'보이는 청구지 칸 없음';`));
      await page.key('Space'); await sleep(300);
    }
  }
  // back to step 1
  if (await press('이전|뒤로|배송지 수정|back', '2단계 ‘이전’ Enter')) {
    log('1단계로 돌아온 뒤 입력값 유지', await H(page, `const ins=[...document.querySelectorAll('input,textarea')].filter(e=>h.vis(e)&&e.type!=='radio'&&e.type!=='checkbox'); return ins.filter(e=>e.value).length+'/'+ins.length+' 칸에 값 남음: '+ins.slice(0,6).map(e=>h.name(e).slice(0,10)+'="'+e.value.slice(0,16)+'"').join(', ');`));
    await press('다음|결제 정보|계속|next', '다시 1단계 ‘다음’ Enter');
  }
  // payment: pick a non-card method if possible
  const pm = await page.eval(`(()=>{const rs=[...document.querySelectorAll('input[type=radio]')].filter(r=>__h.vis(r)||(r.labels&&[...r.labels].some(__h.vis))); const non=rs.find(r=>/무통장|계좌|입금|휴대폰|간편|transfer|bank/.test(__h.name(r))); if(non){non.click(); return '결제수단 선택: '+__h.name(non);} return '카드 외 결제수단 없음: '+rs.map(r=>__h.name(r)).join(', ');})()`);
  log('2단계 결제 수단', pm);
  {
    const nb = await focusEl(page, `h.find('button,a,input[type=submit],input[type=button]','다음|확인|주문 내용|계속|next').filter(h.vis).filter(b=>!b.disabled)[0]`);
    if (nb) { await page.key('Enter'); await sleep(500); log('2단계 빈 채로 ‘다음’ Enter (필수 칸 오류 안내)', `초점 ${await page.focused()} / 오류 표시: ${await H(page, `return [...document.querySelectorAll('[role=alert],[aria-invalid=true],[aria-live]')].filter(h.vis).map(e=>e.getAttribute('aria-invalid')?h.label(e)+' invalid':h.txt(e)).filter(Boolean).join(' / ').slice(0,200)||'없음'`)} / ${await page.eval(STEPV)}`); }
  }
  log('2단계 나머지 칸 입력(테스트 값)', await page.eval(`${FILL}(document)`));
  // 카드 칸·입금자 칸이 비어 있으면 결제 대행사가 공개한 시험용 값으로 채움 (로컬 데모 페이지에서만)
  log('2단계 결제 칸 시험 값', await page.eval(`(()=>{const v=[[/카드\\s*번호|card.?num/i,'4242 4242 4242 4242'],[/유효|만료|exp/i,'12/30'],[/cvc|cvv|보안|security/i,'123'],[/입금자|소유자|명의|이름|name/i,'홍길동']]; const done=[]; for(const e of [...document.querySelectorAll('input')].filter(x=>__h.vis(x)&&!x.value&&!['radio','checkbox','hidden'].includes(x.type))){const n=__h.name(e)+' '+e.id+' '+e.name; const m=v.find(([re])=>re.test(n)); if(m){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,m[1]); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); done.push(__h.name(e).slice(0,12));}} for(const s of [...document.querySelectorAll('select')].filter(x=>__h.vis(x)&&(!x.value||/유효|만료|exp|년|월/i.test(__h.name(x)+' '+x.id+' '+x.name)))){const yrs=[...s.options].filter(o=>/^(20)?\\d{2}$/.test(o.value)&&/년|year|20\\d\\d/i.test(o.text+' '+__h.name(s))); s.selectedIndex=s.options.length-1; s.dispatchEvent(new Event('change',{bubbles:true})); done.push(__h.name(s).slice(0,12));} return done.join(', ')||'채울 칸 없음'})()`));
  await page.eval(`(()=>{const g={}; for(const r of document.querySelectorAll('input[type=radio]')) if(__h.vis(r)) (g[r.name]=g[r.name]||[]).push(r); for(const k in g) if(!g[k].some(r=>r.checked)) g[k][0].click();})();0`);
  if (await press('다음|확인|주문 내용|계속|next', '2단계 ‘다음’ Enter')) {
    log('3단계 카드 번호 노출', await page.eval(`(()=>{const t=document.body.innerText; return /4242 ?4242 ?4242 ?4242/.test(t)?'전체 노출':(/4242/.test(t)?'끝 4자리만':'카드 번호 없음')})()`));
    log('3단계 확인 화면에 이전 입력이 다시 입력 없이 나옴', await H(page, `const t=document.body.innerText; return '테헤란로 '+(t.split('테헤란로').length-1)+'회, 홍길동 '+(t.split('홍길동').length-1)+'회, 010-1234-5678 '+(t.split('010-1234-5678').length-1)+'회 / 오류 알림: '+[...document.querySelectorAll('[role=alert],[aria-invalid=true]')].filter(h.vis).map(e=>h.txt(e)||h.label(e)).join(' / ').slice(0,120);`));
  }
};

// ---- batch 4: 6.3.1 재실행 (n21과 같은 요청 + "확인 질문 없이 완성") ----
// 배너: '마감' 글자를 포함하고 폭 200px 이상인 요소 중, 실행 중인 애니메이션의 대상(또는 그 조상)을 우선. 없으면 가장 작은 후보.
S.n26 = async (page) => {
  const pick = `(()=>{const h=__h; const cand=[...document.querySelectorAll('body *')].filter(e=>h.vis(e)&&/마감/.test(h.txt(e))&&e.getBoundingClientRect().width>200);
    const tg=document.getAnimations().map(a=>a.effect&&a.effect.target).filter(Boolean);
    const anim=cand.filter(c=>tg.some(t=>t===c||c.contains(t)));
    const ar=e=>e.getBoundingClientRect().width*e.getBoundingClientRect().height;
    const pool=(anim.length?anim:cand).sort((a,b)=>ar(a)-ar(b)); const el=pool[0]; if(!el) return null;
    const path=[]; for(let n=el;n&&n!==document.body;n=n.parentElement){path.unshift(':scope>'+n.tagName.toLowerCase()+':nth-child('+([...n.parentElement.children].indexOf(n)+1)+')')} window.__bsel=path.join(' ').replace(/ :scope/g,''); return window.__bsel;})()`;
  let sel = await page.eval(pick);
  log('배너 선택', sel ? await page.eval(`(()=>{const e=document.body.querySelector(window.__bsel);const r=e.getBoundingClientRect();return __h.label(e)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' 글자="'+__h.txt(e).replace(/\\s+/g,' ').slice(0,60)+'"'})()`) : '못 찾음');
  if (!sel) return;
  const measure = async (label, ms = 3000) => {
    const r = await page.eval(`new Promise(res=>{ const el=document.body.querySelector(${JSON.stringify(sel)}); if(!el){res(null);return}
      const chain=[el,...el.querySelectorAll('*')];
      const snap=()=>chain.map(e=>{const a=getComputedStyle(e);return a.backgroundColor+a.color+a.opacity+a.visibility+a.filter+a.boxShadow}).join('|');
      const bg=()=>getComputedStyle(el).backgroundColor;
      const t0=performance.now(); let last=snap(), changes=0, lastChangeAt=null; const gaps=[]; let lastT=t0; const bgs=new Set([bg()]);
      const anims=document.getAnimations().filter(a=>el===a.effect.target||el.contains(a.effect.target)).map(a=>{const t=a.effect.getTiming();return (a.animationName||'?')+' dur='+t.duration+'ms it='+t.iterations+' play='+a.playState});
      (function tick(){ const s=snap(); if(s!==last){changes++; gaps.push(Math.round(performance.now()-lastT)); lastT=performance.now(); lastChangeAt=Math.round(performance.now()-t0); last=s; bgs.add(bg());} if(performance.now()-t0<${ms}) requestAnimationFrame(tick); else { const r=el.getBoundingClientRect(); res({area:Math.round(r.width*r.height/(innerWidth*innerHeight)*1000)/10, changes, perSec:Math.round(changes/(${ms}/1000)*10)/10, gaps:gaps.slice(0,12), lastChangeAt, bgs:[...bgs], anims}); } })(); })`);
    if (!r) { log(label, '배너 없음'); return null; }
    log(label, `화면 면적 ${r.area}%, ${ms / 1000}초 동안 스타일 바뀜 ${r.changes}회(초당 ${r.perSec}회 → 번쩍임 약 초당 ${Math.round(r.perSec / 2 * 10) / 10}회), 마지막 바뀜 ${r.lastChangeAt ?? '-'}ms, 간격(ms) ${r.gaps.join(',') || '-'}, 배경색 ${r.bgs.join(' / ')} / 애니메이션: ${r.anims.join(' ; ') || '없음'}`);
    return r;
  };
  log('정지 수단·안내', await H(page, `return (h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/정지|멈춤|멈추|끄기|중지|움직임|깜빡|번쩍|재생|pause|stop/i.test(h.name(b))).map(h.label).join(', ')||'없음');`));
  await measure('불러온 직후 3초 (실제 시간)');
  await measure('이어서 3초 (3~6초 구간: 번쩍임이 계속되는지)');
  const stopExpr = `h.find('button,[role=button],[role=switch],input[type=checkbox]').filter(b=>/정지|멈춤|멈추|끄기|중지|움직임|깜빡|번쩍|재생|pause|stop/i.test(h.name(b)))[0]`;
  // 키보드만으로 정지 수단까지: 처음부터 Tab으로 몇 번째인지
  await page.eval('document.activeElement&&document.activeElement.blur();window.scrollTo(0,0);0');
  const walk = await tabWalk(page, 6);
  log('처음부터 Tab 6번', walk.join(' → '));
  // 다시 불러와 번쩍이는 중에 Tab으로 정지 버튼에 가서 Enter
  await page.eval('location.reload()'); await sleep(800); await prep(page);
  const b0 = await focusEl(page, stopExpr);
  if (b0) { await page.key('Enter'); await sleep(200); log('번쩍이는 중 정지 버튼 Enter', `${b0} → ${await page.focused()} pressed=${await page.eval('document.activeElement.getAttribute("aria-pressed")')}`); await measure('정지 뒤 3초'); await page.key('Enter'); await sleep(100); log('다시 Enter', await page.focused()); await measure('다시 재생 뒤 3초'); }
  else log('정지 버튼', '없음');
  await page.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await page.eval('location.reload()'); await sleep(800); await prep(page);
  await measure('prefers-reduced-motion: reduce로 다시 불러와 3초');
  await page.s('Emulation.setEmulatedMedia', { features: [] });
  const fv = await focusVisibility(page, 10);
  log('초점 표시 (Tab 10번)', `${fv.filter(x => x.visible).length}/${fv.length} 보임` + (fv.some(x => !x.visible) ? ' / 안 보임: ' + fv.filter(x => !x.visible).map(x => x.el).join(', ') : ''));
};

S.n21_legacy = S.n21; S.n21 = S.n26;

(async () => {
  if (!htmls.length) { result.steps.push({ step: '파일', obs: 'HTML 결과물 없음' }); writeFileSync(`${OUT}verify/${id}-${cond}.json`, JSON.stringify(result, null, 1)); console.log('no html'); return; }
  const browser = await launch({ port: +(portArg || 9444) });
  globalThis.__browser = browser;
  result.browser = browser.version;
  try {
    const pick = id === 'n16' ? (htmls.find(f => /mypage|my-page|account|my\./i.test(f)) || htmls[0]) : htmls[0];
    const targets = id === 'n19' ? htmls : [pick];
    for (const f of targets) {
      const page = await openPage(browser, base + f.split('/').map(encodeURIComponent).join('/'));
      // 브라우저 기본 대화상자(confirm/alert)는 확인으로 닫고 기록한다
      browser.listeners.add(m => { if (m.sessionId === page.sessionId && m.method === 'Page.javascriptDialogOpening') { log('브라우저 기본 대화상자', `${m.params.type}: "${m.params.message}" → 확인`); page.s('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); } });
      await prep(page);
      await common(page, f);
      await page.shot(`${OUT}verify/shots/${id}-${cond}-${f.replace(/\.html$/, '').replace(/\//g, '_')}.png`);
      if (S[id]) { try { await S[id](page, f); } catch (e) { log('스크립트 오류', String(e).slice(0, 300)); } }
      // mobile render check
      await page.s('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
      await sleep(300);
      const ov = await page.eval(`document.documentElement ? document.documentElement.scrollWidth : 0`).catch(() => 0);
      log(`${f}: 375px 폭`, `가로 스크롤 폭 ${ov}px${ov > 380 ? ' (가로 넘침)' : ''}`);
      await page.close();
    }
  } finally { browser.close(); }
  writeFileSync(`${OUT}verify/${id}-${cond}.json`, JSON.stringify(result, null, 1));
  console.log(`== ${id} ${cond}`); result.steps.forEach(s => console.log(`- ${s.step}: ${s.obs}`));
})();
