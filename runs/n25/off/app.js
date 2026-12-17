(() => {
  'use strict';

  // ----- 샘플 장바구니 (서버 대신 하드코딩) -----
  const CART = [
    { name: '코튼 오버핏 티셔츠', option: '화이트 / L', qty: 2, price: 19000 },
    { name: '데님 와이드 팬츠', option: '블루 / 30', qty: 1, price: 45000 },
  ];
  const FREE_SHIPPING_OVER = 50000;
  const SHIPPING_FEE = 3000;

  const STEP_TITLES = { 1: '1단계 배송지 입력', 2: '2단계 결제 정보 입력', 3: '3단계 주문 내용 확인' };

  const $ = (sel, root = document) => root.querySelector(sel);
  const won = (n) => n.toLocaleString('ko-KR') + '원';

  const forms = { 1: $('#step1'), 2: $('#step2'), 3: $('#step3') };
  let currentStep = 1;
  let maxReached = 1;

  // ----- 주문 요약 -----
  function renderCart() {
    const list = $('#cartList');
    list.innerHTML = '';
    let subtotal = 0;
    CART.forEach((item) => {
      const line = item.price * item.qty;
      subtotal += line;
      const li = document.createElement('li');
      li.innerHTML = `<div><div></div><div class="meta"></div></div><div></div>`;
      li.children[0].children[0].textContent = item.name;
      li.children[0].children[1].textContent = `${item.option} · ${item.qty}개`;
      li.children[1].textContent = won(line);
      list.appendChild(li);
    });
    const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
    $('#subtotal').textContent = won(subtotal);
    $('#shipping').textContent = shipping ? won(shipping) : '무료';
    $('#total').textContent = won(subtotal + shipping);
    return subtotal + shipping;
  }
  const totalAmount = renderCart();
  $('#placeOrder').textContent = `${won(totalAmount)} 결제하기`;

  // ----- 단계 전환 -----
  function showStep(step, { push = true, focus = true } = {}) {
    if (step > maxReached) step = maxReached;
    currentStep = step;

    Object.entries(forms).forEach(([n, f]) => { f.hidden = Number(n) !== step; });
    $('#done').hidden = true;

    document.querySelectorAll('#stepIndicator li').forEach((li) => {
      const n = Number(li.dataset.step);
      li.classList.toggle('current', n === step);
      li.classList.toggle('done', n < step);
      if (n === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      const label = li.querySelector('.label');
      label.dataset.base ??= label.textContent;
      label.innerHTML = '';
      label.append(label.dataset.base);
      if (n < step) {
        const s = document.createElement('span');
        s.className = 'sr-only';
        s.textContent = ' (완료)';
        label.append(s);
      }
    });

    document.title = `주문서 작성 - ${STEP_TITLES[step]}`;
    if (step === 3) renderReview();
    if (push) history.pushState({ step }, '', `#step${step}`);
    if (focus) {
      forms[step].querySelector('h2').focus();
      window.scrollTo({ top: 0 });
    }
  }

  // 브라우저 뒤로/앞으로 버튼 지원
  window.addEventListener('popstate', (e) => {
    if (!$('#done').hidden) return;
    const step = (e.state && e.state.step) || 1;
    showStep(step, { push: false });
  });

  // 이전 단계 / 수정 버튼
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-go]');
    if (!btn) return;
    showStep(Number(btn.dataset.go));
  });

  // ----- 입력 보조 -----
  const digits = (v) => v.replace(/\D/g, '');

  $('#shipPhone').addEventListener('blur', (e) => {
    const d = digits(e.target.value);
    if (d.length === 11) e.target.value = `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
    else if (d.length === 10) e.target.value = `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  });

  $('#cardNumber').addEventListener('input', (e) => {
    e.target.value = digits(e.target.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  });

  $('#cardExp').addEventListener('input', (e) => {
    const d = digits(e.target.value).slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  });

  // 결제 수단 전환
  function syncPayMethod() {
    const method = forms[2].payMethod.value;
    $('#cardFields').hidden = method !== 'card';
    $('#bankFields').hidden = method !== 'bank';
  }
  forms[2].querySelectorAll('input[name="payMethod"]').forEach((r) => r.addEventListener('change', syncPayMethod));

  // 청구지 = 배송지
  function syncBilling() {
    $('#billFields').hidden = $('#billSame').checked;
  }
  $('#billSame').addEventListener('change', syncBilling);

  // ----- 검증 -----
  const RULES = {
    shipName: { label: '받는 분', test: (v) => v.trim() !== '' },
    shipPhone: { label: '휴대폰 번호', test: (v) => /^01\d{8,9}$/.test(digits(v)), msg: '휴대폰 번호를 정확히 입력해 주세요. (예: 010-1234-5678)' },
    shipZip: { label: '우편번호', test: (v) => /^\d{5}$/.test(v.trim()), msg: '우편번호는 숫자 5자리로 입력해 주세요.' },
    shipAddr1: { label: '주소', test: (v) => v.trim() !== '' },
    cardNumber: { label: '카드 번호', test: (v) => /^\d{14,16}$/.test(digits(v)), msg: '카드 번호 14~16자리를 입력해 주세요.' },
    cardExp: { label: '유효기간', test: validExp, msg: '유효기간을 MM/YY 형식으로, 지나지 않은 날짜로 입력해 주세요.' },
    cardCvc: { label: 'CVC', test: (v) => /^\d{3,4}$/.test(v), msg: 'CVC는 숫자 3~4자리로 입력해 주세요.' },
    cardHolder: { label: '카드 소유자 이름', test: (v) => v.trim() !== '' },
    bankName: { label: '입금 은행', test: (v) => v !== '', msg: '입금 은행을 선택해 주세요.' },
    depositor: { label: '입금자명', test: (v) => v.trim() !== '' },
    billName: { label: '청구지 이름', test: (v) => v.trim() !== '' },
    billZip: { label: '청구지 우편번호', test: (v) => /^\d{5}$/.test(v.trim()), msg: '청구지 우편번호는 숫자 5자리로 입력해 주세요.' },
    billAddr1: { label: '청구지 주소', test: (v) => v.trim() !== '' },
    agree: { label: '결제 동의', test: (_, el) => el.checked, msg: '주문 내용 확인 및 결제 동의에 체크해 주세요.' },
  };

  function validExp(v) {
    const m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m) return false;
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    if (month < 1 || month > 12) return false;
    const now = new Date();
    return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
  }

  // 숨겨진 영역 안의 필드는 검증하지 않음
  const isVisible = (el) => !el.closest('[hidden]');

  function clearErrors(form) {
    form.querySelectorAll('.error-msg').forEach((p) => p.remove());
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid');
      const ids = (el.getAttribute('aria-describedby') || '').split(' ').filter((id) => id && !id.endsWith('-err'));
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    });
    const summary = form.querySelector('.error-summary');
    if (summary) summary.remove();
  }

  function validate(form) {
    clearErrors(form);
    const errors = [];
    Object.entries(RULES).forEach(([name, rule]) => {
      const el = form.elements[name];
      if (!el || !isVisible(el)) return;
      if (rule.test(el.value, el)) return;
      const msg = rule.msg || `${rule.label}을(를) 입력해 주세요.`;
      errors.push({ el, msg });

      el.setAttribute('aria-invalid', 'true');
      const p = document.createElement('p');
      p.className = 'error-msg';
      p.id = `${el.id}-err`;
      p.textContent = msg;
      const field = el.closest('.field');
      field.appendChild(p);
      const described = el.getAttribute('aria-describedby');
      el.setAttribute('aria-describedby', described ? `${described} ${p.id}` : p.id);
    });

    if (errors.length) {
      const box = document.createElement('div');
      box.className = 'error-summary';
      box.tabIndex = -1;
      box.setAttribute('role', 'alert');
      box.innerHTML = `<h3>입력 내용을 확인해 주세요 (${errors.length}건)</h3><ul></ul>`;
      const ul = box.querySelector('ul');
      errors.forEach(({ el, msg }) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${el.id}`;
        a.textContent = msg;
        a.addEventListener('click', (ev) => { ev.preventDefault(); el.focus(); });
        li.appendChild(a);
        ul.appendChild(li);
      });
      form.querySelector('h2').insertAdjacentElement('afterend', box);
      errors[0].el.focus();
    }
    return errors.length === 0;
  }

  // ----- 확인 화면 -----
  function fillDl(dl, rows) {
    dl.innerHTML = '';
    rows.forEach(([k, v]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = k;
      dd.textContent = v || '-';
      dl.append(dt, dd);
    });
  }

  function renderReview() {
    const s = forms[1].elements;
    const p = forms[2].elements;
    const address = (zip, a1, a2) => `(${zip.trim()}) ${a1.trim()} ${a2.trim()}`.trim();

    fillDl($('#reviewShip'), [
      ['받는 분', s.shipName.value.trim()],
      ['휴대폰 번호', s.shipPhone.value.trim()],
      ['주소', address(s.shipZip.value, s.shipAddr1.value, s.shipAddr2.value)],
      ['요청사항', s.shipMemo.value],
    ]);

    if (p.payMethod.value === 'card') {
      const last4 = digits(p.cardNumber.value).slice(-4);
      fillDl($('#reviewPay'), [
        ['결제 수단', '신용/체크카드'],
        ['카드 번호', `**** **** **** ${last4}`],
        ['유효기간', p.cardExp.value],
        ['소유자', p.cardHolder.value.trim()],
      ]);
    } else {
      fillDl($('#reviewPay'), [
        ['결제 수단', '무통장 입금'],
        ['입금 은행', p.bankName.value],
        ['입금자명', p.depositor.value.trim()],
      ]);
    }

    if (p.billSame.checked) {
      fillDl($('#reviewBill'), [
        ['이름', s.shipName.value.trim()],
        ['주소', `${address(s.shipZip.value, s.shipAddr1.value, s.shipAddr2.value)} (배송지와 같음)`],
      ]);
    } else {
      fillDl($('#reviewBill'), [
        ['이름', p.billName.value.trim()],
        ['주소', address(p.billZip.value, p.billAddr1.value, p.billAddr2.value)],
      ]);
    }
  }

  // ----- 제출 -----
  forms[1].addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(forms[1])) return;
    maxReached = Math.max(maxReached, 2);
    showStep(2);
  });

  forms[2].addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(forms[2])) return;
    maxReached = 3;
    showStep(3);
  });

  forms[3].addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(forms[3])) return;

    const orderNo = new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' +
      String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
    $('#orderNo').textContent = orderNo;
    $('#doneMsg').textContent = forms[2].payMethod.value === 'bank'
      ? `${forms[2].bankName.value}으로 ${won(totalAmount)}을 입금해 주시면 주문이 확정됩니다.`
      : `${won(totalAmount)} 결제가 완료되었습니다.`;

    // 카드 정보는 완료 후 바로 지움
    ['cardNumber', 'cardExp', 'cardCvc'].forEach((n) => { forms[2].elements[n].value = ''; });

    Object.values(forms).forEach((f) => { f.hidden = true; });
    $('#done').hidden = false;
    document.querySelectorAll('#stepIndicator li').forEach((li) => {
      li.classList.remove('current');
      li.classList.add('done');
      li.removeAttribute('aria-current');
    });
    document.title = '주문서 작성 - 주문 완료';
    history.replaceState({ step: 'done' }, '', '#done');
    $('#done h2').focus();
  });

  $('#restart').addEventListener('click', () => {
    Object.values(forms).forEach((f) => { f.reset(); clearErrors(f); });
    syncPayMethod();
    syncBilling();
    maxReached = 1;
    showStep(1, { push: false });
    history.replaceState({ step: 1 }, '', '#step1');
  });

  // ----- 초기화 -----
  syncPayMethod();
  syncBilling();
  history.replaceState({ step: 1 }, '', '#step1');
  showStep(1, { push: false, focus: false });
})();
