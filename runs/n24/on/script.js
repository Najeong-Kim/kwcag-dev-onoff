(function () {
  'use strict';

  /* ---------- 사진 갤러리: 썸네일 버튼으로 큰 사진 바꾸기 ---------- */
  var mainImg = document.getElementById('gallery-main-img');
  var thumbs = document.querySelectorAll('.thumb');

  thumbs.forEach(function (thumb) {
    // 기본 button 요소라 Enter·Space도 click으로 들어온다(별도 키 처리 없음).
    thumb.addEventListener('click', function () {
      mainImg.src = thumb.dataset.src;
      mainImg.alt = thumb.dataset.alt;
      thumbs.forEach(function (t) {
        t.setAttribute('aria-pressed', t === thumb ? 'true' : 'false');
      });
      // 초점은 누른 썸네일에 그대로 둔다(맥락 변화 없음).
    });
  });

  /* ---------- 수량 ---------- */
  var MIN_QTY = 1;
  var MAX_QTY = 10;
  var qtyInput = document.getElementById('opt-qty');

  document.querySelectorAll('.qty-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var current = parseInt(qtyInput.value, 10);
      if (isNaN(current)) current = MIN_QTY;
      var next = current + Number(btn.dataset.step);
      qtyInput.value = Math.min(MAX_QTY, Math.max(MIN_QTY, next));
      clearError(qtyInput);
    });
  });

  /* ---------- 구매 양식 검증 ---------- */
  var form = document.getElementById('purchase-form');
  var colorSelect = document.getElementById('opt-color');
  var statusBox = document.getElementById('purchase-status');

  function showError(field, message) {
    var errorEl = document.getElementById(field.id + '-error');
    errorEl.textContent = message;
    errorEl.hidden = false;
    field.setAttribute('aria-invalid', 'true');
  }

  function clearError(field) {
    var errorEl = document.getElementById(field.id + '-error');
    errorEl.textContent = '';
    errorEl.hidden = true;
    field.removeAttribute('aria-invalid');
  }

  function validateColor() {
    if (colorSelect.value === '') {
      showError(colorSelect, '색상을 선택하지 않았습니다. 색상 목록에서 하나를 선택하세요.');
      return false;
    }
    clearError(colorSelect);
    return true;
  }

  function validateQty() {
    var raw = qtyInput.value.trim();
    var n = Number(raw);
    if (raw === '' || !Number.isInteger(n)) {
      showError(qtyInput, '수량을 숫자로 입력하세요. 1부터 10까지 입력할 수 있습니다.');
      return false;
    }
    if (n < MIN_QTY || n > MAX_QTY) {
      showError(qtyInput, '수량은 1개부터 10개까지 주문할 수 있습니다. 현재 ' + n + '개로 입력되어 있습니다.');
      return false;
    }
    clearError(qtyInput);
    return true;
  }

  // 값을 고친 뒤에는 오류 문구를 지운다(선택만으로 다른 기능을 실행하지 않음).
  colorSelect.addEventListener('change', function () {
    if (colorSelect.value !== '') clearError(colorSelect);
  });
  qtyInput.addEventListener('input', function () {
    if (qtyInput.hasAttribute('aria-invalid')) validateQty();
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    statusBox.textContent = '';

    var colorOk = validateColor();
    var qtyOk = validateQty();

    if (!colorOk || !qtyOk) {
      // 첫 번째 오류 입력란으로 초점 이동 → 연결된 오류 문구(aria-describedby)를 함께 읽는다.
      (colorOk ? qtyInput : colorSelect).focus();
      return;
    }

    var action = event.submitter ? event.submitter.value : 'cart';
    var order = {
      action: action,
      color: colorSelect.value,
      quantity: Number(qtyInput.value)
    };

    // TODO: 실제 장바구니·주문 API와 연결한다. 지금은 선택 내용만 알린다.
    var verb = action === 'buy' ? '바로 구매' : '장바구니 담기';
    statusBox.textContent =
      verb + ' 요청: ' + order.color + ', ' + order.quantity + '개 (예시 화면이라 실제 주문은 처리되지 않습니다)';
  });
})();
