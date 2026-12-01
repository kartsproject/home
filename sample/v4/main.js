/* =========================================================
   K예술영재 프로젝트 — 시안 4 · AURORA BENTO
   - 해마다 바뀌는 값은 아래 CONFIG 에서만 수정하세요.
   - 모든 라이브러리(GSAP · Lenis)는 선택 사항입니다.
     CDN 이 실패해도 콘텐츠는 그대로 보입니다.
   ========================================================= */
(function () {
  'use strict';

  var CONFIG = {
    email: 'kgifted2026@naver.com',
    links: {
      notice: '',   // 모집 공고 / 공지사항 URL (비워 두면 #join)
      press: '',    // 언론홍보 URL
      youtube: 'https://www.youtube.com/'
    }
  };

  /* ---------- helpers ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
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
      if (!visible || now - last < 30) return;
      last = now;
      for (var a = 0; a < 4; a++) for (var b = 0; b < 3; b++) cur[a][b] += (tgt[a][b] - cur[a][b]) * 0.05;
      draw(now);
    }

    cv.addEventListener('webglcontextlost', function (e) {
      e.preventDefault(); cancelAnimationFrame(raf); gl = null; wrap.classList.remove('is-gl');
    });
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; });
    window.addEventListener('resize', resize, { passive: true });

    cv.width = 0; // force first resize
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
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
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

  function scrollToTarget(el) {
    if (lenis) { lenis.scrollTo(el === 0 ? 0 : el, { duration: 1.4 }); return; }
    if (el === 0) { window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); return; }
    el.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' });
  }

  /* =========================================================
     NAV
     ========================================================= */
  var nav = $('[data-nav]');
  var burger = $('.nav__burger');
  var progress = $('.nav__progress');
  var linkWrap = $('.nav__links');
  var navLinks = $$('.nav__links a');
  var navInd = $('.nav__ind');
  var activeLink = null;

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', '메뉴 열기'); }
  }
  if (burger) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  document.addEventListener('click', function (e) {
    if (nav && nav.classList.contains('is-open') && !nav.contains(e.target)) closeMenu();
  });

  // in-page anchors
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    var el = document.getElementById(id.slice(1));
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(id === '#top' ? 0 : el);
  });

  function moveNavInd(a) {
    activeLink = a;
    navLinks.forEach(function (l) { l.classList.toggle('is-on', l === a); });
    if (!linkWrap || !navInd) return;
    if (!a || !a.offsetWidth) { linkWrap.classList.remove('has-ind'); return; }
    navInd.style.left = a.offsetLeft + 'px';
    navInd.style.width = a.offsetWidth + 'px';
    linkWrap.classList.add('has-ind');
  }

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
     ROLLING NUMBERS
     ========================================================= */
  var rolls = $$('.roll[data-roll]');
  rolls.forEach(function (r) {
    var to = parseInt(r.getAttribute('data-roll'), 10);
    if (isNaN(to)) return;
    r.textContent = '';
    var col = document.createElement('span');
    col.className = 'roll__col';
    col.setAttribute('aria-hidden', 'true');
    for (var n = 0; n < 20; n++) {
      var s = document.createElement('span');
      s.textContent = String(n % 10);
      col.appendChild(s);
    }
    var sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = String(to);
    r.appendChild(col);
    r.appendChild(sr);
    r._go = function () { col.style.transform = 'translateY(' + (-(10 + to)) + 'em)'; };
  });
  if (REDUCE || !HAS_IO) {
    rolls.forEach(function (r) { if (r._go) r._go(); });
  } else {
    var roIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var r = en.target;
        setTimeout(function () { if (r._go) r._go(); }, 250);
        roIO.unobserve(r);
      });
    }, { threshold: 0.6 });
    rolls.forEach(function (r) { roIO.observe(r); });
  }

  /* =========================================================
     AURORA CONTEXT (hero cycle / fields tab)
     ========================================================= */
  var heroVis = true, fieldsVis = false, heroField = 'music', curField = 'music';
  function updateAurora() { Aurora.set(fieldsVis ? curField : (heroVis ? heroField : null)); }

  /* =========================================================
     HERO — word ticker + field-switching tile
     ========================================================= */
  var HERO = [
    { f: 'music', label: '01 · 음악 Music', tag: '레슨에서 무대로, 연주자에서 음악가로' },
    { f: 'dance', label: '02 · 무용 Dance', tag: '몸으로 쓰는 문장, 세계 무대의 언어로' },
    { f: 'trad', label: '03 · 전통예술 Traditional Arts', tag: '전통을 잇는 손끝에서 시작되는 내일의 소리' },
    { f: 'art', label: '04 · 미술 Visual Arts', tag: '보는 법을 바꾸면, 세상이 작품이 됩니다' }
  ];
  var swap = $('[data-swap]');
  var swapTrack = swap ? $('.swap__track', swap) : null;
  var swapWords = swap ? $$('b', swap) : [];
  var cycle = $('[data-hero-cycle]');
  var slides = cycle ? $$('.ht-a__slides img', cycle) : [];
  var bars = cycle ? $$('.ht-a__bars button', cycle) : [];
  var cLabel = cycle ? $('[data-cycle-label]', cycle) : null;
  var cTag = cycle ? $('[data-cycle-tag]', cycle) : null;
  var hi = 0, hTimer = 0, tagTimer = 0, HDUR = 4600;

  function setSwapWidth() {
    if (!swap || !swapWords[hi]) return;
    swap.style.width = swapWords[hi].offsetWidth + 'px';
  }
  function heroGo(i) {
    hi = (i + HERO.length) % HERO.length;
    if (swapTrack) swapTrack.style.transform = 'translateY(' + (-hi * 1.08) + 'em)';
    setSwapWidth();
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === hi); });
    bars.forEach(function (b, k) {
      b.classList.toggle('is-done', k < hi);
      b.classList.remove('is-on');
      b.setAttribute('aria-selected', String(k === hi));
    });
    if (bars[hi]) {
      void bars[hi].offsetWidth; // restart CSS progress animation
      bars[hi].style.setProperty('--dur', HDUR + 'ms');
      bars[hi].classList.add('is-on');
    }
    if (cLabel) cLabel.textContent = HERO[hi].label;
    if (cTag) {
      clearTimeout(tagTimer);
      cTag.classList.add('is-out');
      tagTimer = setTimeout(function () { cTag.textContent = HERO[hi].tag; cTag.classList.remove('is-out'); }, 320);
    }
    heroField = HERO[hi].f;
    updateAurora();
    clearTimeout(hTimer);
    if (!REDUCE && heroVis) hTimer = setTimeout(function () { heroGo(hi + 1); }, HDUR);
  }
  bars.forEach(function (b, k) { b.addEventListener('click', function () { heroGo(k); }); });
  if (swap || cycle) heroGo(0);

  /* =========================================================
     FIELDS — segmented control + FLIP bento morph
     ========================================================= */
  var fsec = $('#fields');
  var seg = $('.seg');
  var tabs = seg ? $$('button[data-field]', seg) : [];
  var segInd = $('.seg__ind');
  var panels = {};
  $$('.fpanel').forEach(function (p) { panels[p.getAttribute('data-field')] = p; });

  function moveSeg() {
    var t = null;
    tabs.forEach(function (b) { if (b.getAttribute('data-field') === curField) t = b; });
    if (!t || !segInd) return;
    segInd.style.left = t.offsetLeft + 'px';
    segInd.style.width = t.offsetWidth + 'px';
  }

  function morphIn(newP, first) {
    if (REDUCE || !CAN_ANIMATE) return;
    $$('[data-role]', newP).forEach(function (t, i) {
      var f = first[t.getAttribute('data-role')];
      var l = t.getBoundingClientRect();
      if (!l.width || !l.height) return;
      if (f && f.width && f.height) {
        var dx = f.left - l.left, dy = f.top - l.top, sx = f.width / l.width, sy = f.height / l.height;
        t.animate([
          { transformOrigin: '0 0', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' },
          { transformOrigin: '0 0', transform: 'none' }
        ], { duration: 780, delay: i * 16, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' });
      } else {
        t.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }],
          { duration: 600, delay: i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      }
      Array.prototype.forEach.call(t.children, function (ch) {
        var kf = ch.tagName === 'IMG'
          ? [{ opacity: 0, transform: 'scale(1.14)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }];
        ch.animate(kf, { duration: ch.tagName === 'IMG' ? 900 : 620, delay: 260 + i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      });
    });
  }

  function switchField(next) {
    if (next === curField || !panels[next]) return;
    var oldP = panels[curField], newP = panels[next], first = {};
    if (oldP && !REDUCE) {
      $$('[data-role]', oldP).forEach(function (t) { first[t.getAttribute('data-role')] = t.getBoundingClientRect(); });
    }
    if (oldP) oldP.classList.remove('is-on');
    newP.classList.add('is-on');
    curField = next;
    if (fsec) fsec.setAttribute('data-field', next);
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-field') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    moveSeg();
    updateAurora();
    morphIn(newP, first);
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
     SECTION OBSERVERS (aurora context · nav active · hero pause)
     ========================================================= */
  var hero = $('.hero');
  var SEC_LINK = { about: '#about', fields: '#fields', journey: '#journey', why: '#why', gallery: '#gallery', join: '#join', structure: '#gallery' };
  if (HAS_IO) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (el === hero) {
          var was = heroVis;
          heroVis = en.isIntersecting;
          if (heroVis && !was) heroGo(hi);
          if (!heroVis) clearTimeout(hTimer);
          if (heroVis) moveNavInd(null);
        } else if (el === fsec) {
          fieldsVis = en.isIntersecting;
        }
        if (en.isIntersecting && el.id && SEC_LINK[el.id]) {
          var href = SEC_LINK[el.id], a = null;
          navLinks.forEach(function (l) { if (l.getAttribute('href') === href) a = l; });
          moveNavInd(a);
        }
      });
      updateAurora();
    }, { rootMargin: '-42% 0px -42% 0px' });
    if (hero) secIO.observe(hero);
    $$('main > section.sec').forEach(function (s) { secIO.observe(s); });
  }

  /* =========================================================
     JOURNEY — scroll-driven stepper
     ========================================================= */
  var jlist = $('.jlist');
  var jrail = $('.jrail');
  var jcards = $$('.jcard');
  var jimgs = $$('.jvis img');
  var jdots = $$('.jvis__dots i');
  var jno = $('[data-jno]');
  var jCur = 0;
  function setStep(i) {
    if (i < 0 || i === jCur) return;
    jCur = i;
    jcards.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    jimgs.forEach(function (m, k) { m.classList.toggle('is-on', k === i); });
    jdots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    if (jno) jno.textContent = (i < 10 ? '0' : '') + i;
  }
  if (HAS_IO && jcards.length) {
    var jIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setStep(jcards.indexOf(en.target)); });
    }, { rootMargin: '-46% 0px -46% 0px' });
    jcards.forEach(function (c) { jIO.observe(c); });
  } else {
    jcards.forEach(function (c) { c.classList.add('is-on'); });
  }
  function journeyProgress() {
    if (!jlist || !jrail) return;
    var r = jlist.getBoundingClientRect();
    var p = clamp((window.innerHeight * 0.5 - r.top) / (r.height || 1), 0, 1);
    jrail.style.setProperty('--p', p.toFixed(4));
  }

  /* =========================================================
     SCROLL LOOP (nav shrink · progress · rail)
     ========================================================= */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (nav) nav.classList.toggle('is-scrolled', y > 40);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : '0');
      }
      journeyProgress();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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
     GALLERY — filter (FLIP) + lightbox
     ========================================================= */
  var gItems = $$('.gi');
  var gBtns = $$('.gfilter button');

  function flip(els, mutate) {
    if (REDUCE || !CAN_ANIMATE) { mutate(); return; }
    var first = new Map();
    els.forEach(function (el) { if (!el.classList.contains('is-hidden')) first.set(el, el.getBoundingClientRect()); });
    mutate();
    var n = 0;
    els.forEach(function (el) {
      if (el.classList.contains('is-hidden')) return;
      var l = el.getBoundingClientRect(), f = first.get(el);
      if (!l.width || !l.height) return;
      if (f) {
        var dx = f.left - l.left, dy = f.top - l.top, sx = f.width / l.width, sy = f.height / l.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
        el.animate([
          { transformOrigin: '0 0', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' },
          { transformOrigin: '0 0', transform: 'none' }
        ], { duration: 720, easing: 'cubic-bezier(.2,.85,.25,1)' });
      } else {
        el.animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }],
          { duration: 620, delay: 140 + (n++) * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      }
    });
  }

  gBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      gBtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      flip(gItems, function () {
        gItems.forEach(function (it) { it.classList.toggle('is-hidden', f !== 'all' && it.getAttribute('data-f') !== f); });
      });
    });
  });

  var lb = $('.lb');
  var lbImg = lb ? $('.lb__fig img', lb) : null;
  var lbCat = lb ? $('.lb__fig figcaption em', lb) : null;
  var lbCap = lb ? $('.lb__fig figcaption span', lb) : null;
  var lbCount = lb ? $('.lb__count', lb) : null;
  var lbList = [], lbI = 0, lbLast = null, lbToken = 0;

  function lbShow(i) {
    if (!lbList.length) return;
    lbI = (i + lbList.length) % lbList.length;
    var it = lbList[lbI], img = $('img', it), cap = $('.gi__cap', it), em = $('.gi__cap em', it);
    var src = img.currentSrc || img.src, token = ++lbToken;
    lbImg.classList.add('is-loading');
    var pre = new Image();
    pre.onload = pre.onerror = function () {
      if (token !== lbToken) return;
      lbImg.src = src; lbImg.alt = img.alt;
      lbImg.classList.remove('is-loading');
    };
    pre.src = src;
    if (lbCat) lbCat.textContent = em ? em.textContent : '';
    if (lbCap) lbCap.textContent = cap && cap.lastChild ? cap.lastChild.textContent.trim() : img.alt;
    if (lbCount) lbCount.textContent = (lbI + 1) + ' / ' + lbList.length;
  }
  function lbOpen(item) {
    if (!lb) return;
    lbList = gItems.filter(function (x) { return !x.classList.contains('is-hidden'); });
    lbLast = document.activeElement;
    lbShow(lbList.indexOf(item));
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop(); else document.documentElement.style.overflow = 'hidden';
    var c = $('.lb__close', lb); if (c) c.focus();
  }
  function lbClose() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start(); else document.documentElement.style.overflow = '';
    if (lbLast && lbLast.focus) lbLast.focus();
  }
  gItems.forEach(function (it) { it.addEventListener('click', function () { lbOpen(it); }); });
  if (lb) {
    $$('[data-lb-close]', lb).forEach(function (b) { b.addEventListener('click', lbClose); });
    var pv = $('.lb__prev', lb), nx = $('.lb__next', lb);
    if (pv) pv.addEventListener('click', function () { lbShow(lbI - 1); });
    if (nx) nx.addEventListener('click', function () { lbShow(lbI + 1); });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.pointerType === 'mouse' ? null : e.clientX; });
    lb.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowRight') lbShow(lbI + 1);
      else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
      else if (e.key === 'Tab') {
        var f = $$('.lb__btn', lb), idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var nIdx = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx + 1) % f.length;
        f[nIdx].focus();
      }
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* =========================================================
     FAQ ACCORDION
     ========================================================= */
  var faqItems = $$('.faq__item');
  faqItems.forEach(function (item) {
    var q = $('.faq__q', item);
    if (!q) return;
    q.addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      faqItems.forEach(function (o) {
        if (o === item) return;
        o.classList.remove('is-open');
        var oq = $('.faq__q', o); if (oq) oq.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', String(open));
    });
  });

  /* =========================================================
     CONFIG LINKS · MAIL · COPY · YEAR
     ========================================================= */
  $$('[data-link]').forEach(function (a) {
    var k = a.getAttribute('data-link');
    if (k === 'mail') { a.href = 'mailto:' + CONFIG.email; return; }
    var url = CONFIG.links[k];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; });
  $$('[data-year]').forEach(function (e) { e.textContent = String(new Date().getFullYear()); });

  var toastEl = $('.toast'), toastT = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { toast('메일 주소를 복사했습니다'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CONFIG.email).then(done, function () { if (fallbackCopy(CONFIG.email)) done(); else toast(CONFIG.email); });
      } else if (fallbackCopy(CONFIG.email)) done();
      else toast(CONFIG.email);
    });
  });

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
      gsap.fromTo($$('.w', st), { opacity: 0.14 }, {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: st, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 }
      });
    }

    gsap.to('.hero__top', {
      yPercent: -14, opacity: 0.35, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hbento', {
      y: -40, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    var fw = $('[data-footword]');
    if (fw) {
      gsap.fromTo(fw, { clipPath: 'inset(0 0 100% 0)', y: 60 }, {
        clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: fw, start: 'top 95%' }
      });
    }

    $$('.oline').forEach(function (l) {
      gsap.fromTo(l, { scaleY: 0, transformOrigin: '50% 0' }, {
        scaleY: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 85%' }
      });
    });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  });

  /* =========================================================
     LAYOUT SYNC (fonts · resize)
     ========================================================= */
  function sync() { setSwapWidth(); moveSeg(); moveNavInd(activeLink); journeyProgress(); }
  sync();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  window.addEventListener('load', sync);
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(sync, 120); }, { passive: true });
})();
