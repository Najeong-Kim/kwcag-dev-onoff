// Minimal CDP driver: headless Chrome, trusted keyboard/mouse events, axe-core injection.
import { spawn } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AXE = readFileSync(new URL('../../kwcag-chrome/axe.min.js', import.meta.url), 'utf8');
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({ port = 9444, width = 1280, height = 900 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'cdp-prof-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    `--window-size=${width},${height}`, '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let i = 0; i < 80; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(150); } }
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let seq = 0; const pending = new Map(); const listeners = new Set();
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    else listeners.forEach(l => l(m));
  });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const browser = { send, listeners, proc, version: ver.Browser, close: () => { try { ws.close(); } catch {} proc.kill(); } };
  return browser;
}

const KEYS = {
  Tab: { key: 'Tab', code: 'Tab', keyCode: 9 }, Enter: { key: 'Enter', code: 'Enter', keyCode: 13, text: '\r' },
  Escape: { key: 'Escape', code: 'Escape', keyCode: 27 }, Space: { key: ' ', code: 'Space', keyCode: 32, text: ' ' },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }, ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }, ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  Home: { key: 'Home', code: 'Home', keyCode: 36 }, End: { key: 'End', code: 'End', keyCode: 35 },
  Backspace: { key: 'Backspace', code: 'Backspace', keyCode: 8 },
};

export async function openPage(browser, url, { width = 1280, height = 900, mobile = false } = {}) {
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => browser.send(m, p, sessionId);
  await s('Page.enable'); await s('Runtime.enable');
  const consoleErrors = [];
  const l = m => { if (m.sessionId === sessionId && m.method === 'Runtime.exceptionThrown') consoleErrors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  browser.listeners.add(l);
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const loaded = new Promise(r => { const h = m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { browser.listeners.delete(h); r(); } }; browser.listeners.add(h); });
  await s('Page.navigate', { url });
  await Promise.race([loaded, sleep(8000)]);
  await sleep(400);
  const page = {
    s, sessionId, targetId, consoleErrors,
    async eval(expr) {
      const r = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async fn(f, ...args) { return page.eval(`(${f.toString()})(...${JSON.stringify(args)})`); },
    async key(name, { shift = false, alt = false, ctrl = false } = {}) {
      const k = KEYS[name] || { key: name, code: 'Key' + name.toUpperCase(), keyCode: name.toUpperCase().charCodeAt(0), text: name };
      const modifiers = (alt ? 1 : 0) | (ctrl ? 2 : 0) | (shift ? 8 : 0);
      await s('Input.dispatchKeyEvent', { type: 'keyDown', modifiers, windowsVirtualKeyCode: k.keyCode, key: k.key, code: k.code, text: k.text, unmodifiedText: k.text });
      await s('Input.dispatchKeyEvent', { type: 'keyUp', modifiers, windowsVirtualKeyCode: k.keyCode, key: k.key, code: k.code });
      await sleep(120);
    },
    async type(text) { for (const ch of text) { await s('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch, unmodifiedText: ch }); await s('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(30); } await sleep(100); },
    async click(x, y) {
      await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
      await sleep(250);
    },
    async axe() {
      await page.eval(AXE + ';0');
      return page.eval(`axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,targets:v.nodes.slice(0,3).map(n=>n.target.join(' '))})))`);
    },
    async focused() { return page.eval(`(()=>{const a=document.activeElement;if(!a||a===document.body)return 'BODY';const nm=(a.getAttribute('aria-label')||a.innerText||a.value||a.alt||a.title||'').trim().replace(/\\s+/g,' ').slice(0,40);return a.tagName.toLowerCase()+(a.id?'#'+a.id:'')+(a.getAttribute('role')?'[role='+a.getAttribute('role')+']':'')+' "'+nm+'"'})()`); },
    async shot(path) { const { data } = await s('Page.captureScreenshot', { format: 'png' }); writeFileSync(path, Buffer.from(data, 'base64')); },
    async close() { browser.listeners.delete(l); await browser.send('Target.closeTarget', { targetId }); },
  };
  return page;
}
