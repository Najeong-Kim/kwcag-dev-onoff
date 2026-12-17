const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function el(id) {
  return {
    id, value: '', textContent: '', attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; },
    focus() { state.focused = id; },
    addEventListener(t, fn) { this.handler = fn; },
  };
}
let state;
function run(vals) {
  state = { focused: null };
  const ids = ['phone-form', 'result', 'phone1', 'phone2', 'phone3', 'phone1-error', 'phone2-error', 'phone3-error'];
  const els = Object.fromEntries(ids.map(i => [i, el(i)]));
  global.document = { getElementById: i => els[i] };
  eval(script);
  ['phone1', 'phone2', 'phone3'].forEach((k, i) => { els[k].value = vals[i]; });
  els['phone-form'].handler({ preventDefault() {} });
  return {
    focus: state.focused,
    errors: ['phone1-error', 'phone2-error', 'phone3-error'].map(k => els[k].textContent),
    invalid: ['phone1', 'phone2', 'phone3'].filter(k => els[k].attrs['aria-invalid']),
    result: els.result.textContent,
  };
}
const cases = {
  '전체 공란': ['', '', ''],
  '필수 하나 누락': ['010', '', '5678'],
  '형식 오류': ['020', '12a4', '567'],
  '010 가운데 3자리': ['010', '123', '5678'],
  '정상 입력': ['010', '1234', '5678'],
  '정상 011 3자리': ['011', '123', '5678'],
};
for (const [name, v] of Object.entries(cases)) console.log(name, JSON.stringify(run(v)));
