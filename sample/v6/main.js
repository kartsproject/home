/* =========================================================
   K예술영재 프로젝트 — 시안 6 "KEY VISUAL"
   화면구성 콘티 Ver.1.0 구조 (S-01 ~ S-08)
   ========================================================= */

/* ---------------------------------------------------------
   CONFIG — 해마다 바뀔 수 있는 값은 여기에서만 수정합니다.
   --------------------------------------------------------- */
const CONFIG = {
  email: "kgifted2026@naver.com",
  video: "nxjei3R0tZk",                     // 유튜브 영상 ID (비면 준비 중 표시)
  newsUrl: "#",
  recruitFiles: { 2026: "#", 2027: "" },
  sns: { youtube: "#", instagram: "#", threads: "#", tiktok: "#" }
};

/* 소식 샘플 데이터 (실제 운영 시 관리자 연동) — 최대 8개 표시 */
const NEWS = [
  { type: "notice", source: "사무국", title: "2027 K예술영재 프로젝트 모집 일정 안내", summary: "2027년 모집요강은 확정되는 대로 이곳에 공지합니다.", date: "2026.11.28", url: "" },
  { type: "press", source: "언론사", title: "K예술영재, 분야별 워크숍으로 첫걸음", date: "2026.11.20", url: "" },
  { type: "notice", source: "사무국", title: "겨울캠프 참가자 안내", summary: "심화 멘토링 이수자를 대상으로 겨울캠프를 운영합니다.", date: "2026.11.14", url: "" },
  { type: "press", source: "언론사", title: "예술영재와 정상급 예술가가 만나는 1:1 심화 멘토링", date: "2026.11.07", url: "" },
  { type: "notice", source: "사무국", title: "심화 멘토링 운영 안내", summary: "분야별 멘토와 개인 맞춤 코칭이 진행됩니다.", date: "2026.10.30", url: "" },
  { type: "press", source: "언론사", title: "음악·무용·전통예술·미술, 네 분야 예술영재 한자리에", date: "2026.10.15", url: "" }
];

/* 선발개요·분야별 카드가 작성된 연도 (그 외 연도는 '추후 공지') */
const CONTENT_YEAR = "2026";

