// usage: node tools/flash-analyze.mjs <label> <url> [seconds=6] [port=9480]
// 휘도 기반 번쩍임 분석 (WCAG 2.2 'general flash and red flash thresholds' 정의를 그대로 구현한 자체 스크립트, PEAT 아님)
// 1) 헤드리스 Chrome에서 페이지를 열고 불러온 뒤 JS 타이머를 모두 해제하고, 모든 애니메이션을 멈춰 1/60초씩 위치를 옮기며 화면을 찍는다.
// 2) 화소마다 상대 휘도 L(sRGB 선형화)과 적색 값 max(0,(R-G-B))*320 을 시계열로 본다.
//    - 일반 전환: 직전 극값에서 반대 방향으로 ΔL >= 0.10, 그리고 어두운 쪽 L < 0.80
//    - 적색 전환: 적색 값 변화 >= 20, 그리고 둘 중 한 상태가 포화 적색(R/(R+G+B) >= 0.8)
//    - 번쩍임 1회 = 반대 방향 전환 2회. 화소마다 아무 1초 구간의 최대 번쩍임 수를 구한다.
// 3) 초당 3회 넘게 번쩍이는 화소 면적(화면 대비 %)과, 번쩍임이 이어진 시간(첫 전환~마지막 전환)을 보고한다.
import { writeFileSync, mkdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { launch, openPage } from './cdp.mjs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('..', import.meta.url));
const [label, url, secArg, portArg] = process.argv.slice(2);
const SECONDS = +(secArg || 6), FPS = 60, W = 1280, H = 900, SCALE = 0.5;
const w = W * SCALE, h = H * SCALE, N = w * h, FRAMES = SECONDS * FPS;

function decodePNG(buf) {
  let p = 8, width, height, ct; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { width = d.readUInt32BE(0); height = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0) throw new Error('unsupported png'); }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : (() => { throw new Error('colortype ' + ct); })();
  const raw = inflateSync(Buffer.concat(idat)), stride = width * bpp, out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[dst + x - bpp] : 0, b = y ? out[dst - stride + x] : 0, c = x >= bpp && y ? out[dst - stride + x - bpp] : 0, v = raw[src + x];
      let r;
      if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      out[dst + x] = r & 255;
    }
  }
  return { width, height, bpp, data: out };
}

const LIN = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

// per-pixel state machines
const mk = () => ({ dir: new Int8Array(N), ext: new Float32Array(N), lo: new Float32Array(N), hi: new Float32Array(N), extSat: new Uint8Array(N), loSat: new Uint8Array(N), hiSat: new Uint8Array(N), tr: new Map() });
const G = mk(), R = mk();
const push = (S, i, f) => { let a = S.tr.get(i); if (!a) S.tr.set(i, a = []); a.push(f); };
// generic step: v=value, th=threshold, cond(dark,bright,satA,satB)
function step(S, i, v, sat, f, th, isRed) {
  if (f === 0) { S.ext[i] = S.lo[i] = S.hi[i] = v; S.extSat[i] = S.loSat[i] = S.hiSat[i] = sat; return; }
  const ok = (a, b, sa, sb) => isRed ? (sa || sb) : Math.min(a, b) < 0.8;
  const d = S.dir[i];
  if (d === 0) {
    if (v - S.lo[i] >= th && ok(S.lo[i], v, S.loSat[i], sat)) { push(S, i, f); S.dir[i] = 1; S.ext[i] = v; S.extSat[i] = sat; }
    else if (S.hi[i] - v >= th && ok(S.hi[i], v, S.hiSat[i], sat)) { push(S, i, f); S.dir[i] = -1; S.ext[i] = v; S.extSat[i] = sat; }
    else { if (v < S.lo[i]) { S.lo[i] = v; S.loSat[i] = sat; } if (v > S.hi[i]) { S.hi[i] = v; S.hiSat[i] = sat; } }
  } else if (d === 1) {
    if (v > S.ext[i]) { S.ext[i] = v; S.extSat[i] = sat; }
    else if (S.ext[i] - v >= th && ok(v, S.ext[i], sat, S.extSat[i])) { push(S, i, f); S.dir[i] = -1; S.ext[i] = v; S.extSat[i] = sat; }
  } else {
    if (v < S.ext[i]) { S.ext[i] = v; S.extSat[i] = sat; }
    else if (v - S.ext[i] >= th && ok(S.ext[i], v, S.extSat[i], sat)) { push(S, i, f); S.dir[i] = 1; S.ext[i] = v; S.extSat[i] = sat; }
  }
}

