(function () {
  'use strict';

  var INTERVAL = 3000; // 3초마다 다음 배너

  document.querySelectorAll('.carousel').forEach(initCarousel);

  function initCarousel(root) {
    var slidesWrap = root.querySelector('.carousel__slides');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.slide'));
    var rotationBtn = root.querySelector('[data-action="rotation"]');
    var rotationLabel = rotationBtn.querySelector('.ctrl__label');
    var prevBtn = root.querySelector('[data-action="prev"]');
    var nextBtn = root.querySelector('[data-action="next"]');
    var counterCurrent = root.querySelector('[data-counter-current]');
    var counterTotal = root.querySelector('[data-counter-total]');

    var current = 0;
    var timer = null;
    // 자동 넘김은 세 조건이 모두 false일 때만 돈다
    var userPaused = false;  // 사용자가 '일시정지'를 누름 (이전/다음을 눌러도 유지)
    var hoverPaused = false; // 마우스가 배너 영역 위에 있음
    var focusPaused = false; // 키보드 초점이 배너 영역 안에 있음

    counterTotal.textContent = String(slides.length);

    function isRotating() {
      return !userPaused && !hoverPaused && !focusPaused;
    }

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === current);
      });
      counterCurrent.textContent = String(current + 1);
    }

    function schedule() {
      clearTimeout(timer);
      timer = null;
      if (isRotating()) {
        timer = setTimeout(function () {
          show(current + 1);
          schedule();
        }, INTERVAL);
      }
    }

    function update() {
      // 자동으로 넘어가는 동안에는 바뀔 때마다 읽지 않고, 멈춘 상태에서 사용자가 넘길 때만 알린다
      slidesWrap.setAttribute('aria-live', isRotating() ? 'off' : 'polite');
      rotationLabel.textContent = userPaused ? '자동 재생' : '일시정지';
      rotationBtn.classList.toggle('is-paused', userPaused);
      schedule();
    }

    rotationBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      if (!userPaused) {
        // '자동 재생'을 직접 눌렀으므로 지금의 마우스·초점 일시정지는 풀고 바로 돌린다.
        // 초점이나 마우스가 다시 다른 요소로 들어오면 그때 다시 멈춘다.
        hoverPaused = false;
        focusPaused = false;
      }
      update();
    });

    prevBtn.addEventListener('click', function () {
      show(current - 1);
      update(); // 정지 상태는 그대로 유지
    });

    nextBtn.addEventListener('click', function () {
      show(current + 1);
      update();
    });

    root.addEventListener('mouseenter', function () {
      hoverPaused = true;
      update();
    });

    root.addEventListener('mouseleave', function () {
      hoverPaused = false;
      update();
    });

    root.addEventListener('focusin', function () {
      focusPaused = true;
      update();
    });

    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) {
        focusPaused = false;
        update();
      }
    });

    show(0);
    update();
  }
})();
