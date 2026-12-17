// 정적 점검: 수량 검사 로직, id 중복, 페이지 제목, 고객센터 블록 동일성, 명도 대비
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
const vm = require('vm');

// shop.js를 가짜 window/document로 실행해 checkQty를 꺼낸다
const ctx = { window: {}, document: { addEventListener() {}, getElementById() { return null; } },
  localStorage: { _s: {}, getItem(k) { return k in this._s ? this._s[k] : null; }, setItem(k, v) { this._s[k] = v; } } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'shop.js'), 'utf8'), ctx);
const S = ctx.window.Shop;
for (const v of ['', '  ', 'abc', '1.5', '-1', '0', '11', '1', '10', ' 3 ']) {
  console.log(JSON.stringify(v), '→', JSON.stringify(S.checkQty(v, 10)));
}
console.log('seed cart:', JSON.stringify(S.readCart()));

const pages = ['products.html', 'product.html', 'cart.html'];
let footers = [];
for (const p of pages) {
  const html = fs.readFileSync(path.join(dir, p), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  const title = (html.match(/<title>(.*?)<\/title>/) || [])[1];
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
  footers.push(footer);
  const firstInFooter = footer.match(/<section class="help"/) && footer.indexOf('<section class="help"') < footer.indexOf('class="copy"');
  const navLast = /<li><a href="#help">고객센터<\/a><\/li>\s*<\/ul>/.test(html);
  // 여는/닫는 태그 개수 대조
  const tags = ['div','section','ul','ol','li','nav','header','footer','main','form','table','p','a','span','article','figure','dl','button'];
  const unbalanced = tags.filter(t => (html.match(new RegExp('<' + t + '[\\s>]', 'g')) || []).length !== (html.match(new RegExp('</' + t + '>', 'g')) || []).length);
  console.log(`\n[${p}] title="${title}" lang=${/<html lang="ko">/.test(html)} dupIds=${JSON.stringify(dup)} helpFirstInFooter=${!!firstInFooter} helpLastInNav=${navLast} skipLinkFirst=${/<body>\s*<a class="skip" href="#main">/.test(html)} unbalanced=${JSON.stringify(unbalanced)}`);
}
console.log('\nfooter identical across pages:', footers.every(f => f === footers[0]));

// 명도 대비
function lum(hex) {
  const c = hex.replace('#', '').match(/../g).map(h => parseInt(h, 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function cr(a, b) { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(2); }
const pairs = [['#1d1d1f','#ffffff'],['#1a56b0','#ffffff'],['#ffffff','#1a56b0'],['#1a56b0','#f7f7f8'],['#4a4a4a','#ffffff'],['#4a4a4a','#f7f7f8'],['#b3261e','#ffffff'],['#14532a','#effaf2'],['#0b2a57','#eef3fb'],['#1d1d1f','#eef3fb'],['#555555','#ffffff'],['#8a5a00','#ffffff'],['#1d1d1f','#f3f4f6'],['#6b6b6b','#ffffff'],['#1a56b0','#eef3fb']];
for (const [f, b] of pairs) console.log(`contrast ${f} on ${b}: ${cr(f, b)}:1`);
