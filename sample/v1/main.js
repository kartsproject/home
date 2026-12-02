/* =========================================================
   K예술영재 프로젝트 — 시안 1 "THE ISSUE"
   화면구성 콘티 Ver.1.0 (S-01 ~ S-08)
   ---------------------------------------------------------
   해마다 바뀌는 값은 아래 CONFIG / NEWS 만 고치면 됩니다.
   ========================================================= */
const CONFIG = {
  email: "kgifted2026@naver.com",
  video: "nxjei3R0tZk",                     // 유튜브 영상 ID (비면 준비 중 표시)
  newsUrl: "#",
  recruitFiles: { 2026: "#", 2027: "" },
  sns: { youtube: "#", instagram: "#", threads: "#", tiktok: "#" }
};

/* 소식 샘플 데이터 (실제 운영 시 관리자 연동) — 최대 8개 표시 */
const NEWS = [
  { cat: "공지사항", title: "2027 K예술영재 프로젝트 모집 일정 안내", summary: "2027년 모집요강은 확정되는 대로 이곳에 공지합니다.", date: "2026.11.28" },
  { cat: "언론홍보", source: "언론사", title: "K예술영재, 분야별 워크숍으로 첫걸음", date: "2026.11.20" },
  { cat: "공지사항", title: "겨울캠프 참가자 안내", summary: "심화 멘토링 이수자를 대상으로 겨울캠프를 운영합니다.", date: "2026.11.14" },
  { cat: "언론홍보", source: "언론사", title: "예술영재와 정상급 예술가가 만나는 1:1 심화 멘토링", date: "2026.11.07" },
  { cat: "공지사항", title: "심화 멘토링 운영 안내", summary: "분야별 멘토와 개인 맞춤 코칭이 진행됩니다.", date: "2026.10.30" },
  { cat: "언론홍보", source: "언론사", title: "음악·무용·전통예술·미술, 네 분야 예술영재 한자리에", date: "2026.10.15" }
];

