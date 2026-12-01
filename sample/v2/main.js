/* =========================================================
   K예술영재 프로젝트 — 시안 2 「먹과 빛 · 두루마리」 (간결판)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 해마다 바뀔 수 있는 값은 여기만 수정 ---------- */
  var CONFIG = {
    email: 'kgifted2026@naver.com',
    links: { notice: '' },
    sns: {
      YouTube: 'https://www.youtube.com/',
      Instagram: 'https://www.instagram.com/',
      Threads: 'https://www.threads.net/',
      TikTok: 'https://www.tiktok.com/'
    }
  };

  var html = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var anim = hasGSAP && !reduce;
  if (!anim) html.classList.remove('js');

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  /* ---------- 1. 설정값 반영 ---------- */
  $$('[data-mail]').forEach(function (a) {
    if (!CONFIG.email) return;
    a.href = 'mailto:' + CONFIG.email;
    if (a.hasAttribute('data-mail-text')) a.textContent = CONFIG.email;
  });
  $$('[data-link]').forEach(function (a) {
    var u = CONFIG.links[a.getAttribute('data-link')];
    if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-sns]').forEach(function (box) {
    Object.keys(CONFIG.sns).forEach(function (k) {
      if (!CONFIG.sns[k]) return;
      var a = document.createElement('a');
      a.href = CONFIG.sns[k]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = k;
      box.appendChild(a);
    });
  });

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

  // 분야 색 붓 획: 털(bristle) 단위로 그려 갈필 느낌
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

  /* ---------- 4. 히어로 — 먹 번짐 속 네 분야 사진 (canvas) ---------- */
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

  /* ---------- 5. 내비게이션 · 축(rod) ---------- */
  var chapters = $$('.ch');
  var track = $('.track');
  var rod = $('.rod'), rodLine = $('.rod__line'), rodFill = $('.rod__fill');
  var navLinks = $$('[data-ch]');
  var marks = [], positions = [], active = -1;
  var lenis = null, hTween = null;

  if (rod && rodLine) {
    chapters.forEach(function (ch) {
      var name = ch.getAttribute('data-name') || '';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rod__mk';
      b.setAttribute('aria-label', name + ' 섹션으로 이동');
      var sp = document.createElement('span'); sp.textContent = name;
      b.appendChild(sp);
      b.addEventListener('click', function () { goTo(ch); });
      rodLine.appendChild(b); marks.push(b);
    });
    rod.classList.add('is-ready');
  }

  function maxScroll() { return Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function targetY(el) {
    if (hTween && hTween.scrollTrigger && track) {
      var trig = hTween.scrollTrigger;
      var left = el.getBoundingClientRect().left - track.getBoundingClientRect().left;
      if (!el.classList.contains('ch')) left -= window.innerWidth * .06;
      return trig.start + clamp(left, 0, trig.end - trig.start);
    }
    var hd = el.classList.contains('ch') ? 0 : 80;
    return Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - hd);
  }
  function goTo(el) {
    var y = targetY(el);
    if (lenis) lenis.scrollTo(y, { duration: 1.8, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function layoutRod() {
    var m = maxScroll();
    positions = chapters.map(function (ch) { return clamp(targetY(ch) / m, 0, 1); });
    marks.forEach(function (b, i) { b.style.left = (positions[i] * 100) + '%'; });
    active = -1; updateRod();
  }
  function updateRod() {
    var p = clamp(window.pageYOffset / maxScroll(), 0, 1);
    if (rodFill) rodFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var a = 0;
    positions.forEach(function (q, i) { if (p >= q - .006) a = i; });
    if (a !== active) {
      active = a;
      marks.forEach(function (b, i) { b.classList.toggle('is-on', i === a); });
      navLinks.forEach(function (l) { l.classList.toggle('is-on', +l.getAttribute('data-ch') === a); });
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; updateRod(); });
  }, { passive: true });
  window.addEventListener('resize', debounce(layoutRod, 200));

  // 모바일 메뉴 · 앵커 링크
  var mnav = $('#mnav'), menuBtn = $('.hd__menu');
  function closeMenu() {
    if (!mnav || mnav.hidden) return;
    mnav.hidden = true;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
  }
  if (menuBtn && mnav) menuBtn.addEventListener('click', function () {
    var open = mnav.hidden;
    mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    goTo(el);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeLb(); } });

  /* ---------- 6. 갤러리 라이트박스 ---------- */
  var lb = $('.lb'), lbImg = $('.lb img'), lbCap = $('.lb figcaption'), lbClose = $('.lb__close');
  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.hidden = true; if (lenis) lenis.start();
  }
  if (lb && lbImg) {
    $$('.gi').forEach(function (f) {
      var img = $('img', f), cap = $('figcaption', f);
      if (!img) return;
      f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button');
      f.setAttribute('aria-label', (img.alt || '사진') + ' 크게 보기');
      function open() {
        lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
        if (lbCap) lbCap.textContent = (cap ? cap.textContent + ' — ' : '') + img.alt;
        lb.hidden = false; if (lenis) lenis.stop();
        if (lbClose) lbClose.focus();
      }
      f.addEventListener('click', open);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || (e.target.closest && e.target.closest('.lb__close'))) closeLb(); });
  }

  /* ---------- 7. 클릭 먹물 (데스크톱) ---------- */
  (function splash() {
    if (!anim || !window.matchMedia('(pointer: fine)').matches) return;
    var cv = $('.splash'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var blobs = [], running = false, last = 0, dpr = 1;
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    size(); window.addEventListener('resize', debounce(size, 150));
    window.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.pointerType !== 'mouse') return;
      if (e.target.closest && e.target.closest('a, button, input, textarea, .lb, .gi, .rod')) return;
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

  /* ---------- 8. GSAP 없거나 모션 줄이기 ---------- */
  if (!anim) {
    if (heroInk) heroInk.start();
    layoutRod();
    window.addEventListener('load', layoutRod);
    return;
  }

  /* =========================================================
     9. GSAP · ScrollTrigger · Lenis
     ========================================================= */
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; }
  }

  // ---- 히어로: 먹 번짐 → 제목이 맺힘 → 낙관 ----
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

  function st(el, CA, extra) {
    var base = CA ? { trigger: el, containerAnimation: CA, start: 'left 88%' } : { trigger: el, start: 'top 88%' };
    for (var k in extra) base[k] = extra[k];
    return base;
  }
  function isShown(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }

  function reveals(CA) {
    $$('.rv').forEach(function (el) {
      gsap.to(el, { opacity: 1, x: 0, y: 0, duration: 1.15, ease: 'power3.out', scrollTrigger: st(el, CA) });
    });
    $$('.mask-reveal').forEach(function (el) {
      gsap.fromTo(el, { '--m': '115%' }, { '--m': '0%', duration: 1.7, ease: 'power2.inOut', scrollTrigger: st(el, CA) });
    });
    $$('.swash').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut',
        scrollTrigger: st(el.parentNode, CA, CA ? { start: 'left 70%' } : { start: 'top 75%' })
      });
    });
    $$('.seal-stamp').forEach(function (el) { stamp(el, st(el, CA, CA ? { start: 'left 80%' } : { start: 'top 85%' })); });
    $$('.draw-once').forEach(function (svg) {
      var parts = $$('path, circle', svg);
      if (!parts.length) return;
      gsap.to(parts, {
        strokeDashoffset: 0, duration: 1.9, stagger: .12, ease: 'power2.inOut',
        scrollTrigger: st(svg, CA, CA ? { start: 'left 85%' } : {})
      });
    });
    $$('.draw-scrub').forEach(function (svg) {
      var parts = $$('.dp', svg);
      if (!parts.length || !isShown(svg)) return;
      gsap.to(parts, {
        strokeDashoffset: 0, ease: 'none', stagger: .08,
        scrollTrigger: CA
          ? { trigger: svg, containerAnimation: CA, start: 'left 92%', end: 'right 75%', scrub: true }
          : { trigger: svg, start: 'top 95%', end: 'bottom 60%', scrub: true }
      });
    });
    var sun = $('.mtn__sun'), three = $('.vision__three'), mtn = $('.mtn');
    if (sun && (CA ? three : mtn)) gsap.fromTo(sun, { scale: 0, opacity: 0 }, {
      scale: 1, opacity: .9, duration: 1.4, ease: 'back.out(1.6)',
      scrollTrigger: CA ? { trigger: three, containerAnimation: CA, start: 'left 60%' } : { trigger: mtn, start: 'top 95%' }
    });
    $$('.words').forEach(function (el) {
      var ws = $$('.w', el);
      if (!ws.length) return;
      gsap.to(ws, {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: CA
          ? { trigger: el, containerAnimation: CA, start: 'left 88%', end: 'right 45%', scrub: true }
          : { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true }
      });
    });
    $$('.st__dot').forEach(function (el) {
      gsap.fromTo(el, { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(3)', scrollTrigger: st(el, CA, CA ? { start: 'left 80%' } : {}) });
    });
  }

  function buildH() {
    var scroller = $('.scroll');
    if (!scroller || !track) { buildV(); return; }
    var dist = function () { return Math.max(0, track.offsetWidth - window.innerWidth); };
    hTween = gsap.to(track, {
      x: function () { return -dist(); },
      ease: 'none',
      scrollTrigger: {
        trigger: scroller, start: 'top top',
        end: function () { return '+=' + dist(); },
        pin: true, scrub: lenis ? true : .6,
        invalidateOnRefresh: true, anticipatePin: 1
      }
    });
    var CA = hTween;
    reveals(CA);

    // 큰 배경 숫자 · 사진 시차
    $$('.chead__bg').forEach(function (el) {
      gsap.fromTo(el, { xPercent: -18 }, {
        xPercent: 22, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, containerAnimation: CA, start: 'left right', end: 'right left', scrub: true }
      });
    });
    $$('.par img').forEach(function (img) {
      gsap.fromTo(img, { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img.parentNode, containerAnimation: CA, start: 'left right', end: 'right left', scrub: true }
      });
    });
    $$('.field__name').forEach(function (el) {
      var f = el.closest('.field');
      if (!f) return;
      gsap.fromTo(el, { y: -30 }, {
        y: 30, ease: 'none',
        scrollTrigger: { trigger: f, containerAnimation: CA, start: 'left right', end: 'right left', scrub: true }
      });
    });
    // 병풍 펼치기
    var bps = $$('.bp'), byeong = $('.byeong');
    if (bps.length && byeong) {
      gsap.fromTo(bps, {
        rotateY: function (i) { return i % 2 ? -78 : 78; }, opacity: .35
      }, {
        rotateY: function (i) { return i % 2 ? -9 : 9; }, opacity: 1, ease: 'power1.out', stagger: .05,
        scrollTrigger: { trigger: byeong, containerAnimation: CA, start: 'left 98%', end: 'left 40%', scrub: true }
      });
    }
    // 히어로 제목은 스크롤 시 살짝 물러남
    var mark = $('.hero__mark');
    if (mark && hero) gsap.to(mark, {
      xPercent: 30, ease: 'none',
      scrollTrigger: { trigger: hero, containerAnimation: CA, start: 'left left', end: 'right left', scrub: true }
    });
  }

  function buildV() {
    hTween = null;
    reveals(null);
    var vline = $('.jr__vline'), jr = $('.jr');
    if (vline && jr) gsap.fromTo(vline, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: jr, start: 'top 75%', end: 'bottom 75%', scrub: true }
    });
    $$('.chead__bg').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -10 }, {
        yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  var mm = gsap.matchMedia();
  mm.add({
    isH: '(min-width: 1024px) and (min-height: 560px)',
    isV: '(max-width: 1023.98px), (max-height: 559.98px)'
  }, function (ctx) {
    if (ctx.conditions.isH) { html.classList.add('h-mode'); buildH(); }
    else { buildV(); }
    requestAnimationFrame(function () {
      ScrollTrigger.refresh();
      if (heroInk) heroInk.remeasure();
    });
    return function () { html.classList.remove('h-mode'); hTween = null; };
  });

  ScrollTrigger.addEventListener('refresh', layoutRod);
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
    // 가로 두루마리에서 사진이 늦게 뜨지 않도록 첫 화면 이후 나머지를 미리 불러옴
    setTimeout(function () { $$('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; }); }, 600);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  layoutRod();
})();
