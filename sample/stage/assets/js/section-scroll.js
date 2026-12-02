/* =========================================================
   섹션 단위 스크롤 (모든 시안 공통)
   - 휠·PageUp/PageDown·Space 한 번에 다음/이전 섹션(S-01~S-08)으로 이동
   - 화면보다 긴 섹션은 섹션 안에서 평소처럼 스크롤하다가, 끝에 닿으면 다음 섹션으로
   - 데스크톱(마우스·트랙패드, 폭 768px 이상)에서만 작동. 휴대폰 터치는 기본 스크롤
   - 각 시안의 Lenis 인스턴스는 window.__lenis 로 받아 함께 씀
   ========================================================= */
(function () {
  'use strict';
  var IDS = ['top', 'intro', 'about', 'method', 'recruit', 'programs', 'mentoring', 'news'];
  var DUR = 900;          // 이동 시간(ms)
  var QUIET = 160;        // 트랙패드 관성 휠이 이 시간 동안 멈춰야 다음 이동 허용
  var EDGE = 6;           // 경계 판정 여유(px)

  var mqWide = window.matchMedia('(min-width: 768px)');
  var mqFine = window.matchMedia('(pointer: fine)');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var busy = false, lastWheel = 0, blockedUntil = 0;

  function enabled() { return mqWide.matches && mqFine.matches; }

  function scrollLocked() {
    var h = document.documentElement, b = document.body;
    if (/menu-open|is-menu|nav-open|lock/.test(h.className + ' ' + b.className)) return true;
    var ho = getComputedStyle(h).overflowY, bo = getComputedStyle(b).overflowY;
    return ho === 'hidden' || bo === 'hidden';
  }

  // 섹션 목록(문서 기준 top·bottom). 고정(pin)된 요소는 pin-spacer 기준으로 계산
  function sections() {
    var y = window.scrollY || window.pageYOffset, seen = [], out = [];
    // 한 화면 단위(data-screen)가 있으면 그것을 기준으로, 없으면 섹션 id 기준
    var screens = Array.prototype.slice.call(document.querySelectorAll('[data-screen]'));
    var items = screens.length ? screens : IDS.map(function (id) { return document.getElementById(id); });
    items.forEach(function (el) {
      if (!el) return;
      var box = (screens.length || el.tagName === 'SECTION') ? el : (el.closest('section') || el);
      var spacer = box.closest('.pin-spacer');
      if (spacer) box = spacer;
      if (seen.indexOf(box) > -1) return;
      seen.push(box);
      var r = box.getBoundingClientRect();
      if (r.height < 2) return;
      out.push({ top: Math.round(r.top + y), bottom: Math.round(r.bottom + y) });
    });
    out.sort(function (a, b) { return a.top - b.top; });
    if (out.length) out[0].top = 0;
    // 섹션이 서로 겹치면(중첩 구조) 다음 섹션 시작에서 끊음. 마지막 섹션은 문서 끝까지가 아니라 자기 끝까지
    for (var i = 0; i < out.length - 1; i++) out[i].bottom = Math.min(out[i].bottom, out[i + 1].top);
    return out;
  }

  function maxY() { return document.documentElement.scrollHeight - window.innerHeight; }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function go(target) {
    target = Math.max(0, Math.min(maxY(), Math.round(target)));
    var from = window.scrollY || window.pageYOffset;
    if (Math.abs(target - from) < 2) return false;
    busy = true;
    var done = function () { busy = false; blockedUntil = Date.now() + 120; };
    var lenis = window.__lenis;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(target, { duration: mqReduce.matches ? 0.01 : DUR / 1000, easing: ease, lock: true, force: true, onComplete: done });
      setTimeout(function () { if (busy) done(); }, DUR + 400);   // 안전장치
      return true;
    }
    var html = document.documentElement, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    if (mqReduce.matches) { window.scrollTo(0, target); html.style.scrollBehavior = prev; done(); return true; }
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / DUR);
      window.scrollTo(0, from + (target - from) * ease(p));
      if (p < 1) requestAnimationFrame(step);
      else { html.style.scrollBehavior = prev; done(); }
    })(t0);
    return true;
  }

  // dir: 1(아래) / -1(위). 섹션 이동을 처리했으면 true(기본 스크롤 막음), 아니면 false(기본 스크롤 허용)
  function handle(dir) {
    var list = sections();
    if (list.length < 2) return false;
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
    var i = 0;
    for (var k = 0; k < list.length; k++) if (list[k].top <= y + EDGE) i = k;
    var cur = list[i];

    if (dir > 0) {
      if (y + vh < cur.bottom - EDGE) {
        // 긴 섹션: 남은 부분이 한 화면 이내면 섹션 끝까지 맞춰 이동, 아니면 기본 스크롤
        return false;
      }
      var next = list[i + 1];
      if (!next) return false;                 // 마지막 섹션 이후(푸터 등)는 기본 스크롤
      return go(next.top);
    }
    // 위로
    if (y > cur.top + EDGE) {
      if (cur.bottom - cur.top > vh + EDGE) {
        // 긴 섹션 안: 섹션 머리까지 한 화면 이상 남았으면 기본 스크롤, 아니면 머리로
        if (y - cur.top > vh * 0.9) return false;
        return go(cur.top);
      }
      return go(cur.top);
    }
    var prevS = list[i - 1];
    if (!prevS) return false;
    var h = prevS.bottom - prevS.top;
    return go(h > vh + EDGE ? cur.top - vh : prevS.top);   // 긴 이전 섹션은 마지막 화면으로
  }

  function inScrollable(el, dy) {
    // 메뉴 오버레이나 세로 스크롤 상자 안이면 그 안에서 스크롤
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.nodeType === 1) {
        var cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
        }
        if (cs.position === 'fixed' && el.getBoundingClientRect().height >= window.innerHeight - 2 && el.id !== 'cosmos' && el.tagName !== 'CANVAS') {
          if (/menu|overlay|dialog|lightbox/i.test(el.className + ' ' + el.id)) return true;
        }
      }
      el = el.parentNode;
    }
    return false;
  }

  window.addEventListener('wheel', function (e) {
    if (!enabled() || e.ctrlKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;      // 가로 슬라이더 넘김은 그대로
    if (Math.abs(e.deltaY) < 1) return;
    if (scrollLocked() || inScrollable(e.target, e.deltaY)) return;
    var now = Date.now(), gap = now - lastWheel;
    lastWheel = now;
    if (busy || now < blockedUntil) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (gap < QUIET) blockedUntil = Math.max(blockedUntil, now + QUIET);  // 관성 휠 흡수
      return;
    }
    if (handle(e.deltaY > 0 ? 1 : -1)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, { passive: false, capture: true });

  window.addEventListener('keydown', function (e) {
    if (!enabled() || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    var dir = 0;
    if (e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)) dir = 1;
    else if (e.key === 'PageUp' || e.key === 'ArrowUp' || (e.key === ' ' && e.shiftKey)) dir = -1;
    if (!dir || scrollLocked()) return;
    if (tag === 'BUTTON' && e.key === ' ') return;
    if (busy) { e.preventDefault(); return; }
    if (handle(dir)) e.preventDefault();
  }, true);
})();
