/* =========================================================
   K예술영재 — 시안 5 CONSTELLATION · UI layer
   (WebGL 장면은 scene.js — 이 파일은 WebGL 없이도 동작합니다)
   ========================================================= */
(function () {
  'use strict';

  /* ---- 사이트 설정: 해마다 바뀔 수 있는 값은 여기만 수정 ---- */
  var CONFIG = {
    email: 'kgifted2026@naver.com',          // 문의 메일
    links: {
      notice: '',                            // 모집 공고 / 공지사항 URL (비우면 이 페이지의 참여 안내로 이동)
      press: '',                             // 언론홍보 URL
      youtube: 'https://www.youtube.com/'    // 영상 아카이브 URL
    },
    sns: {                                   // 비워 두면 표시되지 않습니다
      YouTube: 'https://www.youtube.com/',
      Instagram: 'https://www.instagram.com/',
      Threads: 'https://www.threads.net/',
      TikTok: 'https://www.tiktok.com/'
    }
  };

  var KS = (window.KSTAR = window.KSTAR || {});
  KS.scene = KS.scene || 'hero';
  KS.progress = 0;
  KS.sfocus = -1;   // strengths: focused item (0..2) → triangle vertex
  KS.ffocus = -1;   // fields: focused field (0..3) → music/dance/trad/art constellation

  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------- config → links ---------- */
  $$('[data-link]').forEach(function (a) {
    var k = a.getAttribute('data-link');
    if (k === 'mail') { a.href = 'mailto:' + CONFIG.email; return; }
    var url = CONFIG.links[k];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + CONFIG.email; a.textContent = CONFIG.email; });
  $$('[data-sns]').forEach(function (box) {
    Object.keys(CONFIG.sns).forEach(function (name) {
      if (!CONFIG.sns[name]) return;
      var a = document.createElement('a');
      a.href = CONFIG.sns[name]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name;
      box.appendChild(a);
    });
  });

  /* ---------- hero: split characters ---------- */
  var ci = 0;
  $$('.hero__title .split').forEach(function (el) {
    var txt = el.textContent; el.textContent = '';
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i];
      if (ch === ' ') { el.appendChild(document.createTextNode(' ')); continue; }
      var s = document.createElement('span');
      s.className = 'ch'; s.style.setProperty('--i', ci++); s.textContent = ch;
      el.appendChild(s);
    }
    el.classList.add('is-split');
    el.setAttribute('aria-label', txt);
  });

  /* ---------- about: word-by-word light-up ---------- */
  var words = [];
  var aboutText = $('[data-words]');
  function splitWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var parts = n.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = p;
          frag.appendChild(s); words.push(s);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) { splitWords(n); }
    });
  }
  if (aboutText) splitWords(aboutText);

  /* ---------- reveal ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- header / mobile menu ---------- */
  var hdr = $('.hdr');
  var menuBtn = $('.menu-btn');
  var mmenu = $('#mmenu');
  function setMenu(open) {
    if (!menuBtn || !mmenu) return;
    html.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mmenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (menuBtn && mmenu) {
    menuBtn.addEventListener('click', function () { setMenu(!html.classList.contains('menu-open')); });
    $$('a', mmenu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ---------- scene tracking (feeds scene.js) ---------- */
  var sections = $$('[data-scene]');
  var railLinks = {};
  $$('[data-rail]').forEach(function (a) { railLinks[a.getAttribute('data-rail')] = a; });
  var gnbMap = { about: 'about', fields: 'fields', journey: 'journey', gallery: 'gallery', join: 'join' };
  var gnbLinks = {};
  $$('.gnb a').forEach(function (a) { gnbLinks[(a.getAttribute('href') || '').slice(1)] = a; });
  var hudName = $('[data-hud-name]'), hudPct = $('[data-hud-pct]');
  var current = null, currentEl = null;

  function trackScene(vh) {
    if (!sections.length) return;
    var mid = vh * 0.5, found = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { found = sections[i]; break; }
      if (r.top > mid) break;
      found = sections[i];
    }
    var name = found.getAttribute('data-scene');
    if (name === current) return;
    var prev = current;
    current = name; currentEl = found; KS.scene = name;
    for (var k in railLinks) railLinks[k].classList.toggle('is-on', k === name);
    for (var g in gnbLinks) gnbLinks[g].classList.toggle('is-on', gnbMap[name] === g);
    if (hudName) hudName.textContent = found.getAttribute('data-hud') || '';
    if (prev === 'fields' && name !== 'fields') setField(-1);
    if (name === 'strengths' && KS.sfocus < 0) setFocus(0);
  }

  /* ---------- fields: 4 cards ↔ 4 constellations (music/dance/trad/art) ---------- */
  var fCards = $$('.fcard');
  var fHover = false;
  function setField(i) {
    KS.ffocus = i;
    fCards.forEach(function (c, k) { c.classList.toggle('is-focus', k === i); });
    if (hudName && current === 'fields' && currentEl) {
      hudName.textContent = (i >= 0 && fCards[i] && fCards[i].getAttribute('data-hud')) || currentEl.getAttribute('data-hud') || '';
    }
  }
  fCards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { fHover = true; setField(i); });
    c.addEventListener('mouseleave', function () { fHover = false; });
  });

  /* ---------- journey orbit ---------- */
  var jSec = $('#journey');
  var orbit = jSec && $('[data-orbit]', jSec);
  var J = null;
  if (orbit) {
    J = {
      svg: $('.orbit__svg', orbit), base: $('.orbit__base', orbit), trail: $('.orbit__trail', orbit),
      comet: $('.orbit__comet', orbit), nodes: $$('.orbit__nodes li', orbit), cards: $$('.ocard', orbit),
      cardsBox: $('.orbit__cards', orbit), count: $('[data-jcount]'),
      n: 4, step: 90, cx: 0, cy: 0, rx: 1, ry: 1, angle: -90, target: -90, active: -1
    };
    if (!J.svg || !J.base || !J.trail || !J.comet || !J.cardsBox || !J.nodes.length) J = null;
    else { J.n = J.nodes.length; J.step = 360 / J.n; }
  }
  var SIDES = ['t', 'r', 'b', 'l'];
  function layoutOrbit() {
    if (!J) return;
    var w = orbit.clientWidth, h = orbit.clientHeight;
    var mobile = window.innerWidth < 768;
    var eh = mobile ? Math.max(110, h - J.cardsBox.offsetHeight - 14) : h;
    J.cx = w / 2; J.cy = eh / 2;
    J.rx = w * 0.40; J.ry = eh * (mobile ? 0.36 : 0.40);
    J.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var d = 'M ' + J.cx + ' ' + (J.cy - J.ry) + ' A ' + J.rx + ' ' + J.ry + ' 0 1 1 ' + J.cx + ' ' + (J.cy + J.ry) +
            ' A ' + J.rx + ' ' + J.ry + ' 0 1 1 ' + J.cx + ' ' + (J.cy - J.ry);
    J.base.setAttribute('d', d); J.trail.setAttribute('d', d);
    J.nodes.forEach(function (li, i) {
      var deg = -90 + i * J.step, a = deg * Math.PI / 180;
      li.style.left = (J.cx + J.rx * Math.cos(a)) + 'px';
      li.style.top = (J.cy + J.ry * Math.sin(a)) + 'px';
      var q = Math.round(((deg + 90) % 360) / 90) % 4;   // 0 top, 1 right, 2 bottom, 3 left
      li.setAttribute('data-side', SIDES[q]);
    });
    placeComet();
  }
  function placeComet() {
    if (!J) return;
    var a = J.angle * Math.PI / 180;
    J.comet.style.transform = 'translate(' + (J.cx + J.rx * Math.cos(a)) + 'px,' + (J.cy + J.ry * Math.sin(a)) + 'px)';
    J.trail.style.strokeDashoffset = String(1 - clamp((J.angle + 90) / 360, 0, 1));
  }
  function journeyScroll(vh) {
    if (!J) return;
    var r = jSec.getBoundingClientRect();
    var total = Math.max(1, r.height - vh);
    var p = clamp(-r.top / total, 0, 1);
    var active = Math.min(J.n - 1, Math.floor(p * J.n));
    J.target = -90 + clamp(p * J.n - 0.5, 0, J.n - 1) * J.step;
    if (active !== J.active) {
      J.active = active;
      J.cards.forEach(function (c, i) { c.classList.toggle('is-on', i === active); });
      J.nodes.forEach(function (li, i) { li.classList.toggle('is-on', i === active); li.classList.toggle('is-done', i < active); });
      if (J.count) J.count.textContent = '0' + (active + 1);
      KS.jstep = active;
    }
  }
  if (J) {
    J.nodes.forEach(function (li, i) {
      var b = $('button', li);
      if (!b) return;
      b.addEventListener('click', function () {
        var vh = window.innerHeight;
        var top = jSec.getBoundingClientRect().top + window.scrollY;
        var total = jSec.offsetHeight - vh;
        window.scrollTo({ top: top + total * ((i + 0.5) / J.n), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- strengths focus (talks to the triangle) ---------- */
  var sItems = $$('.slist li');
  var sHover = false;
  function setFocus(i) {
    KS.sfocus = i;
    sItems.forEach(function (li, k) { li.classList.toggle('is-focus', k === i); });
  }
  sItems.forEach(function (li, i) {
    li.addEventListener('mouseenter', function () { sHover = true; setFocus(i); });
    li.addEventListener('mouseleave', function () { sHover = false; });
  });
  if (!reduce) {
    setInterval(function () {
      if (document.hidden) return;
      if (KS.scene === 'strengths' && !sHover && sItems.length) setFocus((KS.sfocus + 1) % sItems.length);
      if (KS.scene === 'fields' && !fHover && fCards.length) setField((KS.ffocus + 1) % fCards.length);
    }, 2800);
  }

  /* ---------- lightbox ---------- */
  var lb = $('.lb'), lbImg = $('.lb__fig img'), lbCount = $('.lb__count');
  var lbClose_ = $('.lb__close'), lbPrev = $('.lb__prev'), lbNext = $('.lb__next');
  var lbItems = (lb && lbImg) ? $$('[data-lb]') : [], lbIndex = 0, lbReturn = null;
  function lbShow(i) {
    if (!lbItems.length) return;
    lbIndex = (i + lbItems.length) % lbItems.length;
    var el = lbItems[lbIndex], img = $('img', el);
    lbImg.src = el.getAttribute('data-lb');
    lbImg.alt = img ? img.alt : '';
    if (lbCount) lbCount.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
  }
  function lbOpen(i) {
    lbReturn = document.activeElement;
    lbShow(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    html.style.overflow = 'hidden';
    if (lbClose_) lbClose_.focus();
  }
  function lbClose() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    html.style.overflow = '';
    if (lbReturn && lbReturn.focus) lbReturn.focus();
  }
  lbItems.forEach(function (el, i) { el.addEventListener('click', function () { lbOpen(i); }); });
  if (lb) {
    if (lbClose_) lbClose_.addEventListener('click', lbClose);
    if (lbPrev) lbPrev.addEventListener('click', function () { lbShow(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { lbShow(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && html.classList.contains('menu-open')) setMenu(false);
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    else if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
  });

  /* ---------- cursor ---------- */
  var cur = $('.cursor');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
  var mx = -100, my = -100, cx = -100, cy = -100;
  if (cur && fine) {
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
    document.addEventListener('pointerover', function (e) {
      cur.classList.toggle('hot', !!(e.target.closest && e.target.closest('a,button')));
    });
  }

  /* ---------- main loop ---------- */
  var dirty = true;
  window.addEventListener('scroll', function () { dirty = true; }, { passive: true });
  window.addEventListener('resize', function () { layoutOrbit(); dirty = true; });
  window.addEventListener('load', function () { layoutOrbit(); dirty = true; });

  function onScroll() {
    var vh = window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    var max = Math.max(1, document.documentElement.scrollHeight - vh);
    KS.progress = clamp(y / max, 0, 1);
    if (hdr) hdr.classList.toggle('is-scrolled', y > 30);
    document.body.classList.toggle('at-end', y > max - 40);
    if (hudPct) hudPct.textContent = ('00' + Math.round(KS.progress * 100)).slice(-3);
    trackScene(vh);
    journeyScroll(vh);
    if (words.length && aboutText) {
      var r = aboutText.getBoundingClientRect();
      var p = reduce ? 1 : clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25), 0, 1);
      var lit = Math.round(p * words.length * 1.1);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('lit', i < lit);
    }
  }

  function tick() {
    if (dirty) { dirty = false; onScroll(); }
    if (J) {
      var da = J.target - J.angle;
      if (Math.abs(da) > 0.05) { J.angle += reduce ? da : da * 0.09; placeComet(); }
    }
    if (fine) {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    }
    requestAnimationFrame(tick);
  }
  layoutOrbit();
  onScroll();
  requestAnimationFrame(tick);
})();
