const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ids = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
console.log('duplicate ids:', ids.filter((x, i) => ids.indexOf(x) !== i));
for (const m of html.matchAll(/aria-describedby="([^"]+)"/g))
  for (const r of m[1].split(' ')) if (!ids.includes(r)) console.log('missing ref', r);
for (const m of html.matchAll(/<label for="([^"]+)"/g))
  if (!ids.includes(m[1])) console.log('label without input', m[1]);

let focusedId = null;
function el(id) {
  return {
    id, value: '', textContent: '', attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; },
    focus() { focusedId = id; },
    addEventListener(t, f) { this.h = f; },
  };
}
const E = {};
ids.forEach(i => { E[i] = el(i); });
global.document = { getElementById: i => E[i] };
eval(js);

function run(name, c, n, f) {
  focusedId = null;
  E['current-pw'].value = c; E['new-pw'].value = n; E['confirm-pw'].value = f;
  E['pw-form'].h({ preventDefault() {} });
  console.log('\n##', name, '| focus ->', focusedId);
  for (const i of ['current-pw', 'new-pw', 'confirm-pw'])
    console.log(' ', i, E[i].attrs['aria-invalid'] || '-', E[i + '-error'].textContent);
  console.log('  status:', E['form-status'].textContent);
}
run('전체 공란', '', '', '');
run('확인만 누락', 'Old1234!', 'New5678@', '');
run('형식 오류', 'Old1234!', 'abc', 'abc');
run('현재와 동일', 'Old1234!', 'Old1234!', 'Old1234!');
run('불일치', 'Old1234!', 'New5678@', 'New5678#');
run('정상', 'Old1234!', 'New5678@', 'New5678@');
