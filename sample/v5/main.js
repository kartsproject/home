/* =========================================================
   K예술영재 — 시안 5 CONSTELLATION · UI layer
   (WebGL 장면은 scene.js — 이 파일은 WebGL 없이도 동작합니다)
   ========================================================= */

/* ---- 사이트 설정: 해마다 바뀔 수 있는 값은 여기만 수정 ---- */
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

(function () {
  'use strict';

  const KS = (window.KSTAR = window.KSTAR || {});
  KS.scene = KS.scene || 'hero';
  KS.progress = 0;
  KS.sfocus = -1;
  KS.ffocus = -1;   // 0..3 → music/dance/trad/art constellation (recruit · programs)

  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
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

  /* ---------- full menu ---------- */
  const menuBtn = $('.menu-btn');
  const fullmenu = $('#fullmenu');
  function setMenu(open) {
    if (!menuBtn || !fullmenu) return;
    html.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
    fullmenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (menuBtn && fullmenu) {
    menuBtn.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
    $$('a', fullmenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    // 메뉴가 열린 상태에서 링크·단추가 아닌 빈 곳을 누르면 닫기
    fullmenu.addEventListener('click', (e) => {
      if (!html.classList.contains('menu-open')) return;
      if (e.target.closest && e.target.closest('a, button, input, select, textarea')) return;
      setMenu(false);
    });
    // 데스크톱 폭(상단 메뉴가 보이는 폭)에서는 햄버거가 없으므로 열린 전체 메뉴를 닫음
    const mqDesk = window.matchMedia('(min-width: 1024px)');
    const onDesk = () => { if (mqDesk.matches && html.classList.contains('menu-open')) setMenu(false); };
    if (mqDesk.addEventListener) mqDesk.addEventListener('change', onDesk);
    else if (mqDesk.addListener) mqDesk.addListener(onDesk);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && html.classList.contains('menu-open')) { setMenu(false); if (menuBtn) menuBtn.focus(); }
  });

  // placeholder "#" links (CONFIG 값이 비어 있을 때) — 맨 위로 튀지 않도록
  document.addEventListener('click', (e) => {
    const a = e.target.closest ? e.target.closest('a[href="#"]') : null;
    if (a) e.preventDefault();
  });

  // 섹션 앵커 — CSS smooth 해시 이동이 WebGL 렌더 중 멈추는 경우가 있어 JS로 직접 이동
  document.addEventListener('click', (e) => {
    const a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    let t = id && document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    // 데스크톱: 스크린 안쪽 앵커(#method, #footer 등)는 그 스크린 머리로 이동
    if (mqWide.matches && !t.hasAttribute('data-screen') && t.closest) {
      const scr = t.closest('[data-screen]');
      if (scr) t = scr;
    }
    const head = $('.hdr');
    const off = head ? head.getBoundingClientRect().height : 0;
    // 한 화면 섹션(표지·소개, 데스크톱의 모든 스크린)은 머리 높이만큼 빼지 않고 딱 맞춤
    const full = id === 'top' || id === 'intro' || (mqWide.matches && t.hasAttribute('data-screen'));
    const y = Math.max(0, t.getBoundingClientRect().top + window.scrollY - (full ? 0 : off));
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ---------- reveal ---------- */
  const rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach((el) => io.observe(el));
  } else { rvs.forEach((el) => el.classList.add('in')); }

  /* ---------- S-01 hero: 4 field photos fade in one at a time (background) + matching constellation ----------
     좌표는 사진 기준 0~1 (x, y). 악기·무용수 팔다리 등 사진의 눈에 띄는 지점 */
  const HERO_CONS = {
    music: { // 바이올린 연주자 + 피아노
      pts: [[.405, .53], [.475, .535], [.525, .595], [.455, .665], [.445, .80], [.49, .84], [.53, .795], [.725, .565], [.712, .725]],
      edges: [[0, 1], [1, 2], [2, 7], [7, 8], [1, 3], [3, 4], [4, 5], [5, 6], [6, 2]]
    },
    dance: { // 뻗은 팔·머리·발끝
      pts: [[.146, .176], [.26, .27], [.31, .46], [.36, .88], [.48, .13], [.52, .30], [.578, .093], [.675, .27], [.835, .12]],
      edges: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [5, 6], [6, 7], [7, 8]]
    },
    trad: { // 상모 끈·연희자·징·장구
      pts: [[.505, .07], [.56, .35], [.425, .46], [.58, .75], [.555, .91], [.685, .45], [.855, .32], [.325, .57], [.275, .43]],
      edges: [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8]]
    },
    art: { // 마커 끝·드로잉 중심
      pts: [[.536, .39], [.528, .555], [.375, .50], [.59, .22], [.66, .455], [.655, .60], [.145, .46], [.765, .49], [.365, .74]],
      edges: [[6, 2], [2, 1], [1, 0], [0, 3], [0, 4], [4, 7], [1, 5], [1, 8]]
    }
  };
  const heroFigs = $$('[data-hf]');
  heroFigs.forEach((fig) => {
    const d = HERO_CONS[fig.getAttribute('data-hf')];
    if (!d) return;
    const ar = String(fig.getAttribute('data-ar') || '16/9').split('/').map(Number);
    const W = 1000, H = Math.round(1000 * (ar[1] || 9) / (ar[0] || 16));
    const P = d.pts.map((p) => [Math.round(p[0] * W), Math.round(p[1] * H)]);
    let s = '<svg class="hf__cons" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    d.edges.forEach((e, j) => {
      const a = P[e[0]], b = P[e[1]];
      if (!a || !b) return;
      s += '<line class="hc-line" pathLength="1" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" style="--d:' + (0.55 + j * 0.16).toFixed(2) + 's"/>';
    });
    P.forEach((p, i) => {
      const big = i % 3 === 0;
      s += '<g class="hc-star" style="--d:' + (0.2 + i * 0.11).toFixed(2) + 's;--t:' + (1.6 + (i % 4) * 0.55).toFixed(2) + 's">' +
        '<circle class="hc-halo" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (big ? 15 : 11) + '"/>' +
        '<circle class="hc-core" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (big ? 4.6 : 3.4) + '"/></g>';
    });
    s += '</svg>';
    fig.insertAdjacentHTML('beforeend', s);
  });
  const heroCaps = $$('[data-hero-caps] span');
  let heroIdx = -1;
  function setHero(i) {
    if (!heroFigs.length) return;
    heroIdx = (i + heroFigs.length) % heroFigs.length;
    heroFigs.forEach((f, k) => f.classList.toggle('is-on', k === heroIdx));
    heroCaps.forEach((c, k) => c.classList.toggle('is-on', k === heroIdx));
  }
  if (heroFigs.length) {
    // 은하 → 문구 등장 뒤에 첫 분야가 별자리와 함께 떠오름
    setTimeout(() => setHero(0), reduce ? 0 : 2300);
    if (heroFigs.length > 1 && !reduce) {
      setInterval(() => {
        if (document.hidden || KS.scene !== 'hero' || heroIdx < 0) return;
        setHero(heroIdx + 1);
      }, 6000);
    }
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
      html.style.overflow = prevOverflow;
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
      prevOverflow = html.style.overflow;
      html.style.overflow = 'hidden';
      cmd(bg, 'pauseVideo');
      x.focus({ preventScroll: true });
    }
    if (openBtn) openBtn.addEventListener('click', openDlg);
  })();

  /* ---------- horizontal slider (recruit cards · news) ---------- */
  function makeSlider(rootEl, onChange) {
    if (!rootEl) return null;
    const track = $('[data-track]', rootEl);
    if (!track) return null;
    const prev = $('[data-prev]', rootEl), next = $('[data-next]', rootEl);
    const count = $('[data-count]', rootEl), bar = $('[data-bar]', rootEl);
    let idx = -1, raf = 0;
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
      if (i !== idx) { idx = i; if (onChange) onChange(i); }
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
    return { update, index: () => idx };
  }

  /* ---------- S-08 news cards ---------- */
  const newsTrack = $('[data-news]');
  if (newsTrack) {
    newsTrack.innerHTML = NEWS.slice(0, 8).map((n) => {
      const press = n.type === 'press';
      const label = press ? '언론홍보' : '공지사항';
      const url = n.url || CONFIG.newsUrl || '#';
      const ext = press && isRealUrl(url) ? ' target="_blank" rel="noopener"' : '';
      return '<article class="ncard glass ncard--' + (press ? 'press' : 'notice') + '">' +
        '<p class="ncard__meta"><span class="ncard__badge">' + label + '</span><span class="ncard__src">' + esc(n.source || (press ? '언론사' : '사무국')) + '</span></p>' +
        '<h3 class="ncard__t">' + esc(n.title) + '</h3>' +
        (!press && n.summary ? '<p class="ncard__s">' + esc(n.summary) + '</p>' : '') +
        '<p class="ncard__foot"><time datetime="' + esc(String(n.date).replace(/\./g, '-')) + '">' + esc(n.date) + '</time>' +
        '<a href="' + esc(url) + '"' + ext + '>' + (press ? '기사 보기 ↗' : '자세히 →') + '</a></p>' +
        '</article>';
    }).join('');
  }
  makeSlider($('[data-slider="news"]'));

  /* ---------- S-05 recruit: year select + field cards ---------- */
  let recIdx = 0, yearOK = true, progIdx = 0, current = null, progHover = false, recHover = false;
  // 분야별 모집 요강: 카드 4장이 한 번에 보임 — 마우스를 올린 카드(또는 시간에 따라 차례로)의 별자리를 비춤
  const gcards = $$('[data-gcards] .gcard');
  function markCards() {
    gcards.forEach((c, k) => c.classList.toggle('is-focus', k === recIdx && current === 'recruit-fields'));
  }
  gcards.forEach((c, k) => {
    c.addEventListener('pointerenter', () => { recHover = true; recIdx = k; syncFocus(); markCards(); });
    c.addEventListener('pointerleave', () => { recHover = false; });
  });
  if (gcards.length > 1 && !reduce) {
    setInterval(() => {
      if (document.hidden || recHover || current !== 'recruit-fields') return;
      recIdx = (recIdx + 1) % gcards.length;
      syncFocus(); markCards();
    }, 5200);
  }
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
    yearOK = y === CONTENT_YEAR;
    yearPanels.forEach((p) => { p.hidden = !yearOK; });
    yearTbds.forEach((t) => { t.hidden = yearOK; t.textContent = y + '년 모집요강 추후 공지'; });
    syncFocus();
    fitScreens();
  }
  if (yearSel) {
    yearSel.addEventListener('change', () => setYear(yearSel.value));
    setYear(yearSel.value);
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

  /* ---------- scene tracking · scrollspy · rail (feeds scene.js) ----------
     11개 스크린(data-screen) 기준. 메뉴·별 인덱스는 8개 영역 기준으로, 하위 스크린에서도 그 영역이 켜짐 */
  const hdr = $('.hdr');
  const sections = $$('[data-screen]');
  const NAV_OF = {
    top: '', intro: 'about', about: 'about', system: 'about',
    recruit: 'recruit', 'recruit-fields': 'recruit', programs: 'programs', 'programs-2': 'programs',
    mentoring: 'programs', camp: 'programs', news: 'news'
  };
  const RAIL_OF = {
    top: 'top', intro: 'intro', about: 'about', system: 'system',
    recruit: 'recruit', 'recruit-fields': 'recruit', programs: 'programs', 'programs-2': 'programs',
    mentoring: 'mentoring', camp: 'mentoring', news: 'news'
  };
  const navLinks = $$('.gnb [data-nav]');
  const railLinks = $$('[data-rail]');
  const progRows = $$('.prow');

  // 워크숍 화면: 두 분야 줄을 시간에 따라 번갈아 별자리로 비춤(마우스를 올리면 그 분야)
  function screenRows(id) {
    const s = id ? document.getElementById(id) : null;
    return s ? progRows.filter((r) => s.contains(r)) : [];
  }
  function markRows() {
    progRows.forEach((r, k) => r.classList.toggle('is-focus', k === progIdx && (current === 'programs' || current === 'programs-2')));
  }
  progRows.forEach((r, k) => {
    r.addEventListener('pointerenter', () => { progHover = true; progIdx = k; syncFocus(); markRows(); });
    r.addEventListener('pointerleave', () => { progHover = false; });
  });
  if (!reduce) {
    setInterval(() => {
      if (document.hidden || progHover || (current !== 'programs' && current !== 'programs-2')) return;
      const rows = screenRows(current);
      if (rows.length < 2) return;
      const at = rows.indexOf(progRows[progIdx]);
      progIdx = progRows.indexOf(rows[(at + 1) % rows.length]);
      syncFocus(); markRows();
    }, 5200);
  }

  function syncFocus() {
    if (current === 'recruit-fields') KS.ffocus = yearOK ? recIdx : -1;
    else if (current === 'programs' || current === 'programs-2') KS.ffocus = progIdx;
    else KS.ffocus = -1;
  }

  function track(vh) {
    if (!sections.length) return;
    const mark = vh * 0.45;
    let found = sections[0];
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= mark) found = sections[i];
    }
    const y = window.scrollY || window.pageYOffset;
    if (y >= document.documentElement.scrollHeight - vh - 4) found = sections[sections.length - 1];
    if (found.id !== current) {
      current = found.id;
      KS.scene = found.getAttribute('data-scene') || current;
      // 카메라 비행: 스크롤 양에 따라 끌려가지 않고, 스크린이 바뀔 때마다 다음 지점으로 시간 기반 이동
      KS.progress = sections.length > 1 ? sections.indexOf(found) / (sections.length - 1) : 0;
      if (current === 'programs' || current === 'programs-2') {
        const rows = screenRows(current);
        if (rows.length) progIdx = progRows.indexOf(rows[0]);
      }
      const nav = NAV_OF[current] || '';
      navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('data-nav') === nav));
      const rail = RAIL_OF[current] || current;
      railLinks.forEach((a) => {
        const on = a.getAttribute('data-rail') === rail;
        a.classList.toggle('is-on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      markRows();
      markCards();
    }
    syncFocus();
  }

  /* ---------- cursor ---------- */
  const cur = $('.cursor');
  const fine = !!cur && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
  let mx = -100, my = -100, cx = -100, cy = -100;
  if (fine) {
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', (e) => {
      cur.classList.toggle('hot', !!(e.target.closest && e.target.closest('a,button,select')));
    });
  }

  /* ---------- main loop ---------- */
  let dirty = true;
  window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
  window.addEventListener('resize', () => { dirty = true; });
  window.addEventListener('load', () => { dirty = true; });

  function onScroll() {
    const vh = window.innerHeight;
    const y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 30);
    track(vh);
  }

  function tick() {
    if (dirty) { dirty = false; onScroll(); }
    if (fine) {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    }
    requestAnimationFrame(tick);
  }
  onScroll();
  requestAnimationFrame(tick);
})();

/* ---------- 공통 SCROLL 표시: 표지 이후 모든 화면 가운데 아래(마지막 화면 제외), 누르면 다음 화면 ---------- */
(function () {
  const screens = Array.prototype.slice.call(document.querySelectorAll('[data-screen]'));
  if (screens.length < 2) return;
  const cue = document.createElement('a');
  cue.href = '#';
  cue.className = 'scroll-cue';
  cue.setAttribute('aria-label', '다음 화면으로 이동');
  cue.innerHTML = '<i></i><span>SCROLL</span>';
  document.body.appendChild(cue);
  const idx = () => {
    const y = window.scrollY + window.innerHeight * 0.4;
    let k = 0;
    screens.forEach((s, i) => { if (s.getBoundingClientRect().top + window.scrollY <= y) k = i; });
    return k;
  };
  let raf = 0;
  const update = () => {
    raf = 0;
    const k = idx();
    cue.classList.toggle('is-on', k > 0 && k < screens.length - 1);
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update);
  update();
  cue.addEventListener('click', (e) => {
    e.preventDefault();
    const next = screens[Math.min(idx() + 1, screens.length - 1)];
    const y = next.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });
})();