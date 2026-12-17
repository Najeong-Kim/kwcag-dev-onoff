const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let focusedId = null;
function el(id) {
  return {
    id, value: '', attrs: {}, textContent: '',
    setAttribute(k, v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; },
    focus() { focusedId = id; },
    addEventListener(t, f) { this.handler = f; },
  };
}
const els = {};
['phone-form', 'phone-error', 'result', 'phone1', 'phone2', 'phone3'].forEach(i => (els[i] = el(i)));
global.document = { getElementById: i => els[i] };
eval(js);
function run(name, a, b, c) {
  focusedId = null;
  els.phone1.value = a; els.phone2.value = b; els.phone3.value = c;
  els['phone-form'].handler({ preventDefault() {} });
  const inv = ['phone1', 'phone2', 'phone3'].filter(i => els[i].attrs['aria-invalid']).join(',');
  console.log(`[${name}] focus=${focusedId} invalid=${inv}\n  error="${els['phone-error'].textContent}"\n  result="${els.result.textContent}"`);
}
run('전체 공란', '', '', '');
run('뒷자리 누락', '010', '1234', '');
run('형식 오류', '02', '12a4', '5678');
run('정상', '010', '1234', '5678');
run('정상(가운데 3자리)', '011', '123', '4567');
