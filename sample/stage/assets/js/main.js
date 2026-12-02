/* =========================================================
   K예술영재 프로젝트 — THE STAGE · interactions
   (화면구성 콘티 Ver.1.0 · S-01 ~ S-08)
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

  /* 소식 샘플 데이터 (실제 운영 시 관리자 연동) — 최대 8개 노출 */
  const NEWS = [
    { type: 'notice', title: '2027 K예술영재 프로젝트 모집 일정 안내', summary: '2027년 모집요강은 확정되는 대로 이곳에 공지합니다.', date: '2026.11.28', url: '#' },
    { type: 'press', source: '언론사', title: 'K예술영재, 분야별 워크숍으로 첫걸음', date: '2026.11.20', url: '#' },
    { type: 'notice', title: '겨울캠프 참가자 안내', summary: '심화 멘토링 이수자를 대상으로 겨울캠프를 운영합니다.', date: '2026.11.14', url: '#' },
    { type: 'press', source: '언론사', title: '예술영재와 정상급 예술가가 만나는 1:1 심화 멘토링', date: '2026.11.07', url: '#' },
    { type: 'notice', title: '심화 멘토링 운영 안내', summary: '분야별 멘토와 개인 맞춤 코칭이 진행됩니다.', date: '2026.10.30', url: '#' },
    { type: 'press', source: '언론사', title: '음악·무용·전통예술·미술, 네 분야 예술영재 한자리에', date: '2026.10.15', url: '#' }
  ];

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isExt = u => /^https?:\/\//.test(u || '');

  /* ---------------- config → DOM ---------------- */
  const ICONS = {
    youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.8 3.1-5.8 3.1Z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2.2c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.7-1.4 4-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-4-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4 3.7 5.3 2.4 8 2.3c1-.1 1.3-.1 4-.1ZM12 .4C9.2.4 8.8.4 7.8.5 4.1.7 2.1 2.7 1.9 6.4 1.8 7.4 1.8 7.8 1.8 12s0 4.6.1 5.6c.2 3.7 2.2 5.7 5.9 5.9 1 .1 1.4.1 4.2.1s3.2 0 4.2-.1c3.7-.2 5.7-2.2 5.9-5.9.1-1 .1-1.4.1-5.6s0-4.6-.1-5.6C21.9 2.7 19.9.7 16.2.5 15.2.4 14.8.4 12 .4Z"/>',
    threads: '<path d="M17.7 11.1c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.7-4.6-4.7h-.1c-1.6 0-3 .7-3.9 2l1.5 1c.7-1 1.7-1.2 2.4-1.2 1 0 1.7.3 2.2.9.3.4.6 1 .7 1.7-.8-.1-1.7-.2-2.6-.1-2.6.2-4.3 1.7-4.2 3.8.1 1.1.6 2 1.5 2.6.8.5 1.8.8 2.9.7 1.4-.1 2.5-.6 3.3-1.6.6-.8 1-1.7 1.1-2.9.7.4 1.2.9 1.5 1.6.5 1.1.5 2.9-.9 4.3-1.3 1.3-2.8 1.8-5.1 1.8-2.6 0-4.5-.8-5.8-2.4-1.2-1.5-1.8-3.6-1.8-6.4s.6-4.9 1.8-6.4c1.3-1.6 3.2-2.4 5.8-2.4s4.6.8 5.9 2.4c.6.8 1.1 1.8 1.4 2.9l1.8-.5c-.4-1.4-1-2.6-1.8-3.6C17.2 1.3 14.9.3 12 .3 9 .3 6.7 1.3 5.1 3.3 3.7 5.1 3 7.6 3 10.9v.1c0 3.2.7 5.8 2.1 7.6 1.6 2 3.9 3 6.9 3 2.6 0 4.5-.7 6.1-2.3 2.1-2.1 2-4.7 1.3-6.3-.5-1.1-1.4-2-2.6-2.6l.9.7Zm-4.4 4.2c-1.1.1-2.3-.4-2.3-1.5 0-.8.6-1.7 2.4-1.8h.6c.6 0 1.3.1 1.8.2-.2 2.5-1.4 3-2.5 3.1Z"/>',
    tiktok: '<path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.3V2h-3.5v13.7a2.9 2.9 0 1 1-2-2.8V9.4a6.4 6.4 0 1 0 5.5 6.3V8.8a8.3 8.3 0 0 0 4.8 1.5V6.9l-1-.2Z"/>'
  };
  const SNS_NAME = { youtube: '유튜브', instagram: '인스타그램', threads: '스레드', tiktok: '틱톡' };
  const sns = CFG.sns || {};
  const snsUrl = k => sns[k] || '#';
  $$('[data-sns]').forEach(box => {
    box.innerHTML = Object.keys(ICONS).map(k => {
      const u = snsUrl(k);
      return `<a href="${esc(u)}"${isExt(u) ? ' target="_blank" rel="noopener"' : ''} aria-label="${SNS_NAME[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg></a>`;
    }).join('');
  });
  $$('[data-sns-link]').forEach(a => { a.href = snsUrl(a.dataset.snsLink); });
  $$('[data-mail]').forEach(a => { if (CFG.email) { a.href = 'mailto:' + CFG.email; a.textContent = CFG.email; } });
  const newsAll = $('[data-news-all]');
  if (newsAll) {
    const u = CFG.newsUrl || '#';
    newsAll.href = u;
    if (isExt(u)) { newsAll.target = '_blank'; newsAll.rel = 'noopener'; }
  }

  /* ---------------- S-08 news cards ---------------- */
  const newsList = $('[data-news-list]');
  if (newsList) {
    newsList.innerHTML = NEWS.slice(0, 8).map(n => {
      const notice = n.type === 'notice';
      const link = notice
        ? `<a href="${esc(n.url || '#')}">자세히 →</a>`
        : `<a href="${esc(n.url || '#')}" target="_blank" rel="noopener">기사 보기 ↗</a>`;
      return `<article class="ncard ${notice ? 'ncard--notice' : 'ncard--press'}">
        <p class="ncard__meta"><span class="ncard__badge">${notice ? '공지사항' : '언론홍보'}</span>${notice ? '' : `<span>언론홍보 · ${esc(n.source || '언론사')}</span>`}</p>
        <h4>${esc(n.title)}</h4>
        ${notice && n.summary ? `<p class="ncard__sum">${esc(n.summary)}</p>` : ''}
        <div class="ncard__foot"><time>${esc(n.date)}</time>${link}</div>
      </article>`;
    }).join('');
  }

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true }); window.__lenis = lenis;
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
    // 스크린(data-screen)·섹션은 화면 맨 위에 딱 맞춤, 그 밖의 요소만 머리 높이만큼 여유
    const offset = (target && target.nodeType === 1 && target.tagName !== 'SECTION' && !target.hasAttribute('data-screen')) ? -90 : 0;
    if (lenis) { lenis.scrollTo(target, { offset, duration: 1.6 }); return; }
    const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY + offset;
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------------- S-02 intro: 소리 끈 배경 영상 + 크게 보기 대화상자 ---------------- */
  (() => {
    const sec = $('#intro');
    if (!sec) return;
    const bg = $('[data-intro-bg]', sec);
    const openBtn = $('[data-video-open]', sec);
    const dlg = $('[data-video-dialog]');
    const player = dlg ? $('[data-video-player]', dlg) : null;
    const closeBtn = dlg ? $('[data-video-close]', dlg) : null;
    const id = String(CFG.video || '').trim();
    if (!id) { if (openBtn) openBtn.hidden = true; return; }
    const YT = 'https://www.youtube-nocookie.com';
    const enc = encodeURIComponent(id);
    let frame = null, ready = false, visible = false, dlgOpen = false, lastFocus = null, prevOverflow = '';

    const cmd = fn => {
      if (!frame || !ready || !frame.contentWindow) return;
      try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), YT); } catch (e) { /* ignore */ }
    };
    const sync = () => cmd(visible && !dlgOpen ? 'playVideo' : 'pauseVideo');
    function makeFrame() {
      if (frame || !bg || reduce) return;
      const f = document.createElement('iframe');
      f.className = 'intro__frame';
      f.src = `${YT}/embed/${enc}?autoplay=1&mute=1&loop=1&playlist=${enc}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1`;
      f.title = 'K예술영재 프로젝트 홍보영상(배경)';
      f.setAttribute('aria-hidden', 'true');
      f.setAttribute('tabindex', '-1');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.addEventListener('load', () => {
        ready = true;
        setTimeout(() => { f.classList.add('is-on'); sync(); }, 1000);
      });
      bg.appendChild(f);
      frame = f;
    }

    if (!reduce && bg) {
      if ('IntersectionObserver' in window) {
        const near = new IntersectionObserver(es => {
          if (es.some(e => e.isIntersecting)) { makeFrame(); near.disconnect(); }
        }, { rootMargin: '100% 0px' });
        near.observe(sec);
        new IntersectionObserver(es => {
          es.forEach(e => { visible = e.isIntersecting; });
          sync();
        }, { threshold: 0 }).observe(sec);
      } else { visible = true; makeFrame(); }
    }

    if (!openBtn || !dlg || !player) { if (openBtn) openBtn.hidden = true; return; }
    function openDlg() {
      if (dlgOpen) return;
      dlgOpen = true;
      lastFocus = document.activeElement;
      const f = document.createElement('iframe');
      f.src = `${YT}/embed/${enc}?autoplay=1&rel=0&playsinline=1`;
      f.title = 'K예술영재 프로젝트 홍보영상';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      player.textContent = '';
      player.appendChild(f);
      dlg.hidden = false;
      prevOverflow = root.style.overflow;
      root.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      sync();
      if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 30);
    }
    function closeDlg() {
      if (!dlgOpen) return;
      dlgOpen = false;
      player.textContent = '';
      dlg.hidden = true;
      root.style.overflow = prevOverflow;
      if (lenis) lenis.start();
      sync();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    openBtn.addEventListener('click', openDlg);
    if (closeBtn) closeBtn.addEventListener('click', closeDlg);
    dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && dlgOpen) closeDlg(); });
  })();

  /* ---------------- full menu ---------------- */
  const menuBtn = $('.menu-btn');
  const fullmenu = $('#fullmenu');
  function closeMenu() {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (fullmenu) fullmenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (menuBtn) menuBtn.addEventListener('click', () => {
    if (document.body.classList.contains('menu-open')) return closeMenu();
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    if (fullmenu) fullmenu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // 같은 페이지 앵커: 메뉴 닫고 부드럽게 이동. "#" 자리표시 링크는 이동하지 않음
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#') { e.preventDefault(); return; }
    let el = id === '#top' ? 0 : document.getElementById(id.slice(1));
    if (el === null) return;
    // 숨겨진 스크린(예: 2027 선택 시 분야별 모집 요강)은 대체 스크린으로
    if (el && el.nodeType === 1 && el.offsetParent === null && el.dataset.fallback) {
      const fb = document.getElementById(el.dataset.fallback);
      if (fb) el = fb;
    }
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
  });

  /* ---------------- header + scrollspy + dots ---------------- */
  const header = $('.header');
  // 13개 스크린 → 8개 영역 점(data-dot) · 상단 메뉴 그룹(data-spy)
  const spySecs = $$('[data-screen][data-spy]');
  const dots = $$('.dots a');
  const gnbItems = $$('.gnb [data-group]');
  let spyTick = false;
  function onScroll() {
    spyTick = false;
    const y = scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    const vis = spySecs.filter(s => s.offsetParent !== null || s.getClientRects().length);
    if (!vis.length) return;
    const line = innerHeight * 0.4;
    let cur = 0;
    vis.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) cur = i; });
    if (innerHeight + y >= root.scrollHeight - 4) cur = vis.length - 1;
    const sec = vis[cur];
    if (!sec) return;
    const dotId = sec.dataset.dot || sec.id;
    dots.forEach(d => d.classList.toggle('is-on', d.getAttribute('href') === '#' + dotId));
    const group = sec.dataset.spy;
    gnbItems.forEach(li => li.classList.toggle('is-on', li.dataset.group === group));
  }
  addEventListener('scroll', () => { if (!spyTick) { spyTick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------------- sliders (모집요강 카드 · 소식) ---------------- */
  $$('[data-slider]').forEach(sl => {
    const vp = $('[data-viewport]', sl);
    if (!vp) return;
    const prev = $('[data-prev]', sl), next = $('[data-next]', sl);
    const count = $('[data-count]', sl), prog = $('[data-progress]', sl);
    const items = () => [...vp.children];
    const step = () => {
      const it = items();
      return it.length > 1 ? (it[1].offsetLeft - it[0].offsetLeft) || vp.clientWidth : vp.clientWidth;
    };
    const pad = n => String(n).padStart(2, '0');
    let tick = false;
    function update() {
      tick = false;
      const n = items().length;
      if (!n) return;
      const max = vp.scrollWidth - vp.clientWidth;
      let i = Math.round(vp.scrollLeft / Math.max(1, step()));
      if (max > 0 && vp.scrollLeft >= max - 4) i = n - 1;
      i = Math.max(0, Math.min(n - 1, i));
      if (count) count.textContent = `${pad(i + 1)} / ${pad(n)}`;
      if (prog) prog.style.transform = `scaleX(${(i + 1) / n})`;
      if (prev) prev.disabled = vp.scrollLeft <= 2;
      if (next) next.disabled = max <= 2 || vp.scrollLeft >= max - 2;
    }
    const go = dir => vp.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    vp.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  });

  /* ---------------- S-05 recruit year ---------------- */
  const yearSel = $('[data-year]');
  const fileBtn = $('[data-recruit-file]');
  const yearPanels = $$('[data-year-panel]');
  function setYear(y, initial) {
    yearPanels.forEach(p => { p.hidden = p.dataset.yearPanel !== y; });
    $$('[data-year-label]').forEach(el => { el.textContent = y; });
    if (fileBtn) {
      const f = (CFG.recruitFiles || {})[y];
      fileBtn.hidden = !f;
      if (f) {
        fileBtn.href = f;
        if (f !== '#') fileBtn.setAttribute('download', ''); else fileBtn.removeAttribute('download');
        const label = $('span', fileBtn);
        if (label) label.textContent = `${y} 모집요강 내려받기`;
      }
    }
    if (initial) return;
    if (hasGSAP) ScrollTrigger.refresh();
    onScroll();
    $$('[data-slider]').forEach(sl => { const vp = $('[data-viewport]', sl); if (vp) vp.dispatchEvent(new Event('scroll')); });
  }
  if (yearSel) {
    yearSel.addEventListener('change', () => setYear(yearSel.value));
    setYear(yearSel.value, true);
  }

  /* ---------------- cursor + magnetic ---------------- */
  const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
  if (!isTouch && cursor && dot && ring && label) {
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('a,button,select');
      cursor.classList.toggle('is-hover', !!t);
      const lab = e.target.closest('[data-video-open]') ? 'PLAY' : '';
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

  /* glow cards (추진목표 3단) */
  if (!isTouch && !reduce) $$('.glow-card').forEach(c => {
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%');
      c.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%');
    });
  });

  /* in-view 표시 (영문 제목 밑줄 등) */
  const inview = $$('[data-inview]');
  if (inview.length) {
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver(ents => ents.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); vio.unobserve(en.target); }
      }), { rootMargin: '0px 0px -15% 0px' });
      inview.forEach(el => vio.observe(el));
    } else inview.forEach(el => el.classList.add('is-in'));
  }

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
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { running = e[0].isIntersecting; }).observe(cv);
    return { setMode(m) { mode = m; target = hex(FIELDS[m].color); P.forEach(p => { p.x += (Math.random() - 0.5) * 80; p.y += (Math.random() - 0.5) * 80; }); } };
  })();

  /* ---------------- hero: 4분야 사진 순환 ---------------- */
  const slides = $$('.hero__slide');
  const idx = $$('.hero__index li');
  const DUR = 6000;
  let cur = 0, timer = null;
  root.style.setProperty('--dur', DUR / 1000 + 's');
  function setField(i) {
    cur = (i + 4) % 4;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
    idx.forEach((li, k) => { li.classList.remove('is-active'); if (k === cur) { void li.offsetWidth; li.classList.add('is-active'); } });
    root.style.setProperty('--field', FIELDS[cur].color);
    if (particles) particles.setMode(cur);
    clearTimeout(timer);
    timer = setTimeout(() => setField(cur + 1), DUR);
  }
  idx.forEach((li, k) => { const b = li.querySelector('button'); if (b) b.addEventListener('click', () => setField(k)); });

  /* ---------------- intro: word split (GSAP 있을 때만) ---------------- */
  if (hasGSAP && !reduce) $$('[data-reveal-words]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="word">${esc(w)}</span>`).join(' ');
  });

  /* ---------------- reveal — 스크린 진입 시 재생 (스크롤 스크럽·고정 없음) ---------------- */
  const revealSel = ['.sec-head', '.blk-title', '.intro__grid', '.goal__text', '.stair', '.system__node', '.system__fields li', '.mcard', '.overview li', '.slider__viewport', '.wrow', '.hcard', '.partners', '.footer__finale', '.footer__row'];
  const screens = $$('[data-screen]');
  if (!reduce && 'IntersectionObserver' in window && screens.length) {
    screens.forEach(scr => {
      $$(revealSel.join(','), scr).forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--i', Math.min(i, 9)); });
    });
    const sio = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      // 한 화면 스크린은 40% 이상, 휴대폰의 긴 스크린은 화면의 40% 이상 보이면 등장
      if (en.intersectionRatio >= 0.4 || en.intersectionRect.height >= innerHeight * 0.4) {
        en.target.classList.add('is-in');
        sio.unobserve(en.target);
      }
    }), { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.6] });
    screens.forEach(s => sio.observe(s));
  } else screens.forEach(s => s.classList.add('is-in'));

  /* ---------------- GSAP choreography ---------------- */
  function intro() {
    setField(0);
    if (!hasGSAP || reduce) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if ($('.hero__title .w')) tl.from('.hero__title .w', { yPercent: 110, duration: 1.4, stagger: 0.12 });
    if ($('.hero__en')) tl.from('.hero__en', { opacity: 0, y: 30, duration: 1.1 }, 0.6);
    if ($('.hero__index li')) tl.from('.hero__index li', { opacity: 0, x: 40, duration: 1, stagger: 0.08 }, 0.7);
    if ($('.hero__orgs .org')) tl.from('.hero__orgs .org', { opacity: 0, y: 20, duration: 1, stagger: 0.1 }, 0.8);
    if (header) tl.from(header, { yPercent: -100, duration: 1 }, 0.5);
  }

  // 스크롤 스크럽 연출은 스크린 단위 이동과 충돌하므로 쓰지 않음 (등장은 위 IntersectionObserver, 표지는 로드 시 타임라인)
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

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
