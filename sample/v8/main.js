/* =====================================================================
   K예술영재 프로젝트 — 시안 8 · THE EXHIBITION
   화면구성 콘티 Ver.1.0 (S-01 ~ S-08) 기준
   운영 중 바뀌는 값은 아래 CONFIG · NEWS 에서만 수정합니다.
   ===================================================================== */
const CONFIG = {
  email: "kgifted2026@naver.com",
  video: "nxjei3R0tZk",                     // 유튜브 영상 ID (비면 포스터만, [영상 보기] 숨김)
  newsUrl: "#",
  recruitFiles: { 2026: "#", 2027: "" },
  sns: { youtube: "#", instagram: "#", threads: "#", tiktok: "#" }
};

/* 샘플 소식 (실제 운영 시 관리자 연동) — 최대 8개 */
const NEWS = [
  { type: "notice", title: "2027 K예술영재 프로젝트 모집 일정 안내", summary: "2027년 모집요강은 확정되는 대로 이곳에 공지합니다.", date: "2026.11.28", url: "" },
  { type: "press", source: "언론사", title: "K예술영재, 분야별 워크숍으로 첫걸음", date: "2026.11.20", url: "" },
  { type: "notice", title: "겨울캠프 참가자 안내", summary: "심화 멘토링 이수자를 대상으로 겨울캠프를 운영합니다.", date: "2026.11.14", url: "" },
  { type: "press", source: "언론사", title: "예술영재와 정상급 예술가가 만나는 1:1 심화 멘토링", date: "2026.11.07", url: "" },
  { type: "notice", title: "심화 멘토링 운영 안내", summary: "분야별 멘토와 개인 맞춤 코칭이 진행됩니다.", date: "2026.10.30", url: "" },
  { type: "press", source: "언론사", title: "음악·무용·전통예술·미술, 네 분야 예술영재 한자리에", date: "2026.10.15", url: "" }
];

