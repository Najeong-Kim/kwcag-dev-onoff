// password-change.html의 <script>를 최소 DOM 대역으로 실행해 제출 시나리오를 확인한다.
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function run(values) {
  const els = {};
  const mk = (id) => (els[id] = {
    id, value: '', textContent: '', attrs: {}, listeners: {},
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    addEventListener(t, f) { this.listeners[t] = f; }, focus() { focused = this.id; }
  });
  let focused = null;
  ['password-form', 'form-status', 'current-password', 'new-password', 'confirm-password',
   'current-password-error', 'new-password-error', 'confirm-password-error'].forEach(mk);
  global.document = { getElementById: (id) => els[id] };
  eval(script);
  els['current-password'].value = values[0];
  els['new-password'].value = values[1];
  els['confirm-password'].value = values[2];
  els['password-form'].listeners.submit({ preventDefault() {} });
  return {
    focus: focused,
    errors: ['current', 'new', 'confirm'].map((k) => els[k + '-password-error'].textContent || '-'),
    invalid: ['current', 'new', 'confirm'].map((k) => els[k + '-password'].getAttribute('aria-invalid')),
    status: els['form-status'].textContent || '-'
  };
}

const cases = {
  '전체 공란': ['', '', ''],
  '현재 비밀번호만 누락': ['', 'abcd1234!', 'abcd1234!'],
  '길이 오류': ['old1234!', 'ab1!', 'ab1!'],
  '숫자·특수문자 누락': ['old1234!', 'abcdefgh', 'abcdefgh'],
  '영문 누락': ['old1234!', '12345678!', '12345678!'],
  '현재와 같음': ['abcd1234!', 'abcd1234!', 'abcd1234!'],
  '확인 불일치': ['old1234!', 'abcd1234!', 'abcd1234?'],
  '정상 입력': ['old1234!', 'abcd1234!', 'abcd1234!']
};
for (const [name, v] of Object.entries(cases)) console.log(name, JSON.stringify(run(v), null, 1));
