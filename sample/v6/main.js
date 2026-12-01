/* =========================================================
   K예술영재 프로젝트 — 시안 6 "KEY VISUAL" (간결판)
   ========================================================= */

/* ---------------------------------------------------------
   CONFIG — 해마다 바뀔 수 있는 값은 여기에서만 수정합니다.
   (페이지 본문에는 특정 일시 · 장소 · 인원을 넣지 않습니다)
   --------------------------------------------------------- */
const CONFIG = {
  email: 'kgifted2026@naver.com',
  // 모집 공고 링크 — 비워 두면 참여 안내 영역에 머뭅니다
  links: {
    notice: ''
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
    if (!mnav || !burger) return;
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
    if (!mnav || !burger || !mnav.classList.contains('is-open')) return;
    mnav.classList.remove('is-open');
    mnav.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', '메뉴 열기');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
  }
  if (burger && mnav) {
    burger.addEventListener('click', () => {
      if (mnav.classList.contains('is-open')) closeMenu(); else openMenu();
    });
  }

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

  if (hdr) {
    let lastSolid = null;
    const onScroll = () => {
      const solid = window.pageYOffset > 40;
      if (solid !== lastSolid) { hdr.classList.toggle('is-solid', solid); lastSolid = solid; }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 현재 섹션 표시
  const navLinks = $$('.gnb a');
  if ('IntersectionObserver' in window && navLinks.length) {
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
      const tag = lus[i] ? $('.lu__tag', lus[i]) : null;
      if (tag) gsap.fromTo(tag, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', overwrite: true });
      const counter = [kvNum, kvEn].filter(Boolean);
      if (counter.length) gsap.fromTo(counter, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.out', overwrite: true });
      const scriptEm = $('.kv__script em');
      if (fromUser && scriptEm) {
        gsap.fromTo(scriptEm, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 1, ease: 'expo.out', overwrite: true });
      }
    }
  }

  if (kv && lus.length) {
    lus.forEach((el, k) => {
      const btn = $('.lu__h', el);
      if (btn) btn.addEventListener('click', () => setField(k, true));
      const bar = $('.lu__bar', el);
      // 진행 막대 애니메이션이 끝나면 다음 분야로 (CSS 애니메이션이 타이머 역할)
      if (bar && !reduce) bar.addEventListener('animationend', () => { if (k === cur) setField(cur + 1); });
    });
    setField(0);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((en) => kv.classList.toggle('is-paused', !en.isIntersecting));
      }, { threshold: 0.12 }).observe(kv);
    }
    document.addEventListener('visibilitychange', () => {
      kv.classList.toggle('is-hidden-tab', document.hidden);
    });
  }

  /* ---------- text split helper ---------- */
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
  if (motion && kv) {
    kv.classList.add('is-hold');
    $$('.kv__w').forEach((w) => splitChars(w, 'kv__ch'));
    const archin = $('.kv__archin');
    const script = $('.kv__script em');

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => kv.classList.remove('is-hold')
    });
    if (hdr) tl.from(hdr, { y: -30, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0);
    tl.from('.kv__top > *', { y: 14, opacity: 0, duration: .9, stagger: .08 }, .1);
    if (archin) tl.fromTo(archin, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath' }, .05);
    tl.from('.kv__ring', { opacity: 0, scale: .92, transformOrigin: '50% 100%', duration: 1.6 }, .7)
      .from('.kv__ch', { yPercent: 118, duration: 1.3, stagger: .035 }, .35);
    if (script) tl.fromTo(script, { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -10% -40% -10%)', duration: 1.6, ease: 'power2.inOut', clearProps: 'clipPath' }, 1.0);
    tl.from('.kv__ko > *', { y: 28, opacity: 0, duration: 1.1, stagger: .1, clearProps: 'transform,opacity' }, 1.0)
      .from('.lineup__hd, .lu__h, .lu__tag', { x: 36, opacity: 0, duration: 1.1, stagger: .05, clearProps: 'transform,opacity' }, .8)
      .from('.kv__cap', { y: 20, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 1.4)
      .from('.kv__foot', { opacity: 0, y: 16, duration: 1, clearProps: 'transform,opacity' }, 1.3);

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

    const stmt = $('.about__stmt');
    if (stmt) {
      $$('.ln > span', stmt).forEach((s, i) => {
        gsap.from(s, {
          yPercent: 110, duration: 1.3, ease: 'expo.out', delay: i * .1,
          scrollTrigger: { trigger: stmt, start: 'top 82%', once: true }
        });
      });
    }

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

    const joinImg = $('.join__bg img');
    if (joinImg) {
      gsap.fromTo(joinImg, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: '.join', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* =========================================================
     TIMETABLE — hover image peek (desktop pointer only)
     ========================================================= */
  (function peek() {
    const el = $('.tt__peek');
    const rows = $$('.tt__row');
    if (!el || !rows.length) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const img = $('img', el);
    if (!img) return;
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
    const aim = (e) => { tx = Math.min(e.clientX + 170, window.innerWidth - 140); ty = e.clientY; };

    rows.forEach((r) => {
      r.addEventListener('mouseenter', (e) => {
        const src = r.getAttribute('data-img');
        if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
        aim(e);
        if (!placed || !on) { px = tx; py = ty; placed = true; }
        on = true;
        el.classList.add('is-on');
        kick();
      });
      r.addEventListener('mousemove', (e) => { aim(e); kick(); });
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
    const btnPrev = $('.lb__prev', lb);
    const btnNext = $('.lb__next', lb);
    if (!lbImg || !btnClose) return;
    let gi = 0;
    let lastFocus = null;

    function show(i) {
      gi = (i + items.length) % items.length;
      const it = items[gi];
      const im = $('img', it);
      if (!im) return;
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      if (lbCap) lbCap.textContent = (it.getAttribute('data-cap') || '') + '  —  ' + String(gi + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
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
    if (btnPrev) btnPrev.addEventListener('click', () => show(gi - 1));
    if (btnNext) btnNext.addEventListener('click', () => show(gi + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__fig')) close(); });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(gi + 1);
      else if (e.key === 'ArrowLeft') show(gi - 1);
    });
  })();

  // Esc 로 모바일 메뉴 닫기
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
})();
