/* 오늘상점 공통 데이터와 장바구니 저장 함수 */
(function () {
  'use strict';

  var PRODUCTS = [
    {
      id: 'mug',
      name: '무지 머그컵',
      price: 12000,
      image: 'images/mug.svg',
      alt: '손잡이가 달린 흰색 머그컵',
      desc: '350ml 용량의 도자기 머그컵입니다. 전자레인지와 식기세척기에 사용할 수 있습니다.'
    },
    {
      id: 'tote',
      name: '캔버스 에코백',
      price: 18000,
      image: 'images/tote.svg',
      alt: '어깨끈 두 개가 달린 베이지색 천 가방',
      desc: '두꺼운 면 캔버스로 만든 에코백입니다. A4 서류와 노트북을 함께 넣을 수 있습니다.'
    },
    {
      id: 'notebook',
      name: '줄노트 A5',
      price: 4500,
      image: 'images/notebook.svg',
      alt: '고무 밴드가 세로로 둘린 남색 표지 노트',
      desc: '80매 분량의 A5 줄노트입니다. 고무 밴드로 노트를 닫아 둘 수 있습니다.'
    },
    {
      id: 'candle',
      name: '향초 200g',
      price: 15000,
      image: 'images/candle.svg',
      alt: '유리 용기에 담긴 아이보리색 향초',
      desc: '소이 왁스로 만든 200g 향초입니다. 약 40시간 동안 사용할 수 있습니다.'
    }
  ];

  var CART_KEY = 'todayshop-cart';
  var QTY_MIN = 1;
  var QTY_MAX = 99;

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function formatPrice(won) {
    return won.toLocaleString('ko-KR') + '원';
  }

  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var items = raw ? JSON.parse(raw) : [];
      return Array.isArray(items) ? items.filter(function (it) { return findProduct(it.id); }) : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      return true;
    } catch (e) {
      return false;
    }
  }

  function addToCart(id, qty) {
    var items = readCart();
    var found = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { found = items[i]; break; }
    }
    if (found) {
      found.qty = Math.min(QTY_MAX, found.qty + qty);
    } else {
      items.push({ id: id, qty: qty });
    }
    return writeCart(items) ? (found ? found.qty : qty) : -1;
  }

  /**
   * 수량 입력값을 검사한다.
   * 빈 값과 형식·범위 오류를 구분해 정정 방법이 담긴 안내 문구를 돌려준다.
   */
  function validateQty(raw) {
    var value = String(raw).trim();
    if (value === '') {
      return { ok: false, message: '수량을 입력해 주세요. 1부터 99까지 숫자로 입력할 수 있습니다.' };
    }
    if (!/^\d+$/.test(value)) {
      return { ok: false, message: '수량은 숫자만 입력해 주세요. 1부터 99까지 입력할 수 있습니다.' };
    }
    var n = parseInt(value, 10);
    if (n < QTY_MIN || n > QTY_MAX) {
      return { ok: false, message: '수량은 1부터 99까지 입력할 수 있습니다. 현재 입력값: ' + n };
    }
    return { ok: true, value: n };
  }

  window.Shop = {
    PRODUCTS: PRODUCTS,
    QTY_MIN: QTY_MIN,
    QTY_MAX: QTY_MAX,
    findProduct: findProduct,
    formatPrice: formatPrice,
    readCart: readCart,
    writeCart: writeCart,
    addToCart: addToCart,
    validateQty: validateQty
  };
})();