(function () {
  'use strict';

  var COVER_DURATION = 5.5; // 표지 사진 순환 간격(초)

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGSAP && !reduce;
  var lenis = null;
  var wideMQ = window.matchMedia ? window.matchMedia('(min-width: 768px)') : { matches: false };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var focusNoScroll = function (el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  };
  function refresh() { if (hasGSAP) window.ScrollTrigger.refresh(); }

  root.classList.add('js-ok');
  if (motion) root.classList.add('motion');

  /* ---------------------------------------------------------
     1. CONFIG wiring — 이메일 · SNS · 링크
     --------------------------------------------------------- */
  $$('[data-mail]').forEach(function (a) {
    if (!CONFIG.email) return;
    a.href = 'mailto:' + CONFIG.email;
    if (a.hasAttribute('data-mail-text')) a.textContent = CONFIG.email;
  });

  var SNS = [
    ['youtube', '유튜브', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>'],
    ['instagram', '인스타그램', '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>'],
    ['threads', '스레드', '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M16.3 11.4c-.3-2.6-1.9-4.1-4.3-4.1-2.6 0-4.4 1.9-4.4 4.8s1.8 4.9 4.6 4.9c2.3 0 3.9-1.3 3.9-3.1 0-1.6-1.3-2.6-3.3-2.6-1.8 0-2.9.8-2.9 2 0 1 .9 1.7 2.1 1.7 2.2 0 3.4-1.7 3.4-4.7"/><path d="M19.6 8.4C18.4 5 15.6 3 12 3 6.9 3 3.5 6.6 3.5 12s3.4 9 8.5 9c3.8 0 6.8-2.1 7.8-5.6"/></svg>'],
    ['tiktok', '틱톡', '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 3.5v11.3a3.3 3.3 0 1 1-3.3-3.3"/><path d="M13.5 3.5c.4 2.6 2.2 4.4 4.9 4.6"/></svg>']
  ];
  $$('[data-sns]').forEach(function (box) {
    box.innerHTML = SNS.map(function (s) {
      var url = (CONFIG.sns && CONFIG.sns[s[0]]) || '#';
      var ext = url !== '#';
      return '<a href="' + esc(url) + '" aria-label="' + s[1] + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + s[2] + '</a>';
    }).join('');
  });

  var newsAll = $('[data-news-url]');
  if (newsAll) newsAll.href = CONFIG.newsUrl || '#';

  /* ---------------------------------------------------------
     2. Masthead: split letters + fit to width
     --------------------------------------------------------- */
  var mast = $('.mast');
  if (mast && motion) {
    $$('.mast__a, .mast__b', mast).forEach(function (w) {
      var t = w.textContent; w.textContent = '';
      t.split('').forEach(function (ch) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; w.appendChild(s);
      });
    });
  }
  function fitText() {
    $$('.fit').forEach(function (el) {
      var inner = el.firstElementChild; if (!inner) return;
      el.style.fontSize = '100px';
      var w = inner.getBoundingClientRect().width;
      var cs = getComputedStyle(el);
      var avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var size = 100 * avail / w * 0.992;
      // 한 화면 스크린(데스크톱): 표지 제호가 화면 높이의 24%를 넘지 않게
      if (el.classList.contains('mast') && wideMQ.matches) size = Math.min(size, window.innerHeight * 0.24 / 0.89);
      if (w > 0 && avail > 0) el.style.fontSize = size + 'px';
      else el.style.fontSize = '';
    });
  }
  fitText();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitText(); refresh(); });

  /* ---------------------------------------------------------
     3. S-01 Cover rotator (4 fields)
     --------------------------------------------------------- */
  var cover = $('.cover');
  var coverIndex = 0;
  if (cover) {
    var shots = $$('.cover__shot', cover);
    var lines = $$('.coverline', cover);
    var chip = $('[data-cover-label]', cover);
    cover.style.setProperty('--cover-dur', COVER_DURATION + 's');

    var goCover = function (n) {
      if (n === coverIndex || !shots[n] || !shots[coverIndex]) return;
      shots.forEach(function (s) { s.classList.remove('is-prev'); });
      shots[coverIndex].classList.remove('is-active');
      shots[coverIndex].classList.add('is-prev');
      coverIndex = n;
      var cur = shots[n];
      cur.classList.remove('is-active'); void cur.offsetWidth; cur.classList.add('is-active');
      lines.forEach(function (l, k) {
        var on = k === n;
        l.classList.toggle('is-on', on);
        l.setAttribute('aria-pressed', on ? 'true' : 'false');
        var bar = $('.coverline__bar i', l);
        if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      });
      cover.style.setProperty('--tint', 'var(--' + cur.getAttribute('data-field') + ')');
      if (chip) chip.textContent = cur.getAttribute('data-label') || '';
    };

    lines.forEach(function (l, k) {
      l.addEventListener('click', function () { goCover(k); });
      if (finePointer) l.addEventListener('mouseenter', function () { goCover(k); });
      var bar = $('.coverline__bar i', l);
      if (bar) bar.addEventListener('animationend', function () {
        if (!reduce && l.classList.contains('is-on')) goCover((k + 1) % lines.length);
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { cover.classList.toggle('is-paused', !e.isIntersecting); });
      }, { threshold: 0.25 }).observe(cover);
    }
    shots.forEach(function (s) { var i = new Image(); i.src = s.currentSrc || s.src; });
  }

  /* ---------------------------------------------------------
     4. Smooth scroll (Lenis) + anchors
     --------------------------------------------------------- */
  if (motion && window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true }); window.__lenis = lenis;
      root.classList.add('has-lenis');
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; root.classList.remove('has-lenis'); }
  }

  var hd = $('#hd');
  function topOffset() { return hd ? hd.offsetHeight + 8 : 72; }
  function scrollToEl(id) {
    var target = document.getElementById(id);
    if (!target) return false;
    var isTop = id === 'top';
    // 데스크톱 한 화면 스크린은 화면 맨 위에 맞춤(머리 높이만큼의 여백은 스크린 안에 있음)
    var isScreen = wideMQ.matches && target.hasAttribute('data-screen');
    var off = (isTop || isScreen) ? 0 : -topOffset() + 1;
    if (lenis) lenis.scrollTo(isTop ? 0 : target, { offset: off, duration: 1.6 });
    else {
      var y = isTop ? 0 : target.getBoundingClientRect().top + window.pageYOffset + off;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) { e.preventDefault(); return; }
    if (!document.getElementById(id.slice(1))) return;
    e.preventDefault();
    closeMenu(true);
    scrollToEl(id.slice(1));
    if (history.replaceState) history.replaceState(null, '', id);
  });

  /* ---------------------------------------------------------
     5. Full MENU overlay
     --------------------------------------------------------- */
  var menuBtn = $('.hd__menu');
  var menu = $('#fullmenu');
  var menuOpen = false;
  function openMenu() {
    if (!menu) return;
    menuOpen = true;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    var first = $('.fullmenu__close', menu); if (first) setTimeout(function () { focusNoScroll(first); }, 300);
  }
  function closeMenu(fromLink) {
    if (!menuOpen || !menu) return;
    menuOpen = false;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    if (!fromLink) focusNoScroll(menuBtn);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { if (menuOpen) closeMenu(); else openMenu(); });
  var menuClose = $('.fullmenu__close');
  if (menuClose) menuClose.addEventListener('click', function () { closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) closeMenu(); });

  /* ---------------------------------------------------------
     6. Section dots · scrollspy · header state
     --------------------------------------------------------- */
  var secs = $$('[data-dot]');
  var dotsBox = $('[data-dots]');
  var dots = [];
  if (dotsBox) {
    secs.forEach(function (s, i) {
      var a = document.createElement('a');
      a.href = '#' + s.id;
      a.innerHTML = '<i>' + pad2(i + 1) + '</i><span>' + esc(s.getAttribute('data-dot')) + '</span>';
      a.setAttribute('aria-label', s.getAttribute('data-dot'));
      dotsBox.appendChild(a); dots.push(a);
    });
  }
  var navItems = $$('.hd__nav [data-spy]');
  // 스크린(data-screen) 단위로 현재 위치를 찾고, 하위 스크린은 바로 앞 영역(data-dot)의 점을 켬
  var screens = $$('[data-screen]');
  if (!screens.length) screens = secs.slice();
  var screenDot = [], dotCount = -1;
  screens.forEach(function (s) {
    if (s.hasAttribute('data-dot')) dotCount++;
    screenDot.push(Math.max(dotCount, 0));
  });
  var lastIdx = -1;
  function onScroll() {
    var vh = window.innerHeight;
    if (screens.length) {
      var mid = vh * 0.4, idx = 0;
      for (var i = 0; i < screens.length; i++) {
        if (screens[i].getBoundingClientRect().top <= mid) idx = i;
      }
      if (idx !== lastIdx) {
        lastIdx = idx;
        var di = screenDot[idx];
        dots.forEach(function (d, k) {
          d.classList.toggle('is-on', k === di);
          if (k === di) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        });
        var g = screens[idx].getAttribute('data-group');
        navItems.forEach(function (li) { li.classList.toggle('is-on', !!g && li.getAttribute('data-spy') === g); });
      }
    }
    if (hd) {
      var coverBottom = cover ? cover.getBoundingClientRect().bottom : 0;
      hd.classList.toggle('is-solid', coverBottom <= hd.offsetHeight + 1);
    }
  }
  var ticking = false;
  function requestScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  if (lenis) lenis.on('scroll', requestScroll);
  onScroll();

  /* ---------------------------------------------------------
     7. S-02 배경 홍보영상 (소리 끔·반복) + 크게 보기 대화상자
     --------------------------------------------------------- */
  (function () {
    var sec = document.getElementById('intro');
    if (!sec) return;
    var html = document.documentElement;
    var frameBox = $('[data-bgvideo]', sec);
    var watchBtn = $('[data-watch]', sec);
    var vid = CONFIG.video ? encodeURIComponent(CONFIG.video) : '';
    var YT = 'https://www.youtube-nocookie.com/embed/';
    var bg = null, inView = false, dlg = null, lastFocus = null, prevOverflow = '';

    if (watchBtn) watchBtn.hidden = !vid;
    if (!vid) return;

    function cmd(fn) {
      if (!bg || !bg.contentWindow) return;
      try { bg.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), '*'); } catch (e) {}
    }
    function makeBg() {
      if (bg || !frameBox || reduce) return;
      bg = document.createElement('iframe');
      bg.src = YT + vid + '?autoplay=1&mute=1&loop=1&playlist=' + vid + '&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1';
      bg.title = '';
      bg.setAttribute('aria-hidden', 'true');
      bg.setAttribute('tabindex', '-1');
      bg.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      bg.addEventListener('load', function () {
        setTimeout(function () {
          frameBox.classList.add('is-on');
          if (!inView || dlg) cmd('pauseVideo');
        }, 1000);
      });
      frameBox.appendChild(bg);
    }

    if (!reduce && frameBox) {
      if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (es) {
          if (es[0] && es[0].isIntersecting) { makeBg(); near.disconnect(); }
        }, { rootMargin: '100% 0px 100% 0px' });
        near.observe(sec);
        new IntersectionObserver(function (es) {
          if (!es[0]) return;
          inView = es[0].isIntersecting;
          if (dlg) return;
          cmd(inView ? 'playVideo' : 'pauseVideo');
        }, { threshold: 0 }).observe(sec);
      } else {
        inView = true; makeBg();
      }
    }

    function closeDialog() {
      if (!dlg) return;
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
      dlg = null;
      html.style.overflow = prevOverflow;
      if (lenis) lenis.start();
      document.removeEventListener('keydown', onKey, true);
      if (inView) cmd('playVideo');
      focusNoScroll(lastFocus || watchBtn);
    }
    function onKey(e) {
      if (!dlg) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDialog(); return; }
      if (e.key === 'Tab') {
        var f = $$('iframe, button', dlg);
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        focusNoScroll(f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]);
      }
    }
    function openDialog() {
      if (dlg) return;
      lastFocus = document.activeElement;
      dlg = document.createElement('div');
      dlg.className = 'video-dialog';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-label', 'K예술영재 프로젝트 홍보영상');
      dlg.innerHTML = '<div class="video-dialog__box"><iframe src="' + YT + vid + '?autoplay=1&rel=0&playsinline=1" title="K예술영재 프로젝트 홍보영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
        '<button class="video-dialog__close" type="button" aria-label="영상 닫기">×</button>';
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });
      var x = $('.video-dialog__close', dlg);
      if (x) x.addEventListener('click', closeDialog);
      document.body.appendChild(dlg);
      prevOverflow = html.style.overflow;
      html.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      cmd('pauseVideo');
      document.addEventListener('keydown', onKey, true);
      requestAnimationFrame(function () { if (dlg) dlg.classList.add('is-open'); });
      focusNoScroll(x);
    }
    if (watchBtn) watchBtn.addEventListener('click', openDialog);
  })();

  /* ---------------------------------------------------------
     8. S-08 News cards (render before sliders)
     --------------------------------------------------------- */
  var newsTrack = $('[data-news]');
  if (newsTrack) {
    newsTrack.innerHTML = NEWS.slice(0, 8).map(function (n) {
      var press = n.cat === '언론홍보';
      var url = n.url || CONFIG.newsUrl || '#';
      var ext = press && url !== '#';
      return '<li class="ncard ' + (press ? 'ncard--press' : 'ncard--notice') + '">' +
        '<p class="ncard__top"><span class="ncard__badge">' + esc(n.cat) + '</span>' +
        '<span class="ncard__meta">' + esc(n.cat + (n.source ? ' · ' + n.source : '')) + '</span></p>' +
        '<h3 class="ncard__title">' + esc(n.title) + '</h3>' +
        (!press && n.summary ? '<p class="ncard__sum">' + esc(n.summary) + '</p>' : '') +
        '<p class="ncard__foot"><time>' + esc(n.date) + '</time>' +
        '<a href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + (press ? '기사 보기 ↗' : '자세히 →') + '</a></p>' +
        '</li>';
    }).join('');
  }

  /* ---------------------------------------------------------
     9. Sliders (recruit field cards · news)
     --------------------------------------------------------- */
  var sliders = [];
  $$('[data-slider]').forEach(function (box) {
    var track = $('[data-track]', box);
    if (!track) return;
    var prev = $('[data-prev]', box), next = $('[data-next]', box);
    var count = $('[data-count]', box), bar = $('[data-bar]', box);
    function items() { return Array.prototype.slice.call(track.children); }
    function step() {
      var it = items();
      if (it.length > 1) return it[1].offsetLeft - it[0].offsetLeft;
      return track.clientWidth;
    }
    function update() {
      var n = items().length;
      if (!n) return;
      var max = track.scrollWidth - track.clientWidth;
      var sl = track.scrollLeft;
      var s = step() || 1;
      var cur = max <= 2 ? 1 : (sl >= max - 2 ? n : Math.min(n, Math.round(sl / s) + 1));
      if (count) count.textContent = pad2(cur) + ' / ' + pad2(n);
      if (bar) bar.style.width = (max <= 2 ? 100 : (cur / n) * 100) + '%';
      if (prev) prev.disabled = sl <= 2;
      if (next) next.disabled = sl >= max - 2;
    }
    function go(dir) { track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    var raf = 0;
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; update(); });
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    track.setAttribute('tabindex', '0');
    update();
    sliders.push(update);
  });
  function updateSliders() { sliders.forEach(function (u) { u(); }); }

  /* ---------------------------------------------------------
     10. S-05 Recruit year select
     --------------------------------------------------------- */
  var yearSel = $('[data-year-select]');
  var fileBtn = $('[data-recruit-file]');
  var fileLabel = $('[data-recruit-label]');
  var panes = $$('[data-year-pane]');
  var tbas = $$('[data-year-empty]');
  function setYear(y) {
    var f = CONFIG.recruitFiles ? CONFIG.recruitFiles[y] : '';
    if (fileBtn) {
      if (f) {
        fileBtn.hidden = false;
        fileBtn.href = f;
        if (fileLabel) fileLabel.textContent = y + ' 모집요강 내려받기';
      } else {
        fileBtn.hidden = true;
      }
    }
    var found = false;
    panes.forEach(function (p) {
      var on = p.getAttribute('data-year-pane') === String(y);
      p.hidden = !on; if (on) found = true;
    });
    tbas.forEach(function (tba) {
      tba.hidden = found;
      tba.textContent = y + '년 모집요강 추후 공지';
    });
    updateSliders();
    refresh();
  }
  if (yearSel) {
    yearSel.addEventListener('change', function () { setYear(yearSel.value); });
    setYear(yearSel.value);
  }

  /* ---------------------------------------------------------
     11. Partners marquee (pause on hover via CSS)
     --------------------------------------------------------- */
  var orgs = $('[data-orgs]');
  if (orgs) {
    var base = orgs.innerHTML;
    var set = base + base + base + base;              // 한 세트를 화면보다 넓게
    orgs.innerHTML = set + set.replace(/<li>/g, '<li aria-hidden="true">');
    orgs.style.setProperty('--orgs-dur', '64s');
  }

  var rT;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () { fitText(); updateSliders(); refresh(); onScroll(); }, 150);
  });

  /* ---------------------------------------------------------
     12. Motion (GSAP) — only when available & allowed.
         Content is fully visible without it.
     --------------------------------------------------------- */
  if (!motion) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var INTRO = 1.05; // after the CSS opening sheet lifts
  var fromIf = function (sel, vars) { var els = $$(sel); if (els.length) gsap.from(els, vars); };

  // masthead letters
  var chars = $$('.mast .ch');
  if (chars.length) gsap.from(chars, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.035, delay: INTRO + 0.05 });
  fromIf('.cover__strip > *', { y: 14, opacity: 0, duration: .9, ease: 'power3.out', stagger: .05, delay: INTRO + .25 });
  fromIf('.cover__photo', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut', delay: INTRO + .1 });
  fromIf('.coverline', { x: -24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, delay: INTRO + .5, clearProps: 'transform,opacity' });
  fromIf('.cover__chip', { opacity: 0, duration: 1, delay: INTRO + 1 });
  fromIf('.cover__foot > *', { y: 16, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, delay: INTRO + .8 });

  // masked line reveals
  $$('[data-lines]').forEach(function (el) {
    var spans = $$('.ln > span', el);
    if (!spans.length) return;
    var vars = { yPercent: 112, rotate: 1.5, transformOrigin: '0 100%', duration: 1.25, ease: 'expo.out', stagger: 0.09 };
    if (el.closest('.cover')) vars.delay = INTRO + 0.55;
    else vars.scrollTrigger = { trigger: el, start: 'top 88%', once: true };
    gsap.from(spans, vars);
  });

  // intro title underline
  var ul = $('.intro__en em');
  if (ul) gsap.fromTo(ul, { '--ul': 0 }, { '--ul': 1, duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: ul, start: 'top 85%', once: true }, delay: .5 });

  // paragraphs / blocks (clearProps so CSS hover transforms keep working)
  $$('[data-reveal]').forEach(function (el) {
    if (el.closest('.cover')) {
      gsap.from(el, { y: 18, opacity: 0, duration: 1, ease: 'power3.out', delay: INTRO + 0.4, clearProps: 'transform,opacity' });
      return;
    }
    gsap.from(el, { y: 32, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // image clip-path reveals (system photos)
  $$('.fig.clip').forEach(function (fig, n) {
    var ph = $('.ph', fig), img = $('img', fig);
    if (!ph) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 88%', once: true }, delay: n * 0.08 });
    tl.fromTo(ph, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    if (img) tl.from(img, { scale: 1.3, duration: 1.8, ease: 'expo.out' }, 0.15);
  });

  // dashed system lines draw-in
  var sys = $('.sys');
  if (sys) gsap.from($$('.sys__dash, .sys__stem', sys), { scale: 0, transformOrigin: '0 0', duration: .9, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: sys, start: 'top 80%', once: true } });

  // stairs rise
  var stairs = $$('.stair');
  if (stairs.length && window.matchMedia('(min-width: 901px)').matches) {
    gsap.fromTo(stairs, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', stagger: .14, scrollTrigger: { trigger: '.stairs', start: 'top 82%', once: true } });
  }

  // program rows / tag cards / news
  ['.prow', '.tags', '.slider--news'].forEach(function (sel) {
    $$(sel).forEach(function (wrap) {
      var kids = $$('.pcard, .tag, .ncard, .prow__name', wrap);
      if (!kids.length) return;
      gsap.from(kids, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .06, clearProps: 'transform,opacity', scrollTrigger: { trigger: wrap, start: 'top 86%', once: true } });
    });
  });

  // page-turn sheets — 스크린 진입 시 시간 기반으로 한 장 넘김(스크롤 스크럽 없음)
  $$('section.page').forEach(function (sec) {
    if (sec.classList.contains('cover')) return;
    var wrap = document.createElement('div');
    wrap.className = 'turn'; wrap.setAttribute('aria-hidden', 'true');
    var sheet = document.createElement('i');
    wrap.appendChild(sheet);
    sec.insertBefore(wrap, sec.firstChild);
    gsap.fromTo(sheet, { xPercent: 0 }, {
      xPercent: 102, duration: 1.1, ease: 'power2.inOut',
      scrollTrigger: { trigger: sec, start: 'top 60%', once: true },
      onComplete: function () { wrap.style.visibility = 'hidden'; }
    });
    var rh = $('.runline', sec);
    if (rh) gsap.from(rh, { opacity: 0, y: -10, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: rh, start: 'top 92%', once: true } });
  });

  // back-cover masthead
  var colofoot = $('.colofoot'), cmast = $('.colofoot__mast');
  if (colofoot && cmast) gsap.from(cmast, { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: colofoot, start: 'top 92%', once: true } });

  window.addEventListener('load', function () { fitText(); ST.refresh(); updateSliders(); onScroll(); });
})();
