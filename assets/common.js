/* 육아혜택 계산소 — 공통 UI 스크립트 (바닐라 JS, 의존성 없음) */
(function () {
  'use strict';

  // 모바일 내비게이션 토글
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('site-nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // 푸터·본문의 기준 연도 자동 표기
  var yearNodes = document.querySelectorAll('[data-current-year]');
  for (var i = 0; i < yearNodes.length; i++) {
    yearNodes[i].textContent = String(new Date().getFullYear());
  }

  // 숫자 포맷 유틸
  function won(value) {
    var n = Math.round(Number(value) || 0);
    return n.toLocaleString('ko-KR') + '원';
  }
  function manwon(value) {
    var n = Math.round((Number(value) || 0) * 10) / 10;
    return n.toLocaleString('ko-KR') + '만 원';
  }

  // 토스트 (alert 대체)
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // 클립보드 복사 (실패 시 선택 가능한 텍스트로 안내)
  function copyText(text, successMessage) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        toast(successMessage || '복사했어요.');
      } catch (err) {
        toast('복사가 막혔어요. 화면의 글자를 길게 눌러 복사해 주세요.');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(successMessage || '복사했어요.');
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  window.SiteUI = { won: won, manwon: manwon, toast: toast, copyText: copyText };
})();
