/* 오늘의 살림 - 상품 데이터와 장바구니 저장 */
(function () {
  'use strict';

  var PRODUCTS = [
    {
      id: 'mug',
      name: '도자기 머그컵',
      price: 12000,
      image: 'images/mug.svg',
      alt: '흰 바탕 위, 오른쪽에 손잡이가 달린 하늘색 머그컵',
      summary: '매일 쓰기 좋은 350ml 도자기 머그컵입니다. 식기세척기와 전자레인지에 사용할 수 있습니다.',
      spec: [['용량', '350ml'], ['재질', '도자기'], ['색상', '하늘색'], ['원산지', '대한민국']]
    },
    {
      id: 'tumbler',
      name: '스테인리스 텀블러',
      price: 24000,
      image: 'images/tumbler.svg',
      alt: '흰 바탕 위, 검은 뚜껑을 덮은 남색 원통형 텀블러',
      summary: '이중 진공 구조로 보온·보냉이 되는 500ml 텀블러입니다.',
      spec: [['용량', '500ml'], ['재질', '스테인리스강'], ['색상', '남색'], ['원산지', '중국']]
    },
    {
      id: 'ecobag',
      name: '면 에코백',
      price: 15000,
      image: 'images/ecobag.svg',
      alt: '흰 바탕 위, 끈 두 개가 달린 베이지색 천 가방',
      summary: '두꺼운 면 캔버스로 만든 넉넉한 크기의 에코백입니다.',
      spec: [['크기', '가로 38cm × 세로 42cm'], ['재질', '면 100%'], ['색상', '베이지'], ['원산지', '대한민국']]
    },
    {
      id: 'notebook',
      name: '무지 노트 A5',
      price: 6000,
      image: 'images/notebook.svg',
      alt: '흰 바탕 위, 초록색 표지에 흰 띠가 둘린 A5 노트',
      summary: '줄이 없는 80장 A5 노트입니다. 만년필을 써도 잘 번지지 않습니다.',
      spec: [['크기', 'A5 (148 × 210mm)'], ['매수', '80장'], ['표지 색상', '초록'], ['원산지', '대한민국']]
    }
  ];

  var STORAGE_KEY = 'oneul-cart';
  var MAX_QTY = 10;

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function formatPrice(won) {
    return won.toLocaleString('ko-KR') + '원';
  }

  /* 장바구니: [{id, qty}] 형태로 localStorage에 저장 */
  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      var data = JSON.parse(raw);
      return Array.isArray(data) ? data.filter(function (item) { return findProduct(item.id); }) : [];
    } catch (e) {
      return [];
    }
  }

  function getCart() {
    var cart = readCart();
    if (cart === null) {
      /* 처음 방문 시 화면 확인용 예시 상품 */
      cart = [{ id: 'mug', qty: 2 }, { id: 'notebook', qty: 1 }];
      saveCart(cart);
    }
    return cart;
  }

  function saveCart(cart) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* 저장 불가 환경 */ }
    updateCartBadge(cart);
  }

  function addToCart(id, qty) {
    var cart = getCart();
    var found = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) { found = cart[i]; break; }
    }
    if (found) {
      found.qty = Math.min(MAX_QTY, found.qty + qty);
    } else {
      cart.push({ id: id, qty: qty });
    }
    saveCart(cart);
    return found ? found.qty : qty;
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function updateCartBadge(cart) {
    var badge = document.getElementById('cart-count');
    if (badge) badge.textContent = String(cartCount(cart || getCart()));
  }

  /* 수량 검사: 오류 문구를 돌려주고, 정상이면 빈 문자열 */
  function validateQty(value) {
    var v = String(value).trim();
    if (v === '') return '수량을 입력하세요. 1부터 ' + MAX_QTY + ' 사이의 숫자를 입력할 수 있습니다.';
    if (!/^\d+$/.test(v)) return '수량은 숫자로만 입력하세요. 예: 2';
    var n = parseInt(v, 10);
    if (n < 1 || n > MAX_QTY) return '수량은 1부터 ' + MAX_QTY + ' 사이로 입력하세요. 지금 입력한 값은 ' + n + '입니다.';
    return '';
  }

  window.Shop = {
    PRODUCTS: PRODUCTS,
    MAX_QTY: MAX_QTY,
    findProduct: findProduct,
    formatPrice: formatPrice,
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    updateCartBadge: updateCartBadge,
    validateQty: validateQty
  };

  document.addEventListener('DOMContentLoaded', function () { updateCartBadge(); });
})();
