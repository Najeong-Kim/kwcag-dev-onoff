const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function run(values, label) {
  const els = {};
  let focused = null;
  function el(id) {
    return els[id] || (els[id] = {
      id, value: values[id] || '', attrs: {}, textContent: '', hidden: true, children: [], listeners: {},
      setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
      hasAttribute(k) { return k in this.attrs; },
      focus() { focused = this.id; },
      addEventListener(t, f) { this.listeners[t] = f; },
      appendChild(c) { this.children.push(c); },
    });
  }
  ['name','email','userid','password','password2','phone','signup','error-summary','error-summary-title','error-list','success']
    .forEach(id => el(id));
  Object.defineProperty(els['error-list'], 'textContent', { set() { this.children = []; }, get() { return ''; } });
  const document = { title: '회원가입', getElementById: el,
    createElement: () => ({ children: [], appendChild(c) { this.children.push(c); }, addEventListener() {} }) };
  new Function('document', script)(document);
  els.signup.listeners.submit({ preventDefault() {} });
  console.log(`\n=== ${label} ===`);
  console.log('title:', document.title, '| focus:', focused, '| summary hidden:', els['error-summary'].hidden, '| success hidden:', els.success.hidden);
  ['name','email','userid','password','password2','phone'].forEach(id => {
    const e = els[id + '-error'] || el(id + '-error');
    if (els[id].attrs['aria-invalid']) console.log(` ${id}: aria-invalid=true | ${el(id + '-error').textContent}`);
  });
  console.log(' summary items:', els['error-list'].children.length);
  return { els, focused };
}

run({}, '전체 공란');
run({ name: '홍길동', email: 'hong@example.com', userid: 'hong123', password: 'abcd123!', password2: 'abcd123!' }, '정상 입력 (선택 항목 공란)');
run({ name: '', email: 'hong@example.com', userid: 'hong123', password: 'abcd123!', password2: 'abcd123!' }, '필수 항목 하나(이름)만 누락');
run({ name: '홍길동', email: 'hong@', userid: 'Hong', password: 'abc', password2: 'abd', phone: '02-123' }, '형식 오류');
run({ name: '홍길동', email: 'hong@example.com', userid: 'hong123', password: 'abcd123!', password2: 'abcd123!', phone: '01012345678' }, '정상 입력 (선택 항목 포함)');
