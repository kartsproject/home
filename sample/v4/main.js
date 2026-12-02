/* =========================================================
   K예술영재 프로젝트 — 시안 4 · AURORA BENTO
   - 해마다 바뀌는 값은 아래 CONFIG / NEWS 에서만 수정하세요.
   - 모든 라이브러리(GSAP · Lenis)는 선택 사항입니다.
     CDN 이 실패해도 콘텐츠는 그대로 보입니다.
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

  /* ---------- helpers ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var link = function (url) { return url ? url : '#'; };
  var ext = function (a) { if (a.getAttribute('href') !== '#') { a.target = '_blank'; a.rel = 'noopener noreferrer'; } };
  var root = document.documentElement;
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HAS_IO = 'IntersectionObserver' in window;
  var CAN_ANIMATE = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
  var FIELDS = ['music', 'dance', 'trad', 'art'];
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('[v4]', e); } }

  /* =========================================================
     AURORA — WebGL liquid gradient (CSS blobs fallback)
     ========================================================= */
  var Aurora = (function () {
    var wrap = $('.aurora');
    var cv = $('.aurora__gl');
    var PAL = {
      base:  ['#fbb24a', '#f9739c', '#f5845f', '#8a8afc'],
      music: ['#f8b03c', '#ffd27a', '#fb8f5e', '#f5c35c'],
      dance: ['#f7628f', '#ffa0c0', '#cf74f2', '#fb86ab'],
      trad:  ['#ef6145', '#ff9a70', '#f6ad3e', '#e5506a'],
      art:   ['#7676fa', '#a3a4ff', '#5ccbe6', '#ac86fb']
    };
    function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
    function pal(k) { return PAL[k].map(rgb); }

    var gl = null, uR, uT, uC = [], raf = 0, visible = true, t0 = performance.now(), last = 0;
    var cur = pal('base'), tgt = pal('base'), key = 'base';

    var api = {
      set: function (name) {
        var k = PAL[name] ? name : 'base';
        if (k === key) return;
        key = k;
        if (wrap) wrap.setAttribute('data-field', k === 'base' ? '' : k);
        tgt = pal(k);
        if (gl && REDUCE) { cur = pal(k); draw(performance.now()); }
      }
    };
    if (!wrap || !cv) return api;

    try {
      gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' }) ||
           cv.getContext('experimental-webgl');
    } catch (e) { gl = null; }
    if (!gl) return api;

    var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
    var FS = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH',
      'precision highp float;',
      '#else',
      'precision mediump float;',
      '#endif',
      'uniform vec2 uR; uniform float uT;',
      'uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;',
      'float hash(vec2 p){ p = fract(p*vec2(0.1031,0.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }',
      'float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x), u.y); }',
      'float fbm(vec2 p){ float v=0.0; float a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v; }',
      'float blob(vec2 p, vec2 c, float r){ vec2 d=p-c; return exp(-dot(d,d)/(r*r)); }',
      'void main(){',
      '  vec2 uv = gl_FragCoord.xy/uR;',
      '  float asp = uR.x/uR.y;',
      '  vec2 p = vec2(uv.x*asp, uv.y);',
      '  float t = uT*0.07;',
      '  vec2 q = vec2(fbm(p*1.4+vec2(t,-t*0.7)), fbm(p*1.4+vec2(-t*0.8,t)+7.3));',
      '  p += (q-0.5)*0.6;',
      '  vec2 c0 = vec2(asp*(0.16+0.14*sin(t*1.3)), 0.84+0.10*cos(t*1.1));',
      '  vec2 c1 = vec2(asp*(0.86+0.10*cos(t*1.2+1.0)), 0.78+0.14*sin(t*0.9));',
      '  vec2 c2 = vec2(asp*(0.66+0.18*sin(t*0.8+2.0)), 0.14+0.12*cos(t*1.4));',
      '  vec2 c3 = vec2(asp*(0.22+0.16*cos(t*0.95+3.0)), 0.26+0.12*sin(t*1.2));',
      '  float r = 0.34 + 0.12*min(asp, 2.0);',
      '  vec3 base = vec3(0.957,0.957,0.969);',
      '  vec3 col = base;',
      '  col = mix(col, uC0, 0.88*blob(p,c0,r));',
      '  col = mix(col, uC1, 0.82*blob(p,c1,r*0.95));',
      '  col = mix(col, uC2, 0.82*blob(p,c2,r*1.05));',
      '  col = mix(col, uC3, 0.78*blob(p,c3,r));',
      '  float band = smoothstep(0.38, 0.68, fbm(p*2.2 - t*0.6));',
      '  col = mix(col, vec3(1.0), band*0.22);',
      '  col = mix(col, base, 0.2);',
      '  col += (hash(gl_FragCoord.xy + fract(uT)*61.0) - 0.5) * 0.02;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (window.console) console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { gl = null; return api; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return api; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uR = gl.getUniformLocation(prog, 'uR');
    uT = gl.getUniformLocation(prog, 'uT');
    for (var i = 0; i < 4; i++) uC[i] = gl.getUniformLocation(prog, 'uC' + i);

    function draw(now) {
      if (!gl) return;
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, REDUCE ? 14.0 : ((now - t0) / 1000) % 3000);
      for (var k = 0; k < 4; k++) gl.uniform3fv(uC[k], cur[k]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function resize() {
      if (!gl) return;
      var s = window.innerWidth < 760 ? 0.28 : 0.34;
      var w = Math.max(2, Math.round(window.innerWidth * s));
      var h = Math.max(2, Math.round(window.innerHeight * s));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w; cv.height = h;
        gl.viewport(0, 0, w, h);
        draw(performance.now());
      }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible || !gl || now - last < 30) return;
      last = now;
      for (var a = 0; a < 4; a++) for (var b = 0; b < 3; b++) cur[a][b] += (tgt[a][b] - cur[a][b]) * 0.05;
      draw(now);
    }

    cv.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); cancelAnimationFrame(raf); gl = null; wrap.classList.remove('is-gl');
    });
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; });
    window.addEventListener('resize', resize, { passive: true });

    cv.width = 0;
    resize();
    draw(performance.now());
    wrap.classList.add('is-gl');
    if (!REDUCE) raf = requestAnimationFrame(loop);
    return api;
  })();

  /* =========================================================
     SMOOTH SCROLL (Lenis, optional) + GSAP wiring
     ========================================================= */
  var HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  if (HAS_GSAP) safe(function () { window.gsap.registerPlugin(window.ScrollTrigger); });

  var lenis = null;
  if (!REDUCE && typeof window.Lenis === 'function') {
    safe(function () {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true }); window.__lenis = lenis;
      if (HAS_GSAP) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        var lr = function (t) { lenis.raf(t); requestAnimationFrame(lr); };
        requestAnimationFrame(lr);
      }
    });
  }
  var nav = $('[data-header]');
  var navPill = nav ? $('.nav__pill', nav) : null;
  function navOffset() { return navPill ? navPill.getBoundingClientRect().bottom + 8 : 0; }
  function scrollToTarget(el) {
    var top = el.id === 'top';
    var off = top ? 0 : navOffset();
    if (lenis) { lenis.scrollTo(top ? 0 : el, { offset: -off, duration: 1.4 }); return; }
    var y = top ? 0 : el.getBoundingClientRect().top + window.pageYOffset - off;
    window.scrollTo({ top: y, behavior: REDUCE ? 'auto' : 'smooth' });
  }

  /* =========================================================
     TOAST
     ========================================================= */
  var toastEl = $('.toast'), toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  /* =========================================================
     CONFIG → DOM (SNS · mail · links)
     ========================================================= */
  var SNS = [
    ['youtube', '유튜브', '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" style="fill:currentColor;stroke:none"/>'],
    ['instagram', '인스타그램', '<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" style="fill:currentColor;stroke:none"/>'],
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

  /* =========================================================
     FULL MENU
     ========================================================= */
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
    document.documentElement.style.overflow = open ? 'hidden' : '';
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

  /* in-page anchors */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || e.defaultPrevented) return;
    var href = a.getAttribute('href') || '';
    if (href === '#') { e.preventDefault(); toast('준비 중입니다'); return; }
    if (href.charAt(0) !== '#') return;
    var el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(el);
  });

  /* =========================================================
     REVEAL
     ========================================================= */
  $$('[data-stagger]').forEach(function (g) {
    var n = 0;
    Array.prototype.forEach.call(g.children, function (c) { if (c.classList.contains('rv')) c.style.setProperty('--d', n++); });
  });
  var rvEls = $$('.rv');
  if (REDUCE || !HAS_IO) {
    rvEls.forEach(function (el) { el.classList.add('in', 'done'); });
  } else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        rio.unobserve(el);
        var d = parseFloat(el.style.getPropertyValue('--d')) || 0;
        setTimeout(function () { el.classList.add('done'); }, 1300 + d * 70);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rvEls.forEach(function (el) { rio.observe(el); });
  }

  /* =========================================================
     AURORA CONTEXT (hero rotation / programs tab)
     ========================================================= */
  var heroVis = true, progVis = false, heroField = 'music', curField = 'music';
  function updateAurora() { Aurora.set(progVis ? curField : (heroVis ? heroField : null)); }

  /* =========================================================
     HERO — 4-field photo rotation
     ========================================================= */
  var hero = $('#top');
  var slides = $$('[data-slide]');
  var slideLabel = $('[data-slide-label]');
  var bars = $$('[data-slide-go]');
  var hi = 0, hTimer = 0, HDUR = 4800;
  function heroGo(i) {
    if (!slides.length) return;
    hi = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === hi); });
    bars.forEach(function (b, k) {
      b.classList.toggle('is-done', k < hi);
      b.classList.remove('is-on');
      b.setAttribute('aria-pressed', k === hi ? 'true' : 'false');
    });
    if (bars[hi]) {
      void bars[hi].offsetWidth;
      bars[hi].style.setProperty('--dur', HDUR + 'ms');
      bars[hi].classList.add('is-on');
    }
    if (slideLabel) slideLabel.textContent = slides[hi].getAttribute('data-label') || '';
    heroField = slides[hi].getAttribute('data-f') || 'music';
    updateAurora();
    clearTimeout(hTimer);
    if (heroVis && !document.hidden) hTimer = setTimeout(function () { heroGo(hi + 1); }, HDUR);
  }
  bars.forEach(function (b) {
    b.addEventListener('click', function () { heroGo(parseInt(b.getAttribute('data-slide-go'), 10) || 0); });
  });
  document.addEventListener('visibilitychange', function () {
    clearTimeout(hTimer);
    if (!document.hidden && heroVis) heroGo(hi);
  });
  heroGo(0);

  /* =========================================================
     S-02 INTRO — 배경 홍보영상 + 크게 보기 대화상자
     ========================================================= */
  safe(function () {
    var intro = $('#intro');
    if (!intro) return;
    var media = $('[data-intro-media]', intro);
    var openBtn = $('[data-video-open]', intro);
    var vid = String(CONFIG.video || '').trim();
    var YT = 'https://www.youtube-nocookie.com/embed/';
    if (!vid) { if (openBtn) openBtn.hidden = true; return; }
    var enc = encodeURIComponent(vid);
    var bg = null, inView = false, dlg = null, prevOverflow = '';

    function cmd(frame, fn) {
      if (!frame || !frame.contentWindow) return;
      try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), '*'); } catch (e) {}
    }
    function makeBg() {
      if (bg || !media) return;
      bg = document.createElement('iframe');
      bg.className = 'intro__yt';
      bg.src = YT + enc + '?autoplay=1&mute=1&loop=1&playlist=' + enc + '&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1';
      bg.title = 'K예술영재 프로젝트 홍보영상 (배경)';
      bg.allow = 'autoplay; encrypted-media; picture-in-picture';
      bg.setAttribute('aria-hidden', 'true');
      bg.setAttribute('tabindex', '-1');
      bg.addEventListener('load', function () {
        setTimeout(function () { if (bg) bg.classList.add('is-on'); }, 1000);
        if (!inView || dlg) cmd(bg, 'pauseVideo');
      });
      media.appendChild(bg);
    }

    if (!REDUCE && media) {
      if (HAS_IO) {
        new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (e) { if (e.isIntersecting) { makeBg(); obs.disconnect(); } });
        }, { rootMargin: '100% 0px 100% 0px' }).observe(intro);
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            inView = e.isIntersecting;
            if (!dlg) cmd(bg, inView ? 'playVideo' : 'pauseVideo');
          });
        }).observe(intro);
      } else { inView = true; makeBg(); }
    }

    function closeDlg() {
      if (!dlg) return;
      document.removeEventListener('keydown', onKey);
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
      dlg = null;
      root.style.overflow = prevOverflow;
      if (lenis) lenis.start();
      if (inView) cmd(bg, 'playVideo');
      if (openBtn) openBtn.focus({ preventScroll: true });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); closeDlg(); }
    }
    function openDlg() {
      if (dlg) return;
      dlg = document.createElement('div');
      dlg.className = 'video-dialog';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-label', 'K예술영재 프로젝트 홍보영상');
      dlg.innerHTML = '<div class="video-dialog__box"><div class="video-dialog__frame"></div>' +
        '<button type="button" class="video-dialog__x" aria-label="영상 닫기"><span aria-hidden="true">×</span></button></div>';
      var f = document.createElement('iframe');
      f.src = YT + enc + '?autoplay=1&rel=0&playsinline=1';
      f.title = 'K예술영재 프로젝트 홍보영상';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      $('.video-dialog__frame', dlg).appendChild(f);
      $('.video-dialog__x', dlg).addEventListener('click', closeDlg);
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
      document.body.appendChild(dlg);
      document.addEventListener('keydown', onKey);
      prevOverflow = root.style.overflow;
      root.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      cmd(bg, 'pauseVideo');
      $('.video-dialog__x', dlg).focus({ preventScroll: true });
    }
    if (openBtn) openBtn.addEventListener('click', openDlg);
  });

  /* =========================================================
     NEWS CARDS
     ========================================================= */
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

  /* =========================================================
     SLIDERS (recruit cards · news)
     ========================================================= */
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
      if (mode === 'cards') {
        active = clamp(active, 0, n - 1);
        c.forEach(function (x, k) { x.classList.toggle('is-active', k === active); });
        if (count) count.textContent = pad(active + 1) + ' / ' + pad(n);
        if (barI) barI.style.width = ((active + 1) / n * 100).toFixed(2) + '%';
        if (prev) prev.disabled = active <= 0;
        if (next) next.disabled = active >= n - 1;
      } else {
        var sl = track.scrollLeft, mx = maxS();
        if (prev) prev.disabled = sl <= 2;
        if (next) next.disabled = sl >= mx - 2;
      }
    }
    function go(dir) {
      var mx = maxS();
      if (mode === 'cards') {
        active = clamp(active + dir, 0, cards().length - 1);
        lock = Date.now() + 700;
        track.scrollTo({ left: Math.min(active * step(), mx), behavior: REDUCE ? 'auto' : 'smooth' });
        render();
      } else {
        track.scrollTo({ left: clamp(track.scrollLeft + dir * step(), 0, mx), behavior: REDUCE ? 'auto' : 'smooth' });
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

  /* =========================================================
     RECRUIT YEAR
     ========================================================= */
  var ysel = $('[data-year]');
  var yfile = $('[data-recruit-file]');
  var ybody = $('[data-recruit-body]');
  var yempty = $('[data-recruit-empty]');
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
    if (ybody) ybody.hidden = !has;
    if (yempty) {
      yempty.hidden = has;
      yempty.textContent = y + '년 모집요강 추후 공지';
      if (!has && CAN_ANIMATE && !REDUCE) yempty.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    if (has) renderSliders();
    if (HAS_GSAP) safe(function () { window.ScrollTrigger.refresh(); });
    reqScroll();
  }

  /* =========================================================
     PROGRAMS — field tabs (segmented control + bento morph)
     ========================================================= */
  var psec = $('#programs');
  var seg = $('.seg');
  var tabs = seg ? $$('button[data-field]', seg) : [];
  var segInd = $('.seg__ind');
  var panels = {};
  $$('.wpanel').forEach(function (p) { panels[p.getAttribute('data-field')] = p; });

  function moveSeg() {
    var t = null;
    tabs.forEach(function (b) { if (b.getAttribute('data-field') === curField) t = b; });
    if (!t || !segInd) return;
    segInd.style.left = t.offsetLeft + 'px';
    segInd.style.width = t.offsetWidth + 'px';
  }
  function morphIn(p) {
    if (REDUCE || !CAN_ANIMATE || !p) return;
    Array.prototype.forEach.call(p.children, function (t, i) {
      t.animate([{ opacity: 0, transform: 'translateY(18px) scale(.96)' }, { opacity: 1, transform: 'none' }],
        { duration: 700, delay: i * 55, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      var img = $('img', t);
      if (img) img.animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 1100, delay: i * 55, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }
  function switchField(next) {
    if (next === curField || !panels[next]) return;
    if (panels[curField]) panels[curField].classList.remove('is-on');
    panels[next].classList.add('is-on');
    curField = next;
    if (psec) psec.setAttribute('data-field', next);
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-field') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    moveSeg();
    updateAurora();
    morphIn(panels[next]);
    if (HAS_GSAP) safe(function () { window.ScrollTrigger.refresh(); });
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () { switchField(b.getAttribute('data-field')); });
  });
  if (seg) seg.addEventListener('keydown', function (e) {
    var i = FIELDS.indexOf(curField), n = null;
    if (e.key === 'ArrowRight') n = FIELDS[(i + 1) % 4];
    else if (e.key === 'ArrowLeft') n = FIELDS[(i + 3) % 4];
    else if (e.key === 'Home') n = FIELDS[0];
    else if (e.key === 'End') n = FIELDS[3];
    if (!n) return;
    e.preventDefault();
    switchField(n);
    tabs.forEach(function (b) { if (b.getAttribute('data-field') === n) b.focus(); });
  });

  /* =========================================================
     VISIBILITY OBSERVERS (hero pause · aurora context)
     ========================================================= */
  if (HAS_IO) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === hero) {
          var was = heroVis;
          heroVis = en.isIntersecting;
          if (heroVis && !was) heroGo(hi);
          if (!heroVis) clearTimeout(hTimer);
        } else if (en.target === psec) {
          progVis = en.isIntersecting;
        }
      });
      updateAurora();
    }, { rootMargin: '-40% 0px -40% 0px' });
    if (hero) vio.observe(hero);
    if (psec) vio.observe(psec);
  }

  /* =========================================================
     SCROLL — header solid · scrollspy · dots
     ========================================================= */
  var SPY = [['top', ''], ['intro', 'about'], ['about', 'about'], ['method', 'about'], ['recruit', 'recruit'], ['programs', 'programs'], ['mentoring', 'programs'], ['news', 'news']];
  var spySecs = SPY.map(function (p) { return { id: p[0], g: p[1], el: document.getElementById(p[0]) }; }).filter(function (s) { return !!s.el; });
  var gnbItems = $$('[data-spy]');
  var dots = $$('[data-dot]');
  var lastSpy = null, ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) {
      var th = hero ? Math.max(40, hero.offsetHeight - 90) : 40;
      nav.classList.toggle('is-solid', y > th);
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
  function reqScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', reqScroll, { passive: true });
  onScroll();

  if (ysel) {
    ysel.addEventListener('change', function () { setYear(ysel.value); });
    setYear(ysel.value);
  }

  /* =========================================================
     POINTER FX — spotlight · tilt · magnetic
     ========================================================= */
  if (FINE) {
    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      el.addEventListener('pointerenter', function () { el.classList.add('is-hover'); });
      el.addEventListener('pointerleave', function () { el.classList.remove('is-hover'); });
    });
  }
  if (FINE && !REDUCE) {
    $$('.tilt').forEach(function (el) {
      var rx = 0, ry = 0, s = 1, tx = 0, ty = 0, ts = 1, raf = 0;
      function tick() {
        rx += (tx - rx) * 0.12; ry += (ty - ry) * 0.12; s += (ts - s) * 0.12;
        if (Math.abs(tx - rx) < 0.01 && Math.abs(ty - ry) < 0.01 && Math.abs(ts - s) < 0.0005) {
          rx = tx; ry = ty; s = ts; raf = 0;
          el.style.transform = (tx === 0 && ty === 0 && ts === 1) ? '' :
            'perspective(1000px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(' + s + ')';
          return;
        }
        el.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) scale(' + s.toFixed(4) + ')';
        raf = requestAnimationFrame(tick);
      }
      function kick() { if (!raf) raf = requestAnimationFrame(tick); }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        var amp = Math.max(2, 8 - r.width / 150);
        ty = px * amp; tx = -py * amp; ts = 1.012;
        kick();
      });
      el.addEventListener('pointerleave', function () { tx = 0; ty = 0; ts = 1; kick(); });
    });
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + (x * 0.22).toFixed(2) + 'px,' + (y * 0.32).toFixed(2) + 'px)';
        el.style.setProperty('--bx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--by', (e.clientY - r.top) + 'px');
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* =========================================================
     GSAP EXTRAS (optional)
     ========================================================= */
  function splitWords(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        n.classList.add('w');
      }
    });
  }
  if (HAS_GSAP && !REDUCE) safe(function () {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    var st = $('[data-words]');
    if (st) {
      splitWords(st);
      var words = $$('.w', st);
      if (words.length) gsap.fromTo(words, { opacity: 0.16 }, {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: st, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 }
      });
    }
    var hb = $('.hero__body');
    if (hero && hb) gsap.to(hb, {
      yPercent: -14, opacity: 0.3, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    var hs = $('.hero__slides');
    if (hero && hs) gsap.to(hs, {
      yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    var fw = $('[data-footword]');
    if (fw) {
      gsap.fromTo(fw, { clipPath: 'inset(0 0 100% 0)', y: 60 }, {
        clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: fw, start: 'top 95%' }
      });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  });

  /* =========================================================
     LAYOUT SYNC (fonts · resize)
     ========================================================= */
  function sync() { moveSeg(); renderSliders(); reqScroll(); }
  sync();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  window.addEventListener('load', sync);
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(sync, 120); }, { passive: true });
})();