(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = n => String(n).padStart(2, '0');
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hasGsap = typeof window.gsap !== 'undefined';

  /* ------------------------------------------------------------------
     Smooth scroll (Lenis, optional) + one shared frame loop
     ------------------------------------------------------------------ */
  let lenis = null;
  if (!reduced && typeof window.Lenis === 'function') {
    try { lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 }); window.__lenis = lenis; } catch (e) { lenis = null; }
  }
  const frameFns = [];
  function tick(t) {
    if (lenis) lenis.raf(t);
    for (let i = 0; i < frameFns.length; i++) frameFns[i](t);
  }
  if (hasGsap) {
    window.gsap.ticker.lagSmoothing(0);
    window.gsap.ticker.add(time => tick(time * 1000));
  } else {
    const loop = t => { tick(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  const head = $('[data-head]');
  const headH = () => (head ? head.offsetHeight : 0);

  const mqScreen = window.matchMedia ? window.matchMedia('(min-width: 768px)') : null;
  function goTo(el) {
    if (!el) return;
    // 데스크톱: 한 화면(data-screen) 단위 — 그 스크린 맨 위로 정확히 이동
    const scr = el.closest ? el.closest('[data-screen]') : null;
    let y;
    if (el.id === 'top') y = 0;
    else if (scr && mqScreen && mqScreen.matches) y = Math.max(0, Math.round(scr.getBoundingClientRect().top + window.pageYOffset));
    else y = Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - headH() + 1);
    if (lenis) lenis.scrollTo(y, { duration: 1.4, force: true });
    else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------
     CONFIG → DOM
     ------------------------------------------------------------------ */
  const SNS_ICONS = {
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm5.3-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm.2 4.3c-2.2 0-3.7 1.6-3.7 3.7s1.5 3.7 3.7 3.7c1.3 0 2.3-.5 2.9-1.4l-1.5-1c-.3.5-.8.7-1.4.7-1 0-1.7-.8-1.7-2s.7-2 1.7-2c.9 0 1.5.6 1.6 1.6h2c-.1-2-1.5-3.3-3.6-3.3z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 3c.3 2.2 1.6 3.6 3.8 3.8v3a7 7 0 0 1-3.8-1.2v6.1A5.7 5.7 0 1 1 10.8 9v3.1a2.7 2.7 0 1 0 2.7 2.7V3h3z"/></svg>'
  };
  const SNS_LABEL = { youtube: '유튜브', instagram: '인스타그램', threads: '스레드', tiktok: '틱톡' };
  const isRealUrl = u => !!u && u !== '#';

  function bindConfig() {
    $$('[data-mail]').forEach(a => {
      if (!CONFIG.email) return;
      a.href = 'mailto:' + CONFIG.email;
      a.textContent = CONFIG.email;
    });
    $$('[data-sns]').forEach(box => {
      box.textContent = '';
      ['youtube', 'instagram', 'threads', 'tiktok'].forEach(k => {
        const url = (CONFIG.sns && CONFIG.sns[k]) || '#';
        const a = doc.createElement('a');
        a.href = url;
        if (isRealUrl(url)) { a.target = '_blank'; a.rel = 'noopener'; }
        a.setAttribute('aria-label', SNS_LABEL[k]);
        a.innerHTML = SNS_ICONS[k];
        box.appendChild(a);
      });
    });
    const all = $('[data-news-all]');
    if (all) {
      all.href = CONFIG.newsUrl || '#';
      if (isRealUrl(CONFIG.newsUrl)) { all.target = '_blank'; all.rel = 'noopener'; }
    }
  }

  /* ------------------------------------------------------------------
     Full-screen MENU overlay
     ------------------------------------------------------------------ */
  const menu = $('#site-menu');
  const menuBtns = $$('[data-menu-open]');
  const menuIsOpen = () => root.classList.contains('menu-open');
  function setMenu(open) {
    if (!menu) return;
    if (open === menuIsOpen()) return;
    root.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtns.forEach(b => {
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
    });
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) {
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    }
  }
  menuBtns.forEach(b => b.addEventListener('click', () => setMenu(!menuIsOpen())));

  doc.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href === '#') { e.preventDefault(); return; }
    const t = doc.getElementById(href.slice(1));
    if (!t) return;
    e.preventDefault();
    setMenu(false);
    goTo(t);
  });

  /* ------------------------------------------------------------------
     Sections · scrollspy · floor-plan navigation
     ------------------------------------------------------------------ */
  const secs = $$('[data-sec]');
  const spyLinks = $$('[data-spy]');
  const planBox = $('[data-dots]');
  const planDot = $('[data-plan-dot]');
  const rooms = [];
  let cur = -1;

  if (planBox) {
    secs.forEach((s, i) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'plan-room';
      b.setAttribute('aria-label', (s.dataset.label || '') + ' 영역으로 이동');
      const n = doc.createElement('i');
      n.textContent = s.dataset.code || pad2(i + 1);
      const l = doc.createElement('span');
      l.textContent = s.dataset.label || '';
      b.appendChild(n);
      b.appendChild(l);
      b.addEventListener('click', () => goTo(s));
      planBox.appendChild(b);
      rooms.push(b);
    });
  }

  /* 13 screens → 8 areas: a sub-screen (no data-sec) belongs to the area before it */
  const screens = $$('[data-screen]');
  const list = screens.length ? screens : secs;
  const areaOf = [];
  {
    let a = 0;
    list.forEach(s => {
      const k = secs.indexOf(s);
      if (k > -1) a = k;
      areaOf.push(a);
    });
  }

  function onScroll() {
    const y = window.pageYOffset;
    if (head) head.classList.toggle('is-solid', y > 24);
    if (!list.length) return;
    const mark = window.innerHeight * 0.4;
    let idx = 0;
    for (let i = 0; i < list.length; i++) {
      if (list[i].getBoundingClientRect().top <= mark) idx = i;
    }
    const area = areaOf[idx] || 0;
    if (planDot && secs.length) {
      const group = [];
      list.forEach((s, i) => { if (areaOf[i] === area) group.push(i); });
      const r = list[idx].getBoundingClientRect();
      const frac = clamp((mark - r.top) / Math.max(1, r.height), 0, 1);
      const inArea = (Math.max(0, group.indexOf(idx)) + frac) / Math.max(1, group.length);
      planDot.style.top = (((area + inArea) / secs.length) * 100).toFixed(2) + '%';
    }
    if (idx === cur) return;
    cur = idx;
    const nav = list[idx].dataset.nav || '';
    spyLinks.forEach(a => {
      const on = a.dataset.spy === nav;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    rooms.forEach((b, k) => b.classList.toggle('is-active', k === area));
  }
  let sq = false;
  window.addEventListener('scroll', () => {
    if (sq) return;
    sq = true;
    requestAnimationFrame(() => { sq = false; onScroll(); });
  }, { passive: true });

  /* ------------------------------------------------------------------
     S-01 — CSS-3D corridor: 4-field artwork rotation on the end wall,
     camera walks in on load / on screen entry (time-based, no scroll scrub)
     ------------------------------------------------------------------ */
  const slides = $$('[data-hero-slide]');
  const heroLabel = $('[data-hero-label]');
  const heroCount = $('[data-hero-count]');
  let hi = -1;
  function showSlide(i) {
    if (!slides.length) return;
    hi = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-on', k === hi));
    if (heroLabel) heroLabel.textContent = slides[hi].dataset.name || '';
    if (heroCount) heroCount.textContent = pad2(hi + 1);
  }
  showSlide(0);
  if (slides.length > 1 && !reduced) {
    setInterval(() => { if (!doc.hidden) showSlide(hi + 1); }, 5000);
  }

  function setupCorridor() {
    const camEl = $('[data-cam]');
    const hero = $('#top');
    const can3D = !!(window.CSS && CSS.supports && CSS.supports('transform-style', 'preserve-3d'));
    if (!camEl || !hero || !can3D) { root.classList.add('no-3d'); return; }
    if (reduced) return;

    // 시간 기반 카메라 이동(스크롤 스크럽 없음): 로드 시 걸어 들어오고,
    // 표지 화면에 다시 들어올 때마다 짧게 한 번 더 걸어 들어온 뒤 천천히 숨 쉬듯 움직임
    const walk = { z: -520 };
    let lx = 0, ly = 0, tx = 0, ty = 0;
    let last = '';
    let heroOn = true, away = false;

    function walkIn(from, dur, delay) {
      if (!hasGsap) { walk.z = 0; return; }
      window.gsap.killTweensOf(walk);
      walk.z = from;
      window.gsap.to(walk, { z: 0, duration: dur, delay: delay || 0, ease: 'power3.out' });
    }
    walkIn(-520, 2.8, 0.25);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => {
          heroOn = e.isIntersecting;
          if (!e.isIntersecting) away = true;
          else if (away && e.intersectionRatio >= 0.4) { away = false; walkIn(-260, 1.8); }
        });
      }, { threshold: [0, 0.4] });
      io.observe(hero);
    }

    window.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tx = (e.clientX / window.innerWidth - 0.5) * 6;
      ty = -(e.clientY / window.innerHeight - 0.5) * 3.5;
    }, { passive: true });

    frameFns.push(t => {
      if (!heroOn) return;                          // hero off-screen: idle
      const drift = 26 - Math.cos((t || 0) / 4200) * 26;   // slow dolly 0 → 52px
      lx = lerp(lx, tx, 0.06);
      ly = lerp(ly, ty, 0.06);
      const tf = 'translateZ(' + (walk.z + drift).toFixed(1) + 'px) rotateX(' + ly.toFixed(2) + 'deg) rotateY(' + lx.toFixed(2) + 'deg)';
      if (tf !== last) { last = tf; camEl.style.transform = tf; }
    });
  }

  /* ------------------------------------------------------------------
     S-02 intro — muted background video + full-screen dialog
     ------------------------------------------------------------------ */
  function setupVideo() {
    const sec = $('#intro');
    if (!sec) return;
    const bg = $('[data-intro-bg]', sec);
    const openBtn = $('[data-video-open]', sec);
    const dlg = $('[data-video-dialog]');
    const player = dlg ? $('[data-video-player]', dlg) : null;
    const closeBtn = dlg ? $('[data-video-close]', dlg) : null;
    const id = String(CONFIG.video || '').trim();
    if (!id) { if (openBtn) openBtn.hidden = true; return; }
    const YT = 'https://www.youtube-nocookie.com';
    const enc = encodeURIComponent(id);
    let frame = null, ready = false, visible = false, dlgOpen = false, lastFocus = null, prevOverflow = '';

    function cmd(fn) {
      if (!frame || !ready || !frame.contentWindow) return;
      try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), YT); } catch (e) { /* ignore */ }
    }
    function sync() { cmd(visible && !dlgOpen ? 'playVideo' : 'pauseVideo'); }
    function makeFrame() {
      if (frame || !bg || reduced) return;
      const f = doc.createElement('iframe');
      f.className = 'intro-bg__frame';
      f.src = YT + '/embed/' + enc + '?autoplay=1&mute=1&loop=1&playlist=' + enc +
        '&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1';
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

    if (!reduced && bg) {
      if ('IntersectionObserver' in window) {
        const near = new IntersectionObserver(es => {
          if (es.some(e => e.isIntersecting)) { makeFrame(); near.disconnect(); }
        }, { rootMargin: '100% 0px' });
        near.observe(sec);
        const seen = new IntersectionObserver(es => {
          es.forEach(e => { visible = e.isIntersecting; });
          sync();
        }, { threshold: 0 });
        seen.observe(sec);
      } else {
        visible = true;
        makeFrame();
      }
    }

    if (!openBtn || !dlg || !player) { if (openBtn) openBtn.hidden = true; return; }
    function openDlg() {
      if (dlgOpen) return;
      dlgOpen = true;
      lastFocus = doc.activeElement;
      const f = doc.createElement('iframe');
      f.src = YT + '/embed/' + enc + '?autoplay=1&rel=0&playsinline=1';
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
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && dlgOpen) closeDlg(); });
  }

  /* ------------------------------------------------------------------
     Horizontal scroller (recruit cards · news carousel)
     ------------------------------------------------------------------ */
  function makeScroller(box) {
    if (!box) return null;
    const track = $('[data-track]', box);
    if (!track) return null;
    const prev = $('[data-prev]', box);
    const next = $('[data-next]', box);
    const count = $('[data-count]', box);
    const prog = $('[data-progress]', box);
    const items = () => Array.from(track.children);
    const step = () => {
      const it = items();
      if (it.length < 2) return track.clientWidth;
      return Math.max(1, it[1].offsetLeft - it[0].offsetLeft);
    };
    function update() {
      const n = items().length;
      const max = track.scrollWidth - track.clientWidth;
      const x = track.scrollLeft;
      const atEnd = x >= max - 4;
      let idx = atEnd ? n - 1 : Math.round(x / step());
      idx = clamp(idx, 0, Math.max(0, n - 1));
      if (count) count.textContent = pad2(n ? idx + 1 : 0) + ' / ' + pad2(n);
      if (prog) prog.style.transform = 'scaleX(' + (n ? (idx + 1) / n : 0).toFixed(3) + ')';
      if (prev) prev.disabled = x <= 4;
      if (next) next.disabled = atEnd;
    }
    const go = d => track.scrollBy({ left: d * step(), behavior: reduced ? 'auto' : 'smooth' });
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    let q = false;
    track.addEventListener('scroll', () => {
      if (q) return;
      q = true;
      requestAnimationFrame(() => { q = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
    return { update };
  }

  /* ------------------------------------------------------------------
     S-05 recruit — year select
     ------------------------------------------------------------------ */
  let recruitSlider = null;
  function setupRecruit() {
    const sel = $('[data-year-select]');
    const dl = $('[data-recruit-dl]');
    const dlText = $('[data-dl-text]');
    const pendings = $$('[data-year-pending]');
    const panels = $$('[data-year-panel]');
    function setYear(y) {
      let has = false;
      panels.forEach(p => {
        const on = p.dataset.yearPanel === y;
        p.hidden = !on;
        if (on) has = true;
      });
      pendings.forEach(pending => {
        pending.hidden = has;
        pending.textContent = y + '년 모집요강 추후 공지';
      });
      $$('[data-year-label]').forEach(e => { e.textContent = y; });
      const f = CONFIG.recruitFiles ? CONFIG.recruitFiles[y] : '';
      if (dl) {
        if (f) {
          dl.hidden = false;
          dl.href = f;
          if (isRealUrl(f)) dl.setAttribute('download', ''); else dl.removeAttribute('download');
          if (dlText) dlText.textContent = y + ' 모집요강 내려받기';
        } else {
          dl.hidden = true;
        }
      }
      if (recruitSlider) recruitSlider.update();
      if (cur > -1) { cur = -1; onScroll(); }
    }
    if (sel) {
      sel.addEventListener('change', () => setYear(sel.value));
      setYear(sel.value || '2026');
    }
  }

  /* ------------------------------------------------------------------
     S-08 news cards
     ------------------------------------------------------------------ */
  function renderNews() {
    const box = $('[data-news]');
    const track = box ? $('[data-track]', box) : null;
    if (!track) return;
    track.textContent = '';
    NEWS.slice(0, 8).forEach(n => {
      const press = n.type === 'press';
      const art = doc.createElement('article');
      art.className = 'ncard' + (press ? ' ncard--press' : '');
      const top = doc.createElement('p');
      top.className = 'ncard__top';
      const badge = doc.createElement('span');
      badge.className = 'ncard__badge';
      badge.textContent = press ? '언론홍보' : '공지사항';
      const meta = doc.createElement('span');
      meta.className = 'ncard__meta';
      meta.textContent = press ? '언론홍보 · ' + (n.source || '언론사') : '공지사항';
      top.appendChild(badge);
      top.appendChild(meta);
      const h = doc.createElement('h3');
      h.className = 'ncard__title';
      h.textContent = n.title;
      art.appendChild(top);
      art.appendChild(h);
      if (!press && n.summary) {
        const p = doc.createElement('p');
        p.className = 'ncard__sum';
        p.textContent = n.summary;
        art.appendChild(p);
      }
      const foot = doc.createElement('p');
      foot.className = 'ncard__foot';
      const d = doc.createElement('time');
      d.className = 'mono';
      d.textContent = n.date;
      d.setAttribute('datetime', String(n.date).replace(/\./g, '-'));
      const a = doc.createElement('a');
      a.className = 'ncard__link';
      const url = n.url || (press ? '#' : (CONFIG.newsUrl || '#'));
      a.href = url;
      a.textContent = press ? '기사 보기 ↗' : '자세히 →';
      if (press && isRealUrl(url)) { a.target = '_blank'; a.rel = 'noopener'; }
      a.setAttribute('aria-label', n.title + ' ' + (press ? '기사 보기(새 창)' : '자세히 보기'));
      foot.appendChild(d);
      foot.appendChild(a);
      art.appendChild(foot);
      track.appendChild(art);
    });
  }

  /* ------------------------------------------------------------------
     Partners marquee
     ------------------------------------------------------------------ */
  function setupOrgs() {
    const track = $('[data-orgs]');
    if (!track || track.dataset.cloned) return;
    Array.from(track.children).forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
    track.dataset.cloned = '1';
    track.classList.add('is-running');
  }

  /* ------------------------------------------------------------------
     Reveals (content stays visible without JS / IO)
     ------------------------------------------------------------------ */
  function setupReveals() {
    if (reduced || !('IntersectionObserver' in window)) return;
    const els = $$('.reveal');
    if (!els.length) return;
    root.classList.add('anim');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(el => io.observe(el));
  }

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  bindConfig();
  setupCorridor();
  setupVideo();
  recruitSlider = makeScroller($('[data-slider]'));
  setupRecruit();
  renderNews();
  makeScroller($('[data-news]'));
  setupOrgs();
  setupReveals();
  onScroll();

  doc.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { cur = -1; onScroll(); });
  window.addEventListener('load', () => { cur = -1; onScroll(); });
})();
