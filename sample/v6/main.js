/* =========================================================
   K예술영재 프로젝트 — 시안 6 "KEY VISUAL"
   ========================================================= */

/* ---------------------------------------------------------
   CONFIG — 해마다 바뀔 수 있는 값은 여기에서만 수정합니다.
   (페이지 본문에는 특정 일시 · 장소 · 인원을 넣지 않습니다)
   --------------------------------------------------------- */
const CONFIG = {
  email: 'kgifted2026@naver.com',
  // 비워 두면 페이지 안의 게시판 영역으로 이동합니다
  links: {
    notice: '',
    press: ''
  },
  // 비워 두면 표시되지 않습니다
  sns: {
    YouTube: 'https://www.youtube.com/',
    Instagram: 'https://www.instagram.com/',
    Threads: 'https://www.threads.net/',
    TikTok: 'https://www.tiktok.com/'
  }
};

/* 분야 팔레트 — style.css 의 --music/--dance/--trad/--art 와 동일 */
const FIELDS = [
  { key: 'music', ko: '음악', en: 'Music', c: '#182a4a', a: '#e8c27a' },
  { key: 'dance', ko: '무용', en: 'Dance', c: '#5c1a2c', a: '#f1b3a1' },
  { key: 'trad', ko: '전통예술', en: 'Traditional Arts', c: '#0f4a49', a: '#f0d9a0' },
  { key: 'art', ko: '미술', en: 'Visual Arts', c: '#3b4122', a: '#d9e27b' }
];