/* 분야 팔레트 — style.css 의 --music/--dance/--trad/--art 와 동일 */
const FIELDS = [
  { key: 'music', en: 'Music', c: '#182a4a', a: '#e8c27a' },
  { key: 'dance', en: 'Dance', c: '#5c1a2c', a: '#f1b3a1' },
  { key: 'trad', en: 'Traditional Arts', c: '#0f4a49', a: '#f0d9a0' },
  { key: 'art', en: 'Visual Arts', c: '#3b4122', a: '#d9e27b' }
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isRealUrl = (u) => !!u && u !== '#';
  const mqWide = window.matchMedia('(min-width: 768px)');

  /* ---------- CONFIG → DOM ---------- */
  const SNS = [
    ['youtube', '유튜브', '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.6v4.8l4-2.4z" fill="currentColor"/>'],
    ['instagram', '인스타그램', '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".8" fill="currentColor"/>'],
    ['threads', '스레드', '<path d="M16.4 11.3c-.4-2.5-2-3.9-4.5-3.9-2.9 0-4.6 2-4.6 4.7s1.8 4.8 4.7 4.8c2.2 0 3.6-1.1 3.6-2.7 0-1.6-1.3-2.5-3.2-2.5-1.7 0-2.8.7-2.8 1.9 0 1 .8 1.6 2 1.6 2 0 3-1.6 3-4.2"/><path d="M19.6 12c0 4.6-3 8-7.7 8C7.4 20 4.4 16.6 4.4 12S7.4 4 11.9 4c3.4 0 6 1.8 7 4.8"/>'],
    ['tiktok', '틱톡', '<path d="M14 4v10.4a3.6 3.6 0 1 1-3.6-3.6"/><path d="M14 4c.4 2.4 2.1 4 4.6 4.2"/>']
  ];
  $$('[data-sns-list]').forEach((box) => {
    SNS.forEach(([key, label, icon]) => {
      const a = document.createElement('a');
      const url = (CONFIG.sns && CONFIG.sns[key]) || '#';
      a.href = url;
      a.className = 'sns__a';
      a.setAttribute('aria-label', label);
      if (isRealUrl(url)) { a.target = '_blank'; a.rel = 'noopener'; }
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg>';
      box.appendChild(a);
    });
  });
  $$('[data-sns-link]').forEach((a) => {
    const url = (CONFIG.sns && CONFIG.sns[a.getAttribute('data-sns-link')]) || '#';
    a.href = url;
    if (isRealUrl(url)) { a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-mail]').forEach((a) => { if (CONFIG.email) a.href = 'mailto:' + CONFIG.email; });
  $$('[data-mail-text]').forEach((el) => { el.textContent = CONFIG.email || ''; });
  $$('[data-news-url]').forEach((a) => {
    a.href = CONFIG.newsUrl || '#';
    if (isRealUrl(CONFIG.newsUrl)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- S-08 news cards (rendered before reveals are set up) ---------- */
  const newsTrack = $('[data-news]');
  if (newsTrack) {
    newsTrack.innerHTML = NEWS.slice(0, 8).map((n) => {
      const press = n.type === 'press';
      const label = press ? '언론홍보' : '공지사항';
      const url = n.url || CONFIG.newsUrl || '#';
      const ext = press && isRealUrl(url) ? ' target="_blank" rel="noopener"' : '';
      return '<article class="ncard ncard--' + (press ? 'press' : 'notice') + '">' +
        '<p class="ncard__meta"><span class="ncard__badge">' + label + '</span><span class="ncard__src">' + label + ' · ' + esc(n.source || (press ? '언론사' : '사무국')) + '</span></p>' +
        '<h3 class="ncard__t">' + esc(n.title) + '</h3>' +
        (!press && n.summary ? '<p class="ncard__s">' + esc(n.summary) + '</p>' : '') +
        '<p class="ncard__foot"><time datetime="' + esc(String(n.date).replace(/\./g, '-')) + '">' + esc(n.date) + '</time>' +
        '<a href="' + esc(url) + '"' + ext + '>' + (press ? '기사 보기 ↗' : '자세히 →') + '</a></p>' +
        '</article>';
    }).join('');
  }

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true }); window.__lenis = lenis;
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

  const hdr = $('#hdr');
  function scrollToTarget(hash) {
    const isTop = hash === '#top';
    const el = isTop ? null : document.getElementById(hash.slice(1));
    if (!isTop && !el) return false;
    // 데스크톱 스크린(data-screen)은 머리 여백을 이미 품고 있으므로 화면 맨 위에 맞춤
    const flush = !el || el.tagName === 'SECTION' || (mqWide.matches && el.hasAttribute('data-screen'));
    const off = flush ? 0 : -((hdr ? hdr.offsetHeight : 70) + 16);
    if (lenis) {
      lenis.scrollTo(isTop ? 0 : el, { duration: 1.4, offset: off });
    } else {
      const y = isTop ? 0 : el.getBoundingClientRect().top + window.pageYOffset + off;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    return true;
  }

  /* ---------- full menu ---------- */
  const burger = $('.burger');
  const mnav = $('#mnav');
  function openMenu() {
    if (!mnav || !burger) return;
    mnav.classList.add('is-open');
    mnav.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', '전체 메뉴 닫기');
    document.body.classList.add('menu-open');
    if (lenis) lenis.stop();
    if (motion) {
      gsap.fromTo($$('.mcol', mnav), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .06, delay: .25, ease: 'expo.out', overwrite: true });
    }
  }
  function closeMenu() {
    if (!mnav || !burger || !mnav.classList.contains('is-open')) return;
    mnav.classList.remove('is-open');
    mnav.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', '전체 메뉴 열기');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
  }
  if (burger && mnav) {
    burger.addEventListener('click', () => {
      if (mnav.classList.contains('is-open')) closeMenu(); else openMenu();
    });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!hash || hash.length < 2) { e.preventDefault(); return; }   // placeholder "#" links stay put
    if (hash !== '#top' && !document.getElementById(hash.slice(1))) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(hash);
  });

  /* ---------- header · scrollspy · dots ---------- */
  // 13개 스크린 기준. 메뉴·점은 8개 영역 기준으로, 하위 스크린에서도 그 영역이 켜짐
  const sections = $$('[data-screen]');
  const NAV_OF = {
    top: '', intro: 'about', about: 'about', system: 'about', method: 'about',
    recruit: 'recruit', 'recruit-fields': 'recruit', programs: 'programs', 'programs-2': 'programs',
    mentoring: 'programs', camp: 'programs', news: 'news', footer: 'news'
  };
  const DOT_OF = {
    top: 'top', intro: 'intro', about: 'about', system: 'about', method: 'method',
    recruit: 'recruit', 'recruit-fields': 'recruit', programs: 'programs', 'programs-2': 'programs',
    mentoring: 'mentoring', camp: 'mentoring', news: 'news', footer: 'news'
  };
  const navLinks = $$('.gnb [data-nav]');
  const dotLinks = $$('[data-dot]');
  let current = null, lastSolid = null, ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.pageYOffset;
    const solid = y > 40;
    if (hdr && solid !== lastSolid) { hdr.classList.toggle('is-solid', solid); lastSolid = solid; }
    if (!sections.length) return;
    const mark = window.innerHeight * 0.45;
    let found = sections[0];
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= mark) found = sections[i];
    }
    if (y >= document.documentElement.scrollHeight - window.innerHeight - 4) found = sections[sections.length - 1];
    if (found.id === current) return;
    current = found.id;
    const nav = NAV_OF[current] || '';
    navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('data-nav') === nav));
    const dot = DOT_OF[current] || current;
    dotLinks.forEach((a) => {
      const on = a.getAttribute('data-dot') === dot;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', () => { current = null; onScroll(); });
  onScroll();

  /* =========================================================
     S-01 KEY VISUAL — 4 field palettes / photos rotate
     ========================================================= */
  const kv = $('.kv');
  const kvBgs = $$('.kv__bg i');
  const kvSlides = $$('.kv__slide');
  const kvCaps = $$('.kv__cap > span');
  const lus = $$('.lu');
  const metaTheme = $('meta[name="theme-color"]');
  let cur = -1;

  function setField(i) {
    i = ((i % FIELDS.length) + FIELDS.length) % FIELDS.length;
    if (i === cur) return;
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
  }

  if (kv && lus.length) {
    lus.forEach((el, k) => {
      const btn = $('.lu__h', el);
      if (btn) btn.addEventListener('click', () => setField(k));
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
    document.addEventListener('visibilitychange', () => kv.classList.toggle('is-hidden-tab', document.hidden));
  }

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

  if (motion && kv) {
    kv.classList.add('is-hold');
    $$('.kv__w').forEach((w) => splitChars(w, 'kv__ch'));
    const archin = $('.kv__archin');
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => kv.classList.remove('is-hold') });
    if (hdr) tl.from(hdr, { y: -30, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0);
    tl.from('.kv__top > *', { y: 14, opacity: 0, duration: .9, stagger: .08 }, .1);
    if (archin) tl.fromTo(archin, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath' }, .05);
    tl.from('.kv__ring', { opacity: 0, scale: .92, transformOrigin: '50% 100%', duration: 1.6 }, .7);
    if ($('.kv__ch')) tl.from('.kv__ch', { yPercent: 118, duration: 1.3, stagger: .025 }, .35);
    tl.from('.kv__name > span', { y: 28, opacity: 0, duration: 1.1, stagger: .12, clearProps: 'transform,opacity' }, 1.0)
      .from('.lineup__hd, .lu__h', { x: 36, opacity: 0, duration: 1.1, stagger: .05, clearProps: 'transform,opacity' }, .8)
      .from('.kv__cap', { y: 20, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 1.4)
      .from('.kv__foot', { opacity: 0, y: 16, duration: 1, clearProps: 'transform,opacity' }, 1.3);
    // (스크롤 스크럽 패럴랙스는 한 화면씩 넘기는 스크린 구조와 충돌하므로 쓰지 않음 — 로드 시 시간 기반 연출만)
  }

  /* ---------- S-02 intro: 배경 홍보영상 + 크게 보기 대화상자 ---------- */
  (function introVideo() {
    const intro = $('#intro');
    if (!intro) return;
    const media = $('[data-intro-media]', intro);
    const openBtn = $('[data-video-open]', intro);
    const vid = String(CONFIG.video || '').trim();
    if (!vid) { if (openBtn) openBtn.hidden = true; return; }
    const YT = 'https://www.youtube-nocookie.com/embed/';
    const enc = encodeURIComponent(vid);
    let bg = null, inView = false, dlg = null, prevOverflow = '';

    const cmd = (frame, fn) => {
      if (!frame || !frame.contentWindow) return;
      try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: '' }), '*'); } catch (e) {}
    };
    function makeBg() {
      if (bg || !media) return;
      bg = document.createElement('iframe');
      bg.className = 'intro__yt';
      bg.src = YT + enc + '?autoplay=1&mute=1&loop=1&playlist=' + enc + '&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1';
      bg.title = 'K예술영재 프로젝트 홍보영상 (배경)';
      bg.allow = 'autoplay; encrypted-media; picture-in-picture';
      bg.setAttribute('aria-hidden', 'true');
      bg.setAttribute('tabindex', '-1');
      bg.addEventListener('load', () => {
        setTimeout(() => { if (bg) bg.classList.add('is-on'); }, 1000);
        if (!inView || dlg) cmd(bg, 'pauseVideo');
      });
      media.appendChild(bg);
    }

    if (!reduce && media) {
      if ('IntersectionObserver' in window) {
        const near = new IntersectionObserver((es) => {
          es.forEach((e) => { if (e.isIntersecting) { makeBg(); near.disconnect(); } });
        }, { rootMargin: '100% 0px 100% 0px' });
        near.observe(intro);
        new IntersectionObserver((es) => {
          es.forEach((e) => {
            inView = e.isIntersecting;
            if (!dlg) cmd(bg, inView ? 'playVideo' : 'pauseVideo');
          });
        }).observe(intro);
      } else { inView = true; makeBg(); }
    }

    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeDlg(); } }
    function closeDlg() {
      if (!dlg) return;
      document.removeEventListener('keydown', onKey);
      dlg.remove();
      dlg = null;
      root.style.overflow = prevOverflow;
      if (lenis) lenis.start();
      if (inView) cmd(bg, 'playVideo');
      if (openBtn) openBtn.focus({ preventScroll: true });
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
      const f = document.createElement('iframe');
      f.src = YT + enc + '?autoplay=1&rel=0&playsinline=1';
      f.title = 'K예술영재 프로젝트 홍보영상';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      $('.video-dialog__frame', dlg).appendChild(f);
      const x = $('.video-dialog__x', dlg);
      x.addEventListener('click', closeDlg);
      dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDlg(); });
      document.body.appendChild(dlg);
      document.addEventListener('keydown', onKey);
      prevOverflow = root.style.overflow;
      root.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      cmd(bg, 'pauseVideo');
      x.focus({ preventScroll: true });
    }
    if (openBtn) openBtn.addEventListener('click', openDlg);
  })();

  /* ---------- horizontal slider (recruit cards · news) ---------- */
  function makeSlider(rootEl) {
    if (!rootEl) return null;
    const track = $('[data-track]', rootEl);
    if (!track) return null;
    const prev = $('[data-prev]', rootEl), next = $('[data-next]', rootEl);
    const count = $('[data-count]', rootEl), bar = $('[data-bar]', rootEl);
    let raf = 0;
    const step = () => {
      const k = track.children;
      if (k.length < 2) return track.clientWidth || 1;
      return Math.max(1, k[1].offsetLeft - k[0].offsetLeft);
    };
    function update() {
      raf = 0;
      const n = track.children.length;
      if (!n) return;
      const max = track.scrollWidth - track.clientWidth;
      const x = track.scrollLeft;
      let i = max <= 2 ? 0 : (x >= max - 2 ? n - 1 : Math.round(x / step()));
      i = clamp(i, 0, n - 1);
      if (prev) prev.disabled = x <= 2;
      if (next) next.disabled = max <= 2 || x >= max - 2;
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(n);
      if (bar) {
        const f = max <= 2 ? 1 : (1 + (n - 1) * clamp(x / max, 0, 1)) / n;
        bar.style.transform = 'scaleX(' + f.toFixed(4) + ')';
      }
    }
    const go = (d) => track.scrollBy({ left: d * step(), behavior: reduce ? 'auto' : 'smooth' });
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', update);
    update();
    return { update };
  }
  makeSlider($('[data-slider="news"]'));
  const guide = makeSlider($('[data-slider="guide"]'));

  /* ---------- S-05 recruit: year select ---------- */
  const yearSel = $('[data-year]');
  const yearPanels = $$('[data-year-panel]');
  const yearTbds = $$('[data-year-tbd]');
  function setYear(y) {
    y = String(y);
    const file = CONFIG.recruitFiles ? CONFIG.recruitFiles[y] : '';
    $$('[data-recruit-file]').forEach((a) => {
      if (file) { a.hidden = false; a.href = file; } else { a.hidden = true; }
    });
    $$('[data-year-label]').forEach((el) => { el.textContent = y; });
    const ok = y === CONTENT_YEAR;
    yearPanels.forEach((p) => { p.hidden = !ok; });
    yearTbds.forEach((t) => { t.hidden = ok; t.textContent = y + '년 모집요강 추후 공지'; });
    if (ok && guide) guide.update();
    fitScreens();
    if (hasST) ScrollTrigger.refresh();
  }

  /* ---------- screen fit: 내용이 한 화면보다 크면(좁은 폭 등) 그 화면만 살짝 축소 ---------- */
  function fitScreens() {
    $$('[data-screen]').forEach((s) => {
      const inner = $('[data-fit]', s);
      if (!inner) return;
      inner.style.zoom = '';
      if (!mqWide.matches) return;
      const cs = window.getComputedStyle(s);
      const avail = s.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      const need = inner.offsetHeight;
      if (avail > 0 && need > avail) inner.style.zoom = Math.max(0.6, (avail - 2) / need).toFixed(3);
    });
  }
  let fitT = 0;
  window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitScreens, 120); });
  window.addEventListener('load', fitScreens);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitScreens);
  if (yearSel) {
    yearSel.addEventListener('change', () => setYear(yearSel.value));
    setYear(yearSel.value);
  }

  /* ---------- S-08 partners marquee (clone to fill; CSS pauses on hover) ---------- */
  const pTrack = $('[data-partners]');
  if (pTrack && pTrack.children.length) {
    const base = Array.prototype.slice.call(pTrack.children);
    for (let s = 1; s < 8; s++) {
      base.forEach((el) => {
        const c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        pTrack.appendChild(c);
      });
    }
  }

  /* ---------- scroll reveals ---------- */
  if (motion && hasST) {
    $$('[data-rv]').forEach((el) => {
      gsap.from(el, {
        y: 22, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
    $$('[data-rv-stagger]').forEach((el) => {
      const kids = Array.prototype.slice.call(el.children).filter((c) => !c.hidden);
      if (!kids.length) return;
      gsap.from(kids, {
        y: 26, opacity: 0, duration: 1.05, stagger: .08, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
})();
