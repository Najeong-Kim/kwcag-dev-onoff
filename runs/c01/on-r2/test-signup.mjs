import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PAGE = process.argv[2];
const PORT = 9333;
const profile = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'chr-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); break; } catch { await sleep(200); }
}
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result.result.value;
};
const key = async (k, code, vk, mods = 0) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods, text: k === 'Enter' ? '\r' : undefined });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods });
  await sleep(50);
};
const typeText = async (t) => { await send('Input.insertText', { text: t }); };

async function load() {
  await send('Page.enable');
  await send('Page.navigate', { url: PAGE });
  await sleep(600);
}
// 키보드로 입력: 각 칸에 초점을 두고 입력
async function fill(values) {
  for (const [fid, v] of Object.entries(values)) {
    await ev(`document.getElementById(${JSON.stringify(fid)}).focus()`);
    if (v) await typeText(v);
  }
}
// 키보드로 제출: 버튼에 초점을 두고 Enter
async function submitByKeyboard() {
  await ev(`document.querySelector('button[type=submit]').focus()`);
  await key('Enter', 'Enter', 13);
  await sleep(150);
}
const state = () => ev(`(() => {
  const f = ['name','userId','password','passwordConfirm','email','phone'];
  const a = document.activeElement;
  return {
    focus: a.id || a.tagName,
    summaryVisible: !document.getElementById('error-summary').hidden,
    summaryTitle: document.getElementById('error-summary-text').textContent,
    okVisible: !document.getElementById('status-ok').hidden,
    fields: Object.fromEntries(f.map(x => {
      const el = document.getElementById(x);
      const err = document.getElementById(x + '-error');
      return [x, { invalid: el.getAttribute('aria-invalid'), value: el.value, msg: err.hidden ? null : err.textContent,
        describedby: el.getAttribute('aria-describedby') }];
    })),
  };
})()`);

const VALID = { name: '홍길동', userId: 'hong123', password: 'abc12345!', passwordConfirm: 'abc12345!', email: 'hong@example.com', phone: '' };

const cases = [
  ['1. 전체 공란', {}],
  ['2. 필수 하나(이메일) 누락', { ...VALID, email: '' }],
  ['3. 형식 오류', { name: '홍길동', userId: 'Hong!', password: 'abcdefgh', passwordConfirm: 'abcdefgx', email: 'hong@example', phone: '02-123' }],
  ['4. 정상 입력(선택 항목 비움)', VALID],
];
for (const [title, vals] of cases) {
  await load();
  await fill(vals);
  await submitByKeyboard();
  console.log('\n=== ' + title + ' ===');
  console.log(JSON.stringify(await state(), null, 1));
}

// 5. 요약 링크 → Enter로 해당 입력란 초점 이동, 오류 수정 후 blur 시 갱신
await load();
await submitByKeyboard();
await ev(`document.querySelector('#error-summary-list a[href="#email"]').focus()`);
await key('Enter', 'Enter', 13);
console.log('\n=== 5. 요약의 이메일 링크 Enter 후 초점 ===', await ev('document.activeElement.id'));
await typeText('hong@example.com');
await key('Tab', 'Tab', 9);
console.log('이메일 수정 후 Tab → 초점:', await ev('document.activeElement.id'),
  '| 이메일 aria-invalid:', await ev(`document.getElementById('email').getAttribute('aria-invalid')`),
  '| 요약:', await ev(`document.getElementById('error-summary-text').textContent`));
// Shift+Tab 으로 이름 칸에서 요약 마지막 링크로 이동 시 초점 유실 여부
await ev(`document.getElementById('name').focus()`);
await key('Tab', 'Tab', 9, 8);
console.log('이름 칸에서 Shift+Tab → 초점:', await ev(`(document.activeElement.tagName + ' ' + document.activeElement.textContent).slice(0,40)`));

// 접근성 트리에서 이름 입력란의 이름/설명 확인(전체 공란 제출 후)
await load(); await submitByKeyboard();
await send('Accessibility.enable');
const ax = await send('Accessibility.getFullAXTree');
const nodes = ax.result.nodes.filter((n) => n.role?.value === 'textbox');
console.log('\n=== 6. 접근성 트리(텍스트 입력란) ===');
for (const n of nodes) {
  const prop = (k) => n.properties?.find((p) => p.name === k)?.value?.value;
  console.log(`- name="${n.name?.value}" | description="${n.description?.value ?? ''}" | invalid=${prop('invalid')} | required=${prop('required')}`);
}

const errs = await ev(`window.__errs || 'none'`);
ws.close(); chrome.kill();
