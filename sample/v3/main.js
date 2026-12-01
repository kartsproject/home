/* =========================================================
   K예술영재 프로젝트 — 시안 3 "POP STAGE"
   - 연도별로 바뀌는 연락처/링크는 아래 CONFIG 에서만 수정하세요.
   - GSAP / ScrollTrigger / Lenis 가 없어도 모든 콘텐츠는 보입니다.
   ========================================================= */
(function () {
  'use strict';

  var CONFIG = {
    email: 'kgifted2026@naver.com',          // 문의 메일 (연도별 계정이 바뀌면 여기만 수정)
    links: {
      notice: '',                              // 모집 공고 / 공지사항 URL (비우면 현재 위치 유지)
      press: '',                               // 언론홍보 URL
      youtube: 'https://www.youtube.com/'      // 영상 아카이브 URL
    },
    sns: {
      YouTube: 'https://www.youtube.com/',
      Instagram: 'https://www.instagram.com/',
      Threads: 'https://www.threads.net/',
      TikTok: 'https://www.tiktok.com/'
    }
  };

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
  function isDesk() { return window.innerWidth > 900; }

  /* ---------------- config ---------------- */
  $$('[data-link]').forEach(function (a) {
    var k = a.dataset.link;
    if (k === 'mail') { if (CONFIG.email) a.href = 'mailto:' + CONFIG.email; return; }
    var url = CONFIG.links[k];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return; }
    // 아직 연결되지 않은 링크 → 안내 토스트
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast(k === 'press' ? '언론 보도 소식은 곧 이곳에서 만나요!' : '모집 공고는 공지사항을 통해 안내됩니다. 곧 열려요!');
    });
  });
  $$('[data-mail]').forEach(function (a) {
    if (CONFIG.email) { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; }
  });
  $$('[data-sns]').forEach(function (box) {
    Object.keys(CONFIG.sns).forEach(function (name) {
      var url = CONFIG.sns[name];
      if (!url) return;
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = name;
      box.appendChild(a);
    });
  });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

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
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------------- starbursts ---------------- */
  function burstSVG(n) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? 76 : 100;
      var a = Math.PI * i / n - Math.PI / 2;
      pts.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1));
    }
    return '<svg viewBox="-104 -104 208 208" aria-hidden="true" focusable="false"><polygon points="' + pts.join(' ') + '"/></svg>';
  }
  $$('[data-burst]').forEach(function (el) {
    el.insertAdjacentHTML('afterbegin', burstSVG(parseInt(el.dataset.burst, 10) || 16));
  });

  /* ---------------- text splitting ---------------- */
  // text nodes → span.wd(nowrap) > span.ch > span.ci  (keeps <br>, nested spans)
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
        } else if (n.nodeType === 1) {
          var tag = n.tagName.toLowerCase();
          if (tag !== 'br' && tag !== 'svg' && !n.classList.contains('burst')) walk(n);
        }
      });
    })(el);
    return chars;
  }
  function splitWords(el) {
    var out = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'wd'; s.textContent = p;
          frag.appendChild(s); out.push(s);
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) { out.push(n); }
    });
    return out;
  }

  /* reveal helper: from-tween that restores CSS transforms/transitions afterwards */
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
      lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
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
  function scrollToEl(t, offset) {
    if (lenis) lenis.scrollTo(t, { offset: offset || 0, duration: 1.3 });
    else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------------- header / menu ---------------- */
  var burger = $('.burger');
  var mnav = $('#mnav');
  function setMenu(open) {
    if (!burger || !mnav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mnav.classList.toggle('is-open', open);
    mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  function closeMenu() { if (mnav && mnav.classList.contains('is-open')) setMenu(false); }
  if (burger) burger.addEventListener('click', function () { setMenu(!mnav.classList.contains('is-open')); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || e.defaultPrevented) return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) !== '#' || href.length < 2) return;
    var t = document.getElementById(href.slice(1));
    if (!t) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(t, 0);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); closeLB(); }
  });

  var bar = $('.progress i');
  function onScrollProgress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? window.scrollY / h : 0;
    if (bar) bar.style.transform = 'scaleX(' + clamp(p, 0, 1).toFixed(4) + ')';
  }
  window.addEventListener('scroll', onScrollProgress, { passive: true });
  onScrollProgress();

  var navLinks = $$('.gnb a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var navMap = {};
    navLinks.forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var nio = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-on'); });
        var a = navMap[en.target.id];
        if (a) a.classList.add('is-on');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach(function (s) { nio.observe(s); });
  }

  /* ---------------- section colour blocks ---------------- */
  if (ANIM) {
    var bgSecs = $$('[data-bg]');
    if (bgSecs.length) {
      root.classList.add('bg-live');
      document.body.style.backgroundColor = bgSecs[0].dataset.bg;
      bgSecs.forEach(function (s) {
        ST.create({
          trigger: s, start: 'top 55%', end: 'bottom 55%',
          onToggle: function (self) {
            if (self.isActive) G.to(document.body, { backgroundColor: s.dataset.bg, duration: 0.55, ease: 'power2.out', overwrite: 'auto' });
          }
        });
      });
    }
  }

  /* =========================================================
     HERO
     ========================================================= */
  var hero = $('.hero');
  var heroChars = [];
  $$('.hero [data-split]').forEach(function (el) { heroChars = heroChars.concat(splitText(el)); });

  if (ANIM && hero) {
    var htl = G.timeline({ delay: 0.15 });
    htl.from('.hero__eyebrow .tag', { y: -40, opacity: 0, rotation: -15, stagger: 0.08, duration: 0.6, ease: 'back.out(2.5)' })
      .from(heroChars, { yPercent: -140, opacity: 0, rotation: function () { return rand(-40, 40); }, duration: 1.1, ease: 'elastic.out(1,0.5)', stagger: 0.045 }, '-=0.3')
      .from('.hero .box--pink', { scale: 0, rotation: -25, duration: 0.8, ease: 'back.out(2)' }, '-=1.0')
      .from('.burst--hero', { scale: 0, rotation: -180, duration: 0.9, ease: 'back.out(2)' }, '-=0.6')
      .from('.stk', { scale: 0, rotation: function () { return rand(-60, 60); }, duration: 0.8, ease: 'back.out(2.2)', stagger: 0.08 }, '-=0.9')
      .from('.hero__lead', { y: 40, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, '-=0.6')
      .from('.hero__btns .pill', { y: 30, opacity: 0, scale: 0.8, duration: 0.5, ease: 'back.out(3)', stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.4');
  }

  if (ANIM && FINE && hero) {
    // 1) letters react to cursor proximity (stretch / tilt / lift)
    var cis = heroChars.map(function (ch) { return ch.firstChild; });
    var qs = cis.map(function (ci) {
      return {
        sy: G.quickTo(ci, 'scaleY', { duration: 0.5, ease: 'power3.out' }),
        sx: G.quickTo(ci, 'scaleX', { duration: 0.5, ease: 'power3.out' }),
        r: G.quickTo(ci, 'rotation', { duration: 0.6, ease: 'power3.out' }),
        y: G.quickTo(ci, 'y', { duration: 0.5, ease: 'power3.out' })
      };
    });
    var hmx = -9999, hmy = -9999, hActive = false, hRaf = 0, R = 280;
    var heroTick = function () {
      hRaf = 0;
      for (var i = 0; i < cis.length; i++) {
        var r = heroChars[i].getBoundingClientRect();
        var dx = hmx - (r.left + r.width / 2), dy = hmy - (r.top + r.height / 2);
        var f = hActive ? Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / R) : 0;
        var e = f * f * (3 - 2 * f);
        qs[i].sy(1 + 0.32 * e); qs[i].sx(1 - 0.08 * e); qs[i].r(-(dx / R) * 14 * e); qs[i].y(-18 * e);
      }
    };

    // 2) hover a letter → flip + colour pop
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

    // 3) sticker parallax
    var stks = $$('.stk').map(function (s) {
      return { d: parseFloat(s.dataset.depth) || 10, x: G.quickTo(s, 'x', { duration: 0.9, ease: 'power3.out' }), y: G.quickTo(s, 'y', { duration: 0.9, ease: 'power3.out' }) };
    });

    // 4) photo stickers popping out along the cursor path
    var trailBox = $('.hero__trail');
    var trailImgs = ['hero-music', 'dance-2', 'trad-2', 'art-5', 'music-1', 'dance-1', 'trad-4', 'art-3', 'hero-dance', 'music-3', 'trad-1', 'hero-art', 'dance-4', 'art-2', 'trad-5', 'music-5'];
    var pool = [];
    for (var pi0 = 0; pi0 < 9; pi0++) {
      var im = document.createElement('img');
      im.className = 'trail'; im.alt = ''; im.decoding = 'async';
      trailBox.appendChild(im); pool.push(im);
    }
    var poolI = 0, imgI = 0, lx = null, ly = null, tz = 1, preloaded = false;
    var preload = function () {
      if (preloaded) return; preloaded = true;
      trailImgs.forEach(function (n) { var p = new Image(); p.src = '../shared/img/' + n + '.jpg'; });
    };
    var spawn = function (x, y) {
      var el = pool[poolI]; poolI = (poolI + 1) % pool.length;
      el.src = '../shared/img/' + trailImgs[imgI] + '.jpg'; imgI = (imgI + 1) % trailImgs.length;
      var hr = hero.getBoundingClientRect();
      var w = el.offsetWidth || 160, h = el.offsetHeight || 200;
      G.killTweensOf(el);
      G.set(el, { x: x - hr.left - w / 2, y: y - hr.top - h / 2, rotation: rand(-16, 16), scale: 0, opacity: 1, zIndex: ++tz });
      G.to(el, { scale: 1, duration: 0.5, ease: 'back.out(2.4)' });
      G.to(el, { scale: 0, rotation: '+=' + rand(-30, 30).toFixed(0), duration: 0.45, ease: 'back.in(2)', delay: 0.8 });
    };

    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      preload();
      hmx = e.clientX; hmy = e.clientY; hActive = true;
      if (!hRaf) hRaf = requestAnimationFrame(heroTick);
      var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      stks.forEach(function (s) { s.x(nx * s.d * 2); s.y(ny * s.d * 2); });
      if (e.target.closest && e.target.closest('a, button, .hero__lead')) { lx = e.clientX; ly = e.clientY; return; }
      if (lx === null) { lx = e.clientX; ly = e.clientY; }
      var dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy > 140 * 140) { spawn(e.clientX, e.clientY); lx = e.clientX; ly = e.clientY; }
    });
    hero.addEventListener('pointerleave', function () {
      hActive = false; lx = null;
      if (!hRaf) hRaf = requestAnimationFrame(heroTick);
    });
  }

  /* =========================================================
     MARQUEES — speed & stretch react to scroll velocity
     ========================================================= */
  if (ANIM) {
    root.classList.add('js-marq');
    var tracks = $$('.band__track').map(function (tr) {
      var dir = parseFloat(tr.dataset.dir) || -1;
      return dir < 0
        ? G.fromTo(tr, { xPercent: 0 }, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
        : G.fromTo(tr, { xPercent: -50 }, { xPercent: 0, duration: 34, ease: 'none', repeat: -1 });
    });
    // push playhead far forward so scrolling up (negative timeScale) never hits the start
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
     KINETIC HEADINGS & GENERIC REVEALS
     ========================================================= */
  $$('[data-chars]').forEach(function (el) {
    var chars = splitText(el);
    if (!ANIM) return;
    G.from(chars, {
      yPercent: 110, opacity: 0, rotation: function () { return rand(-25, 25); },
      duration: 0.8, ease: 'back.out(2.2)', stagger: 0.025,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
  });

  var big = $('[data-words]');
  if (big) {
    var words = splitWords(big);
    if (ANIM) {
      G.from(words, {
        y: 80, opacity: 0, rotation: function () { return rand(-12, 12); },
        duration: 0.9, ease: 'back.out(1.8)', stagger: 0.06,
        scrollTrigger: { trigger: big, start: 'top 82%', once: true }
      });
    }
  }

  $$('[data-rv]').forEach(function (el) { pop(el, { y: 50, opacity: 0 }, el, 'top 88%'); });
  $$('[data-rv-stagger]').forEach(function (el) {
    pop(el.children, { y: 60, opacity: 0, scale: 0.85, rotation: function () { return rand(-8, 8); }, stagger: 0.1, ease: 'back.out(1.8)' }, el, 'top 85%');
  });

  if (ANIM) {
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.dataset.count) || 0;
      var o = { v: 0 };
      el.textContent = '0';
      G.to(o, {
        v: to, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = Math.round(o.v); }
      });
    });
  }

  // vision cards flip in
  pop('.vcard', { rotationX: -80, y: 100, opacity: 0, transformPerspective: 900, stagger: 0.15, ease: 'back.out(1.5)', duration: 1 }, '.vcards', 'top 82%');
  // org connectors grow
  pop('.oline, .osplit', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, ease: 'power3.out' }, '.orgc', 'top 75%');
  // stage panels slide up
  pop('.stage', { y: 140, opacity: 0, stagger: 0.08, ease: 'back.out(1.4)', duration: 1 }, '.stages', 'top 85%');

  /* =========================================================
     FIELDS — expanding panels
     ========================================================= */
  var stages = $$('.stage');
  function setStage(idx) {
    stages.forEach(function (s, j) {
      var on = j === idx;
      var was = s.classList.contains('is-open');
      s.classList.toggle('is-open', on);
      var head = s.querySelector('.stage__head');
      if (head) head.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on && !was && ANIM) {
        G.fromTo(s.querySelectorAll('[data-pop]'),
          { y: 40, opacity: 0, scale: 0.92 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.06, delay: isDesk() ? 0.38 : 0.05, overwrite: true, clearProps: 'transform,opacity' });
      }
    });
  }
  stages.forEach(function (s, i) {
    var head = s.querySelector('.stage__head');
    if (head) head.addEventListener('click', function () {
      if (!isDesk() && s.classList.contains('is-open')) { setStage(-1); return; }
      setStage(i);
      if (!isDesk()) {
        requestAnimationFrame(function () {
          var top = s.getBoundingClientRect().top;
          if (top < 80 || top > window.innerHeight * 0.6) scrollToEl(s, -90);
        });
      }
    });
    var hoverT = 0;
    s.addEventListener('mouseenter', function () {
      if (!FINE || !isDesk() || s.classList.contains('is-open')) return;
      hoverT = setTimeout(function () { setStage(i); }, 140);
    });
    s.addEventListener('mouseleave', function () { clearTimeout(hoverT); });
  });

  /* =========================================================
     JOURNEY — board game path
     ========================================================= */
  var board = $('.board');
  if (board) (function () {
    var tiles = $$('.jt', board);
    var badges = tiles.map(function (t) { return t.querySelector('.jt__badge'); });
    var ghost = $('.board__ghost', board), dash = $('.board__dash', board), mask = $('.board__mask', board);
    var token = $('.board__token', board), tk = $('.tk', board);
    var len = 0, stops = [], target = 0, cur = 0, running = false, inView = false, lastHit = -1;

    function build() {
      var br = board.getBoundingClientRect();
      var pts = badges.map(function (b) {
        var r = b.getBoundingClientRect();
        return { x: r.left + r.width / 2 - br.left, y: r.top + r.height / 2 - br.top };
      });
      if (!pts.length) return;
      var desk = isDesk();
      var tw = tiles[0].offsetWidth;
      var f = function (n) { return n.toFixed(1); };
      var d = 'M' + f(pts[0].x) + ',' + f(pts[0].y);
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        if (!desk) { d += ' L' + f(b.x) + ',' + f(b.y); continue; }
        if (Math.abs(a.y - b.y) < 30) {
          var m = (b.x - a.x) / 3;
          d += ' C' + f(a.x + m) + ',' + f(a.y - 60) + ' ' + f(b.x - m) + ',' + f(b.y + 60) + ' ' + f(b.x) + ',' + f(b.y);
        } else {
          var side = a.x > br.width / 2 ? 1 : -1;
          var off = side * (tw / 2 + 50) / 0.75;
          d += ' C' + f(a.x + off) + ',' + f(a.y) + ' ' + f(b.x + off) + ',' + f(b.y) + ' ' + f(b.x) + ',' + f(b.y);
        }
      }
      [ghost, dash, mask].forEach(function (p) { p.setAttribute('d', d); });
      len = ghost.getTotalLength();
      mask.style.strokeDasharray = len + ' ' + len;

      stops = pts.map(function () { return Infinity; });
      var N = 600;
      for (var k = 0; k <= N; k++) {
        var l = len * k / N, p = ghost.getPointAtLength(l);
        for (var j = 0; j < pts.length; j++) {
          if (stops[j] !== Infinity) continue;
          var ddx = p.x - pts[j].x, ddy = p.y - pts[j].y;
          if (ddx * ddx + ddy * ddy < 196) stops[j] = l;
        }
      }
      stops = stops.map(function (s, j) { return s === Infinity ? len * j / (pts.length - 1) : s; });
      stops[0] = 0;
      measure();
      if (RM) cur = target = 1;
      render(true);
      token.classList.add('is-ready');
    }

    function render(force) {
      if (!len) return;
      mask.style.strokeDashoffset = (len * (1 - cur)).toFixed(1);
      var L = cur * len;
      var p = ghost.getPointAtLength(L);
      var diff = target - cur;
      var moving = Math.min(1, Math.abs(diff) * 60);
      var hop = RM ? 0 : Math.abs(Math.sin(L / 38)) * 14 * moving;
      var rot = RM ? 0 : clamp(diff * 900, -25, 25);
      token.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y - hop).toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg)';
      var hit = -1;
      for (var i = 0; i < tiles.length; i++) {
        var on = L >= stops[i] - 4;
        tiles[i].classList.toggle('is-hit', on);
        if (on) hit = i;
      }
      if (hit !== lastHit) {
        if (hit > lastHit && ANIM && !force && tk) G.fromTo(tk, { scale: 1.5 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.4)', overwrite: true });
        lastHit = hit;
      }
    }

    function measure() {
      var r = board.getBoundingClientRect();
      var vh = window.innerHeight;
      var start = vh * 0.78, end = vh * 0.5;
      var total = r.height + (start - end);
      target = clamp((start - r.top) / total, 0, 1);
      if (RM) target = 1;
    }
    function loop() {
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      render(false);
      if (inView || cur !== target) requestAnimationFrame(loop);
      else running = false;
    }
    function kick() { if (!running && !RM) { running = true; requestAnimationFrame(loop); } }

    window.addEventListener('scroll', function () { if (!RM) { measure(); kick(); } }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView) { measure(); kick(); }
      }).observe(board);
    } else { inView = true; }

    var bT = 0;
    var schedule = function () { cancelAnimationFrame(bT); bT = requestAnimationFrame(build); };
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(board);
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    build();
  })();

  /* =========================================================
     FIVE STRENGTHS — card deck (fan out + shuffle)
     ========================================================= */
  var deck = $('.deck');
  if (deck) (function () {
    var cards = $$('.pcard', deck);
    cards.forEach(function (c, i) { c.style.order = i; });
    var colCount = function () {
      return getComputedStyle(deck).gridTemplateColumns.split(' ').filter(Boolean).length;
    };
    var fanVals = function (pos) {
      var cols = colCount();
      if (cols >= 5) return { r: [-7, -3.5, 0, 3.5, 7][pos] || 0, y: [26, 8, 0, 8, 26][pos] || 0 };
      if (cols > 1) return { r: [-4, 2, -2, 3, -3][pos % 5], y: 0 };
      return { r: pos % 2 ? 1.5 : -1.5, y: 0 };
    };
    var nat = function (c) { return { x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 }; };
    var ctr = function () { return { x: deck.clientWidth / 2, y: deck.clientHeight / 2 }; };
    var byOrder = function () { return cards.slice().sort(function (a, b) { return (+a.style.order) - (+b.style.order); }); };
    var applyFan = function () {
      byOrder().forEach(function (c, pos) { var fv = fanVals(pos); G.set(c, { rotation: fv.r, y: fv.y, x: 0 }); });
    };
    var newOrder = function () {
      var order = cards.map(function (_, i) { return i; });
      var same = true, guard = 0;
      while (same && guard++ < 20) {
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = order[i]; order[i] = order[j]; order[j] = t;
        }
        same = order.every(function (v, i) { return v === +cards[i].style.order; });
      }
      return order;
    };
    var btn = $('.shuffle');

    if (!ANIM) {
      if (btn) btn.addEventListener('click', function () {
        var order = newOrder();
        cards.forEach(function (c, i) { c.style.order = order[i]; });
      });
      return;
    }

    applyFan();
    if (colCount() > 1) {
      var c0 = ctr();
      G.from(cards, {
        x: function (i, el) { return c0.x - nat(el).x; },
        y: function (i, el) { return c0.y - nat(el).y; },
        rotation: function () { return rand(-14, 14); },
        duration: 1.1, ease: 'back.out(1.3)', stagger: 0.09,
        scrollTrigger: { trigger: deck, start: 'top 72%', once: true }
      });
    } else {
      G.from(cards, { y: 80, opacity: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.1, scrollTrigger: { trigger: deck, start: 'top 85%', once: true } });
    }

    var busy = false;
    if (btn) btn.addEventListener('click', function () {
      if (busy || colCount() < 2) return;
      busy = true;
      var c = ctr();
      G.set(cards, { zIndex: function () { return 1 + Math.floor(Math.random() * 5); } });
      G.to(cards, {
        x: function (i, el) { return c.x - nat(el).x + rand(-14, 14); },
        y: function (i, el) { return c.y - nat(el).y + rand(-10, 10); },
        rotation: function () { return rand(-16, 16); },
        duration: 0.5, ease: 'back.in(1.6)', stagger: 0.04, overwrite: true,
        onComplete: function () {
          var order = newOrder();
          var keep = cards.map(function (el) { return { x: G.getProperty(el, 'x'), y: G.getProperty(el, 'y'), n: nat(el) }; });
          cards.forEach(function (el, i) { el.style.order = order[i]; });
          cards.forEach(function (el, i) {
            var n = nat(el);
            G.set(el, { x: keep[i].x + keep[i].n.x - n.x, y: keep[i].y + keep[i].n.y - n.y });
          });
          G.to(byOrder(), {
            x: 0,
            y: function (i) { return fanVals(i).y; },
            rotation: function (i) { return fanVals(i).r; },
            duration: 0.9, ease: 'back.out(1.5)', stagger: 0.08,
            onComplete: function () { busy = false; G.set(cards, { clearProps: 'zIndex' }); }
          });
        }
      });
    });

    var lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW || busy) return;
      lastW = window.innerWidth;
      applyFan();
    });
  })();

  /* =========================================================
     GALLERY — draggable polaroid pile
     ========================================================= */
  var lb = $('.lb'), lbImg = $('.lb img'), lbCap = $('.lb figcaption'), lbClose = $('.lb__close'), lbPrev = null;
  function openLB(p) {
    if (!lb) return;
    var im = p.querySelector('img');
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
    lbCap.textContent = (p.querySelector('figcaption') || {}).textContent || '';
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    lbPrev = document.activeElement;
    if (lenis) lenis.stop();
    setTimeout(function () { lbClose.focus(); }, 30);
  }
  function closeLB() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    if (lbPrev && lbPrev.focus) lbPrev.focus({ preventScroll: true });
  }
  if (lb) lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target === lbClose) closeLB();
  });

  var pile = $('.pile');
  if (pile) (function () {
    var pols = $$('.pol', pile);
    var zTop = pols.length + 2;
    var drag = null;
    var setXY = function (p, x, y) {
      p.style.setProperty('--dx', x.toFixed(1) + 'px');
      p.style.setProperty('--dy', y.toFixed(1) + 'px');
      p.dataset.dx = x; p.dataset.dy = y;
    };
    pols.forEach(function (p) { p.dataset.dx = 0; p.dataset.dy = 0; });

    pile.addEventListener('pointerdown', function (e) {
      var p = e.target.closest ? e.target.closest('.pol') : null;
      if (!p || e.button !== 0 || drag) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      var pr = pile.getBoundingClientRect(), r = p.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      drag = {
        p: p, id: e.pointerId, sx: e.clientX, sy: e.clientY,
        ox: parseFloat(p.dataset.dx) || 0, oy: parseFloat(p.dataset.dy) || 0,
        minX: pr.left + 40 - cx, maxX: pr.right - 40 - cx,
        minY: pr.top + 40 - cy, maxY: pr.bottom - 40 - cy,
        moved: false, tilt: 0
      };
      try { p.setPointerCapture(e.pointerId); } catch (err) {}
      p.style.zIndex = ++zTop;
      p.classList.add('is-drag');
      p.style.setProperty('--r', '0deg');
    });
    pile.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = clamp(e.clientX - drag.sx, drag.minX, drag.maxX);
      var dy = clamp(e.clientY - drag.sy, drag.minY, drag.maxY);
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      setXY(drag.p, drag.ox + dx, drag.oy + dy);
      drag.tilt += (clamp((e.movementX || 0) * 1.4, -16, 16) - drag.tilt) * 0.3;
      drag.p.style.setProperty('--r', drag.tilt.toFixed(1) + 'deg');
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = drag.p, moved = drag.moved;
      drag = null;
      p.classList.remove('is-drag');
      p.style.setProperty('--r', rand(-10, 10).toFixed(1) + 'deg');
      if (!moved && e.type === 'pointerup') openLB(p);
    };
    pile.addEventListener('pointerup', end);
    pile.addEventListener('pointercancel', end);
    pols.forEach(function (p) {
      p.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(p); }
      });
      p.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });

    var scatter = $('.scatter');
    if (scatter) scatter.addEventListener('click', function () {
      pols.forEach(function (p, i) {
        p.style.transitionDelay = (i * 0.03).toFixed(2) + 's';
        p.style.setProperty('--x', rand(0, 1).toFixed(3));
        p.style.setProperty('--y', rand(0, 1).toFixed(3));
        p.style.setProperty('--r', rand(-14, 14).toFixed(1) + 'deg');
        p.style.zIndex = 1 + Math.floor(Math.random() * pols.length);
        setXY(p, 0, 0);
      });
      setTimeout(function () { pols.forEach(function (p) { p.style.transitionDelay = ''; }); }, 1300);
    });

    if (ANIM) {
      pols.forEach(function (p) { p.classList.add('is-intro'); });
      G.from(pols, {
        y: function () { return -rand(500, 800); },
        rotation: function () { return rand(-60, 60); },
        opacity: 0, duration: 1, ease: 'back.out(1.2)', stagger: 0.07,
        scrollTrigger: { trigger: pile, start: 'top 75%', once: true },
        onComplete: function () {
          G.set(pols, { clearProps: 'transform,opacity' });
          pols.forEach(function (p) { p.classList.remove('is-intro'); });
        }
      });
    }
  })();

  /* =========================================================
     JOIN — kinetic title, bouncing CTA, confetti
     ========================================================= */
  var joinTitle = $('.join__title');
  if (joinTitle) {
    var jChars = [];
    $$('[data-split]', joinTitle).forEach(function (el) { jChars = jChars.concat(splitText(el)); });
    if (ANIM) {
      G.from(jChars, {
        yPercent: 120, opacity: 0, rotation: function () { return rand(-35, 35); },
        duration: 1.1, ease: 'elastic.out(1,0.55)', stagger: 0.035,
        scrollTrigger: { trigger: joinTitle, start: 'top 80%', once: true }
      });
      G.from('.join__title .box', { scale: 0, rotation: 20, duration: 0.9, ease: 'back.out(2)', delay: 0.3, scrollTrigger: { trigger: joinTitle, start: 'top 80%', once: true } });
    }
  }

  var mega = $('.mega');
  if (mega && ANIM && FINE) {
    var lastConf = 0;
    var COLORS = ['#ffe14d', '#ff5fa2', '#2440ff', '#ff3b30', '#fffdf7'];
    mega.addEventListener('pointerenter', function () {
      var now = Date.now();
      if (now - lastConf < 900) return;
      lastConf = now;
      var r = mega.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      for (var i = 0; i < 18; i++) {
        (function (i) {
          var s = document.createElement('i');
          s.className = 'confetti';
          s.style.background = COLORS[i % COLORS.length];
          if (i % 3 === 0) s.style.borderRadius = '50%';
          if (i % 3 === 1) { s.style.width = '8px'; s.style.height = '18px'; }
          document.body.appendChild(s);
          var a = rand(0, Math.PI * 2), v = rand(120, 260);
          var tx = x - 7 + Math.cos(a) * v, upY = y - 7 + Math.sin(a) * v * 0.6 - 90;
          G.set(s, { x: x - 7, y: y - 7, rotation: rand(0, 360) });
          G.to(s, { x: tx, rotation: '+=' + rand(-360, 360).toFixed(0), duration: 1.1, ease: 'power2.out' });
          G.to(s, { keyframes: [{ y: upY, duration: 0.38, ease: 'power2.out' }, { y: upY + 240, duration: 0.72, ease: 'power2.in' }] });
          G.to(s, { opacity: 0, duration: 0.3, delay: 0.8, onComplete: function () { s.remove(); } });
        })(i);
      }
    });
  }

  /* =========================================================
     FOOTER — variable-width kinetic wordmark
     ========================================================= */
  var wide = $('[data-wide]');
  if (wide) {
    var wChars = splitText(wide);
    if (ANIM) {
      G.from(wChars, { yPercent: 110, opacity: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.04, scrollTrigger: { trigger: wide, start: 'top 92%', once: true } });
    }
    if (ANIM && FINE) {
      var wcis = wChars.map(function (c) { return c.firstChild; });
      var wcur = wcis.map(function () { return { w: 100, g: 850 }; });
      var wmx = -1e4, wActive = false, wRun = false;
      var ft = $('.ft');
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  }
})();
