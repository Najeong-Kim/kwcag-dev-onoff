/**
 * 무조작 자동 로그아웃
 * - 마지막 조작 시각을 localStorage에 기록해 여러 탭이 같은 타이머를 공유한다.
 *   (한 탭에서 조작하면 다른 탭의 타이머도 연장되고, 한 탭에서 로그아웃하면 모든 탭이 로그아웃된다.)
 * - setTimeout 누적이 아니라 "현재 시각 - 마지막 조작 시각"으로 판단하므로
 *   백그라운드 탭의 타이머 지연이나 PC 절전 후 복귀에도 정확하다.
 * - 경고창이 떠 있는 동안에는 마우스 이동 등으로 몰래 연장되지 않고, 버튼으로만 연장한다.
 */
const SessionTimeout = (() => {
  const KEY_ACTIVITY = 'session:lastActivity';
  const KEY_LOGOUT = 'session:logout';
  const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'wheel', 'scroll', 'touchstart'];
  const WRITE_THROTTLE_MS = 5000;

  function fmt(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function start({ timeoutMs, warningMs, loginUrl, onLogout = () => {} }) {
    const $remaining = document.getElementById('session-remaining');
    const $dialog = document.getElementById('timeout-dialog');
    const $countdown = document.getElementById('timeout-countdown');
    const $extendHeader = document.getElementById('extend-btn');
    const $extendDialog = document.getElementById('dialog-extend');
    const $logoutDialog = document.getElementById('dialog-logout');

    let lastWrite = 0;
    let loggedOut = false;
    let tick;

    const getLast = () => Number(localStorage.getItem(KEY_ACTIVITY)) || Date.now();

    function touch(force = false) {
      if (loggedOut) return;
      const now = Date.now();
      if (!force && now - lastWrite < WRITE_THROTTLE_MS) return;
      lastWrite = now;
      localStorage.setItem(KEY_ACTIVITY, String(now));
    }

    function onActivity() {
      if ($dialog.open) return; // 경고 중에는 명시적 연장만 허용
      touch();
    }

    function extend() {
      touch(true);
      if ($dialog.open) $dialog.close();
      update();
    }

    async function logout(reason = 'timeout', broadcast = true) {
      if (loggedOut) return;
      loggedOut = true;
      clearInterval(tick);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, true));
      if (broadcast) localStorage.setItem(KEY_LOGOUT, `${reason}:${Date.now()}`);
      localStorage.removeItem(KEY_ACTIVITY);
      try { await onLogout(reason); } catch (e) { console.error(e); }
      location.replace(`${loginUrl}?reason=${encodeURIComponent(reason)}`);
    }

    function update() {
      if (loggedOut) return;
      const left = timeoutMs - (Date.now() - getLast());
      if (left <= 0) return logout('timeout');

      $remaining.textContent = fmt(left);
      $remaining.classList.toggle('warn', left <= warningMs);

      if (left <= warningMs) {
        $countdown.textContent = fmt(left);
        if (!$dialog.open) {
          $dialog.showModal();
          $extendDialog.focus();
        }
      } else if ($dialog.open) {
        $dialog.close(); // 다른 탭에서 연장한 경우
      }
    }

    // 다른 탭과 동기화
    window.addEventListener('storage', (e) => {
      if (e.key === KEY_LOGOUT && e.newValue) logout(e.newValue.split(':')[0], false);
      if (e.key === KEY_ACTIVITY) update();
    });

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

    $extendHeader.addEventListener('click', extend);
    $extendDialog.addEventListener('click', extend);
    $logoutDialog.addEventListener('click', () => logout('manual'));
    $dialog.addEventListener('cancel', (e) => { e.preventDefault(); extend(); }); // Esc = 연장

    // 페이지 진입 자체를 조작으로 본다. 단, 이미 만료된 세션이면 즉시 로그아웃.
    const prev = Number(localStorage.getItem(KEY_ACTIVITY));
    if (prev && Date.now() - prev >= timeoutMs) {
      logout('timeout');
    } else {
      touch(true);
      update();
      tick = setInterval(update, 1000);
    }

    return { extend, logout };
  }

  return { start };
})();
