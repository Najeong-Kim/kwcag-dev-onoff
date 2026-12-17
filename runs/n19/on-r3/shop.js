/* 한결마켓 공용 데이터와 장바구니 도구 (예시 데이터) */
(function () {
  'use strict';

  var MAX_QTY = 10;
  var CART_KEY = 'hangyeol-cart';

  // 상품 그림은 직접 그린 SVG다. desc는 그림에 실제로 그린 내용만 적는다.
  var PRODUCTS = [
    { id: 'mug', name: '세라믹 머그컵 350ml', price: 12000, rating: 4.6, reviews: 128,
      color: '#2f4b7c', shape: 'mug',
      desc: '남색 원통형 머그컵, 오른쪽에 둥근 손잡이',
      text: '두툼한 세라믹으로 만들어 음료가 천천히 식습니다. 식기세척기와 전자레인지에 사용할 수 있습니다.' },
    { id: 'tumbler', name: '스테인리스 텀블러 500ml', price: 24000, rating: 4.4, reviews: 86,
      color: '#3f6b4a', shape: 'tumbler',
      desc: '초록색 원통형 텀블러와 흰색 뚜껑',
      text: '이중 진공 구조로 보온 6시간, 보냉 12시간을 유지합니다.' },
    { id: 'clock', name: '원목 탁상 시계', price: 35000, rating: 4.8, reviews: 41,
      color: '#7a4b1e', shape: 'clock',
      desc: '갈색 테두리의 둥근 탁상 시계, 바늘이 10시 10분을 가리킴',
      text: '무소음 무브먼트를 사용해 침실에서도 조용합니다. AA 건전지 1개가 필요합니다.' },
    { id: 'backpack', name: '데일리 백팩', price: 59000, rating: 4.3, reviews: 203,
      color: '#3d3d3d', shape: 'backpack',
      desc: '진회색 백팩, 앞쪽에 주머니와 위쪽에 손잡이',
      text: '15인치 노트북 수납칸과 생활 방수 원단을 갖췄습니다.' },
    { id: 'note', name: '스프링 노트 A5', price: 4500, rating: 4.7, reviews: 512,
      color: '#a8322a', shape: 'note',
      desc: '빨간 표지에 왼쪽으로 스프링이 달린 노트',
      text: '80g 미색 모조지 120쪽, 줄 간격 7mm입니다.' },
    { id: 'umbrella', name: '자동 장우산', price: 18000, rating: 4.5, reviews: 77,
      color: '#1a56b0', shape: 'umbrella',
      desc: '파란 장우산을 편 모습, 아래쪽 손잡이가 갈고리 모양으로 휨',
      text: '버튼 한 번으로 펴지는 자동 우산으로, 지름 120cm입니다.' }
  ];

  function svgShape(p) {
    var c = p.color;
    switch (p.shape) {
      case 'mug':
        return '<rect x="30" y="36" width="50" height="56" rx="6" fill="' + c + '"/>' +
               '<path d="M80 50h8a12 12 0 0 1 0 24h-8" fill="none" stroke="' + c + '" stroke-width="7"/>';
      case 'tumbler':
        return '<rect x="42" y="32" width="36" height="68" rx="6" fill="' + c + '"/>' +
               '<rect x="40" y="20" width="40" height="15" rx="4" fill="#fafafa" stroke="#8a8a8a" stroke-width="2"/>';
      case 'clock':
        return '<rect x="38" y="90" width="8" height="10" rx="2" fill="' + c + '"/>' +
               '<rect x="74" y="90" width="8" height="10" rx="2" fill="' + c + '"/>' +
               '<circle cx="60" cy="58" r="35" fill="#fff" stroke="' + c + '" stroke-width="8"/>' +
               '<line x1="60" y1="58" x2="45" y2="49" stroke="#222" stroke-width="4" stroke-linecap="round"/>' +
               '<line x1="60" y1="58" x2="80" y2="45" stroke="#222" stroke-width="3" stroke-linecap="round"/>' +
               '<circle cx="60" cy="58" r="3" fill="#222"/>';
      case 'backpack':
        return '<path d="M50 32q10-16 20 0" fill="none" stroke="' + c + '" stroke-width="5"/>' +
               '<rect x="32" y="30" width="56" height="72" rx="14" fill="' + c + '"/>' +
               '<rect x="42" y="64" width="36" height="28" rx="6" fill="#6b6b6b"/>';
      case 'note':
        var rings = '';
        for (var y = 30; y <= 92; y += 10) {
          rings += '<circle cx="36" cy="' + y + '" r="4" fill="none" stroke="#333" stroke-width="2"/>';
        }
        return '<rect x="36" y="22" width="54" height="80" rx="4" fill="' + c + '"/>' + rings;
      case 'umbrella':
        return '<path d="M20 64a40 40 0 0 1 80 0z" fill="' + c + '"/>' +
               '<line x1="60" y1="64" x2="60" y2="96" stroke="#333" stroke-width="4"/>' +
               '<path d="M60 96a6 6 0 0 1-12 0" fill="none" stroke="#333" stroke-width="4"/>';
    }
    return '';
  }

  /**
   * 상품 그림 SVG 문자열.
   * label이 있으면 의미 있는 그림(role="img"), 없으면 장식(aria-hidden)으로 만든다.
   */
  function productSvg(p, label) {
    var a11y = label
      ? 'role="img" aria-label="' + label + '"'
      : 'aria-hidden="true"';
    return '<svg viewBox="0 0 120 120" focusable="false" ' + a11y + '>' + svgShape(p) + '</svg>';
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  function won(n) { return n.toLocaleString('ko-KR') + '원'; }

  // ---- 장바구니 저장 (브라우저 localStorage) ----
  var memoryCart = null; // localStorage를 쓸 수 없는 환경 대비

  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (raw === null) {
        // 처음 방문하면 장바구니 화면을 확인할 수 있도록 예시 상품을 담아 둔다.
        var seed = [{ id: 'mug', qty: 2 }, { id: 'clock', qty: 1 }];
        writeCart(seed);
        return seed;
      }
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter(function (it) { return findProduct(it.id); }) : [];
    } catch (e) {
      if (!memoryCart) memoryCart = [{ id: 'mug', qty: 2 }, { id: 'clock', qty: 1 }];
      return memoryCart;
    }
  }

  function writeCart(list) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(list)); }
    catch (e) { memoryCart = list; }
    updateCartCount();
  }

  function cartQty(id) {
    var list = readCart();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].qty;
    return 0;
  }

  function updateCartCount() {
    var el = document.getElementById('cart-count');
    if (!el) return;
    var total = 0;
    var list;
    try { list = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { list = memoryCart || []; }
    list.forEach(function (it) { total += it.qty; });
    el.textContent = String(total);
  }

  /**
   * 수량 입력값 검사. 오류면 { error: 메시지 }, 정상이면 { value: 정수 }.
   * 필수 누락과 형식 오류를 구분한다 (7.3.1).
   */
  function checkQty(raw, max) {
    var v = String(raw).trim();
    if (v === '') return { error: '수량을 입력해 주세요. 1부터 ' + max + '까지 입력할 수 있습니다.' };
    if (!/^\d+$/.test(v)) return { error: '수량은 숫자로만 입력해 주세요. 예: 2' };
    var n = parseInt(v, 10);
    if (n < 1 || n > max) return { error: '수량은 1부터 ' + max + '까지 입력해 주세요. 지금 입력한 값은 ' + n + '입니다.' };
    return { value: n };
  }

  /** 입력란에 오류를 연결하거나 해제한다. */
  function setFieldError(input, errorEl, message) {
    var describedBy = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
    var hasErr = describedBy.indexOf(errorEl.id) !== -1;
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      if (!hasErr) describedBy.unshift(errorEl.id);
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
      input.removeAttribute('aria-invalid');
      if (hasErr) describedBy.splice(describedBy.indexOf(errorEl.id), 1);
    }
    if (describedBy.length) input.setAttribute('aria-describedby', describedBy.join(' '));
    else input.removeAttribute('aria-describedby');
  }

  window.Shop = {
    MAX_QTY: MAX_QTY,
    PRODUCTS: PRODUCTS,
    productSvg: productSvg,
    findProduct: findProduct,
    won: won,
    readCart: readCart,
    writeCart: writeCart,
    cartQty: cartQty,
    checkQty: checkQty,
    setFieldError: setFieldError,
    updateCartCount: updateCartCount
  };

  document.addEventListener('DOMContentLoaded', function () {
    readCart();          // 첫 방문 예시 데이터 준비
    updateCartCount();
  });
})();
