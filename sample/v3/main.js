/* =========================================================
   K예술영재 프로젝트 — 시안 3 "POP STAGE"
   - 해마다 바뀌는 값은 아래 CONFIG / NEWS 에서만 수정하세요.
   - GSAP / ScrollTrigger / Lenis 가 없어도 모든 콘텐츠는 보입니다.
   ========================================================= */
const CONFIG = {
  email: "kgifted2026@naver.com",
  video: "nxjei3R0tZk",                     // 유튜브 영상 ID (비면 준비 중 표시)
  newsUrl: "#",
  recruitFiles: { 2026: "#", 2027: "" },
  sns: { youtube: "#", instagram: "#", threads: "#", tiktok: "#" }
};

/* 소식 샘플 데이터 (실제 운영 시 관리자 연동, 최대 8개 표시) */
const NEWS = [
  { type: "notice", title: "2027 K예술영재 프로젝트 모집 일정 안내", summary: "2027년 모집요강은 확정되는 대로 이곳에 공지합니다.", date: "2026.11.28", url: "" },
  { type: "press", source: "언론사", title: "K예술영재, 분야별 워크숍으로 첫걸음", date: "2026.11.20", url: "" },
  { type: "notice", title: "겨울캠프 참가자 안내", summary: "심화 멘토링 이수자를 대상으로 겨울캠프를 운영합니다.", date: "2026.11.14", url: "" },
  { type: "press", source: "언론사", title: "예술영재와 정상급 예술가가 만나는 1:1 심화 멘토링", date: "2026.11.07", url: "" },
  { type: "notice", title: "심화 멘토링 운영 안내", summary: "분야별 멘토와 개인 맞춤 코칭이 진행됩니다.", date: "2026.10.30", url: "" },
  { type: "press", source: "언론사", title: "음악·무용·전통예술·미술, 네 분야 예술영재 한자리에", date: "2026.10.15", url: "" }
];

