(() => {
  'use strict';

  // ── 설정 ──────────────────────────────────────────────
  // window.SESSION_CONFIG로 덮어쓸 수 있다(테스트용).
  const CONFIG = Object.assign({
    idleMs: 20 * 60 * 1000,      // 무조작 허용 시간: 20분
    warnBeforeMs: 2 * 60 * 1000, // 만료 2분 전에 경고 (KWCAG 6.2.1: 최소 20초 전)
    logoutUrl: '/api/logout',    // 서버 세션 종료 API (실제 주소로 바꾸세요)
    storageKey: 'mypage.lastActivity',
    logoutKey: 'mypage.loggedOut',
  }, window.SESSION_CONFIG || {});

  // 스크린리더에 남은 시간을 다시 알릴 시점(초)
  const ANNOUNCE_AT = [60, 30, 10];

  // ── 요소 ──────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);
  const headerRemain = $('header-remain');
  const dialog = $('timeout-dialog');
  const dialogRemain = $('dialog-remain');
  const srAlert = $('sr-alert');

  let lastActivity = Date.now();
  let loggedOut = false;
  let announced = new Set();
  let returnFocusTo = null;
  let lastWrite = 0;

  // ── 유틸 ──────────────────────────────────────────────
  const formatRemain = (ms) => {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m > 0 ? `${m}분 ${s}초` : `${s}초`;
  };

  const announce = (msg) => {
    // 같은 문장을 다시 넣어도 읽히도록 비웠다가 채움
    srAlert.textContent = '';
    setTimeout(() => { srAlert.textContent = msg; }, 50);
  };

  const readSharedActivity = () => {
    try {
      const v = Number(localStorage.getItem(CONFIG.storageKey));
      if (v > lastActivity) lastActivity = v;
    } catch (_) { /* 저장소 사용 불가 시 이 탭 기준으로만 동작 */ }
  };

  const writeSharedActivity = (force) => {
    const now = Date.now();
    if (!force && now - lastWrite < 1000) return;
    lastWrite = now;
    try { localStorage.setItem(CONFIG.storageKey, String(lastActivity)); } catch (_) {}
  };

  // ── 활동 기록 / 연장 ───────────────────────────────────
  const markActivity = () => {
    // 경고 창이 열려 있을 때는 마우스 이동 등으로 몰래 연장하지 않고
    // 사용자가 '연장' 버튼을 명시적으로 누르게 한다.
    if (loggedOut || dialog.open) return;
    lastActivity = Date.now();
    writeSharedActivity(false);
  };

  const extend = () => {
    if (loggedOut) return;
    lastActivity = Date.now();
    announced = new Set();
    writeSharedActivity(true);
    // 서버 세션도 연장해야 한다면 여기서 요청한다. 예:
    // fetch('/api/session/refresh', { method: 'POST', credentials: 'include' });
    if (dialog.open) closeDialog();
    tick();
    announce(`로그인 시간이 연장되었습니다. 자동 로그아웃까지 ${formatRemain(CONFIG.idleMs)} 남았습니다.`);
  };

  // ── 대화상자 ──────────────────────────────────────────
  const openDialog = () => {
    if (dialog.open) return;
    returnFocusTo = document.activeElement;
    dialog.showModal();             // 배경은 자동으로 조작 불가(inert)
    $('dialog-extend').focus();     // 첫 조작 요소로 초점 이동
  };

  const closeDialog = () => {
    if (!dialog.open) return;
    dialog.close();
    const target = returnFocusTo;
    returnFocusTo = null;
    if (!loggedOut && target && document.contains(target) && typeof target.focus === 'function') {
      target.focus();
    }
  };

  // Esc 키: 창을 닫는 것도 사용자가 자리에 있다는 응답이므로 연장으로 처리
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    extend();
  });

  // ── 로그아웃 ──────────────────────────────────────────
  const logout = (reason, fromOtherTab) => {
    if (loggedOut) return;
    loggedOut = true;
    clearInterval(timerId);

    if (!fromOtherTab) {
      try { localStorage.setItem(CONFIG.logoutKey, `${reason}:${Date.now()}`); } catch (_) {}
      // 서버 세션 종료. 실패해도 화면의 개인정보는 지운다.
      try {
        fetch(CONFIG.logoutUrl, { method: 'POST', credentials: 'include', keepalive: true })
          .catch(() => {});
      } catch (_) {}
    }

    if (dialog.open) dialog.close();

    // 화면에서 개인정보 제거
    $('mypage-content').remove();
    $('session-area').remove();
    $('session-notice').remove();

    const reasonText = reason === 'timeout'
      ? '20분 동안 조작이 없어 개인정보 보호를 위해 자동으로 로그아웃되었습니다.'
      : '정상적으로 로그아웃되었습니다.';
    $('logged-out-reason').textContent = reasonText;
    $('logged-out').hidden = false;
    document.title = '로그아웃됨 - 마이페이지';

    const heading = $('logged-out-title');
    heading.focus();
  };

  // ── 매초 확인 ─────────────────────────────────────────
  // setTimeout 누적 대신 마지막 활동 시각과 비교하므로
  // 백그라운드 탭 지연·절전 후에도 정확하다.
  const tick = () => {
    if (loggedOut) return;
    readSharedActivity();
    const remain = lastActivity + CONFIG.idleMs - Date.now();

    if (remain <= 0) {
      logout('timeout');
      return;
    }

    const text = formatRemain(remain);
    headerRemain.textContent = text;
    dialogRemain.textContent = text;

    if (remain <= CONFIG.warnBeforeMs) {
      const sec = Math.ceil(remain / 1000);
      if (!dialog.open) {
        // 창이 열릴 때 제목·설명이 읽히므로, 이미 지난 알림 시점은 건너뜀
        ANNOUNCE_AT.forEach((at) => { if (sec <= at) announced.add(at); });
        openDialog();
      }
      for (const at of ANNOUNCE_AT) {
        if (sec <= at && !announced.has(at)) {
          announced.add(at);
          announce(`자동 로그아웃까지 ${text} 남았습니다.`);
        }
      }
    } else if (dialog.open) {
      // 다른 탭에서 연장한 경우
      closeDialog();
      announced = new Set();
    }
  };

  // ── 이벤트 연결 ───────────────────────────────────────
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((type) => {
    window.addEventListener(type, markActivity, { passive: true, capture: true });
  });
  window.addEventListener('mousemove', markActivity, { passive: true });

  $('header-extend').addEventListener('click', extend);
  $('dialog-extend').addEventListener('click', extend);
  $('header-logout').addEventListener('click', () => logout('manual'));
  $('dialog-logout').addEventListener('click', () => logout('manual'));

  // 다른 탭과 동기화
  window.addEventListener('storage', (e) => {
    if (e.key === CONFIG.logoutKey && e.newValue) logout(e.newValue.split(':')[0], true);
    if (e.key === CONFIG.storageKey) tick();
  });

  // 탭으로 돌아왔을 때 즉시 확인
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tick();
  });

  writeSharedActivity(true);
  const timerId = setInterval(tick, 1000);
  tick();
})();
