/* =========================================================
   K예술영재 프로젝트 — 시안 7 "THE PREMIERE"
   매년 바뀔 수 있는 값은 아래 CONFIG 에서만 수정합니다.
   (본문에는 특정 일시 · 장소 · 연도별 수치를 넣지 않았습니다)
   ========================================================= */
const CONFIG = {
  // 문의 메일
  email: 'kgifted2026@naver.com',

  // 버튼 링크 — 비워 두면 '참여 안내' 장면으로 이동합니다
  links: {
    notice: '',   // 공지사항 / 모집 공고 URL
    press: '',    // 언론홍보 URL
    youtube: 'https://www.youtube.com/'
  },

  // SNS — 비워 두면 아이콘이 표시되지 않습니다
  sns: {
    youtube: 'https://www.youtube.com/',
    instagram: 'https://www.instagram.com/',
    threads: 'https://www.threads.net/',
    tiktok: 'https://www.tiktok.com/'
  },

  // HUD 타임코드용 가상의 러닝타임(초) — 실제 날짜/시간과 무관
  runtimeSeconds: 48 * 60
};

(() => {
  'use strict';

  const docEl = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad2 = n => String(n).padStart(2, '0');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let ANIM = hasGsap && !reduced && !docEl.classList.contains('static');
  let lenis = null;
  let filmOn = !reduced;
  let progress = 0;

  function goStatic() {
    ANIM = false;
    docEl.classList.remove('anim', 'intro');
    docEl.classList.add('static');
  }
  if (ANIM) window.__v7ready = true;
  else goStatic();

  const bars = $$('.lb');
  const lbBase = () => parseFloat(getComputedStyle(docEl).getPropertyValue('--lb')) || 52;

  function fmtTC(sec) {
    sec = Math.max(0, sec);
    const s = Math.floor(sec);
    const f = Math.floor((sec - s) * 24);
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f].map(pad2).join(':');
  }

  /* ---------------------------------------------------------
     CONFIG bindings (links · mail · sns)
     --------------------------------------------------------- */
  const SNS_ICONS = {
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm5.3-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm.2 4.3c-2.2 0-3.7 1.6-3.7 3.7s1.5 3.7 3.7 3.7c1.3 0 2.3-.5 2.9-1.4l-1.5-1c-.3.5-.8.7-1.4.7-1 0-1.7-.8-1.7-2s.7-2 1.7-2c.9 0 1.5.6 1.6 1.6h2c-.1-2-1.5-3.3-3.6-3.3z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 3c.3 2.2 1.6 3.6 3.8 3.8v3a7 7 0 0 1-3.8-1.2v6.1A5.7 5.7 0 1 1 10.8 9v3.1a2.7 2.7 0 1 0 2.7 2.7V3h3z"/></svg>'
  };
  const SNS_LABEL = { youtube: 'YouTube', instagram: 'Instagram', threads: 'Threads', tiktok: 'TikTok' };

  function bindConfig() {
    $$('[data-link]').forEach(a => {
      const key = a.getAttribute('data-link');
      if (key === 'mail') {
        if (CONFIG.email) a.href = 'mailto:' + CONFIG.email;
        return;
      }
      const url = CONFIG.links && CONFIG.links[key];
      if (url) {
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
      } else {
        a.href = '#join';
      }
    });
    $$('[data-mail]').forEach(a => {
      if (!CONFIG.email) return;
      a.href = 'mailto:' + CONFIG.email;
      a.textContent = CONFIG.email;
    });
    $$('[data-sns]').forEach(box => {
      box.innerHTML = '';
      Object.keys(CONFIG.sns || {}).forEach(k => {
        const url = CONFIG.sns[k];
        if (!url || !SNS_ICONS[k]) return;
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', SNS_LABEL[k] || k);
        a.innerHTML = SNS_ICONS[k];
        box.appendChild(a);
      });
    });
  }

  /* ---------------------------------------------------------
     Scroll helpers
     --------------------------------------------------------- */
  function topOf(el) {
    if (!el) return 0;
    const p = el.parentElement;
    const ref = (p && p.classList.contains('pin-spacer')) ? p : el;
    return ref.getBoundingClientRect().top + window.pageYOffset;
  }
  function scrollToY(y, immediate) {
    y = Math.max(0, y);
    if (lenis) {
      lenis.scrollTo(y, { duration: immediate ? 0 : 1.8, immediate: !!immediate, force: true });
    } else {
      window.scrollTo({ top: y, behavior: (reduced || immediate) ? 'auto' : 'smooth' });
    }
  }

  /* ---------------------------------------------------------
     Film FX toggle
     --------------------------------------------------------- */
  const filmBtn = $('.film-toggle');
  function setFilm(on) {
    filmOn = on;
    docEl.classList.toggle('film-off', !on);
    if (filmBtn) {
      filmBtn.setAttribute('aria-pressed', String(on));
      const b = $('b', filmBtn);
      if (b) b.textContent = on ? 'ON' : 'OFF';
    }
  }

  /* ---------------------------------------------------------
     Scene menu
     --------------------------------------------------------- */
  const menuBtn = $('.menu-btn');
  const menu = $('#scenes-menu');
  function openMenu() {
    docEl.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    const first = $('a', menu);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
  }
  function closeMenu() {
    if (!docEl.classList.contains('menu-open')) return;
    docEl.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    if (lenis && !lbIsOpen()) lenis.start();
  }

  /* ---------------------------------------------------------
     Lightbox + loupe (contact sheet)
     --------------------------------------------------------- */
  const frames = $$('.frame');
  const lb = $('.lightbox');
  const lbImg = $('.lightbox__fig img');
  const lbFrame = $('.lightbox__frame');
  const lbCap = $('.lightbox__cap');
  const loupe = $('.loupe');
  let lbIdx = 0;
  let lastFocus = null;
  const lbIsOpen = () => !!(lb && lb.classList.contains('is-open'));

  function hideLoupe() { if (loupe) loupe.classList.remove('is-on'); }

  function showLb(i) {
    lbIdx = (i + frames.length) % frames.length;
    const f = frames[lbIdx];
    const im = $('img', f);
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    lbFrame.textContent = 'FRAME ' + pad2(lbIdx + 1);
    lbCap.textContent = (f.dataset.cap ? f.dataset.cap + ' — ' : '') + im.alt;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    showLb(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    hideLoupe();
    if (lenis) lenis.stop();
    $('.lightbox__close', lb).focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lbIsOpen()) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    if (lenis && !docEl.classList.contains('menu-open')) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function setupGallery() {
    if (!lb || !frames.length) return;
    frames.forEach((f, i) => f.addEventListener('click', () => openLb(i)));
    $('.lightbox__close', lb).addEventListener('click', closeLb);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => showLb(lbIdx - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => showLb(lbIdx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!loupe || !fine) return;
    const Z = 2.6;
    const R = 95;
    frames.forEach(f => {
      const im = $('img', f);
      f.addEventListener('mouseenter', () => {
        loupe.style.backgroundImage = 'url("' + (im.currentSrc || im.src) + '")';
      });
      f.addEventListener('mouseleave', hideLoupe);
      f.addEventListener('mousemove', e => {
        const r = im.getBoundingClientRect();
        if (!r.width) return;
        const nw = im.naturalWidth || 3;
        const nh = im.naturalHeight || 2;
        const s = Math.max(r.width / nw, r.height / nh);
        const dw = nw * s;
        const dh = nh * s;
        const ox = (r.width - dw) / 2;
        const oy = (r.height - dh) / 2;
        const x = clamp(e.clientX - r.left, 0, r.width);
        const y = clamp(e.clientY - r.top, 0, r.height);
        loupe.style.backgroundSize = (dw * Z).toFixed(1) + 'px ' + (dh * Z).toFixed(1) + 'px';
        loupe.style.backgroundPosition = (-((x - ox) * Z - R)).toFixed(1) + 'px ' + (-((y - oy) * Z - R)).toFixed(1) + 'px';
        loupe.style.left = (e.clientX - R) + 'px';
        loupe.style.top = (e.clientY - R) + 'px';
        loupe.classList.add('is-on');
      });
    });
    window.addEventListener('scroll', hideLoupe, { passive: true });
  }

  /* ---------------------------------------------------------
     Scene tracker · HUD · player scrub bar
     --------------------------------------------------------- */
  const scenes = $$('main [data-scene]');
  const hudScene = $('.hud__scene');
  const hudSc = $('.hud__sc');
  const hudTitle = $('.hud__title');
  const scrub = $('.scrub');
  const fill = $('.scrub__fill');
  const marksWrap = $('.scrub__marks');
  const marks = [];
  let scenePos = [];
  let maxScroll = 1;
  let curScene = -1;

  function buildMarks() {
    scenes.forEach((s, i) => {
      const label = s.dataset.scene + ' · ' + s.dataset.title;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scrub__mark';
      b.setAttribute('aria-label', '장면 이동: ' + label);
      const sp = document.createElement('span');
      sp.textContent = label;
      b.appendChild(sp);
      b.addEventListener('click', e => {
        e.stopPropagation();
        scrollToY((scenePos[i] || 0) + 2);
      });
      marksWrap.appendChild(b);
      marks.push(b);
    });
    scrub.addEventListener('click', e => {
      const r = scrub.getBoundingClientRect();
      scrollToY(clamp((e.clientX - r.left) / r.width, 0, 1) * maxScroll);
    });
  }

  function layoutMarks() {
    maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    scenePos = scenes.map(topOf);
    marks.forEach((m, i) => { m.style.left = (clamp(scenePos[i] / maxScroll, 0, 1) * 100).toFixed(3) + '%'; });
  }

  function updateScene() {
    const mid = window.innerHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].getBoundingClientRect().top <= mid) idx = i;
    }
    if (idx !== curScene) {
      const first = curScene === -1;
      curScene = idx;
      const s = scenes[idx];
      hudSc.textContent = s.dataset.scene;
      hudTitle.textContent = s.dataset.title;
      hudScene.classList.remove('flick');
      void hudScene.offsetWidth;
      hudScene.classList.add('flick');
      marks.forEach((m, k) => m.classList.toggle('is-on', k === idx));
      if (!first) cut();
    }
    progress = clamp(window.pageYOffset / maxScroll, 0, 1);
    fill.style.width = (progress * 100).toFixed(3) + '%';
  }

  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; updateScene(); });
  }

  /* letterbox "cut" between scenes */
  let cutTl = null;
  function cut(strength) {
    if (!ANIM || !filmOn || docEl.classList.contains('intro')) return;
    const base = lbBase();
    const extra = window.innerHeight * (strength || 0.13);
    if (cutTl) cutTl.kill();
    cutTl = gsap.timeline({ onComplete: () => gsap.set(bars, { clearProps: 'height' }) })
      .to(bars, { height: base + extra, duration: 0.38, ease: 'power3.in' })
      .to(bars, { height: base, duration: 1.05, ease: 'expo.out' });
  }

  /* ---------------------------------------------------------
     End-credit roll (auto-scroll + scroll-driven)
     --------------------------------------------------------- */
  const rollSec = $('.endroll');
  const rollView = $('.endroll__view');
  const rollList = $('.endroll__list');
  let rollAuto = 0;
  let rollHover = false;
  let rollLen = 0;

  function measureRoll() { rollLen = rollList ? rollList.offsetHeight : 0; }

  function rollTick(dt) {
    if (!ANIM || !rollSec || !rollList) return;
    const H = window.innerHeight;
    const r = rollSec.getBoundingClientRect();
    if (r.top > H) { rollAuto = 0; return; }
    if (r.bottom < -50) return;
    const total = r.height - H;
    const p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    const vh = rollView.clientHeight || H;
    if (filmOn && !rollHover && r.top <= 0 && r.bottom >= H) rollAuto += dt * 40;
    const span = rollLen + vh;
    if (span <= 0) return;
    const raw = rollAuto + p * (rollLen + vh * 0.5);
    const off = ((raw % span) + span) % span;
    rollList.style.transform = 'translate3d(0,' + (vh - off).toFixed(1) + 'px,0)';
  }

  /* ---------------------------------------------------------
     Main loop — timecode + roll
     --------------------------------------------------------- */
  const tcEls = $$('.tc');
  let elapsed = 0;
  let lastT = performance.now();
  let lastTc = '';
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    if (filmOn) elapsed += dt;
    const t = fmtTC(elapsed + progress * CONFIG.runtimeSeconds);
    if (t !== lastTc) {
      lastTc = t;
      for (let i = 0; i < tcEls.length; i++) tcEls[i].textContent = t;
    }
    rollTick(dt);
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------
     Journey (editing timeline) — shared parts
     --------------------------------------------------------- */
  const J = {};
  function setupJourney() {
    const sec = $('#journey');
    if (!sec) return;
    J.sec = sec;
    J.clips = $$('.clip', sec);
    J.imgs = $$('.mon-img', sec);
    J.details = $$('.jd', sec);
    J.ph = $('.tl__playhead', sec);
    J.name = $('.monitor__name', sec);
    J.mtc = $('.monitor__tc', sec);
    J.st = null;
    J.cur = -1;

    const ws = J.clips.map(c => parseFloat(c.style.getPropertyValue('--w')) || 1);
    const total = ws.reduce((a, b) => a + b, 0);
    J.ends = [];
    ws.reduce((acc, w) => { J.ends.push((acc + w) / total); return acc + w; }, 0);
    J.starts = J.ends.map((e, i) => (i ? J.ends[i - 1] : 0));

    // ruler labels
    const ruler = $('.tl__ruler', sec);
    for (let k = 0; k < 9; k++) {
      const em = document.createElement('em');
      em.style.left = (k / 9 * 100).toFixed(3) + '%';
      em.textContent = pad2(k) + ':00';
      ruler.appendChild(em);
    }
    // waveform
    const wave = $('.wave', sec);
    const frag = document.createDocumentFragment();
    for (let k = 0; k < 150; k++) {
      const i = document.createElement('i');
      const h = 16 + 70 * Math.abs(Math.sin(k * 0.37) * Math.cos(k * 0.113)) + 12 * Math.abs(Math.sin(k * 2.7));
      i.style.height = Math.min(96, h).toFixed(0) + '%';
      frag.appendChild(i);
    }
    wave.appendChild(frag);

    J.clips.forEach((c, i) => c.addEventListener('click', () => {
      if (J.st) {
        const mid = (J.starts[i] + J.ends[i]) / 2;
        scrollToY(J.st.start + mid * (J.st.end - J.st.start));
      } else {
        const tl = $('.tl', sec);
        const stickyOffset = window.matchMedia('(max-width: 767px)').matches && tl ? tl.offsetHeight : 0;
        scrollToY(topOf(J.details[i]) - lbBase() - stickyOffset - 24);
        activateJourney(i);
      }
    }));
    activateJourney(0);
  }

  function activateJourney(i) {
    if (i === J.cur) return;
    J.cur = i;
    J.clips.forEach((c, k) => c.classList.toggle('is-on', k === i));
    J.imgs.forEach((m, k) => m.classList.toggle('is-on', k === i));
    J.details.forEach((d, k) => d.classList.toggle('is-on', k === i));
    const h3 = $('h3', J.details[i]);
    const nm = h3 && h3.firstChild ? h3.firstChild.textContent.trim() : '';
    if (J.name) J.name.textContent = 'STEP ' + pad2(i) + ' · ' + nm;
  }

  function setJourneyP(p) {
    J.ph.style.left = (p * 100).toFixed(3) + '%';
    J.mtc.textContent = fmtTC(p * 9 * 60);
    let i = J.ends.findIndex(e => p < e);
    if (i < 0) i = J.ends.length - 1;
    activateJourney(i);
  }

  /* ---------------------------------------------------------
     ANIMATED BUILD (GSAP)
     --------------------------------------------------------- */
  function stepper(sec, n, lenVh, prio, onIdx, tl) {
    let cur = -1;
    const set = i => { if (i !== cur) { cur = i; onIdx(i); } };
    set(0);
    const cfg = {
      trigger: sec,
      start: 'top top',
      end: () => '+=' + window.innerHeight * lenVh,
      pin: true,
      anticipatePin: 1,
      refreshPriority: prio,
      onUpdate: self => set(Math.min(n - 1, Math.floor(self.progress * n)))
    };
    if (tl) { cfg.animation = tl; cfg.scrub = 1; }
    return ScrollTrigger.create(cfg);
  }

  function buildOpening() {
    const sec = $('#opening');
    const cards = $$('.credit', sec);
    const tl = gsap.timeline();
    cards.forEach((c, i) => {
      const t = i * 2.6;
      tl.fromTo(c, { opacity: 0, y: 40, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power2.out' }, t)
        .to(c, { opacity: 0, y: -40, filter: 'blur(14px)', duration: 1, ease: 'power2.in' }, t + 1.7);
    });
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: () => '+=' + window.innerHeight * 3,
      pin: true, anticipatePin: 1, scrub: 1, animation: tl, refreshPriority: 100
    });
  }

  function buildAbout() {
    const sec = $('#about');
    const lines = $$('.narr__line', sec);
    const img = $('.about__bg img', sec);
    const tl = gsap.timeline().fromTo(img, { scale: 1.06 }, { scale: 1.3, ease: 'none', duration: 1 });
    stepper(sec, lines.length, 3.4, 90, i => {
      lines.forEach((l, k) => l.classList.toggle('is-on', k === i));
      sec.classList.toggle('is-slate', i >= 2);
    }, tl);
  }

  function buildVision() {
    const sec = $('#vision');
    const chaps = $$('.chap', sec);
    const dots = $$('.chap-dots li', sec);
    let first = true;
    stepper(sec, chaps.length, 3.6, 80, i => {
      chaps.forEach((c, k) => c.classList.toggle('is-on', k === i));
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
      if (!first) cut(0.07);
      first = false;
    });
  }

  function buildFields() {
    const secs = $$('.fscene');
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (min-height: 560px)', () => {
      secs.forEach((sec, i) => {
        const img = $('.fscene__bg img', sec);
        const strip = $('.strip', sec);
        const track = $('.strip__track', sec);
        const title = $('.fscene__title', sec);
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        tl.fromTo(img, { scale: 1.04 }, { scale: 1.22, duration: 1 }, 0)
          .fromTo(title, { x: 0 }, { x: () => -window.innerWidth * 0.035, duration: 1 }, 0)
          .fromTo(track,
            { x: () => strip.clientWidth * 0.32 },
            { x: () => Math.min(0, strip.clientWidth - track.offsetWidth), duration: 0.9 }, 0.06);
        ScrollTrigger.create({
          trigger: sec, start: 'top top', end: () => '+=' + window.innerHeight * 2.2,
          pin: true, anticipatePin: 1, scrub: 1, animation: tl,
          invalidateOnRefresh: true, refreshPriority: 70 - i * 2
        });
      });
    });
    mm.add('(max-width: 767px), (max-height: 559px)', () => {
      secs.forEach((sec, i) => {
        const img = $('.fscene__bg img', sec);
        gsap.fromTo(img, { scale: 1.04 }, {
          scale: 1.2, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true, refreshPriority: 70 - i * 2 }
        });
      });
    });
    secs.forEach((sec, i) => {
      const parts = $$('.fscene__en, .fscene__ko', sec);
      gsap.fromTo(parts, { yPercent: 105 }, {
        yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: sec, start: 'top 70%', toggleActions: 'play none none reverse', refreshPriority: 69 - i * 2 }
      });
    });
  }

  function buildJourney() {
    if (!J.sec) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (min-height: 560px)', () => {
      J.st = ScrollTrigger.create({
        trigger: J.sec, start: 'top top', end: () => '+=' + window.innerHeight * 4.2,
        pin: true, anticipatePin: 1, refreshPriority: 50,
        onUpdate: self => setJourneyP(self.progress),
        onRefresh: self => setJourneyP(self.progress)
      });
      setJourneyP(0);
      return () => { J.st = null; };
    });
    mm.add('(max-width: 767px), (max-height: 559px)', () => {
      const place = i => { J.ph.style.left = (((J.starts[i] + J.ends[i]) / 2) * 100).toFixed(3) + '%'; };
      J.details.forEach((d, i) => {
        ScrollTrigger.create({
          trigger: d, start: 'top 62%', end: 'bottom 62%', refreshPriority: 49,
          onToggle: self => { if (self.isActive) { activateJourney(i); place(i); } }
        });
      });
      activateJourney(0);
      place(0);
    });
  }

  function buildStrengths() {
    const sec = $('#strengths');
    const items = $$('.iv', sec);
    const bgs = $$('.iv__bg', sec);
    const cnt = $('.iv__count b', sec);
    let first = true;
    stepper(sec, items.length, 4, 40, i => {
      items.forEach((x, k) => x.classList.toggle('is-on', k === i));
      bgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
      if (cnt) cnt.textContent = pad2(i + 1);
      if (!first) cut(0.06);
      first = false;
    });
  }

  function buildGallery() {
    $$('.filmroll').forEach((r, i) => {
      const dir = i % 2 ? 1 : -1;
      gsap.fromTo(r, { xPercent: dir * 12, rotation: dir * 2.5, opacity: 0 }, {
        xPercent: 0, rotation: dir * -0.35, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: r, start: 'top 96%', end: 'top 62%', scrub: 1 }
      });
    });
  }

  function buildReveals() {
    const pt = $$('.post__title .mask > span');
    if (pt.length) {
      gsap.fromTo(pt, { yPercent: 105 }, {
        yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.14,
        scrollTrigger: { trigger: '.post__title', start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    }
    $$('.sheet__head, .post__serif, .casting, .post__cta, .post__links, .post__contact, .fin__word').forEach(el => {
      gsap.fromTo(el, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' }
      });
    });
  }

  /* Cold open intro */
  let introDone = false;
  let introTl = null;
  function splitChars(el) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    const out = [];
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      el.appendChild(s);
      out.push(s);
    }
    return out;
  }
  function endIntro() {
    if (introDone) return;
    introDone = true;
    docEl.classList.remove('intro');
    if (!hasGsap) return;
    gsap.set(bars, { clearProps: 'height' });
    gsap.set($$('.cold__card > *, .cold__en, .cold__ko'), { clearProps: 'all' });
  }
  function runIntro() {
    if (!docEl.classList.contains('intro') || window.pageYOffset > 40) { endIntro(); return; }
    const pro = $('.prologue');
    const kos = $$('.sub__ko', pro);
    const ens = $$('.sub__en', pro);
    const chars = kos.map(splitChars);
    gsap.set(kos, { opacity: 1 });
    gsap.set(chars.flat(), { opacity: 0 });

    const card = $('.cold__card');
    const pre = $('.cold__pre', card);
    const h1 = $('.cold__title', card);
    const en = $('.cold__en', card);
    const ko = $('.cold__ko', card);
    const serif = $('.cold__serif', card);
    const fields = $('.cold__fields', card);

    const tl = gsap.timeline({ delay: 0.4, onComplete: endIntro });
    introTl = tl;
    tl.to(chars[0], { opacity: 1, duration: 0.01, stagger: 0.1 }, 0)
      .fromTo(ens[0], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 1 }, '>-0.05')
      .to(chars[1], { opacity: 1, duration: 0.01, stagger: 0.1 }, '>+0.2')
      .fromTo(ens[1], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 1 }, '>-0.05')
      .to(pro, { opacity: 0, duration: 0.8, ease: 'power2.in' }, '>+1.1')
      .addLabel('open')
      .to(bars, { height: () => lbBase(), duration: 2.1, ease: 'expo.inOut' }, 'open-=0.1')
      .set(h1, { opacity: 1 }, 'open+=0.9')
      .fromTo(en, { opacity: 0, letterSpacing: '0.5em', scale: 1.06 }, { opacity: 1, letterSpacing: '0.04em', scale: 1, duration: 2.6, ease: 'expo.out' }, 'open+=0.9')
      .fromTo(ko, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 'open+=1.7')
      .fromTo(pre, { opacity: 0 }, { opacity: 1, duration: 1 }, 'open+=2')
      .fromTo(serif, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }, 'open+=2.2')
      .fromTo(fields, { opacity: 0 }, { opacity: 1, duration: 1 }, 'open+=2.5');

    const skip = () => {
      if (introDone) return;
      tl.progress(1);
      endIntro();
      cleanup();
    };
    const onScrollSkip = () => { if (window.pageYOffset > 40) skip(); };
    const cleanup = () => {
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('scroll', onScrollSkip);
    };
    const btn = $('.prologue__skip');
    if (btn) btn.addEventListener('click', skip);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('keydown', skip);
    window.addEventListener('scroll', onScrollSkip, { passive: true });
    tl.eventCallback('onComplete', () => { endIntro(); cleanup(); });
  }

  function initAnim() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.2,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => { if (lenis) lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    buildOpening();
    buildAbout();
    buildVision();
    buildFields();
    buildJourney();
    buildStrengths();
    buildGallery();
    buildReveals();

    ScrollTrigger.addEventListener('refresh', () => { layoutMarks(); measureRoll(); updateScene(); });
    runIntro();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  function bailToStatic(err) {
    if (window.console) console.error('[v7] animation init failed, falling back to static', err);
    try {
      if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(t => t.kill(true));
      if (introTl) introTl.kill();
      if (lenis) { lenis.destroy(); lenis = null; }
      if (window.gsap) {
        gsap.set($$('.credit, .cold__card > *, .cold__en, .cold__ko, .fscene__en, .fscene__ko, .fscene__title, .strip__track, .fscene__bg img, .about__bg img, .post__title .mask > span, .filmroll, .lb, .prologue, .prologue .ch, .prologue .sub__ko, .prologue .sub__en, .sheet__head, .post__serif, .casting, .post__cta, .post__links, .post__contact, .fin__word'), { clearProps: 'all' });
      }
    } catch (e) { /* ignore */ }
    J.st = null;
    goStatic();
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  bindConfig();
  setFilm(filmOn);
  if (filmBtn) filmBtn.addEventListener('click', () => setFilm(!filmOn));
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      if (docEl.classList.contains('menu-open')) closeMenu();
      else openMenu();
    });
  }
  setupGallery();
  setupJourney();
  buildMarks();

  if (rollView) {
    rollView.addEventListener('mouseenter', () => { rollHover = true; });
    rollView.addEventListener('mouseleave', () => { rollHover = false; });
  }

  // in-page anchors (handles pinned sections correctly)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) { e.preventDefault(); return; }
    const t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    closeMenu();
    scrollToY(id === 'top' ? 0 : topOf(t) + 2);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeLb(); closeMenu(); }
    if (lbIsOpen()) {
      if (e.key === 'ArrowLeft') showLb(lbIdx - 1);
      if (e.key === 'ArrowRight') showLb(lbIdx + 1);
    }
  });

  if (ANIM) {
    try { initAnim(); } catch (err) { bailToStatic(err); }
  }
  if (!ANIM) endIntro();

  layoutMarks();
  measureRoll();
  updateScene();

  window.addEventListener('scroll', onScroll, { passive: true });
  let rT = null;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { layoutMarks(); measureRoll(); updateScene(); }, 150);
  });
  window.addEventListener('load', () => { layoutMarks(); measureRoll(); updateScene(); });

  requestAnimationFrame(loop);
})();
