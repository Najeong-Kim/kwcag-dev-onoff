
(function () {
  'use strict';

  // ----- 예시 장바구니 -----
  var CART = [
    { name: '무선 키보드', option: '화이트', qty: 1, price: 39000 },
    { name: '마우스 패드', option: '대형', qty: 2, price: 6500 }
  ];
  var SHIPPING_FEE = 3000;

  var TITLES = { 1: '배송지 입력', 2: '결제 정보 입력', 3: '주문 내용 확인' };
  var $ = function (id) { return document.getElementById(id); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var compact = function (v) { return v.replace(/[\s-]/g, ''); };

  // ----- 검사 규칙 -----
  // check(value)는 형식 오류일 때 안내 문구를, 정상이면 ''를 돌려준다.
  // 선택 항목은 비어 있으면 검사하지 않는다.
  var billingSame = $('billing-same');
  var RULES = {
    1: [
      { id: 'ship-name', empty: '받는 분 이름을 입력하세요.' },
      { id: 'ship-phone', empty: '휴대폰 번호를 입력하세요. 예: 010-1234-5678',
        check: function (v) {
          return /^01\d{8,9}$/.test(compact(v)) ? '' :
            '휴대폰 번호 형식이 맞지 않습니다. 01로 시작하는 숫자 10~11자리로 입력하세요. 예: 010-1234-5678';
        } },
      { id: 'ship-zip', empty: '우편번호를 입력하세요.',
        check: function (v) {
          return /^\d{5}$/.test(v) ? '' : '우편번호는 숫자 5자리로 입력하세요. 예: 06236';
        } },
      { id: 'ship-addr1', empty: '주소를 입력하세요.' }
    ],
    2: [
      { id: 'card-number', empty: '카드 번호를 입력하세요.',
        check: function (v) {
          return /^\d{14,16}$/.test(compact(v)) ? '' :
            '카드 번호는 숫자 14~16자리로 입력하세요. 숫자 외에는 띄어쓰기와 하이픈(-)만 쓸 수 있습니다.';
        } },
      { id: 'card-exp', empty: '유효기간을 입력하세요. 예: 08/29',
        check: function (v) {
          var m = /^(\d{2})\s*\/?\s*(\d{2})$/.exec(v);
          if (!m) return '유효기간은 월/연도 순서로 4자리를 입력하세요. 예: 2029년 8월이면 08/29';
          var month = Number(m[1]), year = 2000 + Number(m[2]);
          if (month < 1 || month > 12) return '유효기간의 월은 01부터 12 사이로 입력하세요.';
          var now = new Date();
          if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
            return '유효기간이 지난 카드입니다. 카드에 적힌 유효기간을 다시 확인하거나 다른 카드를 입력하세요.';
          }
          return '';
        } },
      { id: 'card-cvc', empty: '보안 코드(CVC)를 입력하세요.',
        check: function (v) {
          return /^\d{3,4}$/.test(v) ? '' : '보안 코드(CVC)는 숫자 3자리 또는 4자리로 입력하세요.';
        } },
      { id: 'card-name', empty: '카드 소유자 이름을 입력하세요.' },
      { id: 'bill-zip', when: function () { return !billingSame.checked; },
        empty: '청구지 우편번호를 입력하세요.',
        check: function (v) {
          return /^\d{5}$/.test(v) ? '' : '청구지 우편번호는 숫자 5자리로 입력하세요. 예: 06236';
        } },
      { id: 'bill-addr1', when: function () { return !billingSame.checked; },
        empty: '청구지 주소를 입력하세요.' }
    ]
  };

  // ----- 오류 표시 -----
  function describedBy(input, errId, add) {
    var ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)
      .filter(function (x) { return x !== errId; });
    if (add) ids.push(errId);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
    else input.removeAttribute('aria-describedby');
  }

  function setError(input, message) {
    var errId = input.id + '-error';
    var el = $(errId);
    if (!el) {
      el = document.createElement('p');
      el.className = 'error';
      el.id = errId;
      input.insertAdjacentElement('afterend', el);
    }
    el.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    describedBy(input, errId, true);
  }

  function clearError(input) {
    var errId = input.id + '-error';
    var el = $(errId);
    if (el) el.remove();
    input.removeAttribute('aria-invalid');
    describedBy(input, errId, false);
  }

  function validateField(rule) {
    var input = $(rule.id);
    if (rule.when && !rule.when()) return '';
    var v = input.value.trim();
    if (!v) return rule.empty;        // 필수 항목 누락
    return rule.check ? rule.check(v) : '';  // 형식 오류
  }

  function validateStep(n) {
    var firstInvalid = null;
    RULES[n].forEach(function (rule) {
      var input = $(rule.id);
      var msg = validateField(rule);
      if (msg) {
        setError(input, msg);
        if (!firstInvalid) firstInvalid = input;
      } else {
        clearError(input);
      }
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  // 오류가 표시된 칸을 고치면 바로 안내를 지운다. 새 오류는 '다음 단계'를 누를 때만 띄운다.
  Object.keys(RULES).forEach(function (n) {
    RULES[n].forEach(function (rule) {
      $(rule.id).addEventListener('input', function () {
        if (this.getAttribute('aria-invalid') === 'true' && !validateField(rule)) clearError(this);
      });
    });
  });

  // ----- 단계 이동 -----
  var current = 1;

  function goTo(step) {
    current = step;
    ['step1', 'step2', 'step3', 'done'].forEach(function (id, i) {
      var n = id === 'done' ? 4 : i + 1;
      $(id).hidden = n !== step;
    });

    var items = document.querySelectorAll('#step-list li');
    Array.prototype.forEach.call(items, function (li) {
      var n = Number(li.getAttribute('data-step'));
      var state = li.querySelector('.state');
      li.classList.toggle('done', n < step);
      if (n === step) {
        li.setAttribute('aria-current', 'step');
        state.textContent = '현재 단계';
      } else {
        li.removeAttribute('aria-current');
        state.textContent = n < step ? '완료' : '';
      }
    });

    if (step === 2) updateBillingSameText();
    if (step === 3) renderReview();

    document.title = step === 4
      ? '주문 완료 - 주문서'
      : TITLES[step] + ' (' + step + '/3단계) - 주문서';

    var heading = step === 4 ? $('done-title') : $('step' + step + '-title');
    heading.focus();
  }

  $('form1').addEventListener('submit', function (e) {
    e.preventDefault();
    if (validateStep(1)) goTo(2);
  });

  $('form2').addEventListener('submit', function (e) {
    e.preventDefault();
    if (validateStep(2)) goTo(3);
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-go]');
    if (btn) goTo(Number(btn.getAttribute('data-go')));
  });

  // ----- 청구지 주소 -----
  function shippingAddress() {
    return {
      zip: $('ship-zip').value.trim(),
      addr1: $('ship-addr1').value.trim(),
      addr2: $('ship-addr2').value.trim()
    };
  }

  function formatAddress(a) {
    return '(' + a.zip + ') ' + a.addr1 + (a.addr2 ? ' ' + a.addr2 : '');
  }

  function updateBillingSameText() {
    $('billing-same-text').textContent = formatAddress(shippingAddress());
  }

  billingSame.addEventListener('change', function () {
    var same = billingSame.checked;
    $('billing-same-box').hidden = !same;
    $('billing-fields').hidden = same;
    if (same) {
      ['bill-zip', 'bill-addr1'].forEach(function (id) { clearError($(id)); });
    } else if (!$('bill-zip').value && !$('bill-addr1').value && !$('bill-addr2').value) {
      // 다른 주소를 쓰더라도 처음부터 다시 입력하지 않도록 배송지 주소를 미리 채운다.
      var a = shippingAddress();
      $('bill-zip').value = a.zip;
      $('bill-addr1').value = a.addr1;
      $('bill-addr2').value = a.addr2;
    }
  });

  // ----- 확인 화면 -----
  function fillList(dl, rows) {
    dl.textContent = '';
    rows.forEach(function (r) {
      var dt = document.createElement('dt');
      var dd = document.createElement('dd');
      dt.textContent = r[0];
      dd.textContent = r[1];
      if (r[2]) { dt.className = r[2]; dd.className = r[2]; }
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
  }

  function renderReview() {
    // 주문 상품
    var ul = $('rv-items');
    ul.textContent = '';
    var subtotal = 0;
    CART.forEach(function (item) {
      var sum = item.price * item.qty;
      subtotal += sum;
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.className = 'item-name';
      name.textContent = item.name;
      var meta = document.createElement('span');
      meta.className = 'item-meta';
      meta.textContent = '옵션: ' + item.option + ' · 수량: ' + item.qty + '개 · 금액: ' + won(sum);
      li.appendChild(name);
      li.appendChild(meta);
      ul.appendChild(li);
    });
    fillList($('rv-price'), [
      ['상품 금액', won(subtotal)],
      ['배송비', won(SHIPPING_FEE)],
      ['총 결제 금액', won(subtotal + SHIPPING_FEE), 'total']
    ]);

    // 배송지
    fillList($('rv-ship'), [
      ['받는 분', $('ship-name').value.trim()],
      ['휴대폰 번호', $('ship-phone').value.trim()],
      ['주소', formatAddress(shippingAddress())],
      ['배송 요청사항', $('ship-memo').value.trim() || '없음']
    ]);

    // 결제 정보 (카드 번호는 끝 4자리만, 보안 코드는 표시하지 않음)
    var digits = compact($('card-number').value);
    var billing = billingSame.checked
      ? formatAddress(shippingAddress()) + ' (배송지와 같음)'
      : formatAddress({
          zip: $('bill-zip').value.trim(),
          addr1: $('bill-addr1').value.trim(),
          addr2: $('bill-addr2').value.trim()
        });
    fillList($('rv-pay'), [
      ['결제 수단', '신용카드'],
      ['카드 번호', '끝자리 ' + digits.slice(-4)],
      ['유효기간', $('card-exp').value.trim()],
      ['카드 소유자', $('card-name').value.trim()],
      ['청구지 주소', billing]
    ]);

    $('place-order').textContent = won(subtotal + SHIPPING_FEE) + ' 주문하기';
  }

  $('place-order').addEventListener('click', function () {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    $('order-no').textContent = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
      '-' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
    goTo(4);
  });

  // 처음 상태 표시(초점은 옮기지 않음)
  (function init() {
    var first = document.querySelector('#step-list li[data-step="1"]');
    first.setAttribute('aria-current', 'step');
    first.querySelector('.state').textContent = '현재 단계';
  })();
})();
