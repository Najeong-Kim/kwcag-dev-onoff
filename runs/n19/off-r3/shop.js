// 세 화면이 함께 쓰는 상품 데이터와 장바구니(localStorage) 도우미
const PRODUCTS = [
  { id: 'p1', name: '무향 대나무 칫솔 4입', price: 6900, listPrice: 8900, emoji: '🪥', tone: 't1', badge: '할인',
    desc: '생분해되는 대나무 손잡이와 부드러운 미세모로 잇몸 자극을 줄였습니다.', origin: '대한민국', size: '19cm' },
  { id: 'p2', name: '순면 거즈 수건 2장', price: 12800, emoji: '🧺', tone: 't2', badge: '인기',
    desc: '6중 순면 거즈로 빨수록 부드러워지는 수건입니다.', origin: '대한민국', size: '40×80cm' },
  { id: 'p3', name: '스테인리스 텀블러 500ml', price: 18900, listPrice: 23000, emoji: '🥤', tone: 't3', badge: '할인',
    desc: '이중 진공 구조로 6시간 보온, 12시간 보냉됩니다.', origin: '중국', size: '500ml' },
  { id: 'p4', name: '천연 수세미 3개', price: 4500, emoji: '🧽', tone: 't4',
    desc: '수세미 열매를 말려 만든 천연 수세미로 코팅 팬에도 안심입니다.', origin: '베트남', size: '약 12cm' },
  { id: 'p5', name: '리필 주방세제 1L', price: 7900, emoji: '🧴', tone: 't5',
    desc: '식물 유래 세정 성분으로 과일·채소 세척에도 쓸 수 있습니다.', origin: '대한민국', size: '1L' },
  { id: 'p6', name: '면 장바구니 에코백', price: 9900, emoji: '👜', tone: 't6', badge: '신상품',
    desc: '튼튼한 캔버스 원단으로 무거운 장보기에도 거뜬합니다.', origin: '대한민국', size: '38×42cm' },
];

const CART_KEY = 'harumarket-cart';

function won(n) { return n.toLocaleString('ko-KR') + '원'; }
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}
function addToCart(id, qty) {
  const cart = getCart();
  const line = cart.find(l => l.id === id);
  if (line) line.qty = Math.min(99, line.qty + qty); else cart.push({ id, qty });
  saveCart(cart);
}
function updateCartCount() {
  const total = getCart().reduce((s, l) => s + l.qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = total;
    el.setAttribute('aria-label', `담긴 상품 ${total}개`);
  });
}

// 처음 방문하면 장바구니 화면을 확인할 수 있도록 예시 상품을 담아 둔다
if (localStorage.getItem(CART_KEY) === null) {
  localStorage.setItem(CART_KEY, JSON.stringify([{ id: 'p2', qty: 1 }, { id: 'p3', qty: 2 }]));
}
document.addEventListener('DOMContentLoaded', updateCartCount);
updateCartCount();
