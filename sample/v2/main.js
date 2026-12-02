/* =========================================================
   K예술영재 프로젝트 — 시안 2 「먹과 빛」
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

  var html = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var anim = hasGSAP && !reduce;
  if (!anim) html.classList.remove('js');
  var lenis = null, hTween = null;

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function refresh() { if (hasGSAP) window.ScrollTrigger.refresh(); }

  /* ---------- 1. 설정값 반영 (이메일 · SNS · 링크) ---------- */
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

  /* ---------- 2. 붓 마스크 생성 (시드 고정) ---------- */
  function prng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }
  function svgURL(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function pts2d(P) { return 'M' + P.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join('L') + 'Z'; }

  // 이미지용: 0~100 영역이 최종 붓 자국, 오른쪽 가장자리가 쓸고 지나가는 붓끝
  function makeWipe(seed) {
    var r = prng(seed), P = [], v, x, y, i;
    function walk(lo, hi, step) { v += (r() - .5) * step; v = clamp(v, lo, hi); return v; }
    v = 1.6; for (x = 1; x <= 95; x += 1.5) P.push([x, walk(.4, 3.4, 1.2)]);
    v = 96.5; for (y = 2; y <= 98; y += 2) P.push([walk(94, 99.6, 2.4), y]);
    v = 98; for (x = 95; x >= 1; x -= 1.5) P.push([x, walk(96.4, 99.6, 1.2)]);
    v = 1.5; for (y = 98; y >= 2; y -= 2) P.push([walk(.2, 3, 1.1), y]);
    var s = '';
    for (i = 0; i < 20; i++) {
      var sy = 2 + r() * 96, h = .35 + r() * 1.6, w = 3 + r() * 16, sx = 93 + r() * 4;
      s += '<rect x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(2) + '" rx="' + (h / 2).toFixed(2) + '" opacity="' + (.35 + r() * .65).toFixed(2) + '"/>';
    }
    return svgURL('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" preserveAspectRatio="none"><g fill="#000"><path d="' + pts2d(P) + '"/>' + s + '</g></svg>');
  }
  // 붓 획: 털(bristle) 단위로 그려 갈필 느낌
  function makeSwash(seed) {
    var r = prng(seed), N = 26, out = '', b, i;
    var cy = function (t) { return 50 + 9 * Math.sin(t * Math.PI * 1.1 + .3) - 6 * t; };
    var hw = function (t) { return 36 * Math.min(1, t * 9 + .3) * (1 - Math.pow(t, 2.4) * .8); };
    for (b = 0; b < N; b++) {
      var vv = (b + .5) / N, edge = Math.abs(vv - .5) * 2;
      var s0 = r() * .05 + edge * edge * .07;
      var L = Math.min(.995, .6 + r() * .3 + (1 - edge) * .12);
      var th = r() < .2 ? .3 + r() * .35 : .95 + r() * .35;
      var top = [], bot = [], steps = 36;
      for (i = 0; i <= steps; i++) {
        var t = s0 + (L - s0) * i / steps, h = hw(t), c = cy(t) + (vv - .5) * 2 * h;
        var fade = 1 - Math.pow(i / steps, 5), half = (h / N) * th * fade + .05, j = (r() - .5) * .5;
        top.push([t * 400, c - half + j]); bot.push([t * 400, c + half + j]);
      }
      out += '<path d="' + pts2d(top.concat(bot.reverse())) + '" opacity="' + (.72 + r() * .28).toFixed(2) + '"/>';
    }
    return svgURL('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" preserveAspectRatio="none"><g fill="#000">' + out + '</g></svg>');
  }
  try {
    var wipes = [makeWipe(7), makeWipe(29), makeWipe(113)];
    $$('.bm').forEach(function (el, i) { var m = wipes[i % 3]; el.style.webkitMaskImage = m; el.style.maskImage = m; });
    var swashes = [makeSwash(11), makeSwash(47), makeSwash(83), makeSwash(151)];
    $$('.swash').forEach(function (el, i) { var m = swashes[i % 4]; el.style.webkitMaskImage = m; el.style.maskImage = m; });
    html.classList.add('brush-ready');
  } catch (e) { /* 마스크 없이도 콘텐츠는 그대로 보임 */ }

  /* ---------- 3. 문장 단어 분리 ---------- */
  $$('.words').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- 4. S-01 표지 — 먹 번짐 속 네 분야 사진 순환 (canvas) ---------- */
  var hero = $('.ch--hero');
  var heroInk = (function () {
    var cv = $('.hero__ink'), anchor = $('.hero__anchor'), cap = $('.hero__cap');
    if (!hero || !anchor || !cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d'); if (!ctx) return null;
    hero.classList.add('ink-ready');

    var FIELDS = [
      { img: 'hero-music', ko: '음악', en: 'Music', c: '--music' },
      { img: 'hero-dance', ko: '무용', en: 'Dance', c: '--dance' },
      { img: 'hero-trad', ko: '전통예술', en: 'Traditional Arts', c: '--trad' },
      { img: 'hero-art', ko: '미술', en: 'Visual Arts', c: '--art' }
    ];
    var done = false;
    var imgs = FIELDS.map(function (f) {
      var im = new Image();
      im.onload = function () { if (done) render(99); };
      im.src = '../shared/img/' + f.img + '.jpg';
      return im;
    });

    var rnd = prng(20), drops = [], specks = [];
    [[0, 0, 1, 0, 1.5], [-.3, .22, .6, .25, 1.3], [.32, -.24, .55, .4, 1.3], [.24, .36, .5, .55, 1.2], [-.34, -.32, .44, .7, 1.2], [.04, .52, .34, .85, 1]]
      .forEach(function (d) {
        var harm = [];
        for (var k = 2; k <= 9; k++) harm.push([k, rnd() * .09 / (k * .45), rnd() * Math.PI * 2]);
        drops.push({ x: d[0], y: d[1], s: d[2] * .72, d: d[3], du: d[4], harm: harm });
      });
    for (var i = 0; i < 18; i++) {
      var a = rnd() * Math.PI * 2, dist = (1.02 + rnd() * .5) * .8;
      specks.push({ x: Math.cos(a) * dist, y: Math.sin(a) * dist, s: .008 + rnd() * .032, d: .7 + rnd() * 1, du: .35 });
    }

    var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, cur = 0, next = -1, mix = 0;
    function measure() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var hr = hero.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      W = hr.width; H = hr.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx = ar.left - hr.left + ar.width / 2; cy = ar.top - hr.top + ar.height / 2; R = ar.width / 2;
    }
    function shape(dp, k, grow) {
      var n = 110, rad = dp.s * R * k * grow, j, th, o, rr, px, py;
      ctx.beginPath();
      for (j = 0; j <= n; j++) {
        th = j / n * Math.PI * 2; o = 0;
        for (var h = 0; h < dp.harm.length; h++) o += dp.harm[h][1] * Math.sin(dp.harm[h][0] * th + dp.harm[h][2]);
        o += .014 * Math.sin(23 * th + dp.x * 9) + .008 * Math.sin(41 * th + dp.y * 7);
        rr = rad * (1 + o);
        px = cx + dp.x * R + Math.cos(th) * rr; py = cy + dp.y * R + Math.sin(th) * rr;
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
    }
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
    function drawImg(im, alpha) {
      if (!im.complete || !im.naturalWidth || alpha <= 0) return;
      var size = R * 2.8, ir = im.naturalWidth / im.naturalHeight, w = size, h = size;
      if (ir > 1) w = size * ir; else h = size / ir;
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
      ctx.globalAlpha = 1;
    }
    function render(t) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      var ps = drops.map(function (dp) { return ease(clamp((t - dp.d) / dp.du, 0, 1)); });
      drops.forEach(function (dp, k) {
        if (!ps[k]) return;
        ctx.fillStyle = 'rgba(30,25,20,.06)'; shape(dp, 1.3, ps[k]); ctx.fill();
        ctx.fillStyle = 'rgba(30,25,20,.09)'; shape(dp, 1.13, ps[k]); ctx.fill();
      });
      ctx.fillStyle = 'rgba(22,19,15,.96)';
      drops.forEach(function (dp, k) { if (ps[k]) { shape(dp, 1, ps[k]); ctx.fill(); } });
      var ia = clamp((t - 1.1) / 1.3, 0, 1);
      if (ia > 0) {
        ctx.globalCompositeOperation = 'source-atop';
        if ('filter' in ctx) ctx.filter = 'grayscale(1) sepia(.22) contrast(1.14)';
        drawImg(imgs[cur], .64 * ia * (next >= 0 ? 1 - mix : 1));
        if (next >= 0) drawImg(imgs[next], .64 * ia * mix);
        if ('filter' in ctx) ctx.filter = 'none';
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(10,8,6,.5)';
      drops.forEach(function (dp, k) { if (ps[k]) { shape(dp, 1, ps[k]); ctx.stroke(); } });
      ctx.fillStyle = 'rgba(22,19,15,.92)';
      specks.forEach(function (sp) {
        var p = ease(clamp((t - sp.d) / sp.du, 0, 1)); if (!p) return;
        ctx.beginPath(); ctx.arc(cx + sp.x * R, cy + sp.y * R, sp.s * R * p, 0, Math.PI * 2); ctx.fill();
      });
    }
    function setCap(k) {
      if (!cap) return;
      var b = $('b', cap), s = $('span', cap);
      cap.classList.add('is-swap');
      setTimeout(function () {
        if (b) b.textContent = FIELDS[k].ko;
        if (s) s.textContent = FIELDS[k].en;
        cap.style.setProperty('--cap', 'var(' + FIELDS[k].c + ')');
        cap.classList.remove('is-swap');
      }, 500);
    }
    var inView = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(hero);
    }
    function cycle() {
      setInterval(function () {
        if (!inView || document.hidden || next >= 0) return;
        next = (cur + 1) % FIELDS.length;
        setCap(next);
        var t0 = performance.now();
        (function fade(now) {
          mix = clamp((now - t0) / 1500, 0, 1);
          render(99);
          if (mix < 1) requestAnimationFrame(fade);
          else { cur = next; next = -1; mix = 0; render(99); }
        })(t0);
      }, 5200);
    }
    function start() {
      measure();
      if (reduce) { done = true; render(99); return; }
      var t0 = null;
      (function loop(ts) {
        if (t0 === null) t0 = ts;
        var t = (ts - t0) / 1000;
        render(t);
        if (t < 2.7) requestAnimationFrame(loop);
        else { done = true; cycle(); }
      })(performance.now());
    }
    window.addEventListener('resize', debounce(function () { measure(); render(done ? 99 : 0); }, 160));
    return { start: start, remeasure: function () { measure(); if (done) render(99); } };
  })();

  /* ---------- 5. 머리 · 영역 점 · scrollspy ---------- */
  var hd = $('#hd');
  var secs = $$('[data-dot]');
  var dotsBox = $('[data-dots]');
  var dots = [];
  if (dotsBox) {
    secs.forEach(function (s) {
      var a = document.createElement('a');
      a.href = '#' + s.id;
      a.setAttribute('aria-label', s.getAttribute('data-dot'));
      a.innerHTML = '<span>' + esc(s.getAttribute('data-dot')) + '</span><i aria-hidden="true"></i>';
      dotsBox.appendChild(a); dots.push(a);
    });
  }
  var navItems = $$('.hd__nav [data-spy]');
  // 가로 고정(pin) 중인 영역은 pin-spacer 기준으로 위치를 잰다
  function box(el) {
    var p = el.parentElement;
    return (p && p.classList.contains('pin-spacer')) ? p : el;
  }
  var lastIdx = -1;
  function onScroll() {
    var mid = window.innerHeight * 0.4, idx = 0;
    for (var i = 0; i < secs.length; i++) {
      if (box(secs[i]).getBoundingClientRect().top <= mid) idx = i;
    }
    if (secs.length && idx !== lastIdx) {
      lastIdx = idx;
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === idx);
        if (k === idx) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      var g = secs[idx].getAttribute('data-group');
      navItems.forEach(function (li) { li.classList.toggle('is-on', !!g && li.getAttribute('data-spy') === g); });
    }
    if (hd) {
      var hb = hero ? hero.getBoundingClientRect().bottom : 0;
      hd.classList.toggle('is-solid', hb <= hd.offsetHeight + 1);
    }
  }
  var ticking = false;
  function requestScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  onScroll();

  /* ---------- 6. 전체 메뉴 · 앵커 이동 ---------- */
  var menu = $('#fullmenu'), menuBtn = $('.hd__menu'), menuOpen = false;
  function focusNoScroll(el) { if (!el) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  function openMenu() {
    if (!menu) return;
    menuOpen = true;
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    setTimeout(function () { focusNoScroll($('.fullmenu__close', menu)); }, 300);
  }
  function closeMenu(fromLink) {
    if (!menuOpen || !menu) return;
    menuOpen = false;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    if (!fromLink) focusNoScroll(menuBtn);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { if (menuOpen) closeMenu(); else openMenu(); });
  var menuClose = $('.fullmenu__close');
  if (menuClose) menuClose.addEventListener('click', function () { closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  function targetY(el) {
    if (el.id === 'top') return 0;
    var isSec = el.classList.contains('ch');
    var off = isSec ? 0 : (hd ? hd.offsetHeight : 64) + 16;
    return Math.max(0, box(el).getBoundingClientRect().top + window.pageYOffset - off);
  }
  function goTo(el) {
    var y = targetY(el);
    if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.length < 2) { e.preventDefault(); return; }
    var el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    closeMenu(true);
    goTo(el);
  });

  /* ---------- 7. S-02 배경 홍보영상 (소리 끔·반복) + 크게 보기 대화상자 ---------- */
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

  /* ---------- 8. S-08 소식 카드 ---------- */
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

  /* ---------- 9. 넘김 슬라이더 (모집 카드 · 소식) ---------- */
  var sliders = [];
  $$('[data-slider]').forEach(function (sb) {
    var track = $('[data-track]', sb);
    if (!track) return;
    var prev = $('[data-prev]', sb), next = $('[data-next]', sb);
    var count = $('[data-count]', sb), bar = $('[data-bar]', sb);
    function items() { return Array.prototype.slice.call(track.children); }
    function step() {
      var it = items();
      return it.length > 1 ? it[1].offsetLeft - it[0].offsetLeft : track.clientWidth;
    }
    function update() {
      var n = items().length;
      if (!n) return;
      var max = track.scrollWidth - track.clientWidth, sl = track.scrollLeft, s = step() || 1;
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
    track.setAttribute('tabindex', '0');
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    update();
    sliders.push(update);
  });
  function updateSliders() { sliders.forEach(function (u) { u(); }); }

  /* ---------- 10. S-05 모집 연도 선택 ---------- */
  var yearSel = $('[data-year-select]');
  var fileBtn = $('[data-recruit-file]'), fileLabel = $('[data-recruit-label]');
  var panes = $$('[data-year-pane]'), tba = $('[data-year-empty]');
  function setYear(y) {
    var f = CONFIG.recruitFiles ? CONFIG.recruitFiles[y] : '';
    if (fileBtn) {
      fileBtn.hidden = !f;
      if (f) { fileBtn.href = f; if (fileLabel) fileLabel.textContent = y + ' 모집요강 내려받기'; }
    }
    var found = false;
    panes.forEach(function (p) {
      var on = p.getAttribute('data-year-pane') === String(y);
      p.hidden = !on; if (on) found = true;
    });
    if (tba) { tba.hidden = found; tba.textContent = y + '년 모집요강 추후 공지'; }
    updateSliders();
    refresh();
  }
  if (yearSel) {
    yearSel.addEventListener('change', function () { setYear(yearSel.value); });
    setYear(yearSel.value);
  }

  /* ---------- 11. 함께하는 기관 — 무한 흐름 (hover 시 멈춤은 CSS) ---------- */
  var orgs = $('[data-orgs]');
  if (orgs) {
    var base = orgs.innerHTML;
    var set = base + base + base + base;
    orgs.innerHTML = set + set.replace(/<li>/g, '<li aria-hidden="true">');
    orgs.style.setProperty('--orgs-dur', '64s');
  }

  window.addEventListener('resize', debounce(function () { updateSliders(); onScroll(); }, 200));

  /* ---------- 12. 클릭 먹물 (데스크톱) ---------- */
  (function splash() {
    if (!anim || !window.matchMedia('(pointer: fine)').matches) return;
    var cv = $('.splash'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var blobs = [], running = false, last = 0, dpr = 1;
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    size(); window.addEventListener('resize', debounce(size, 150));
    window.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.pointerType !== 'mouse') return;
      if (e.target.closest && e.target.closest('a, button, input, select, label, .hd, .fullmenu, .slider, .video-dialog, .dots')) return;
      var n = 3 + Math.floor(Math.random() * 4);
      for (var i = 0; i < n; i++) {
        var main = i === 0, a = Math.random() * 6.283, d = main ? 0 : 12 + Math.random() * 36;
        blobs.push({
          x: e.clientX + Math.cos(a) * d, y: e.clientY + Math.sin(a) * d,
          r: main ? 9 + Math.random() * 9 : 1.4 + Math.random() * 4,
          t: 0, ph: Math.random() * 6.283, red: main && Math.random() < .22
        });
      }
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    });
    function tick(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      blobs = blobs.filter(function (b) { return b.t < 1.8; });
      blobs.forEach(function (b) {
        b.t += dt;
        var g = 1 - Math.pow(1 - Math.min(1, b.t / .4), 3);
        var al = b.t < 1 ? 1 : Math.max(0, 1 - (b.t - 1) / .8);
        var rr = b.r * g * (1 + b.t * .25);
        ctx.fillStyle = b.red ? 'rgba(180,38,29,' + (.85 * al) + ')' : 'rgba(22,19,15,' + (.82 * al) + ')';
        ctx.beginPath();
        for (var j = 0; j <= 36; j++) {
          var th = j / 36 * 6.283, q = rr * (1 + .12 * Math.sin(3 * th + b.ph) + .06 * Math.sin(7 * th + b.ph * 2));
          var px = b.x + Math.cos(th) * q, py = b.y + Math.sin(th) * q;
          if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.fill();
        ctx.fillStyle = 'rgba(22,19,15,' + (.07 * al) + ')';
        ctx.beginPath(); ctx.arc(b.x, b.y, rr * 1.5, 0, 6.283); ctx.fill();
      });
      if (blobs.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    }
  })();

  /* ---------- 13. GSAP 없거나 모션 줄이기 ---------- */
  if (!anim) {
    if (heroInk) heroInk.start();
    return;
  }

  /* =========================================================
     14. GSAP · ScrollTrigger · Lenis
     ========================================================= */
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: 1 }); window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenis.on('scroll', requestScroll);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; }
  }

  // ---- 표지: 먹 번짐 → 슬로건이 맺힘 → 낙관 ----
  (function heroIntro() {
    if (heroInk) heroInk.start();
    var title = $('.hero__title'), seal = $('.hero__seal'), mark = $('.hero__mark');
    var lines = $$('.hero__title .l'), fades = $$('.hero-fade');
    var disp = $('#inkDisp'), blur = $('#inkBlur');
    var o = { s: 150, b: 9 };
    var useFilter = !!(title && disp && blur);
    function apply() { disp.setAttribute('scale', o.s.toFixed(1)); blur.setAttribute('stdDeviation', o.b.toFixed(2)); }
    if (useFilter) { apply(); title.style.filter = 'url(#inkbleed)'; }
    var tl = gsap.timeline({ delay: .55 });
    if (lines.length) tl.to(lines, { opacity: 1, duration: 1.5, stagger: .3, ease: 'power2.out' }, 0);
    if (useFilter) {
      tl.to(o, {
        s: 0, b: 0, duration: 2.5, ease: 'power3.out', onUpdate: apply,
        onComplete: function () { title.style.filter = 'none'; }
      }, 0);
    }
    if (seal) {
      gsap.set(seal, { scale: 2.3, rotate: -24, transformOrigin: '50% 50%' });
      tl.to(seal, { opacity: 1, scale: 1, rotate: -6, duration: .42, ease: 'power4.in' }, 2.0);
    }
    if (mark) tl.to(mark, { x: 3, y: 2, duration: .05, yoyo: true, repeat: 3, ease: 'none' }, 2.42);
    if (fades.length) tl.to(fades, { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: 'power3.out' }, 2.2);
  })();

  // ---- 공통: 낙관 찍기 ----
  function stamp(el, stConf) {
    gsap.fromTo(el, { opacity: 0, scale: 2.2, rotate: -26 }, {
      opacity: 1, scale: 1, rotate: -6, duration: .45, ease: 'power4.in', scrollTrigger: stConf,
      onComplete: function () { gsap.fromTo(el, { scale: 1.06 }, { scale: 1, duration: .5, ease: 'elastic.out(1, .4)' }); }
    });
  }
  // 가로 트랙 안의 요소는 containerAnimation 기준으로
  function st(el, CA, extra) {
    var inH = CA && el.closest && el.closest('.hs__track');
    var base = inH ? { trigger: el, containerAnimation: CA, start: 'left 90%' } : { trigger: el, start: 'top 88%' };
    for (var k in extra) base[k] = extra[k];
    return base;
  }

  function reveals(CA) {
    $$('.rv').forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.15, ease: 'power3.out', scrollTrigger: st(el, CA) });
    });
    $$('.mask-reveal').forEach(function (el) {
      gsap.fromTo(el, { '--m': '115%' }, { '--m': '0%', duration: 1.7, ease: 'power2.inOut', scrollTrigger: st(el, CA) });
    });
    $$('.swash').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut',
        scrollTrigger: st(el.parentNode, CA)
      });
    });
    $$('.seal-stamp').forEach(function (el) { stamp(el, st(el, CA, { start: 'top 92%' })); });
    $$('.words').forEach(function (el) {
      var ws = $$('.w', el);
      if (!ws.length) return;
      gsap.to(ws, {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: true }
      });
    });
    // 추진체계 점선이 그어짐
    var sys = $('.sys');
    if (sys) gsap.from($$('.sys__dash, .sys__stem', sys), { scale: 0, transformOrigin: '0 0', duration: .9, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: sys, start: 'top 80%' } });
    // 큰 배경 숫자 시차 (세로 영역)
    $$('.chead__bg').forEach(function (el) {
      if (CA && el.closest('.hs__track')) return;
      gsap.fromTo(el, { yPercent: -10 }, {
        yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  // ---- S-06 분야별 워크숍: 데스크톱에서 가로 두루마리 ----
  function buildH() {
    var sec = $('.hs'), track = $('.hs__track'), fill = $('.rod__fill');
    if (!sec || !track) { reveals(null); return; }
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    hTween = gsap.to(track, {
      x: function () { return -dist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: sec, start: 'top top',
        end: function () { return '+=' + dist(); },
        pin: true, scrub: lenis ? true : .6,
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (self) { if (fill) fill.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')'; }
      }
    });
    var CA = hTween;
    reveals(CA);
    var bg = $('.chead__bg', track);
    if (bg) gsap.fromTo(bg, { xPercent: -18 }, {
      xPercent: 22, ease: 'none',
      scrollTrigger: { trigger: bg.parentNode, containerAnimation: CA, start: 'left right', end: 'right left', scrub: true }
    });
    $$('.pf__name b', track).forEach(function (el) {
      gsap.fromTo(el, { y: -24 }, {
        y: 24, ease: 'none',
        scrollTrigger: { trigger: el.closest('.pf'), containerAnimation: CA, start: 'left right', end: 'right left', scrub: true }
      });
    });
  }

  var mm = gsap.matchMedia();
  mm.add({
    isH: '(min-width: 1024px) and (min-height: 560px)',
    isV: '(max-width: 1023.98px), (max-height: 559.98px)'
  }, function (ctx) {
    if (ctx.conditions.isH) { html.classList.add('h-mode'); buildH(); }
    else { hTween = null; reveals(null); }
    requestAnimationFrame(function () {
      ScrollTrigger.refresh();
      if (heroInk) heroInk.remeasure();
      onScroll();
    });
    return function () { html.classList.remove('h-mode'); hTween = null; };
  });

  ScrollTrigger.addEventListener('refresh', function () { updateSliders(); onScroll(); });
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
    // 가로 두루마리에서 사진이 늦게 뜨지 않도록 첫 화면 이후 나머지를 미리 불러옴
    setTimeout(function () { $$('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; }); }, 600);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
