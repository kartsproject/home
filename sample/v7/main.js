/* =========================================================
   K예술영재 프로젝트 — 시안 7 "THE PREMIERE" (간결판)
   매년 바뀔 수 있는 값은 아래 CONFIG 에서만 수정합니다.
   (본문에는 특정 일시 · 장소 · 연도별 수치를 넣지 않았습니다)
   ========================================================= */
const CONFIG = {
  // 문의 메일
  email: 'kgifted2026@naver.com',

  // 버튼 링크 — 비워 두면 '참여 안내' 장면으로 이동합니다
  links: {
    notice: ''    // 모집 공고 URL
  },

  // SNS — 비워 두면 아이콘이 표시되지 않습니다
  sns: {
    youtube: 'https://www.youtube.com/',
    instagram: 'https://www.instagram.com/',
    threads: 'https://www.threads.net/',
    tiktok: 'https://www.tiktok.com/'
  }
};

(() => {
  'use strict';

  const docEl = document.documentElement;
  const $ = (s, c = document) => (c ? c.querySelector(s) : null);
  const $$ = (s, c = document) => (c ? Array.from(c.querySelectorAll(s)) : []);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad2 = n => String(n).padStart(2, '0');

  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let ANIM = hasGsap && !reduced && !docEl.classList.contains('static');
  let lenis = null;
  let filmOn = !reduced;

  function goStatic() {
    ANIM = false;
    docEl.classList.remove('anim', 'intro');
    docEl.classList.add('static');
  }
  if (ANIM) window.__v7ready = true;
  else goStatic();

  const bars = $$('.lb');
  const lbBase = () => parseFloat(getComputedStyle(docEl).getPropertyValue('--lb')) || 52;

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
      lenis.scrollTo(y, { duration: immediate ? 0 : 1.6, immediate: !!immediate, force: true });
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
    if (!menuBtn || !menu) return;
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
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (menu) menu.setAttribute('aria-hidden', 'true');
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
    if (!frames.length || !lbImg) return;
    lbIdx = (i + frames.length) % frames.length;
    const f = frames[lbIdx];
    const im = $('img', f);
    if (!im) return;
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    if (lbFrame) lbFrame.textContent = 'FRAME ' + pad2(lbIdx + 1);
    if (lbCap) lbCap.textContent = f.dataset.cap || '';
  }
  function openLb(i) {
    if (!lb) return;
    lastFocus = document.activeElement;
    showLb(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    hideLoupe();
    if (lenis) lenis.stop();
    const c = $('.lightbox__close', lb);
    if (c) c.focus({ preventScroll: true });
  }
  function closeLb() {
    if (!lbIsOpen()) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    if (lenis && !docEl.classList.contains('menu-open')) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function setupGallery() {
    if (!lb || !lbImg || !frames.length) return;
    frames.forEach((f, i) => f.addEventListener('click', () => openLb(i)));
    const closeBtn = $('.lightbox__close', lb);
    const prev = $('.lightbox__nav--prev', lb);
    const next = $('.lightbox__nav--next', lb);
    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    if (prev) prev.addEventListener('click', () => showLb(lbIdx - 1));
    if (next) next.addEventListener('click', () => showLb(lbIdx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

    const fine = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (!loupe || !fine || reduced) return;
    const Z = 2.6;
    const R = 95;
    frames.forEach(f => {
      const im = $('img', f);
      if (!im) return;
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
     Scene tracker · HUD · progress bar
     The HUD label is always derived from the section whose box
     covers the vertical centre of the viewport (pin-safe), plus
     an optional data-sub (e.g. the field currently cut to).
     --------------------------------------------------------- */
  const scenes = $$('main > section[data-scene]');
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
  let hudLabel = '';

  function sceneLabel(s) {
    const t = s.dataset.title || '';
    return s.dataset.sub ? t + ' · ' + s.dataset.sub : t;
  }

  function buildMarks() {
    if (!scrub || !marksWrap) return;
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
        scrollToY(i === 0 ? 0 : (scenePos[i] || 0) + 2);
      });
      marksWrap.appendChild(b);
      marks.push(b);
    });
    scrub.addEventListener('click', e => {
      const r = scrub.getBoundingClientRect();
      if (!r.width) return;
      scrollToY(clamp((e.clientX - r.left) / r.width, 0, 1) * maxScroll);
    });
  }

  function layoutMarks() {
    maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    scenePos = scenes.map(topOf);
    marks.forEach((m, i) => { m.style.left = (clamp(scenePos[i] / maxScroll, 0, 1) * 100).toFixed(3) + '%'; });
  }

  function currentSceneIndex() {
    const mid = window.innerHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].getBoundingClientRect().top <= mid) idx = i;
    }
    return idx;
  }

  function updateScene() {
    if (!scenes.length) return;
    const idx = currentSceneIndex();
    const s = scenes[idx];
    const changed = idx !== curScene;
    const first = curScene === -1;
    curScene = idx;

    const label = s.dataset.scene + '|' + sceneLabel(s);
    if (label !== hudLabel) {
      hudLabel = label;
      if (hudSc) hudSc.textContent = s.dataset.scene || '';
      if (hudTitle) hudTitle.textContent = sceneLabel(s);
      if (hudScene && changed) {
        hudScene.classList.remove('flick');
        void hudScene.offsetWidth;
        hudScene.classList.add('flick');
      }
    }
    if (changed) {
      marks.forEach((m, k) => m.classList.toggle('is-on', k === idx));
      if (!first) cut();
    }
    if (fill) {
      const progress = clamp(window.pageYOffset / maxScroll, 0, 1);
      fill.style.width = (progress * 100).toFixed(3) + '%';
    }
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
    if (!ANIM || !filmOn || !bars.length || docEl.classList.contains('intro')) return;
    const base = lbBase();
    const extra = window.innerHeight * (strength || 0.12);
    if (cutTl) cutTl.kill();
    cutTl = gsap.timeline({ onComplete: () => gsap.set(bars, { clearProps: 'height' }) })
      .to(bars, { height: base + extra, duration: 0.34, ease: 'power3.in' })
      .to(bars, { height: base, duration: 0.9, ease: 'expo.out' });
  }

  /* ---------------------------------------------------------
     SCENE 03 — Fields (one pinned scene, 4 cuts)
     --------------------------------------------------------- */
  const F = { sec: $('#fields'), panels: [], dots: [], cur: -1, st: null };

  function setField(i) {
    if (!F.panels.length || i === F.cur) return;
    const first = F.cur === -1;
    F.cur = i;
    F.panels.forEach((p, k) => p.classList.toggle('is-on', k === i));
    F.dots.forEach((d, k) => {
      d.classList.toggle('is-on', k === i);
      if (k === i) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    F.sec.dataset.sub = F.panels[i].dataset.name || '';
    updateScene();
    if (!first) cut(0.08);
  }

  function setupFields() {
    if (!F.sec) return;
    F.panels = $$('.field', F.sec);
    F.dots = $$('.fdots button', F.sec);
    F.dots.forEach((d, i) => d.addEventListener('click', () => {
      const n = F.panels.length;
      if (F.st && n) {
        scrollToY(F.st.start + ((i + 0.5) / n) * (F.st.end - F.st.start));
      } else if (F.panels[i]) {
        scrollToY(topOf(F.panels[i]));
      }
    }));
  }

  function buildFields() {
    if (!F.sec || !F.panels.length) return;
    const n = F.panels.length;
    const idxOf = p => Math.min(n - 1, Math.floor(p * n));
    setField(0);
    F.st = ScrollTrigger.create({
      trigger: F.sec,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 0.7 * n,
      pin: true,
      anticipatePin: 1,
      onUpdate: self => setField(idxOf(self.progress)),
      onRefresh: self => setField(idxOf(self.progress))
    });
  }

  /* ---------------------------------------------------------
     SCENE 04 — Journey (4-clip editing timeline)
     --------------------------------------------------------- */
  const J = { sec: $('#journey'), clips: [], imgs: [], steps: [], ph: null, cur: -1, st: null };

  function activateJourney(i) {
    if (i === J.cur) return;
    J.cur = i;
    J.clips.forEach((c, k) => {
      c.classList.toggle('is-on', k === i);
      c.setAttribute('aria-pressed', String(k === i));
    });
    J.imgs.forEach((m, k) => m.classList.toggle('is-on', k === i));
    J.steps.forEach((d, k) => d.classList.toggle('is-on', k === i));
  }

  function setJourneyP(p) {
    const n = J.steps.length;
    if (!n) return;
    if (J.ph) J.ph.style.left = (clamp(p, 0, 1) * 100).toFixed(3) + '%';
    activateJourney(Math.min(n - 1, Math.floor(clamp(p, 0, 1) * n)));
  }

  function setupJourney() {
    if (!J.sec) return;
    J.clips = $$('.clip', J.sec);
    J.imgs = $$('.mon-img', J.sec);
    J.steps = $$('.step', J.sec);
    J.ph = $('.tl__playhead', J.sec);
    J.clips.forEach((c, i) => c.addEventListener('click', () => {
      const n = J.clips.length;
      if (J.st && n) {
        scrollToY(J.st.start + ((i + 0.5) / n) * (J.st.end - J.st.start));
      } else {
        activateJourney(i);
      }
    }));
  }

  function buildJourney() {
    if (!J.sec || !J.steps.length) return;
    J.st = ScrollTrigger.create({
      trigger: J.sec,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 0.55 * J.steps.length,
      pin: true,
      anticipatePin: 1,
      onUpdate: self => setJourneyP(self.progress),
      onRefresh: self => setJourneyP(self.progress)
    });
    setJourneyP(0);
  }

  /* ---------------------------------------------------------
     SCENE 05 — Strengths (3 interview beats)
     --------------------------------------------------------- */
  function buildStrengths() {
    const sec = $('#strengths');
    if (!sec) return;
    const items = $$('.iv', sec);
    const bgs = $$('.iv__bg', sec);
    const cnt = $('.iv__count b', sec);
    const n = items.length;
    if (!n) return;
    let cur = -1;
    const set = i => {
      if (i === cur) return;
      const first = cur === -1;
      cur = i;
      items.forEach((x, k) => x.classList.toggle('is-on', k === i));
      bgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
      if (cnt) cnt.textContent = pad2(i + 1);
      if (!first) cut(0.06);
    };
    set(0);
    ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 0.6 * n,
      pin: true,
      anticipatePin: 1,
      onUpdate: self => set(Math.min(n - 1, Math.floor(self.progress * n)))
    });
  }

  /* ---------------------------------------------------------
     Simple reveals (about · vision · gallery · join)
     --------------------------------------------------------- */
  function buildReveals() {
    $$('.reveal').forEach(el => {
      gsap.fromTo(el, { y: 36, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' }
      });
    });
    $$('.filmroll').forEach((r, i) => {
      const dir = i % 2 ? 1 : -1;
      gsap.fromTo(r, { xPercent: dir * 10, opacity: 0 }, {
        xPercent: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: r, start: 'top 92%', toggleActions: 'play none none reverse' }
      });
    });
    const pt = $$('.post__title .mask > span');
    if (pt.length) {
      gsap.fromTo(pt, { yPercent: 105 }, {
        yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12,
        scrollTrigger: { trigger: '.post__title', start: 'top 85%', toggleActions: 'play none none reverse' }
      });
    }
  }

  /* ---------------------------------------------------------
     Cold-open intro (≈4.5s, skippable)
     --------------------------------------------------------- */
  let introDone = false;
  let introTl = null;
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    const out = [];
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'ch';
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
    if (window.gsap) {
      gsap.set(bars, { clearProps: 'height' });
      gsap.set($$('.hero__card > *'), { clearProps: 'all' });
    }
    updateScene();
  }
  function runIntro() {
    const pro = $('.prologue');
    if (!docEl.classList.contains('intro') || !pro || window.pageYOffset > 40) { endIntro(); return; }
    const ko = $('.sub__ko', pro);
    const en = $('.sub__en', pro);
    const chars = ko ? splitChars(ko) : [];
    if (ko) gsap.set(ko, { opacity: 1 });
    if (chars.length) gsap.set(chars, { opacity: 0 });
    const cardItems = $$('.hero__card > *');

    const tl = gsap.timeline({ delay: 0.25 });
    introTl = tl;
    if (chars.length) tl.to(chars, { opacity: 1, duration: 0.01, stagger: 0.05 }, 0);
    if (en) tl.fromTo(en, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6 }, '>-0.1');
    tl.to(pro, { opacity: 0, duration: 0.45, ease: 'power2.in' }, '>+0.5')
      .addLabel('open')
      .to(bars, { height: () => lbBase(), duration: 1.3, ease: 'expo.inOut' }, 'open-=0.1');
    if (cardItems.length) {
      tl.fromTo(cardItems, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 'open+=0.45');
    }

    const onScrollSkip = () => { if (window.pageYOffset > 40) skip(); };
    const cleanup = () => {
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('scroll', onScrollSkip);
    };
    function skip() {
      if (introDone) return;
      tl.progress(1);
      endIntro();
      cleanup();
    }
    tl.eventCallback('onComplete', () => { endIntro(); cleanup(); });

    const btn = $('.prologue__skip', pro);
    if (btn) btn.addEventListener('click', skip);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    window.addEventListener('keydown', skip);
    window.addEventListener('scroll', onScrollSkip, { passive: true });
  }

  /* ---------------------------------------------------------
     ANIMATED BUILD
     --------------------------------------------------------- */
  function initAnim() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => { if (lenis) lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // created in document order (top → bottom) so pin spacing resolves correctly
    buildFields();
    buildJourney();
    buildStrengths();
    buildReveals();

    ScrollTrigger.addEventListener('refresh', () => { layoutMarks(); updateScene(); });
    runIntro();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (ANIM) ScrollTrigger.refresh(); });
    }
  }

  function bailToStatic(err) {
    if (window.console) console.error('[v7] animation init failed, falling back to static', err);
    try {
      if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(t => t.kill(true));
      if (introTl) introTl.kill();
      if (lenis) { lenis.destroy(); lenis = null; }
      if (window.gsap) {
        gsap.set($$('.lb, .prologue, .prologue .ch, .prologue .sub__ko, .prologue .sub__en, .hero__card > *, .reveal, .filmroll, .post__title .mask > span'), { clearProps: 'all' });
      }
    } catch (e) { /* ignore */ }
    F.st = null;
    J.st = null;
    if (F.sec) delete F.sec.dataset.sub;
    introDone = true;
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
  setupFields();
  setupJourney();
  buildMarks();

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
  updateScene();

  window.addEventListener('scroll', onScroll, { passive: true });
  let rT = null;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { layoutMarks(); updateScene(); }, 150);
  });
  window.addEventListener('load', () => { layoutMarks(); updateScene(); });
})();
