/* =========================================================
   K예술영재 프로젝트 — THE STAGE · interactions (간결판)
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const CFG = window.SITE_CONFIG || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (!hasGSAP) root.classList.add('no-anim');

  const FIELDS = [
    { key: 'music', color: '#f2b347' },
    { key: 'dance', color: '#ff6f96' },
    { key: 'trad', color: '#ef4b3c' },
    { key: 'art', color: '#5d7dff' }
  ];

  /* ---------------- config → DOM ---------------- */
  const ICONS = {
    youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.8 3.1-5.8 3.1Z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2.2c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.7-1.4 4-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-4-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4 3.7 5.3 2.4 8 2.3c1-.1 1.3-.1 4-.1ZM12 .4C9.2.4 8.8.4 7.8.5 4.1.7 2.1 2.7 1.9 6.4 1.8 7.4 1.8 7.8 1.8 12s0 4.6.1 5.6c.2 3.7 2.2 5.7 5.9 5.9 1 .1 1.4.1 4.2.1s3.2 0 4.2-.1c3.7-.2 5.7-2.2 5.9-5.9.1-1 .1-1.4.1-5.6s0-4.6-.1-5.6C21.9 2.7 19.9.7 16.2.5 15.2.4 14.8.4 12 .4Z"/>',
    threads: '<path d="M17.7 11.1c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.7-4.6-4.7h-.1c-1.6 0-3 .7-3.9 2l1.5 1c.7-1 1.7-1.2 2.4-1.2 1 0 1.7.3 2.2.9.3.4.6 1 .7 1.7-.8-.1-1.7-.2-2.6-.1-2.6.2-4.3 1.7-4.2 3.8.1 1.1.6 2 1.5 2.6.8.5 1.8.8 2.9.7 1.4-.1 2.5-.6 3.3-1.6.6-.8 1-1.7 1.1-2.9.7.4 1.2.9 1.5 1.6.5 1.1.5 2.9-.9 4.3-1.3 1.3-2.8 1.8-5.1 1.8-2.6 0-4.5-.8-5.8-2.4-1.2-1.5-1.8-3.6-1.8-6.4s.6-4.9 1.8-6.4c1.3-1.6 3.2-2.4 5.8-2.4s4.6.8 5.9 2.4c.6.8 1.1 1.8 1.4 2.9l1.8-.5c-.4-1.4-1-2.6-1.8-3.6C17.2 1.3 14.9.3 12 .3 9 .3 6.7 1.3 5.1 3.3 3.7 5.1 3 7.6 3 10.9v.1c0 3.2.7 5.8 2.1 7.6 1.6 2 3.9 3 6.9 3 2.6 0 4.5-.7 6.1-2.3 2.1-2.1 2-4.7 1.3-6.3-.5-1.1-1.4-2-2.6-2.6l.9.7Zm-4.4 4.2c-1.1.1-2.3-.4-2.3-1.5 0-.8.6-1.7 2.4-1.8h.6c.6 0 1.3.1 1.8.2-.2 2.5-1.4 3-2.5 3.1Z"/>',
    tiktok: '<path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.3V2h-3.5v13.7a2.9 2.9 0 1 1-2-2.8V9.4a6.4 6.4 0 1 0 5.5 6.3V8.8a8.3 8.3 0 0 0 4.8 1.5V6.9l-1-.2Z"/>'
  };
  const sns = CFG.sns || {};
  $$('[data-sns]').forEach(box => {
    box.innerHTML = Object.keys(ICONS).filter(k => sns[k]).map(k =>
      `<a href="${sns[k]}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg></a>`).join('');
  });
  $$('[data-mail]').forEach(a => { if (CFG.email) { a.href = 'mailto:' + CFG.email; a.textContent = CFG.email; } });
  $$('[data-link]').forEach(a => {
    const k = a.dataset.link;
    const url = k === 'mail' ? (CFG.email ? 'mailto:' + CFG.email : '') : (CFG.links || {})[k];
    if (url) { a.href = url; if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; } }
    else a.href = '#join';
  });

  /* gallery (한 줄, 6~8장 권장) */
  const gal = CFG.gallery || {};
  $$('[data-gallery-row]').forEach(track => {
    const list = (Array.isArray(gal) ? gal : gal[track.dataset.galleryRow]) || [];
    const html = list.map(n => `<button type="button" data-full="assets/img/${n}.jpg" aria-label="사진 크게 보기"><img src="assets/img/${n}.jpg" alt="K예술영재 프로젝트 현장 사진" loading="lazy"></button>`).join('');
    // 무한 흐름용 복제본은 보조기기·탭 순서에서 제외
    track.innerHTML = html + html.replace(/aria-label="사진 크게 보기"/g, 'aria-hidden="true" tabindex="-1"');
  });

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToEl = target => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else if (typeof target === 'number') scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------------- menu ---------------- */
  const menuBtn = $('.menu-btn');
  const fullmenu = $('#fullmenu');
  function closeMenu() {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    menuBtn && menuBtn.setAttribute('aria-expanded', 'false');
    fullmenu && fullmenu.setAttribute('aria-hidden', 'true');
    lenis && lenis.start();
  }
  if (menuBtn) menuBtn.addEventListener('click', () => {
    if (document.body.classList.contains('menu-open')) return closeMenu();
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    fullmenu && fullmenu.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
  });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id === '#top' || id === '#' ? 0 : $(id);
    if (el === null) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
  }));

  /* ---------------- lightbox ---------------- */
  const lb = $('.lightbox'), lbImg = lb && lb.querySelector('img');
  function closeLightbox() {
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lenis && lenis.start();
  }
  if (lb && lbImg) {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-full]');
      if (!b) return;
      lbImg.src = b.dataset.full; lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
    });
    lb.addEventListener('click', e => { if (e.target !== lbImg) closeLightbox(); });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeLightbox(); } });

  /* ---------------- header state ---------------- */
  const header = $('.header');
  if (header) {
    let lastY = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-hidden', y > lastY && y > innerHeight * 0.9 && !document.body.classList.contains('menu-open'));
      lastY = y;
    }, { passive: true });
  }

  const navLinks = $$('.gnb a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(ents => ents.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  /* ---------------- cursor + magnetic ---------------- */
  const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
  if (!isTouch && cursor && dot && ring && label) {
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a,button');
      cursor.classList.toggle('is-hover', !!t);
      const lab = e.target.closest('.grow__track button') ? 'VIEW' : (e.target.closest('.field') && root.classList.contains('h-scroll') ? 'SCROLL' : '');
      cursor.classList.toggle('is-label', !!lab);
      label.textContent = lab;
    });
  }
  if (!isTouch) $$('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    el.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1), color .4s';
  });

  /* ---------------- hero: particle morph canvas ---------------- */
  const particles = (() => {
    const cv = $('.hero__canvas');
    if (!cv || reduce) return null;
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    let W = 0, H = 0;
    const DPR = Math.min(devicePixelRatio || 1, 2);
    const N = innerWidth < 760 ? 650 : 1500;
    const P = Array.from({ length: N }, (_, i) => ({ u: i / N, s: Math.random(), x: Math.random() * innerWidth, y: Math.random() * innerHeight }));
    let mode = 0, t = 0, running = true;
    let col = [242, 179, 71], target = col.slice();
    const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
    function resize() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    resize(); addEventListener('resize', resize);
    const cx = () => (W > 900 ? W * 0.64 : W * 0.5), cy = () => H * 0.42;
    const F = [
      // music — layered sound waves
      (p) => { const L = 7, k = Math.floor(p.u * L), u = (p.u * L) % 1; const amp = H * 0.075 * (0.5 + 0.5 * Math.sin(t * 0.6 + k)); return [u * W * 1.1 - W * 0.05, H * 0.46 + (k - 3) * H * 0.045 + Math.sin(u * 9 + t * 1.4 + k * 0.8) * amp + Math.sin(u * 23 + t * 2.2) * 4 * p.s]; },
      // dance — flowing ribbon
      (p) => { const a = p.u * Math.PI * 2, off = (p.s - 0.5) * 46 * Math.sin(a * 3 + t); const x = cx() + Math.sin(3 * a + t * 0.35) * Math.min(W, 1400) * 0.28; const y = cy() + Math.sin(2 * a + t * 0.22) * H * 0.3; return [x + off * Math.cos(a * 2 + t), y + off * Math.sin(a * 3)]; },
      // traditional — 장단 rings
      (p) => { const R = 8, k = Math.floor(p.u * R), u = (p.u * R) % 1; const ph = ((t - k * 0.09) % 1.3 + 1.3) % 1.3 / 1.3; const pulse = Math.exp(-ph * 5) * 0.12; const ang = u * Math.PI * 2 + t * 0.12 * (k % 2 ? 1 : -1); const r = Math.min(W, H) * (0.06 + k * 0.055) * (1 + pulse) + p.s * 3; return [cx() + Math.cos(ang) * r, cy() + Math.sin(ang) * r]; },
      // art — data grid drifting
      (p) => { const cols = Math.max(1, Math.round(Math.sqrt(N * W / Math.max(H, 1)))), rows = Math.ceil(N / cols), i = Math.floor(p.u * N); const gx = (i % cols + 0.5) / cols * W, gy = (Math.floor(i / cols) + 0.5) / rows * H; const n = Math.sin(gx * 0.006 + t * 0.9) * Math.cos(gy * 0.008 - t * 0.7); return [gx + n * 26, gy + Math.sin(gx * 0.01 + t) * 18 * n]; }
    ];
    function frame() {
      if (running) {
        t += 0.016;
        col = col.map((c, k) => c + (target[k] - c) * 0.04);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        const f = F[mode];
        for (const p of P) {
          const [tx, ty] = f(p);
          p.x += (tx - p.x) * (0.035 + p.s * 0.03);
          p.y += (ty - p.y) * (0.035 + p.s * 0.03);
          ctx.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${0.35 + p.s * 0.55})`;
          const sz = 1 + p.s * 1.6;
          ctx.fillRect(p.x, p.y, sz, sz);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    new IntersectionObserver(e => { running = e[0].isIntersecting; }).observe(cv);
    return { setMode(m) { mode = m; target = hex(FIELDS[m].color); P.forEach(p => { p.x += (Math.random() - 0.5) * 80; p.y += (Math.random() - 0.5) * 80; }); } };
  })();

  /* ---------------- hero: slides + word swap ---------------- */
  const slides = $$('.hero__slide');
  const words = $$('.hero__swap span');
  const idx = $$('.hero__index li');
  const DUR = 6000;
  let cur = 0, timer = null;
  root.style.setProperty('--dur', DUR / 1000 + 's');
  function setField(i) {
    const prev = cur; cur = (i + 4) % 4;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
    words.forEach((w, k) => { w.classList.toggle('is-on', k === cur); w.classList.toggle('is-out', k === prev && prev !== cur); });
    const sw = words[cur] && words[cur].getBoundingClientRect().width;
    if (sw) words[cur].parentElement.style.setProperty('--sw', sw + 'px');
    idx.forEach((li, k) => { li.classList.remove('is-active'); if (k === cur) { void li.offsetWidth; li.classList.add('is-active'); } });
    root.style.setProperty('--field', FIELDS[cur].color);
    particles && particles.setMode(cur);
    clearTimeout(timer);
    timer = setTimeout(() => setField(cur + 1), DUR);
  }
  idx.forEach((li, k) => { const b = li.querySelector('button'); b && b.addEventListener('click', () => setField(k)); });
  // 폰트 로드 후 단어 폭 다시 계산
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    const w = words[cur];
    if (w && w.getBoundingClientRect().width) w.parentElement.style.setProperty('--sw', w.getBoundingClientRect().width + 'px');
  });

  /* ---------------- about: word split (GSAP 있을 때만) ---------------- */
  if (hasGSAP && !reduce) $$('[data-reveal-words]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
  });

  /* ---------------- reveal targets ---------------- */
  const revealSel = ['.sec-label', '.h2', '.about__meta > div', '.vcard', '.drow', '.join__list li', '.join__cta', '.join__org', '.footer__row'];
  if (hasGSAP && !reduce) $$(revealSel.join(',')).forEach(el => el.classList.add('rv'));

  /* ---------------- vision tilt ---------------- */
  if (!isTouch && !reduce) $$('.tilt').forEach(c => {
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg) translateZ(0)`;
    });
    c.addEventListener('mouseleave', () => { c.style.transform = ''; });
  });

  /* ---------------- strengths hover image ---------------- */
  const flo = $('.diff__float'), floImg = flo && flo.querySelector('img');
  if (flo && floImg && !isTouch) {
    let fx = 0, fy = 0, tx = 0, ty = 0;
    $$('.drow').forEach(r => {
      r.addEventListener('mouseenter', () => { if (r.dataset.img) floImg.src = r.dataset.img; flo.classList.add('is-on'); });
      r.addEventListener('mouseleave', () => flo.classList.remove('is-on'));
    });
    addEventListener('mousemove', e => { tx = e.clientX + 170; ty = e.clientY; });
    (function l() { fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12; flo.style.left = fx + 'px'; flo.style.top = fy + 'px'; requestAnimationFrame(l); })();
  }

  /* ---------------- journey (works with or without GSAP) ---------------- */
  const jsteps = $$('.jstep'), jvs = $$('.jv'), jno = $('.journey__step-no span'), jlist = $('.journey__steps');
  // 모바일용: 단계마다 해당 이미지를 본문에 함께 넣음 (CSS로 모바일에서만 표시)
  jsteps.forEach((s, k) => {
    const src = jvs[k] && jvs[k].style.backgroundImage.replace(/^url\(["']?|["']?\)$/g, '');
    const no = s.querySelector('.jstep__no');
    if (src && no) no.insertAdjacentHTML('afterend', `<figure class="jstep__img"><img src="${src}" alt="" loading="lazy"></figure>`);
  });
  const setStep = i => {
    if (i < 0) return;
    jsteps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    jvs.forEach((v, k) => v.classList.toggle('is-on', k === i));
    if (jno) jno.textContent = String(i + 1).padStart(2, '0');
  };
  if (jsteps.length) {
    const jio = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) setStep(jsteps.indexOf(en.target)); }), { rootMargin: '-48% 0px -48% 0px' });
    jsteps.forEach(s => jio.observe(s));
  }

  /* ---------------- GSAP choreography ---------------- */
  function intro() {
    setField(0);
    if (!hasGSAP || reduce) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__title .w', { yPercent: 110, duration: 1.4, stagger: 0.12 })
      .from('.hero__eyebrow', { opacity: 0, x: -30, duration: 1 }, 0.3)
      .from('.hero__lead, .hero__cta', { opacity: 0, y: 30, duration: 1.1, stagger: 0.1 }, 0.6)
      .from('.hero__index li', { opacity: 0, x: 40, duration: 1, stagger: 0.08 }, 0.7);
    if (header) tl.from(header, { yPercent: -100, duration: 1 }, 0.5);
  }

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    const hero = $('.hero');

    if (!reduce) {
      // generic reveals
      if ($('.rv')) ScrollTrigger.batch('.rv', {
        start: 'top 88%',
        onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, overwrite: true })
      });

      // hero parallax out
      if (hero) {
        gsap.to('.hero__inner', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.hero__slides', { yPercent: 18, scale: 1.08, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      }

      // about words light up
      const ws = $$('.about__text .word');
      if (ws.length) gsap.to(ws, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.about__text', start: 'top 80%', end: 'bottom 50%', scrub: true } });

      // journey progress line
      if (jlist) ScrollTrigger.create({ trigger: jlist, start: 'top 50%', end: 'bottom 50%', onUpdate: s => jlist.style.setProperty('--p', s.progress.toFixed(3)) });

      // gallery tilt drift
      if ($('.gallery__rows')) gsap.fromTo('.gallery__rows', { rotate: -4 }, { rotate: 1, ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true } });

      // join title
      if ($('.join__title span')) gsap.from('.join__title span', { yPercent: 60, opacity: 0, stagger: 0.15, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.join__title', start: 'top 85%' } });
    }

    // horizontal fields (desktop only; CSS falls back to a vertical stack)
    const track = $('.fields__track'), pin = $('.fields__pin'), progress = $('.fields__progress b');
    if (track && pin) {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        root.classList.add('h-scroll');
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        const tween = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: pin, start: 'center center', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: s => { if (progress) gsap.set(progress, { scaleX: s.progress }); }
          }
        });
        if (!reduce) $$('.field', track).forEach(f => {
          $$('figure', f).forEach((fig, k) => gsap.fromTo(fig, { x: 60 + k * 40 }, { x: -30 - k * 30, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }));
          const bg = $('.field__bg', f);
          if (bg) gsap.fromTo(bg, { x: 200 }, { x: -200, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
          const txt = $$('.field__no, .field__name, .field__tag, .chips', f);
          if (txt.length) gsap.from(txt, { opacity: 0, y: 40, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: f, containerAnimation: tween, start: 'left 75%' } });
        });
        return () => root.classList.remove('h-scroll');
      });
    }
  }

  /* ---------------- loader ---------------- */
  const bar = $('.loader__bar i');
  const first = slides[0] && slides[0].style.backgroundImage.replace(/^\s*url\(["']?|["']?\)\s*$/g, '');
  const done = () => {
    if (document.body.classList.contains('is-loaded')) return;
    document.body.classList.add('is-loaded');
    intro();
    if (hasGSAP) setTimeout(() => ScrollTrigger.refresh(), 300);
  };
  if (first) {
    const im = new Image();
    im.onload = im.onerror = () => { if (bar) bar.style.width = '100%'; setTimeout(done, 350); };
    im.src = first;
  } else done();
  setTimeout(done, 2500); // safety
})();
