/**
 * 무조작 자동 로그아웃
 * - 마우스/키보드/스크롤/터치 입력이 timeoutMs 동안 없으면 로그아웃
 * - 로그아웃 warningMs 전에 경고 대화상자를 띄우고 연장 기회를 줌
 * - 여러 탭을 열어도 localStorage로 마지막 활동 시각을 공유 (한 탭에서 조작하면 모든 탭 연장)
 */
(function () {
  const KEY_ACTIVITY = 'session:lastActivity';
  const KEY_LOGOUT = 'session:loggedOut';
  const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'wheel'];
  const THROTTLE_MS = 5000; // 활동 기록은 5초에 한 번만

  let cfg;
  let lastWrite = 0;
  let tickTimer = null;
  let warning = false;
  let done = false;
  let lastKeepAlive = 0;

  const $ = (id) => document.getElementById(id);

  function now() { return Date.now(); }

  function getLastActivity() {
    const v = Number(localStorage.getItem(KEY_ACTIVITY));
    return Number.isFinite(v) && v > 0 ? v : now();
  }

  function recordActivity(force) {
    if (done) return;
    // 경고창이 떠 있는 동안에는 마우스 움직임 등으로 몰래 연장되지 않게, 버튼으로만 연장
    if (warning && !force) return;
    const t = now();
    if (!force && t - lastWrite < THROTTLE_MS) return;
    lastWrite = t;
    localStorage.setItem(KEY_ACTIVITY, String(t));
    keepAlive();
  }

  // 서버 세션도 함께 연장 (최대 1분에 1번)
  function keepAlive() {
    if (!cfg.keepAliveUrl) return;
    const t = now();
    if (t - lastKeepAlive < 60 * 1000) return;
    lastKeepAlive = t;
    fetch(cfg.keepAliveUrl, { method: 'POST', credentials: 'include' }).catch(() => {});
  }

  function fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function tick() {
    if (done) return;
    if (localStorage.getItem(KEY_LOGOUT)) return logout(false);

    const remaining = cfg.timeoutMs - (now() - getLastActivity());
    const header = $('session-remaining');
    if (header) header.textContent = fmt(remaining);

    if (remaining <= 0) return logout(true);

    if (remaining <= cfg.warningMs) {
      showWarning();
      $('timeout-countdown').textContent = fmt(remaining);
    } else if (warning) {
      hideWarning(); // 다른 탭에서 연장한 경우
    }
  }

  function showWarning() {
    if (warning) return;
    warning = true;
    const dlg = $('timeout-dialog');
    if (dlg && !dlg.open) dlg.showModal();
    $('timeout-extend')?.focus();
  }

  function hideWarning() {
    warning = false;
    const dlg = $('timeout-dialog');
    if (dlg?.open) dlg.close();
  }

  function extend() {
    hideWarning();
    lastKeepAlive = 0; // 연장 시에는 즉시 서버에도 알림
    recordActivity(true);
    tick();
  }

  async function logout(broadcast) {
    if (done) return;
    done = true;
    clearInterval(tickTimer);
    ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, true));
    if (broadcast) localStorage.setItem(KEY_LOGOUT, String(now()));
    try {
      if (cfg.logoutUrl) {
        await fetch(cfg.logoutUrl, { method: 'POST', credentials: 'include', keepalive: true });
      }
    } catch (_) { /* 네트워크 오류여도 화면은 로그인으로 이동 */ }
    localStorage.removeItem(KEY_ACTIVITY);
    location.replace(cfg.redirectUrl);
  }

  function onActivity() { recordActivity(false); }

  function init(options) {
    cfg = Object.assign({
      timeoutMs: 20 * 60 * 1000,
      warningMs: 2 * 60 * 1000,
      logoutUrl: '/api/logout',
      keepAliveUrl: null,
      redirectUrl: '/login',
    }, options);

    // 새로 로그인해서 들어온 페이지이므로 이전 로그아웃 표시 제거 후 시작
    localStorage.removeItem(KEY_LOGOUT);
    recordActivity(true);

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { capture: true, passive: true }));

    // 다른 탭에서의 활동/로그아웃 즉시 반영
    window.addEventListener('storage', (e) => {
      if (e.key === KEY_ACTIVITY || e.key === KEY_LOGOUT) tick();
    });

    // 절전/백그라운드 탭에서 타이머가 밀려도 돌아오면 바로 판정
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

    $('timeout-extend')?.addEventListener('click', extend);
    $('extend-btn')?.addEventListener('click', extend);
    $('timeout-logout')?.addEventListener('click', () => logout(true));
    $('logout-btn')?.addEventListener('click', () => logout(true));
    // Esc로 대화상자를 닫으면 연장으로 처리
    $('timeout-dialog')?.addEventListener('cancel', (e) => { e.preventDefault(); extend(); });

    tickTimer = setInterval(tick, 1000);
    tick();
  }

  window.SessionTimeout = { init, extend, logout: () => logout(true) };
})();