(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const motion = hasGSAP && !reduce;
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- CONFIG → DOM ---------- */
  $$('[data-mail]').forEach((a) => {
    if (!CONFIG.email) return;
    a.setAttribute('href', 'mailto:' + CONFIG.email);
    if (a.hasAttribute('data-mail-text')) a.textContent = CONFIG.email;
  });
  $$('[data-link]').forEach((a) => {
    const url = CONFIG.links[a.getAttribute('data-link')];
    if (url) {
      a.setAttribute('href', url);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  });
  $$('[data-sns]').forEach((box) => {
    Object.keys(CONFIG.sns).forEach((name) => {
      const url = CONFIG.sns[name];
      if (!url) return;
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = name;
      box.appendChild(a);
    });
  });

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
      if (hasGSAP) {
        if (hasST) lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    } catch (e) { lenis = null; }
  }

  function scrollToTarget(hash) {
    const isTop = hash === '#top';
    const el = isTop ? null : document.getElementById(hash.slice(1));
    if (!isTop && !el) return false;
    if (lenis) {
      lenis.scrollTo(isTop ? 0 : el, { duration: 1.4 });
    } else {
      const y = isTop ? 0 : el.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    return true;
  }

  /* ---------- Header / menu ---------- */
  const hdr = $('#hdr');
  const burger = $('.burger');
  const mnav = $('#mnav');

  function openMenu() {
    mnav.classList.add('is-open');
    mnav.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', '메뉴 닫기');
    document.body.classList.add('menu-open');
    if (lenis) lenis.stop();
    if (motion) {
      gsap.fromTo($$('.mnav__list a'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .05, delay: .25, ease: 'expo.out', overwrite: true });
    }
  }
  function closeMenu() {
    if (!mnav.classList.contains('is-open')) return;
    mnav.classList.remove('is-open');
    mnav.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', '메뉴 열기');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
  }
  burger.addEventListener('click', () => {
    if (mnav.classList.contains('is-open')) closeMenu(); else openMenu();
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!hash || hash.length < 2) return;
    if (hash !== '#top' && !document.getElementById(hash.slice(1))) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(hash);
  });

  let lastSolid = null;
  function onScroll() {
    const solid = window.pageYOffset > 40;
    if (solid !== lastSolid) { hdr.classList.toggle('is-solid', solid); lastSolid = solid; }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 현재 섹션 표시
  const navLinks = $$('.gnb a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => {
      const s = document.getElementById(a.getAttribute('href').slice(1));
      if (s) io.observe(s);
    });
  }

  /* =========================================================
     KEY VISUAL — 4 field palettes
     ========================================================= */
  const kv = $('.kv');
  const kvBgs = $$('.kv__bg i');
  const kvSlides = $$('.kv__slide');
  const kvCaps = $$('.kv__cap > span');
  const lus = $$('.lu');
  const kvNum = $('[data-kv-num]');
  const kvEn = $('[data-kv-en]');
  const metaTheme = $('meta[name="theme-color"]');
  let cur = -1;

  function setField(i, fromUser) {
    i = ((i % FIELDS.length) + FIELDS.length) % FIELDS.length;
    if (i === cur) return;
    const first = cur === -1;
    cur = i;
    const f = FIELDS[i];
    root.style.setProperty('--fc', f.c);
    root.style.setProperty('--fa', f.a);
    root.setAttribute('data-field', f.key);
    if (metaTheme) metaTheme.setAttribute('content', f.c);

    kvBgs.forEach((el, k) => el.classList.toggle('is-on', k === i));
    kvSlides.forEach((el, k) => el.classList.toggle('is-on', k === i));
    kvCaps.forEach((el, k) => el.classList.toggle('is-on', k === i));
    lus.forEach((el, k) => {
      el.classList.toggle('is-on', k === i);
      const b = $('.lu__h', el);
      if (b) b.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    if (kvNum) kvNum.textContent = String(i + 1).padStart(2, '0');
    if (kvEn) kvEn.textContent = f.en;

    if (motion && !first) {
      gsap.fromTo($$('.lu__it', lus[i]), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .6, stagger: .05, ease: 'power3.out', overwrite: true });
      gsap.fromTo([kvNum, kvEn], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out', overwrite: true });
      if (fromUser) {
        gsap.fromTo('.kv__script em', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1, ease: 'expo.out', overwrite: true });
      }
    }
  }

  lus.forEach((el, k) => {
    const btn = $('.lu__h', el);
    if (btn) btn.addEventListener('click', () => setField(k, true));
    const bar = $('.lu__bar', el);
    // 진행 막대 애니메이션이 끝나면 다음 분야로 (CSS 애니메이션이 타이머 역할)
    if (bar && !reduce) bar.addEventListener('animationend', () => { if (k === cur) setField(cur + 1); });
  });
  setField(0);

  if (kv && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((en) => kv.classList.toggle('is-paused', !en.isIntersecting));
    }, { threshold: 0.12 }).observe(kv);
  }
  document.addEventListener('visibilitychange', () => {
    if (kv) kv.classList.toggle('is-hidden-tab', document.hidden);
  });

  /* ---------- text split helpers ---------- */
  function splitChars(el, cls) {
    const text = el.textContent;
    el.textContent = '';
    const frag = document.createDocumentFragment();
    Array.from(text).forEach((ch) => {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = ch === ' ' ? ' ' : ch;
      frag.appendChild(s);
    });
    el.appendChild(frag);
    return $$('.' + cls, el);
  }

  /* ---------- Intro ---------- */
  if (motion) {
    kv.classList.add('is-hold');
    $$('.kv__w').forEach((w) => splitChars(w, 'kv__ch'));
    const archin = $('.kv__archin');
    const script = $('.kv__script em');

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => kv.classList.remove('is-hold')
    });
    tl.from('.hdr', { y: -30, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0)
      .from('.kv__top > *', { y: 14, opacity: 0, duration: .9, stagger: .08 }, .1)
      .fromTo(archin, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath' }, .05)
      .from('.kv__ring', { opacity: 0, scale: .92, transformOrigin: '50% 100%', duration: 1.6 }, .7)
      .from('.kv__ch', { yPercent: 118, duration: 1.3, stagger: .035 }, .35)
      .fromTo(script, { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -10% -40% -10%)', duration: 1.6, ease: 'power2.inOut', clearProps: 'clipPath' }, 1.0)
      .from('.kv__ko > *', { y: 28, opacity: 0, duration: 1.1, stagger: .1 }, 1.0)
      .from('.lineup__hd, .lu__h, .lu__sub, .lu__items', { x: 36, opacity: 0, duration: 1.1, stagger: .05, clearProps: 'transform,opacity' }, .8)
      .from('.kv__cap', { y: 20, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 1.4)
      .from('.kv__foot', { opacity: 0, y: 16, duration: 1 }, 1.3);

    // 키 비주얼 스크롤 패럴랙스
    if (hasST) {
      gsap.to('.kv__arch', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: kv, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.kv__title', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: kv, start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------- Scroll reveals ---------- */
  if (motion && hasST) {
    $$('[data-split]').forEach((el) => {
      const text = el.textContent.trim();
      el.setAttribute('aria-label', text);
      el.textContent = '';
      const line = document.createElement('span');
      line.className = 'split-line';
      line.setAttribute('aria-hidden', 'true');
      el.appendChild(line);
      line.textContent = text;
      const chars = splitChars(line, 'split-ch');
      gsap.from(chars, {
        yPercent: 115, duration: 1.2, stagger: .04, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    $$('.about__stmt .ln > span').forEach((s, i) => {
      gsap.from(s, {
        yPercent: 110, duration: 1.3, ease: 'expo.out', delay: i * .1,
        scrollTrigger: { trigger: '.about__stmt', start: 'top 82%', once: true }
      });
    });
    gsap.from('.about__script', {
      opacity: 0, x: -40, duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: '.about__stmt', start: 'top 70%', once: true }
    });

    $$('[data-rv]').forEach((el) => {
      gsap.from(el, {
        y: 46, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
    $$('[data-rv-stagger]').forEach((el) => {
      const kids = Array.prototype.slice.call(el.children).filter((c) => !c.hidden);
      if (!kids.length) return;
      gsap.from(kids, {
        y: 56, opacity: 0, duration: 1.05, stagger: .08, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    const newsImg = $('.news__bg img');
    if (newsImg) {
      gsap.fromTo(newsImg, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: '.news', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* =========================================================
     PROGRAMS — drag carousel with inertia
     ========================================================= */
  (function carousel() {
    const sec = $('.prog');
    if (!sec) return;
    const vp = $('.prog__vp', sec);
    const track = $('.prog__track', sec);
    const prev = $('.prog__prev', sec);
    const next = $('.prog__next', sec);
    const numEl = $('[data-prog-num]', sec);
    const totEl = $('[data-prog-tot]', sec);
    const barEl = $('.prog__bar b', sec);
    const allCards = $$('.pcard', track);

    let cards = allCards.slice();
    let x = 0, target = 0, min = 0;
    let raf = null;
    let dragging = false, decided = false, moved = false, pid = null;
    let startX = 0, startY = 0, startT = 0, lastX = 0, lastTime = 0, vel = 0;
    let wheelTimer = null;

    const clamp = (v) => Math.max(min, Math.min(0, v));

    function measure() {
      cards = allCards.filter((c) => !c.hidden);
      const cs = getComputedStyle(vp);
      const inner = vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      min = Math.min(0, inner - track.offsetWidth);
      target = clamp(target);
      if (!raf) { x = target; render(); }
      if (totEl) totEl.textContent = String(cards.length).padStart(2, '0');
    }

    function snaps() {
      const s = [];
      cards.forEach((c) => {
        const p = Math.max(min, -c.offsetLeft);
        if (!s.length || Math.abs(s[s.length - 1] - p) > 1) s.push(p);
      });
      return s.length ? s : [0];
    }
    function nearest(t) {
      const s = snaps();
      let bi = 0, bd = Infinity;
      s.forEach((p, i) => { const d = Math.abs(p - t); if (d < bd) { bd = d; bi = i; } });
      return { i: bi, s: s };
    }

    function render() {
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      const p = min === 0 ? 1 : x / min;
      if (barEl) barEl.style.transform = 'scaleX(' + Math.max(0.06, Math.min(1, p)).toFixed(4) + ')';
      let idx;
      if (x <= min + 1) idx = cards.length;
      else {
        // 왼쪽 가장자리에 가장 가까운 카드
        idx = 1;
        let bd = Infinity;
        cards.forEach((c, i) => { const d = Math.abs(-c.offsetLeft - x); if (d < bd) { bd = d; idx = i + 1; } });
      }
      if (numEl) numEl.textContent = String(Math.max(1, idx)).padStart(2, '0');
      if (prev) prev.disabled = target >= -1;
      if (next) next.disabled = target <= min + 1;
    }

    function tick() {
      raf = null;
      const k = reduce ? 1 : (dragging ? 0.3 : 0.1);
      x += (target - x) * k;
      if (Math.abs(target - x) < 0.25) x = target;
      render();
      if (x !== target || dragging) raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf) raf = requestAnimationFrame(tick); }

    function goIndex(i) {
      const s = snaps();
      i = Math.max(0, Math.min(s.length - 1, i));
      target = s[i];
      start();
    }
    function step(dir) {
      const s = snaps();
      let i;
      if (dir > 0) { i = s.findIndex((p) => p < target - 2); if (i === -1) i = s.length - 1; }
      else { i = -1; s.forEach((p, k) => { if (p > target + 2) i = k; }); if (i === -1) i = 0; }
      goIndex(i);
    }
    if (prev) prev.addEventListener('click', () => step(-1));
    if (next) next.addEventListener('click', () => step(1));

    vp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    vp.addEventListener('dragstart', (e) => e.preventDefault());

    vp.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      decided = e.pointerType === 'mouse';
      moved = false;
      pid = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      startT = target;
      lastTime = performance.now();
      vel = 0;
      if (decided) {
        try { vp.setPointerCapture(pid); } catch (err) { /* noop */ }
        vp.classList.add('is-drag');
      }
    });

    vp.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!decided) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { dragging = false; return; }
        decided = true;
        try { vp.setPointerCapture(pid); } catch (err) { /* noop */ }
        vp.classList.add('is-drag');
      }
      if (Math.abs(dx) > 5) moved = true;
      let t = startT + dx;
      if (t > 0) t = t * 0.35;
      else if (t < min) t = min + (t - min) * 0.35;
      target = t;
      const now = performance.now();
      const dt = now - lastTime;
      if (dt > 0) vel = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * vel;
      lastX = e.clientX;
      lastTime = now;
      start();
    });

    function endDrag(e) {
      if (!dragging || (e && e.pointerId !== pid)) return;
      dragging = false;
      vp.classList.remove('is-drag');
      try { vp.releasePointerCapture(pid); } catch (err) { /* noop */ }
      if (!decided) return;
      if (performance.now() - lastTime > 120) vel = 0;
      const projected = clamp(target + vel * 280);
      const n = nearest(projected);
      target = n.s[n.i];
      start();
    }
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);
    vp.addEventListener('lostpointercapture', endDrag);

    vp.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);

    vp.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target = clamp(target - e.deltaX);
      start();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { const n = nearest(target); target = n.s[n.i]; start(); }, 180);
    }, { passive: false });

    // 분야 필터
    const fBtns = $$('.prog__filter button', sec);
    fBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const f = b.getAttribute('data-f');
        fBtns.forEach((o) => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
        allCards.forEach((c) => { c.hidden = !(f === 'all' || c.getAttribute('data-f') === f); });
        target = 0;
        x = 0;
        measure();
        render();
        if (motion) {
          gsap.fromTo(cards, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .8, stagger: .05, ease: 'power3.out', overwrite: true });
        }
      });
    });

    let rz = null;
    window.addEventListener('resize', () => {
      if (rz) cancelAnimationFrame(rz);
      rz = requestAnimationFrame(() => { rz = null; measure(); const n = nearest(target); target = n.s[n.i]; x = target; render(); });
    });
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* =========================================================
     TIMETABLE — hover image peek
     ========================================================= */
  (function peek() {
    const el = $('.tt__peek');
    const rows = $$('.tt__row');
    if (!el || !rows.length) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const img = $('img', el);
    let px = 0, py = 0, tx = 0, ty = 0, on = false, raf = null, placed = false;

    function loop() {
      raf = null;
      const k = reduce ? 1 : 0.16;
      px += (tx - px) * k;
      py += (ty - py) * k;
      el.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      if (on || Math.abs(tx - px) > .5 || Math.abs(ty - py) > .5) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    rows.forEach((r) => {
      r.addEventListener('mouseenter', (e) => {
        const src = r.getAttribute('data-img');
        if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
        tx = Math.min(e.clientX + 170, window.innerWidth - 140); ty = e.clientY;
        if (!placed || !on) { px = tx; py = ty; placed = true; }
        on = true;
        el.classList.add('is-on');
        kick();
      });
      r.addEventListener('mousemove', (e) => { tx = Math.min(e.clientX + 170, window.innerWidth - 140); ty = e.clientY; kick(); });
      r.addEventListener('mouseleave', () => { on = false; el.classList.remove('is-on'); });
    });
    window.addEventListener('scroll', () => { if (on) { on = false; el.classList.remove('is-on'); } }, { passive: true });
  })();

  /* =========================================================
     GALLERY — lightbox
     ========================================================= */
  (function lightbox() {
    const lb = $('.lb');
    const items = $$('.gal__item');
    if (!lb || !items.length) return;
    const lbImg = $('.lb__img', lb);
    const lbCap = $('.lb__cap', lb);
    const btnClose = $('.lb__close', lb);
    let gi = 0;
    let lastFocus = null;

    function show(i) {
      gi = (i + items.length) % items.length;
      const it = items[gi];
      const im = $('img', it);
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      lbCap.textContent = (it.getAttribute('data-cap') || '') + '  —  ' + String(gi + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
      if (motion) gsap.fromTo(lbImg, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .6, ease: 'power3.out', overwrite: true });
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
      document.body.style.overflow = 'hidden';
      btnClose.focus();
    }
    function close() {
      if (!lb.classList.contains('is-open')) return;
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      if (lenis) lenis.start();
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    btnClose.addEventListener('click', close);
    $('.lb__prev', lb).addEventListener('click', () => show(gi - 1));
    $('.lb__next', lb).addEventListener('click', () => show(gi + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__fig')) close(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { close(); closeMenu(); return; }
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') show(gi + 1);
      else if (e.key === 'ArrowLeft') show(gi - 1);
    });
  })();
})();