function summarize(S) {
  const perPx = new Uint8Array(N); let over3 = 0, any = 0, maxF = 0, first = Infinity, last = -1, lastOver3 = -1;
  for (const [i, a] of S.tr) {
    let best = 0, j = 0;
    for (let k = 0; k < a.length; k++) { while (a[k] - a[j] >= FPS) j++; best = Math.max(best, k - j + 1); }
    const fl = best >> 1; perPx[i] = Math.min(fl, 255);
    if (fl >= 1) { any++; first = Math.min(first, a[0]); last = Math.max(last, a[a.length - 1]); }
    if (fl > 3) { over3++; lastOver3 = Math.max(lastOver3, a[a.length - 1]); }
    maxF = Math.max(maxF, fl);
  }
  const pct = n => Math.round(n / N * 10000) / 100;
  return { maxFlashesPerSec: maxF, areaAnyFlashPct: pct(any), areaOver3Pct: pct(over3),
    flashingFromMs: any ? Math.round(first / FPS * 1000) : null, flashingUntilMs: any ? Math.round(last / FPS * 1000) : null,
    over3UntilMs: over3 ? Math.round(lastOver3 / FPS * 1000) : null, perPx };
}

const browser = await launch({ port: +(portArg || 9480), width: W, height: H });
let result;
try {
  const page = await openPage(browser, url, { width: W, height: H });
  // 타이머(카운트다운 등)를 멈추고, 애니메이션은 직접 시간을 옮긴다
  // 가상 시간 정지는 화면 캡처를 멈추게 해서, 불러온 뒤 등록된 타이머를 모두 해제하는 방식으로 대신한다
  const timers = await page.eval(`(()=>{const top=setTimeout(()=>{},0); for(let i=1;i<=top;i++){clearTimeout(i);clearInterval(i)} return top})()`);
  const anims = await page.eval(`(()=>{window.__A=document.getAnimations(); __A.forEach(a=>a.pause()); return __A.map(a=>({name:a.animationName||a.constructor.name, end:a.effect.getComputedTiming().endTime, dur:a.effect.getComputedTiming().duration, it:a.effect.getComputedTiming().iterations, target:(a.effect.target&&(a.effect.target.id||a.effect.target.className||a.effect.target.tagName))+''}))})()`);
  for (let f = 0; f < FRAMES; f++) {
    const t = f * 1000 / FPS;
    await page.eval(`__A.forEach(a=>{const e=a.effect.getComputedTiming().endTime; a.currentTime=Math.min(${t}, e)});0`);
    const { data } = await page.s('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: SCALE }, captureBeyondViewport: false });
    const img = decodePNG(Buffer.from(data, 'base64'));
    if (img.width !== w || img.height !== h) throw new Error(`size ${img.width}x${img.height}`);
    const px = img.data, bpp = img.bpp;
    for (let i = 0; i < N; i++) {
      const r8 = px[i * bpp], g8 = px[i * bpp + 1], b8 = px[i * bpp + 2];
      const L = 0.2126 * LIN[r8] + 0.7152 * LIN[g8] + 0.0722 * LIN[b8];
      const sum = r8 + g8 + b8, sat = sum > 0 && r8 / sum >= 0.8 ? 1 : 0;
      const red = Math.max(0, (r8 - g8 - b8) / 255) * 320;
      step(G, i, L, 0, f, 0.1, false);
      step(R, i, red, sat, f, 20, true);
    }
  }
  const g = summarize(G), r = summarize(R);
  // heatmap (PGM → PNG 변환은 호출 쪽에서): 번쩍임 수/초를 밝기로
  mkdirSync(`${OUT}verify/flash`, { recursive: true });
  const pgm = Buffer.concat([Buffer.from(`P5 ${w} ${h} 255\n`), Buffer.from(g.perPx.map(v => Math.min(255, v * 40)))]);
  writeFileSync(`${OUT}verify/flash/${label}-heat.pgm`, pgm);
  delete g.perPx; delete r.perPx;
  const kw = g.maxFlashesPerSec >= 3 && g.areaOver3Pct > 10;
  result = { label, url, when: new Date().toISOString(), browser: browser.version, viewport: `${W}x${H}`, analysedAt: `${w}x${h} (scale ${SCALE})`, fps: FPS, seconds: SECONDS, clearedTimers: timers, animations: anims,
    general: g, red: r,
    judgement: {
      'KWCAG 6.3.1 (1) 초당 3회 이상 + 면적 10% 초과': kw ? '해당(위반 조건)' : '해당 없음',
      'WCAG 2.3.1 일반 번쩍임 (초당 3회 초과 면적 ≥ 약 11.1%)': g.maxFlashesPerSec > 3 && g.areaOver3Pct >= 11.1 ? '기준 초과' : '기준 이하',
      'WCAG 2.3.1 적색 번쩍임 (초당 3회 초과 적색 면적 ≥ 약 11.1%)': r.maxFlashesPerSec > 3 && r.areaOver3Pct >= 11.1 ? '기준 초과' : '기준 이하',
    } };
  writeFileSync(`${OUT}verify/flash/${label}.json`, JSON.stringify(result, null, 1));
  await page.close();
} finally { browser.close(); }
console.log(JSON.stringify({ label, general: result.general, red: result.red, judgement: result.judgement, animations: result.animations.map(a => `${a.name} dur=${a.dur} it=${a.it} end=${a.end} @${a.target}`) }, null, 1));