(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap;
  var ST = window.ScrollTrigger;
  var HAS = !!(G && ST);
  if (HAS) G.registerPlugin(ST);
  var ANIM = HAS && !RM;
  if (ANIM) root.classList.add('has-gsap');
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function link(url) { return url ? url : '#'; }
  function ext(a) { if (a.getAttribute('href') !== '#') { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }

  /* ---------------- toast ---------------- */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  /* ---------------- CONFIG → DOM ---------------- */
  var SNS = [
    ['youtube', '유튜브', '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/>'],
    ['instagram', '인스타그램', '<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>'],
    ['threads', '스레드', '<path d="M16.5 11.2c-.3-2.6-2-4-4.4-4-2.7 0-4.6 2-4.6 4.9 0 3.1 1.9 5 4.7 5 2.2 0 3.8-1.2 3.8-3 0-1.7-1.4-2.7-3.4-2.7-1.6 0-2.7.8-2.7 2 0 1 .9 1.7 2.1 1.7 2.5 0 3.6-2.3 3.6-5.1 0-3.9-2.5-6.5-6-6.5C5.6 3.5 3 6.9 3 12s2.7 8.5 8.6 8.5c3.4 0 5.8-1.3 7.1-3.6"/>'],
    ['tiktok', '틱톡', '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.7"/>']
  ];
  $$('[data-sns-list]').forEach(function (box) {
    SNS.forEach(function (s) {
      var a = document.createElement('a');
      a.href = link(CONFIG.sns && CONFIG.sns[s[0]]);
      a.setAttribute('aria-label', s[1]);
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + s[2] + '</svg>';
      ext(a);
      box.appendChild(a);
    });
  });
  $$('[data-mail]').forEach(function (a) {
    if (!CONFIG.email) return;
    a.href = 'mailto:' + CONFIG.email;
    a.textContent = CONFIG.email;
  });
  $$('[data-news-all]').forEach(function (a) { a.href = link(CONFIG.newsUrl); });

  /* ---------------- text splitting ---------------- */
  function splitText(el) {
    var chars = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var wd = document.createElement('span');
            wd.className = 'wd';
            Array.from(part).forEach(function (c) {
              var ch = document.createElement('span'); ch.className = 'ch';
              var ci = document.createElement('span'); ci.className = 'ci'; ci.textContent = c;
              ch.appendChild(ci); wd.appendChild(ch); chars.push(ch);
            });
            frag.appendChild(wd);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName.toLowerCase() !== 'br') {
          walk(n);
        }
      });
    })(el);
    return chars;
  }

  /* reveal helper: from-tween that restores CSS transforms afterwards */
  function pop(targets, vars, trigger, start) {
    if (!ANIM) return null;
    targets = G.utils.toArray(targets);
    if (!targets.length) return null;
    G.set(targets, { transition: 'none' });
    var base = {
      duration: 0.85,
      ease: 'back.out(1.7)',
      scrollTrigger: { trigger: trigger || targets[0], start: start || 'top 86%', once: true },
      onComplete: function () { G.set(targets, { clearProps: 'transition,transform,opacity' }); }
    };
    for (var k in vars) base[k] = vars[k];
    return G.from(targets, base);
  }

  /* ---------------- Lenis smooth scroll ---------------- */
  var lenis = null;
  if (!RM && typeof window.Lenis === 'function') {
    try {
      lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true }); window.__lenis = lenis;
      if (HAS) {
        lenis.on('scroll', ST.update);
        G.ticker.add(function (t) { lenis.raf(t * 1000); });
        G.ticker.lagSmoothing(0);
      } else {
        var lraf = function (t) { lenis.raf(t); requestAnimationFrame(lraf); };
        requestAnimationFrame(lraf);
      }
    } catch (err) { lenis = null; }
  }
  var hd = $('[data-header]');
  function hdH() { return hd ? hd.offsetHeight : 0; }
  var wideMQ = window.matchMedia ? window.matchMedia('(min-width: 768px)') : { matches: false };
  function scrollToEl(t) {
    var top = t.id === 'top';
    // 데스크톱 한 화면 스크린은 화면 맨 위에 맞춤(머리 높이만큼의 여백은 스크린 안에 있음)
    var off = (top || (wideMQ.matches && t.hasAttribute('data-screen'))) ? 0 : -hdH() + 2;
    if (lenis) { lenis.scrollTo(top ? 0 : t, { offset: off, duration: 1.3 }); return; }
    var y = top ? 0 : t.getBoundingClientRect().top + window.pageYOffset + off;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------------- full menu ---------------- */
  var menu = $('#menu');
  var menuBtns = $$('[data-menu-toggle]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    root.classList.toggle('menu-open', open);
    menuBtns.forEach(function (b) {
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
      var l = $('[data-menu-label]', b);
      if (l) l.textContent = open ? 'CLOSE' : 'MENU';
    });
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) { var f = $('a', menu); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); }
  }
  function closeMenu() { if (menu && menu.classList.contains('is-open')) setMenu(false); }
  menuBtns.forEach(function (b) {
    b.addEventListener('click', function () { setMenu(!(menu && menu.classList.contains('is-open'))); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) {
      setMenu(false);
      if (menuBtns[0]) menuBtns[0].focus();
    }
  });

  /* ---------------- anchors ---------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || e.defaultPrevented) return;
    var href = a.getAttribute('href') || '';
    if (href === '#') { e.preventDefault(); toast('준비 중입니다'); return; }
    if (href.charAt(0) !== '#') return;
    var t = document.getElementById(href.slice(1));
    if (!t) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(t);
  });

  /* ---------------- header · progress · scrollspy · dots ---------------- */
  var bar = $('.progress i');
  var heroEl = $('#top');
  // [스크린 id, 켜질 영역 점(data-dot), 상단 메뉴 그룹] — 하위 스크린도 소속 영역 점을 켬
  var SPY = [
    ['top', 'top', ''], ['intro', 'intro', 'about'], ['about', 'about', 'about'], ['system', 'about', 'about'], ['method', 'method', 'about'],
    ['recruit', 'recruit', 'recruit'], ['recruit-fields', 'recruit', 'recruit'],
    ['programs', 'programs', 'programs'], ['programs-2', 'programs', 'programs'],
    ['mentoring', 'mentoring', 'programs'], ['camp', 'mentoring', 'programs'],
    ['news', 'news', 'news'], ['footer', 'news', 'news']
  ];
  var spySecs = SPY.map(function (p) { return { id: p[1], g: p[2], el: document.getElementById(p[0]) }; }).filter(function (s) { return !!s.el; });
  var gnbItems = $$('[data-spy]');
  var dots = $$('[data-dot]');
  var lastSpy = null, sTick = false;
  function onScroll() {
    sTick = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + clamp(max > 0 ? y / max : 0, 0, 1).toFixed(4) + ')';
    if (hd) {
      var th = heroEl ? Math.max(40, heroEl.offsetHeight - hd.offsetHeight - 10) : 40;
      hd.classList.toggle('is-solid', y > th);
    }
    if (!spySecs.length) return;
    var line = window.innerHeight * 0.35, cur = spySecs[0];
    spySecs.forEach(function (s) { if (s.el.getBoundingClientRect().top <= line) cur = s; });
    if (max > 0 && y >= max - 4) cur = spySecs[spySecs.length - 1];
    if (cur === lastSpy) return;
    lastSpy = cur;
    gnbItems.forEach(function (li) { li.classList.toggle('is-on', !!cur.g && li.getAttribute('data-spy') === cur.g); });
    dots.forEach(function (d) {
      var on = d.getAttribute('data-dot') === cur.id;
      d.classList.toggle('is-on', on);
      if (on) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  }
  function reqScroll() { if (!sTick) { sTick = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', reqScroll, { passive: true });
  window.addEventListener('resize', reqScroll);
  onScroll();

  /* ---------------- hero: 4-field photo rotation ---------------- */
  var slides = $$('[data-slide]');
  var slideLabel = $('[data-slide-label]');
  var slideBtns = $$('[data-slide-go]');
  var si = 0, sTimer = 0, SDUR = 4600, heroVis = true;
  function schedule() {
    clearTimeout(sTimer);
    if (slides.length > 1 && heroVis && !document.hidden) sTimer = setTimeout(function () { showSlide(si + 1); }, SDUR);
  }
  function showSlide(i) {
    if (!slides.length) return;
    si = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
    slideBtns.forEach(function (b, k) { b.classList.toggle('is-on', k === si); b.setAttribute('aria-pressed', k === si ? 'true' : 'false'); });
    if (slideLabel) slideLabel.textContent = slides[si].getAttribute('data-label') || '';
    if (ANIM && slideLabel) G.fromTo(slideLabel, { scale: 0.6, rotation: -14 }, { scale: 1, rotation: -4, duration: 0.6, ease: 'back.out(2.4)', clearProps: 'transform' });
    schedule();
  }
  slideBtns.forEach(function (b) {
    b.addEventListener('click', function () { showSlide(parseInt(b.getAttribute('data-slide-go'), 10) || 0); });
  });
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; schedule(); }).observe(heroEl);
  }
  document.addEventListener('visibilitychange', schedule);
  schedule();

  /* ---------------- S-02 배경 홍보영상 (소리 끔·반복) + 크게 보기 대화상자 ---------------- */
  (function () {
    var sec = document.getElementById('intro');
    if (!sec) return;
    var frameBox = $('[data-bgvideo]', sec);
    var watchBtn = $('[data-watch]', sec);
    var vid = CONFIG.video ? encodeURIComponent(CONFIG.video) : '';
    var YT = 'https://www.youtube-nocookie.com/embed/';
    var bg = null, inView = false, dlg = null, lastFocus = null, prevOverflow = '';
    function focusNoScroll(el) { if (!el || !el.focus) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

    if (watchBtn) watchBtn.hidden = !vid;
    if (!vid) return;

    function cmd(fn) {
      if (!bg || !bg.contentWindow) return;
      try { bg.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), '*'); } catch (e) {}
    }
    function makeBg() {
      if (bg || !frameBox || RM) return;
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

    if (!RM && frameBox) {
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
      root.style.overflow = prevOverflow;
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
      prevOverflow = root.style.overflow;
      root.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      cmd('pauseVideo');
      document.addEventListener('keydown', onKey, true);
      requestAnimationFrame(function () { if (dlg) dlg.classList.add('is-open'); });
      focusNoScroll(x);
    }
    if (watchBtn) watchBtn.addEventListener('click', openDialog);
  })();

  /* ---------------- news cards ---------------- */
  var newsTrack = $('[data-news]');
  if (newsTrack) {
    NEWS.slice(0, 8).forEach(function (n) {
      var isN = n.type === 'notice';
      var art = document.createElement('article');
      art.className = 'ncard ncard--' + (isN ? 'notice' : 'press');
      var top = document.createElement('div'); top.className = 'ncard__top';
      var b = document.createElement('span'); b.className = 'nb nb--' + (isN ? 'notice' : 'press'); b.textContent = isN ? '공지사항' : '언론홍보';
      top.appendChild(b);
      if (!isN) { var m = document.createElement('span'); m.className = 'ncard__meta'; m.textContent = '언론홍보 · ' + (n.source || '언론사'); top.appendChild(m); }
      var h = document.createElement('h3'); h.className = 'ncard__t'; h.textContent = n.title;
      art.appendChild(top); art.appendChild(h);
      if (isN && n.summary) { var p = document.createElement('p'); p.className = 'ncard__s'; p.textContent = n.summary; art.appendChild(p); }
      var foot = document.createElement('div'); foot.className = 'ncard__foot';
      var tm = document.createElement('time'); tm.textContent = n.date; tm.setAttribute('datetime', String(n.date).replace(/\./g, '-'));
      var a = document.createElement('a'); a.className = 'ncard__more';
      a.href = link(n.url || (isN ? CONFIG.newsUrl : ''));
      a.textContent = isN ? '자세히 →' : '기사 보기 ↗';
      if (!isN) ext(a);
      foot.appendChild(tm); foot.appendChild(a); art.appendChild(foot);
      newsTrack.appendChild(art);
    });
  }

  /* ---------------- sliders (recruit cards · news) ---------------- */
  var sliders = [];
  function Slider(el) {
    var track = $('[data-track]', el);
    if (!track) return null;
    var mode = el.getAttribute('data-slider') || 'scroll';
    var prev = $('[data-prev]', el), next = $('[data-next]', el);
    var count = $('[data-count]', el), barI = $('[data-bar]', el);
    var active = 0, lock = 0, raf = 0;
    function cards() { return Array.prototype.slice.call(track.children); }
    function step() {
      var c = cards();
      if (c.length > 1) return (c[1].offsetLeft - c[0].offsetLeft) || track.clientWidth || 1;
      return track.clientWidth || 1;
    }
    function maxS() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function render() {
      var c = cards(), n = c.length;
      if (!n) return;
      var sl = track.scrollLeft, mx = maxS();
      if (mode === 'cards') {
        active = clamp(active, 0, n - 1);
        c.forEach(function (x, k) { x.classList.toggle('is-active', k === active); });
        if (count) count.textContent = pad(active + 1) + ' / ' + pad(n);
        if (barI) barI.style.width = ((active + 1) / n * 100).toFixed(2) + '%';
        if (prev) prev.disabled = active <= 0;
        if (next) next.disabled = active >= n - 1;
      } else {
        if (prev) prev.disabled = sl <= 2;
        if (next) next.disabled = sl >= mx - 2;
      }
    }
    function go(dir) {
      var mx = maxS();
      if (mode === 'cards') {
        active = clamp(active + dir, 0, cards().length - 1);
        lock = Date.now() + 700;
        track.scrollTo({ left: Math.min(active * step(), mx), behavior: RM ? 'auto' : 'smooth' });
        render();
      } else {
        track.scrollTo({ left: clamp(track.scrollLeft + dir * step(), 0, mx), behavior: RM ? 'auto' : 'smooth' });
      }
    }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        if (mode === 'cards' && Date.now() > lock) {
          var base = Math.round(track.scrollLeft / step());
          active = track.scrollLeft >= maxS() - 2 ? Math.max(active, base) : base;
        }
        render();
      });
    }, { passive: true });
    render();
    return { render: render };
  }
  $$('[data-slider]').forEach(function (el) { var s = Slider(el); if (s) sliders.push(s); });
  function renderSliders() { sliders.forEach(function (s) { s.render(); }); }
  window.addEventListener('resize', renderSliders);
  window.addEventListener('load', renderSliders);

  /* ---------------- recruit year ---------------- */
  var ysel = $('[data-year]');
  var yfile = $('[data-recruit-file]');
  var ybodies = $$('[data-recruit-body]');
  var yempties = $$('[data-recruit-empty]');
  function setYear(y) {
    y = String(y);
    var f = CONFIG.recruitFiles ? CONFIG.recruitFiles[y] : '';
    if (yfile) {
      yfile.hidden = !f;
      if (f) {
        yfile.setAttribute('href', f);
        var lb = $('[data-file-label]', yfile);
        if (lb) lb.textContent = y + ' 모집요강 내려받기';
      }
    }
    var has = y === '2026';
    ybodies.forEach(function (b) { b.hidden = !has; });
    yempties.forEach(function (e) { e.hidden = has; e.textContent = y + '년 모집요강 추후 공지'; });
    if (has) renderSliders();
    if (HAS) ST.refresh();
    reqScroll();
  }
  if (ysel) {
    ysel.addEventListener('change', function () { setYear(ysel.value); });
    setYear(ysel.value);
  }

  /* ---------------- section colour blocks ---------------- */
  if (ANIM) {
    var bgSecs = $$('[data-bg]');
    if (bgSecs.length) {
      root.classList.add('bg-live');
      document.body.style.backgroundColor = bgSecs[0].getAttribute('data-bg');
      bgSecs.forEach(function (s) {
        ST.create({
          trigger: s, start: 'top 55%', end: 'bottom 55%',
          onToggle: function (self) {
            if (self.isActive) G.to(document.body, { backgroundColor: s.getAttribute('data-bg'), duration: 0.55, ease: 'power2.out', overwrite: 'auto' });
          }
        });
      });
    }
  }

  /* =========================================================
     HERO — kinetic title
     ========================================================= */
  var heroChars = [];
  $$('.hero [data-split]').forEach(function (el) { heroChars = heroChars.concat(splitText(el)); });
  if (ANIM && heroEl) {
    var htl = G.timeline({ delay: 0.15 });
    htl.from(heroChars, { yPercent: -140, opacity: 0, rotation: function () { return rand(-40, 40); }, duration: 1.1, ease: 'elastic.out(1,0.5)', stagger: 0.03 })
      .from('.hero .box--pink', { scale: 0, rotation: -25, duration: 0.8, ease: 'back.out(2)' }, '-=1.0')
      .from('.hero__en', { y: 40, opacity: 0, rotation: 8, duration: 0.6, ease: 'back.out(2.4)', clearProps: 'transform,opacity' }, '-=0.7')
      .from('.frame', { scale: 0.4, rotation: -20, opacity: 0, duration: 0.9, ease: 'back.out(1.8)', clearProps: 'transform,opacity' }, '-=0.9')
      .from('.org', { y: 30, opacity: 0, duration: 0.5, ease: 'back.out(3)', stagger: 0.1, clearProps: 'transform,opacity' }, '-=0.5');
  }
  if (ANIM && FINE) {
    heroChars.forEach(function (ch) {
      ch.addEventListener('pointerenter', function () {
        if (G.isTweening(ch)) return;
        G.fromTo(ch, { rotationX: 0 }, { rotationX: 360, transformPerspective: 600, duration: 0.9, ease: 'back.out(1.6)' });
        var ci = ch.firstChild;
        var pal = ch.closest('.box') ? ['#ffe14d', '#111111', '#2440ff'] : ['#2440ff', '#ff3b30', '#ff5fa2'];
        ci.style.color = pal[Math.floor(Math.random() * pal.length)];
        clearTimeout(ci._t);
        ci._t = setTimeout(function () { ci.style.color = ''; }, 1400);
      });
    });
  }

  /* =========================================================
     MARQUEE — speed & stretch react to scroll velocity
     ========================================================= */
  var bandTracks = $$('.band__track');
  if (ANIM && bandTracks.length) {
    root.classList.add('js-marq');
    var tracks = bandTracks.map(function (tr) {
      var dir = parseFloat(tr.getAttribute('data-dir')) || -1;
      return dir < 0
        ? G.fromTo(tr, { xPercent: 0 }, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
        : G.fromTo(tr, { xPercent: -50 }, { xPercent: 0, duration: 34, ease: 'none', repeat: -1 });
    });
    tracks.forEach(function (t) { t.totalTime(t.duration() * 1000); });
    var bands = $$('.band');
    ST.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var v = Math.abs(self.getVelocity());
        var dir = self.direction || 1;
        var boost = Math.min(5, v / 400);
        tracks.forEach(function (t) {
          G.to(t, {
            timeScale: dir * (1 + boost), duration: 0.25, overwrite: true,
            onComplete: function () { G.to(t, { timeScale: dir, duration: 1.2, ease: 'power2.out' }); }
          });
        });
        G.to(bands, {
          '--wd': Math.max(62, 112 - boost * 12), duration: 0.25, overwrite: true,
          onComplete: function () { G.to(bands, { '--wd': 112, duration: 1, ease: 'elastic.out(1,0.4)' }); }
        });
      }
    });
  }

  /* =========================================================
     KINETIC HEADINGS & REVEALS
     ========================================================= */
  $$('[data-chars]').forEach(function (el) {
    var chars = splitText(el);
    if (!ANIM || !chars.length) return;
    G.from(chars, {
      yPercent: 110, opacity: 0, rotation: function () { return rand(-25, 25); },
      duration: 0.8, ease: 'back.out(2.2)', stagger: 0.03,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  $$('.shead__no').forEach(function (el) {
    pop(el, { scale: 0.3, rotation: -30, opacity: 0, ease: 'back.out(2.2)' }, el, 'top 90%');
  });
  $$('.block__t').forEach(function (el) {
    pop(el, { scale: 0.6, rotation: 10, opacity: 0, ease: 'back.out(2.4)', duration: 0.7 }, el, 'top 90%');
  });
  $$('[data-rv-stagger]').forEach(function (el) {
    pop(el.children, { y: 70, opacity: 0, scale: 0.85, rotation: function () { return rand(-8, 8); }, stagger: 0.09, ease: 'back.out(1.8)' }, el, 'top 86%');
  });
  ['.goal', '.intro__txt', '.ov', '.recruit__empty', '.sys__node'].forEach(function (s) {
    $$(s).forEach(function (el) { pop(el, { y: 50, opacity: 0 }, el, 'top 90%'); });
  });

  /* =========================================================
     FOOTER — variable-width kinetic wordmark
     ========================================================= */
  var wide = $('[data-wide]');
  if (wide) {
    var wChars = splitText(wide);
    if (ANIM) {
      G.from(wChars, { yPercent: 110, opacity: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.04, scrollTrigger: { trigger: wide, start: 'top 92%', once: true } });
    }
    var ft = $('.ft');
    if (ANIM && FINE && ft) {
      var wcis = wChars.map(function (c) { return c.firstChild; });
      var wcur = wcis.map(function () { return { w: 100, g: 850 }; });
      var wmx = -1e4, wActive = false, wRun = false;
      var wTick = function () {
        var again = false;
        for (var i = 0; i < wcis.length; i++) {
          var r = wChars[i].getBoundingClientRect();
          var d = Math.abs(wmx - (r.left + r.width / 2));
          var f = wActive ? Math.max(0, 1 - d / 340) : -1;
          var tw = f < 0 ? 100 : 66 + 59 * f;
          var tg = f < 0 ? 850 : 300 + 600 * f;
          var c = wcur[i];
          c.w += (tw - c.w) * 0.16; c.g += (tg - c.g) * 0.16;
          if (Math.abs(tw - c.w) > 0.4 || Math.abs(tg - c.g) > 2) again = true;
          wcis[i].style.fontVariationSettings = "'wdth' " + c.w.toFixed(1) + ", 'wght' " + c.g.toFixed(0);
        }
        if (again) requestAnimationFrame(wTick); else wRun = false;
      };
      var wKick = function () { if (!wRun) { wRun = true; requestAnimationFrame(wTick); } };
      ft.addEventListener('pointermove', function (e) { wmx = e.clientX; wActive = true; wKick(); });
      ft.addEventListener('pointerleave', function () { wActive = false; wKick(); });
    }
  }

  /* ---------------- refresh after fonts/images ---------------- */
  if (HAS) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); renderSliders(); });
    window.addEventListener('load', function () { ST.refresh(); reqScroll(); });
  }
})();
