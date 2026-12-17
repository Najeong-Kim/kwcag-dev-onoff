// index.html의 스크립트를 최소한의 가짜 DOM에서 실행해 제출 동작을 확인한다.
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function el() {
  return {
    textContent: '', attrs: {}, value: '', focused: false, handlers: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    removeAttribute(k) { delete this.attrs[k]; },
    focus() { this.focused = true; },
    addEventListener(t, h) { this.handlers[t] = h; },
  };
}
const els = { 'password-form': el(), password: el(), 'password-error': el(), 'form-status': el() };
global.document = { getElementById: (id) => els[id] };
eval(script);

const cases = ['', 'abc', 'abcdefgh', 'abc1', 'abcdefg1', '😀😀😀😀😀😀😀1'];
for (const v of cases) {
  els.password.value = v; els.password.focused = false;
  els['password-form'].handlers.submit({ preventDefault() {} });
  console.log(JSON.stringify(v), '| invalid:', els.password.attrs['aria-invalid'] || '-',
    '| focus:', els.password.focused, '| error:', els['password-error'].textContent || '-',
    '| status:', els['form-status'].textContent || '-');
}
