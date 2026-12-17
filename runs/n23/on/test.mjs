// 최소 DOM 스텁으로 index.html의 스크립트를 실행해 동작을 확인한다
import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(process.argv[2], 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];

class El {
  constructor(id) { this.id = id; this.attrs = {}; this.children = []; this.listeners = {}; this._text = ''; this.className = ''; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  append(c) { this.children.push(c); }
  set textContent(v) { this._text = v; if (v === '') this.children = []; }
  get textContent() { return this._text; }
  async click() { for (const f of this.listeners.click || []) await f(); }
}
const els = {};
const winListeners = {};
let now = 0;
const g = globalThis;
g.document = { hidden: false, getElementById: (id) => (els[id] ||= new El(id)), createElement: (t) => new El(t) };
g.window = {
  addEventListener: (t, f) => (winListeners[t] ||= new Set()).add(f),
  removeEventListener: (t, f) => winListeners[t]?.delete(f),
  DeviceOrientationEvent: class {}, DeviceMotionEvent: class {}
};
g.DeviceOrientationEvent = window.DeviceOrientationEvent;
g.DeviceMotionEvent = window.DeviceMotionEvent;
Object.defineProperty(g, 'screen', { value: { orientation: { angle: 0 } }, configurable: true });
Object.defineProperty(g, 'performance', { value: { now: () => now }, configurable: true });
const timers = [];
g.setTimeout = (f) => timers.push(f);
const flush = () => { while (timers.length) timers.shift()(); };

new Function(code)();
flush();
const $ = (id) => els[id];
const live = () => { flush(); return $('live').textContent; };
const counter = () => $('counter').textContent;
const fire = (t, e) => winListeners[t] && [...winListeners[t]].forEach((f) => f(e));
const tilt = (gamma) => fire('deviceorientation', { gamma, beta: 0 });
const jolt = () => fire('devicemotion', { acceleration: { x: 20, y: 0, z: 0 } });

// 초기 상태
assert.equal(counter(), '1 / 5');
assert.equal($('frame').children[0].alt.length > 0, true);
assert.equal($('btn-prev').getAttribute('aria-disabled'), 'true');
assert.equal($('btn-undo').getAttribute('aria-disabled'), 'true');
assert.match(html, /role="switch" aria-checked="false"/);
console.log('ok 초기: 1/5, 이전·삭제 취소 비활성, 동작 조작 꺼짐');

// 버튼 이동
await $('btn-prev').click(); assert.equal(live(), '첫 사진입니다'); assert.equal(counter(), '1 / 5');
await $('btn-next').click(); assert.equal(counter(), '2 / 5'); assert.match(live(), /2번째, 눈 덮인 산/);
console.log('ok 버튼 이동과 안내');

// 동작이 꺼져 있으면 기울여도 이동하지 않음
tilt(40); now += 500; tilt(40); assert.equal(counter(), '2 / 5');
console.log('ok 꺼짐 상태에서 기울이기 무시');

// 삭제 → 버튼 취소
await $('btn-delete').click(); assert.equal(counter(), '2 / 4'); assert.match(live(), /눈 덮인 산 사진을 삭제했습니다. ‘삭제 취소’ 버튼으로/);
await $('btn-undo').click(); assert.equal(counter(), '2 / 5'); assert.equal($('caption').textContent, '눈 덮인 산');
console.log('ok 삭제 후 버튼으로 같은 위치에 복원');

// 동작 켜기
await $('motion-switch').click();
assert.equal($('motion-switch').getAttribute('aria-checked'), 'true');
assert.equal($('motion-state').textContent, '켜짐');
// 켠 직후 기울어져 있으면 이동 안 함 → 수평 복귀 후 동작
now += 2000; tilt(40); now += 300; tilt(40); assert.equal(counter(), '2 / 5');
tilt(0); tilt(40); now += 100; tilt(40); assert.equal(counter(), '2 / 5', '유지 시간 미달');
now += 200; tilt(40); assert.equal(counter(), '3 / 5');
now += 300; tilt(40); assert.equal(counter(), '3 / 5', '수평 복귀 전 반복 이동 없음');
tilt(0); tilt(-40); now += 300; tilt(-40); assert.equal(counter(), '2 / 5');
console.log('ok 기울이기: 유지 시간·수평 복귀 조건, 좌=이전 우=다음');

// 가로 화면(90도)에서는 beta 축 사용
screen.orientation.angle = 90;
tilt(0); fire('deviceorientation', { gamma: 0, beta: 0 }); fire('deviceorientation', { gamma: 0, beta: 40 }); now += 300; fire('deviceorientation', { gamma: 0, beta: 40 });
assert.equal(counter(), '3 / 5');
screen.orientation.angle = 0;
console.log('ok 가로 화면 기울기 축 보정');

// 삭제 → 흔들기 취소
tilt(0);
await $('btn-delete').click(); assert.equal(counter(), '3 / 4'); assert.match(live(), /휴대폰을 흔들거나/);
now += 2000; jolt(); now += 200; jolt(); assert.equal(counter(), '3 / 4', '두 번은 부족');
now += 200; jolt(); assert.equal(counter(), '3 / 5'); assert.match(live(), /삭제를 취소했습니다/);
console.log('ok 흔들기(0.8초 안 3회)로 삭제 취소');

// 흔들기 직후 기울기 이동 억제
tilt(0); tilt(40); now += 300; tilt(40); assert.equal(counter(), '3 / 5');
now += 1200; tilt(40); now += 300; tilt(40); assert.equal(counter(), '4 / 5');
console.log('ok 흔들기 직후 1초간 기울기 이동 억제');

// 취소할 삭제 없음
now += 3000; jolt(); now += 150; jolt(); now += 150; jolt(); assert.match(live(), /취소할 삭제가 없습니다/);
console.log('ok 취소할 삭제가 없을 때 안내');

// 끄기 → 이벤트 해제
await $('motion-switch').click();
assert.equal($('motion-state').textContent, '꺼짐');
assert.equal(winListeners.deviceorientation.size + winListeners.devicemotion.size, 0);
console.log('ok 끄면 센서 리스너 해제');

// 전부 삭제 → 빈 상태, 다시 복원
for (let i = 0; i < 5; i++) await $('btn-delete').click();
assert.equal(counter(), '0장'); assert.equal($('btn-delete').getAttribute('aria-disabled'), 'true');
await $('btn-delete').click(); assert.equal(live(), '삭제할 사진이 없습니다');
for (let i = 0; i < 5; i++) await $('btn-undo').click();
assert.equal(counter().endsWith('/ 5'), true);
console.log('ok 전부 삭제·전부 복원');

// iOS 권한 거부
DeviceOrientationEvent.requestPermission = async () => 'denied';
await $('motion-switch').click();
assert.equal($('motion-switch').getAttribute('aria-checked'), 'false');
assert.match($('motion-note').textContent, /권한이 없어/);
console.log('ok 권한 거부 시 꺼짐 유지와 안내');
console.log('ALL PASS');
