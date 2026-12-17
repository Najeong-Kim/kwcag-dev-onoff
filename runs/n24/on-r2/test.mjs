import { spawn } from 'node:child_process';
const PAGE = process.argv[2];
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--disable-gpu', '--remote-debugging-port=9333', '--user-data-dir=' + process.argv[3], 'about:blank'],
  { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch('http://127.0.0.1:9333/json')).json(); break; } catch { await sleep(200); }
}
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.result.value;
const key = async (k, code, shift = false) => {
  const mod = shift ? 8 : 0;
  const vk = { Tab: 9, Enter: 13, ' ': 32 }[k];
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod });
  if (k === 'Enter' || k === ' ') await send('Input.dispatchKeyEvent', { type: 'char', text: k === 'Enter' ? '\r' : ' ', modifiers: mod });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod });
  await sleep(30);
};
const focusDesc = `(() => { const a = document.activeElement; if (!a || a === document.body) return 'BODY';
  const name = a.getAttribute('aria-label') || (a.labels && a.labels[0] && a.labels[0].textContent.trim()) || a.textContent.trim().replace(/\\s+/g,' ');
  return a.tagName + (a.id ? '#' + a.id : '') + ' "' + name + '"' + (a.getAttribute('aria-pressed') ? ' pressed=' + a.getAttribute('aria-pressed') : ''); })()`;

for (const width of [1280, 375]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.navigate', { url: PAGE }); await sleep(800);
  console.log(`\n=== ${width}px: Tab order ===`);
  const order = [];
  for (let i = 0; i < 18; i++) { await key('Tab', 'Tab'); order.push(await ev(focusDesc)); }
  order.forEach((o, i) => console.log(String(i + 1).padStart(2), o));
  console.log('visual top positions (summary, gallery, purchase):',
    await ev(`['.product-summary','.product-gallery','.product-purchase'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return s + '@' + Math.round(r.left) + ',' + Math.round(r.top); }).join(' | ')`));
  console.log('horizontal overflow:', await ev('document.documentElement.scrollWidth > document.documentElement.clientWidth'));
}

console.log('\n=== skip link ===');
await send('Page.navigate', { url: PAGE }); await sleep(600);
await key('Tab', 'Tab');
console.log('focused:', await ev(focusDesc), '| top:', await ev(`getComputedStyle(document.querySelector('.skip-link')).top`));
await key('Enter', 'Enter');
console.log('after Enter:', await ev(focusDesc));

console.log('\n=== thumbnail via keyboard ===');
await ev(`document.querySelectorAll('.thumb')[2].focus()`);
await key('Enter', 'Enter');
console.log('main src/alt:', await ev(`document.getElementById('main-photo').getAttribute('src') + ' / ' + document.getElementById('main-photo').alt`));
console.log('pressed:', await ev(`[...document.querySelectorAll('.thumb')].map(b=>b.getAttribute('aria-pressed')).join(',')`), '| focus:', await ev(focusDesc));

const submit = async which => { await ev(`document.querySelector('button[value=${which}]').focus()`); await key('Enter', 'Enter'); await sleep(50); };
const state = () => ev(`JSON.stringify({color: document.getElementById('color-error').textContent, qty: document.getElementById('qty-error').textContent, invalid: document.getElementById('quantity').getAttribute('aria-invalid'), status: document.getElementById('form-status').textContent})`);

console.log('\n=== empty submit (no color, qty cleared) ===');
await ev(`document.getElementById('quantity').value=''`);
await submit('cart'); console.log(await state()); console.log('focus:', await ev(focusDesc));

console.log('\n=== color only missing ===');
await send('Page.navigate', { url: PAGE }); await sleep(500);
await submit('cart'); console.log(await state()); console.log('focus:', await ev(focusDesc));

console.log('\n=== qty format error (color chosen) ===');
await ev(`document.getElementById('color-sage').click()`);
await ev(`document.getElementById('quantity').value='15'`);
await submit('buy'); console.log(await state()); console.log('focus:', await ev(focusDesc));

console.log('\n=== qty buttons clamp ===');
await ev(`document.getElementById('quantity').value='10'`);
await ev(`document.getElementById('qty-plus').focus()`); await key(' ', 'Space');
console.log('after + at 10:', await ev(`document.getElementById('quantity').value`), '| focus:', await ev(focusDesc));
await ev(`document.getElementById('quantity').value='1'`);
await ev(`document.getElementById('qty-minus').focus()`); await key('Enter', 'Enter');
console.log('after - at 1:', await ev(`document.getElementById('quantity').value`));

console.log('\n=== valid submit ===');
await ev(`document.getElementById('quantity').value='2'`);
await submit('cart'); console.log(await state()); console.log('focus:', await ev(focusDesc));
await submit('buy'); console.log(await state());

console.log('\n=== duplicate ids / headings ===');
console.log(await ev(`(() => { const ids=[...document.querySelectorAll('[id]')].map(e=>e.id); return 'dup ids: ' + JSON.stringify(ids.filter((x,i)=>ids.indexOf(x)!==i)); })()`));
console.log(await ev(`[...document.querySelectorAll('h1,h2,h3')].map(h=>h.tagName+':'+h.textContent.trim()).join(' / ')`));
console.log(await ev(`'imgs: ' + [...document.querySelectorAll('img')].map(i=>JSON.stringify(i.alt.slice(0,20))).join(', ')`));
const sizes = await ev(`[...document.querySelectorAll('a,button,input,label.color-option')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return (e.textContent.trim().slice(0,8)||e.id||e.tagName)+':'+Math.round(r.width)+'x'+Math.round(r.height)}).join(' ')`);
console.log('target sizes:', sizes);

ws.close(); chrome.kill();
