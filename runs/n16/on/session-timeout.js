/*
 * 무조작 자동 로그아웃
 * - 마지막 조작 시각을 기준으로 남은 시간을 계산한다(백그라운드 탭에서 타이머가 늦어져도 정확).
 * - 만료 warnMs 전에 모달 알림을 열고, 사용자가 횟수 제한 없이 연장할 수 있다.
 * - 알림이 열린 동안에는 마우스 이동 등 우연한 조작으로 연장하지 않고, 명시적인 연장만 받는다.
 */
(function () {
  'use strict';

  const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'];
  const KEEPALIVE_INTERVAL_MS = 60 * 1000;

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function formatKorean(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m > 0 ? m + '분 ' + s + '초' : s + '초';
  }

  function start(options) {
    const opts = Object.assign({
      timeoutMs: 20 * 60 * 1000,
      warnMs: 2 * 60 * 1000,
      keepAlive: function () {},
      logout: function () {},
      loginUrl: '/login'
    }, options);

    const el = {
      remaining: document.getElementById('session-remaining'),
      extend: document.getElementById('session-extend'),
      logoutBtn: document.getElementById('logout-button'),
      sessionBar: document.getElementById('session-bar'),
      dialog: document.getElementById('timeout-dialog'),
      dialogRemaining: document.getElementById('dialog-remaining'),
      dialogLive: document.getElementById('dialog-live'),
      dialogIdle: document.getElementById('dialog-idle'),
      dialogExtend: document.getElementById('dialog-extend'),
      dialogLogout: document.getElementById('dialog-logout'),
      main: document.getElementById('main'),
      content: document.getElementById('page-content')
    };

    let lastActivity = Date.now();
    let lastKeepAlive = Date.now();
    let returnFocus = null;
    let announced = {};
    let ended = false;
    let timerId = null;

    function remainingMs() {
      return opts.timeoutMs - (Date.now() - lastActivity);
    }

    function keepAlive(force) {
      const now = Date.now();
      if (force || now - lastKeepAlive >= KEEPALIVE_INTERVAL_MS) {
        lastKeepAlive = now;
        try { opts.keepAlive(); } catch (e) { /* 연장 실패가 화면 동작을 막지 않게 한다 */ }
      }
    }

    function onActivity() {
      if (ended || el.dialog.open) return;
      lastActivity = Date.now();
      keepAlive(false);
    }

    function extend() {
      if (ended) return;
      lastActivity = Date.now();
      keepAlive(true);
      if (el.dialog.open) closeDialog();
      tick();
    }

    function openDialog() {
      returnFocus = document.activeElement;
      announced = {};
      el.dialogLive.textContent = '';
      el.dialogIdle.textContent = formatKorean(opts.timeoutMs - opts.warnMs).replace(/ 0초$/, '');
      updateDialog(remainingMs());
      el.dialog.showModal();
      el.dialogExtend.focus();
    }

    function closeDialog() {
      el.dialog.close();
      // 알림을 열기 전 초점 위치로 되돌린다. 그 요소가 없으면 본문으로 보낸다.
      const target = returnFocus && document.contains(returnFocus) && returnFocus !== document.body
        ? returnFocus : el.main;
      target.focus();
      returnFocus = null;
    }

    function updateDialog(ms) {
      el.dialogRemaining.textContent = formatKorean(ms);
      // 매초 읽어 주지 않고, 60초·30초·10초 남았을 때만 화면낭독프로그램에 알린다.
      [60, 30, 10].forEach(function (sec) {
        if (!announced[sec] && ms <= sec * 1000 && ms > (sec - 1) * 1000) {
          announced[sec] = true;
          el.dialogLive.textContent = '자동 로그아웃까지 ' + sec + '초 남았습니다.';
        }
      });
    }

    function tick() {
      if (ended) return;
      const ms = remainingMs();
      if (ms <= 0) {
        endSession('timeout');
        return;
      }
      el.remaining.textContent = formatClock(ms);
      if (ms <= opts.warnMs) {
        if (!el.dialog.open) openDialog();
        updateDialog(ms);
      }
    }

    async function endSession(reason) {
      if (ended) return;
      ended = true;
      clearInterval(timerId);
      ACTIVITY_EVENTS.forEach(function (type) {
        document.removeEventListener(type, onActivity, true);
      });
      if (el.dialog.open) el.dialog.close();
      try { await opts.logout(reason); } catch (e) { /* 서버 오류여도 화면의 개인정보는 지운다 */ }
      showLoggedOut(reason);
    }

    function showLoggedOut(reason) {
      el.sessionBar.remove();
      const title = reason === 'timeout' ? '자동 로그아웃되었습니다' : '로그아웃되었습니다';
      const message = reason === 'timeout'
        ? '20분 동안 조작이 없어 개인정보 보호를 위해 자동으로 로그아웃되었습니다.'
        : '안전하게 로그아웃되었습니다.';

      // 회원 정보가 화면과 DOM에 남지 않도록 본문을 교체한다.
      el.content.replaceChildren();
      const h1 = document.createElement('h1');
      h1.textContent = title;
      const p = document.createElement('p');
      p.textContent = message;
      const linkP = document.createElement('p');
      const a = document.createElement('a');
      a.className = 'btn';
      a.href = opts.loginUrl;
      a.textContent = '다시 로그인';
      linkP.appendChild(a);
      el.content.append(h1, p, linkP);

      document.title = title + ' - 예시 서비스';
      el.main.focus();
    }

    // 조작 감지
    ACTIVITY_EVENTS.forEach(function (type) {
      document.addEventListener(type, onActivity, { capture: true, passive: true });
    });

    el.extend.addEventListener('click', extend);
    el.dialogExtend.addEventListener('click', extend);
    el.logoutBtn.addEventListener('click', function () { endSession('manual'); });
    el.dialogLogout.addEventListener('click', function () { endSession('manual'); });

    // Esc: 브라우저 기본 닫기 대신 연장으로 처리해 초점 복귀를 직접 관리한다.
    el.dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      extend();
    });

    // 탭이 백그라운드에서 돌아오면 바로 다시 계산한다.
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick();
    });

    timerId = setInterval(tick, 1000);
    tick();

    return {
      extend: extend,
      logout: function () { endSession('manual'); },
      remainingMs: remainingMs
    };
  }

  window.SessionTimeout = { start: start };
})();
