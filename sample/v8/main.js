/* =====================================================================
   K예술영재 프로젝트 — 시안 8 · THE EXHIBITION
   해마다 바뀔 수 있는 값은 아래 CONFIG 에서만 고치면 됩니다.
   (본문에는 특정 일시 · 장소 · 인원을 넣지 않았습니다)
   ===================================================================== */
const CONFIG = {
  // 문의 메일
  email: 'kgifted2026@naver.com',

  // 버튼 링크 — 비워 두면 인포 데스크(참여 안내)로 이동합니다
  links: {
    notice: '',   // 공지사항 · 모집 공고 URL
    press: '',    // 언론홍보 URL
    youtube: 'https://www.youtube.com/'
  },

  // SNS — 비워 두면 표시되지 않습니다
  sns: {
    YouTube: 'https://www.youtube.com/',
    Instagram: 'https://www.instagram.com/',
    Threads: 'https://www.threads.net/',
    TikTok: 'https://www.tiktok.com/'
  }
};

(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const pad2 = (n) => String(n).padStart(2, '0');
  const DEG = Math.PI / 180;

  const mqWide = window.matchMedia('(min-width: 1024px)');
  const mqRM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const can3D = !!(window.CSS && CSS.supports && CSS.supports('transform-style', 'preserve-3d'));
  let pref = null;
  try { pref = window.localStorage.getItem('k8-view'); } catch (e) { pref = null; }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ------------------------------------------------------------------
     1. CONFIG → DOM (before any cloning)
     ------------------------------------------------------------------ */
  function fillConfig() {
    $$('[data-mail]').forEach((a) => {
      a.href = 'mailto:' + CONFIG.email;
      if (a.hasAttribute('data-mail-text')) a.textContent = CONFIG.email;
    });
    $$('[data-link]').forEach((a) => {
      const u = CONFIG.links[a.dataset.link];
      if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; }
      else { a.href = '#r-desk'; a.removeAttribute('target'); }
    });
    $$('[data-sns]').forEach((box) => {
      box.textContent = '';
      Object.keys(CONFIG.sns).forEach((name) => {
        const u = CONFIG.sns[name];
        if (!u) return;
        const a = doc.createElement('a');
        a.href = u; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = name + ' ↗';
        box.appendChild(a);
      });
    });
  }
  fillConfig();

  /* ------------------------------------------------------------------
     2. ROOMS (read from the guide markup — single source of content)
     ------------------------------------------------------------------ */
  const guide = $('#guide');
  if (!guide) return;
  const rooms = $$('[data-room]', guide).map((sec) => ({
    sec,
    id: sec.id,
    code: sec.dataset.code || '',
    label: sec.dataset.label || '',
    tone: sec.dataset.tone || 'white',
    start: 0, end: 0, jump: 0, btn: null
  }));
  if (!rooms.length) return;

  const DARK = new Set(['music', 'dance', 'trad', 'art', 'dark', 'lobby']);

  /* ------------------------------------------------------------------
     3. FLOOR PLAN + HUD
     ------------------------------------------------------------------ */
  const planRooms = $('.plan-rooms');
  const planDot = $('.plan-dot');
  const planTicks = $('.plan-ticks');
  const nowCode = $('[data-now-code]');
  const nowLabel = $('[data-now-label]');
  const progEl = $('[data-prog]');
  const hint = $('.hud-hint');

  rooms.forEach((r, i) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'plan-room t-' + r.tone;
    b.textContent = r.code;
    b.title = (r.code === 'E' || r.code === 'i' ? '' : 'Room ' + r.code + ' · ') + r.label;
    b.setAttribute('aria-label', r.label + '(으)로 이동');
    b.addEventListener('click', () => goRoom(i));
    if (planRooms) planRooms.appendChild(b);
    r.btn = b;
  });

  let curRoom = -1;
  let lastDot = -1;
  let lastPr = -1;
  function setRoom(i) {
    if (i === curRoom) return;
    curRoom = i;
    rooms.forEach((r, k) => r.btn.classList.toggle('is-active', k === i));
    if (nowCode) nowCode.textContent = rooms[i].code;
    if (nowLabel) nowLabel.textContent = rooms[i].label;
  }
  function setDot(f) {
    const v = Math.round(f * 1000) / 10;
    if (v === lastDot || !planDot) return;
    lastDot = v;
    planDot.style.left = v + '%';
  }

  /* ------------------------------------------------------------------
     4. SMOOTH SCROLL
     ------------------------------------------------------------------ */
  let lenis = null;
  if (!mqRM.matches && typeof window.Lenis === 'function') {
    try { lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 }); }
    catch (e) { lenis = null; }
  }
  const hasGsap = typeof window.gsap !== 'undefined';

  function maxScroll() { return Math.max(0, root.scrollHeight - window.innerHeight); }
  function scrollToY(y, immediate) {
    y = clamp(y, 0, maxScroll());
    if (lenis) {
      if (typeof lenis.resize === 'function') lenis.resize();
      if (immediate) {
        window.scrollTo(0, y);
        lenis.scrollTo(y, { immediate: true, force: true });
      } else {
        const dist = Math.abs(y - window.scrollY);
        lenis.scrollTo(y, { duration: clamp(dist / 4200, 0.9, 2.8), easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
      }
    } else {
      window.scrollTo({ top: y, behavior: (immediate || mqRM.matches) ? 'auto' : 'smooth' });
    }
  }

  /* ------------------------------------------------------------------
     5. GUIDE MODE (vertical exhibition guide)
     ------------------------------------------------------------------ */
  function headerH() { return window.innerWidth <= 520 ? 56 : 64; }
  function guideY(i) {
    if (i <= 0) return 0;
    return rooms[i].sec.getBoundingClientRect().top + window.scrollY - headerH() + 1;
  }
  function updateGuide() {
    const mark = window.innerHeight * 0.4;
    let idx = 0;
    for (let i = 0; i < rooms.length; i++) {
      if (rooms[i].sec.getBoundingClientRect().top <= mark) idx = i;
    }
    setRoom(idx);
    const rc = rooms[idx].sec.getBoundingClientRect();
    const frac = clamp((mark - rc.top) / Math.max(1, rc.height), 0, 1);
    setDot((idx + frac) / rooms.length);
  }

  function armReveal() {
    if (mqRM.matches || !('IntersectionObserver' in window)) return;
    const targets = $$('.room-head, [data-hang]', guide).filter((el) => el.dataset.hang !== 'entrance');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    targets.forEach((t) => io.observe(t));
    root.classList.add('reveal');
  }

  /* ------------------------------------------------------------------
     6. 3D HALL
     ------------------------------------------------------------------ */
  const hall = $('#hall');
  const track = $('#track');
  let built = false;
  let is3D = false;
  let camEl = null;
  let world = null;
  const items = [];
  const segs = [];

  let W = 0, H = 0, S = 1, P = 1000, HW = 0, FH = 0, CH = 0;
  const CAM0 = -420;      // camera start (entrance title wall is at depth 0)
  const RATIO = 0.4;      // scroll px per depth px (short corridor)
  const FAR = 9000;       // draw distance
  let CAMEND = 6000;
  let DEND = 6200;

  let cam = CAM0;
  let camShown = NaN;
  let vel = 0;
  let bob = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const intro = { z: 0 };
  let introPlayed = false;
  let litKey = '';

  function mk(tag, cls, parent) {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }
  function cloneClean(node) {
    const c = node.cloneNode(true);
    c.removeAttribute('id');
    c.removeAttribute('data-hang');
    c.classList.remove('in');
    $$('[id]', c).forEach((n) => n.removeAttribute('id'));
    $$('img', c).forEach((img) => {
      const s = img.getAttribute('src');
      if (s) { img.setAttribute('data-src', s); img.removeAttribute('src'); }
      img.loading = 'eager';
      img.decoding = 'async';
    });
    return c;
  }
  function addItem(it) { it.el.__it = it; it.vis = true; it.lit = false; it.o = 1; it.loaded = false; items.push(it); return it; }

  function addPortal(D, ri, toneCls, o) {
    const lintel = mk('div', 'item pp pp-lintel ' + toneCls, world);
    const left = mk('div', 'item pp pp-left ' + toneCls, world);
    const right = mk('div', 'item pp pp-right ' + toneCls, world);
    if (o.head) {
      lintel.appendChild(cloneClean(o.head));
      left.appendChild(cloneClean(o.head));
      const num = mk('span', 'pp-num', right);
      num.textContent = o.num;
      const tag = mk('span', 'pp-tag', right);
      tag.textContent = o.num === 'i' ? 'Info Desk' : 'Room';
    } else {
      if (o.top) lintel.appendChild(cloneClean(o.top));
      if (o.left) left.appendChild(cloneClean(o.left));
      if (o.right) right.appendChild(cloneClean(o.right));
    }
    const lf = o.lintel;
    const df = o.door;
    addItem({ el: lintel, D, room: ri, kind: 'portal', geo: () => {
      const lh = H * lf;
      return { x: 0, y: -CH + lh / 2, w: 2 * HW + 2, h: lh + 1 };
    } });
    addItem({ el: left, D, room: ri, kind: 'portal', geo: () => {
      const dw = 2 * HW * df, pw = HW - dw / 2, ph = H * (1 - lf);
      return { x: -(dw / 2 + pw / 2), y: -CH + H * lf + ph / 2, w: pw + 1, h: ph };
    } });
    addItem({ el: right, D, room: ri, kind: 'portal', geo: () => {
      const dw = 2 * HW * df, pw = HW - dw / 2, ph = H * (1 - lf);
      return { x: (dw / 2 + pw / 2), y: -CH + H * lf + ph / 2, w: pw + 1, h: ph };
    } });
  }

  function addDesk(D, ri, node) {
    const el = mk('div', 'item pp pp-desk t-desk', world);
    el.appendChild(cloneClean(node));
    addItem({ el, D, room: ri, kind: 'portal', desk: true, geo: () => ({ x: 0, y: 0, w: 2 * HW + 2, h: H + 2 }) });
  }

  function addBoard(node, D, side, ri, kind, tone) {
    let cls = 'item board board--' + kind;
    if (kind === 'frame' && node.classList.contains('exhibit--feature')) cls += ' board--feature';
    const el = mk('div', cls, world);
    el.dataset.tone = tone;
    el.appendChild(cloneClean(node));
    addItem({ el, D, side, room: ri, kind: 'board', near: kind === 'salon' ? 54 : 38, far: 84, bw: 600, bh: 500 });
  }

  function addPlinth(node, D, side, ri) {
    const g = mk('div', 'item plinth3d', world);
    const faces = {
      shadow: mk('div', 'pf pf-shadow', g),
      front: mk('div', 'pf pf-front', g),
      left: mk('div', 'pf pf-side', g),
      right: mk('div', 'pf pf-side', g),
      top: mk('div', 'pf pf-top', g)
    };
    const card = mk('div', 'pf pf-card', g);
    card.appendChild(cloneClean($('.pl-obj', node) || node));
    addItem({ el: g, D, side, room: ri, kind: 'plinth', faces, card });
  }

  function addSuper(text, D, side, ri, tone) {
    const el = mk('div', 'item super' + (DARK.has(tone) ? ' on-dark' : ''), world);
    el.setAttribute('aria-hidden', 'true');
    el.textContent = text;
    /* D0 = where the lettering starts; centre depth is set in layout() once measured */
    addItem({ el, D, D0: D, len: 0, side, room: ri, kind: 'super' });
  }

  function build3D() {
    if (built) return;
    camEl = mk('div', 'cam', hall);
    world = mk('div', 'world', camEl);

    const GAP = 560;
    const LEAD = 700;
    /* depth spacing after each hung piece, by kind */
    const STEP = { text: 560, frame: 560, step: 440, strength: 480, plinth: 460, salon: 900 };
    const ranges = [];
    let D = 0;

    rooms.forEach((r, ri) => {
      const sec = r.sec;
      const tone = r.tone;

      if (ri === 0) { /* ENTRANCE — title wall with a doorway */
        r.start = CAM0;
        r.jump = CAM0;
        const tw = $('[data-hang="entrance"]', sec) || sec;
        addPortal(0, ri, 't-title', { lintel: 0.5, door: 0.34, top: $('.tw-top', tw), left: $('.tw-left', tw), right: $('.tw-right', tw) });
        ranges.push({ a: CAM0 - 1700, b: 0, tone: 'lobby', room: 0 });
        D = 1000;
        ranges.push({ a: 0, b: D, tone: 'white', room: 0 });
        r.end = D;
        return;
      }

      r.start = D;
      r.jump = D - 700;
      const head = $('[data-hang="portal"]', sec);
      if (head) addPortal(D, ri, 't-' + tone, { lintel: 0.3, door: 0.46, head, num: r.code });
      const hangs = $$('[data-hang]', sec).filter((n) => n.dataset.hang !== 'portal');

      if (hangs.length && hangs[0].dataset.hang === 'desk') { /* INFO DESK — end wall */
        DEND = D + 1100;
        addDesk(DEND, ri, hangs[0]);
        CAMEND = DEND - 190;
        r.jump = CAMEND;
        r.end = DEND;
        ranges.push({ a: D, b: DEND + 20, tone, room: ri });
        D = DEND;
        return;
      }

      let d = D + LEAD;
      if (sec.dataset.super) addSuper(sec.dataset.super, D + 240, 1, ri, tone);
      let side = -1;
      hangs.forEach((n) => {
        const kind = n.dataset.hang;
        if (kind === 'plinth') addPlinth(n, d, side, ri);
        else addBoard(n, d, side, ri, kind, tone);
        side = -side;
        d += STEP[kind] || GAP;
      });
      D = d + 200;
      r.end = D;
      ranges.push({ a: r.start, b: D, tone, room: ri });
    });

    /* corridor shell : walls · floor · ceiling, sliced per room */
    ranges.forEach((rg) => {
      const len = rg.b - rg.a;
      const n = Math.max(1, Math.ceil(len / 1100));
      const sl = len / n;
      for (let i = 0; i < n; i++) {
        const a = rg.a + i * sl;
        const b = a + sl;
        ['wall l', 'wall r', 'floor', 'ceil'].forEach((type) => {
          const el = mk('div', 'seg ' + type + ' t-' + rg.tone, world);
          segs.push({ el, a, b, type, room: rg.room, vis: true });
        });
      }
    });

    /* floor-plan ticks for every hung work */
    if (planTicks) {
      planTicks.textContent = '';
      const tot = DEND - CAM0;
      items.forEach((it) => {
        if (it.kind !== 'board' && it.kind !== 'plinth') return;
        const t = mk('i', it.side < 0 ? 'l' : 'r', planTicks);
        t.style.left = ((it.D - CAM0) / tot * 100).toFixed(2) + '%';
      });
    }

    hall.addEventListener('scroll', () => { hall.scrollTop = 0; hall.scrollLeft = 0; });
    hall.addEventListener('focusin', onHallFocus);
    built = true;
  }

  /* ---------- placement ---------- */
  function placeSeg(sg) {
    const len = sg.b - sg.a + 2;
    const zc = -(sg.a + sg.b) / 2;
    let w, h, tf;
    if (sg.type === 'wall l') { w = len; h = H; tf = `translate3d(${-HW}px,0px,${zc}px) rotateY(90deg)`; }
    else if (sg.type === 'wall r') { w = len; h = H; tf = `translate3d(${HW}px,0px,${zc}px) rotateY(-90deg)`; }
    else if (sg.type === 'floor') { w = 2 * HW + 2; h = len; tf = `translate3d(0px,${FH}px,${zc}px) rotateX(90deg)`; }
    else { w = 2 * HW + 2; h = len; tf = `translate3d(0px,${-CH}px,${zc}px) rotateX(-90deg)`; }
    sg.el.style.width = w.toFixed(1) + 'px';
    sg.el.style.height = h.toFixed(1) + 'px';
    sg.el.style.transform = 'translate(-50%,-50%) ' + tf;
  }
  function placeStatic(it) {
    const g = it.geo();
    it.el.style.width = (g.w / S).toFixed(1) + 'px';
    it.el.style.height = (g.h / S).toFixed(1) + 'px';
    it.el.style.transform = `translate(-50%,-50%) translate3d(${g.x.toFixed(1)}px,${g.y.toFixed(1)}px,${(-it.D).toFixed(1)}px) scale(${S.toFixed(4)})`;
  }
  function sz(el, w, h, tf) {
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.transform = tf;
  }
  function placePlinth(it) {
    const B = 360, Bh = 230, Bd = 300; /* design px */
    const f = it.faces;
    sz(f.front, B, Bh, `translate(-50%,-50%) translateZ(${Bd / 2}px)`);
    sz(f.left, Bd, Bh, `translate(-50%,-50%) rotateY(-90deg) translateZ(${B / 2}px)`);
    sz(f.right, Bd, Bh, `translate(-50%,-50%) rotateY(90deg) translateZ(${B / 2}px)`);
    sz(f.top, B, Bd, `translate(-50%,-50%) rotateX(90deg) translateZ(${Bh / 2}px)`);
    sz(f.shadow, B * 1.9, Bd * 1.9, `translate(-50%,-50%) translateY(${Bh / 2 - 1}px) rotateX(90deg)`);
    it.card.style.transform = `translate(-50%,-100%) translateY(${-Bh / 2}px)`;
    const x = it.side * HW * 0.5;
    const y = FH - (Bh * S) / 2;
    it.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(-it.D).toFixed(1)}px) rotateY(${-it.side * 14}deg) scale(${S.toFixed(4)})`;
  }
  function placeSuper(it) {
    it.len = (it.el.offsetWidth || 1200) * S;
    it.D = it.D0 + it.len / 2;
    it.el.style.transform = `translate(-50%,-50%) translate3d(${(it.side * (HW - 4)).toFixed(1)}px,${(-H * 0.385).toFixed(1)}px,${(-it.D).toFixed(1)}px) rotateY(${-it.side * 90}deg) scale(${S.toFixed(4)})`;
  }
  function placeBoard(it, e) {
    /* hinged board: far away it lies almost flush on the wall,
       as you approach it swings out to face the visitor */
    const th = lerp(it.near, it.far, sstep(250, 3400, e));
    const w = it.bw * S;
    const h = it.bh * S;
    const x = it.side * (HW - (w / 2) * Math.cos(th * DEG) - 12);
    const y = clamp(-H * 0.035, -CH + h / 2 + 14, FH - h / 2 - 14);
    it.el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(-it.D).toFixed(1)}px) rotateY(${(-it.side * th).toFixed(2)}deg) scale(${S.toFixed(4)})`;
  }

  function layout() {
    W = window.innerWidth;
    H = window.innerHeight;
    S = clamp(Math.min(W / 1440, H / 900), 0.6, 1.4);
    P = Math.round(clamp(W * 0.7, 760, 1300));
    HW = W / 2;
    FH = H / 2;
    CH = H / 2;
    hall.style.perspective = P + 'px';
    segs.forEach(placeSeg);
    items.forEach((it) => {
      if (it.kind === 'portal') placeStatic(it);
      else if (it.kind === 'plinth') placePlinth(it);
      else if (it.kind === 'super') placeSuper(it);
      else if (it.kind === 'board') { it.bw = it.el.offsetWidth || it.bw; it.bh = it.el.offsetHeight || it.bh; }
    });
    rooms.forEach((r) => { r.btn.style.flex = Math.max(1, Math.round(r.end - r.start)) + ' 1 0px'; });
    track.style.height = Math.round((CAMEND - CAM0) * RATIO + H) + 'px';
    camShown = NaN;
    if (lenis && typeof lenis.resize === 'function') lenis.resize();
  }

  /* ---------- per-frame ---------- */
  function lightRooms(phys, ahead) {
    const key = phys + '-' + ahead;
    if (key === litKey) return;
    litKey = key;
    segs.forEach((sg) => sg.el.classList.toggle('on', sg.room === phys || sg.room === ahead));
  }

  function updateItems(c) {
    for (let i = 0; i < segs.length; i++) {
      const sg = segs[i];
      const vis = (sg.b - c) > -P * 1.05 && (sg.a - c) < FAR;
      if (vis !== sg.vis) { sg.vis = vis; sg.el.style.visibility = vis ? '' : 'hidden'; }
    }
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const e = it.D - c;
      let vis;
      if (it.kind === 'board') vis = e > -P * 0.9 && e < FAR;
      else if (it.kind === 'plinth') vis = e > -P * 0.8 && e < FAR;
      else if (it.kind === 'super') vis = e > -P - it.len / 2 && e - it.len / 2 < FAR;
      else vis = it.desk ? true : (e > -P * 0.45 && e < FAR + 2000);
      if (vis !== it.vis) { it.vis = vis; it.el.style.visibility = vis ? '' : 'hidden'; }
      if (!vis) continue;

      if (!it.loaded && e < 7500) {
        it.loaded = true;
        $$('img[data-src]', it.el).forEach((img) => { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); });
      }

      const lit = it.lit ? e < 3100 : e < 2500;
      if (lit !== it.lit) { it.lit = lit; it.el.classList.toggle('is-lit', lit); }

      const o = 1 - 0.88 * sstep(2600, 8400, e);
      if (Math.abs(o - it.o) > 0.008) {
        it.o = o;
        if (it.kind === 'plinth') it.el.style.setProperty('--o', o.toFixed(3));
        else it.el.style.opacity = o.toFixed(3);
      }
      if (it.kind === 'board') placeBoard(it, e);
    }
  }

  function hud3D(c) {
    let ahead = 0;
    let phys = 0;
    for (let i = 0; i < rooms.length; i++) {
      if (c + 720 >= rooms[i].start) ahead = i;
      if (c >= rooms[i].start) phys = i;
    }
    setRoom(ahead);
    lightRooms(phys, ahead);
    setDot(clamp((c - CAM0) / (DEND - CAM0), 0, 1));
    const pr = Math.round(clamp((c - CAM0) / (CAMEND - CAM0), 0, 1) * 100);
    if (pr !== lastPr && progEl) { lastPr = pr; progEl.textContent = pad2(pr); }
    if (hint) hint.classList.toggle('is-gone', c > CAM0 + 220);
  }

  function render3D() {
    const target = CAM0 + window.scrollY / RATIO;
    const prev = cam;
    cam += (target - cam) * (lenis ? 0.16 : 0.1);
    if (Math.abs(target - cam) < 0.05) cam = target;
    vel = lerp(vel, cam - prev, 0.2);

    look.x = lerp(look.x, look.tx, 0.06);
    look.y = lerp(look.y, look.ty, 0.06);
    const amp = clamp(Math.abs(vel) / 14, 0, 1) * 4.5;
    bob = lerp(bob, Math.sin(cam * 0.011) * amp, 0.15);

    const c = cam + intro.z;
    camEl.style.transform = `translateZ(${P}px) rotateX(${look.y.toFixed(3)}deg) rotateY(${look.x.toFixed(3)}deg) translateZ(${-P}px)`;
    world.style.transform = `translate3d(0px,${bob.toFixed(2)}px,${c.toFixed(2)}px)`;

    if (!(Math.abs(c - camShown) < 0.02)) { camShown = c; updateItems(c); }
    hud3D(c);
  }

  function jumpCam(c, immediate) {
    scrollToY((c - CAM0) * RATIO, immediate);
    if (immediate) { cam = c; camShown = NaN; }
  }

  let noFocusJump = false;
  function onHallFocus(e) {
    if (noFocusJump || !is3D) return;
    const el = e.target.closest && e.target.closest('.item');
    if (!el || !el.__it) return;
    const it = el.__it;
    const want = it.desk ? CAMEND : Math.min(CAMEND, it.D - 820);
    if (Math.abs(want - cam) > 260) jumpCam(want);
  }

  function goRoom(i) {
    if (is3D) jumpCam(rooms[i].jump);
    else scrollToY(guideY(i));
  }

  /* ------------------------------------------------------------------
     7. MODE SWITCH (3D corridor ⇄ list)
     ------------------------------------------------------------------ */
  const modeBtn = $('[data-mode-toggle]');
  const modeTxt = $('.mode-btn__txt');
  function capable() { return !!(hall && track) && mqWide.matches && !mqRM.matches && can3D; }
  function syncBtn() {
    if (!modeBtn) return;
    modeBtn.hidden = !capable();
    if (modeTxt) modeTxt.textContent = is3D ? '목록으로 보기' : '전시관으로 보기';
    modeBtn.setAttribute('aria-label', is3D ? '전시 목록(세로형 안내)으로 보기' : '3D 전시관으로 보기');
  }

  function setMode(want) {
    const on = !!want && capable();
    const keep = curRoom < 0 ? 0 : curRoom;
    if (on === is3D) { syncBtn(); return; }

    if (on) {
      try {
        root.classList.add('is-3d');
        is3D = true;
        build3D();
        layout();
      } catch (err) {
        /* anything goes wrong → stay in the readable guide */
        if (window.console) console.error(err);
        root.classList.remove('is-3d');
        is3D = false;
        if (track) track.style.height = '0px';
        syncBtn();
        updateGuide();
        return;
      }
      curRoom = -1;
      litKey = '';
      const c = keep > 0 ? rooms[keep].jump : CAM0;
      jumpCam(c, true);
      if (keep === 0 && !introPlayed) {
        introPlayed = true;
        if (hasGsap) {
          intro.z = -900;
          window.gsap.to(intro, { z: 0, duration: 3.2, delay: 0.5, ease: 'power3.out' });
        }
      }
    } else {
      is3D = false;
      root.classList.remove('is-3d');
      if (track) track.style.height = '0px';
      rooms.forEach((r) => { r.btn.style.flex = ''; });
      intro.z = 0;
      curRoom = -1;
      lastDot = -1;
      requestAnimationFrame(() => {
        if (lenis && typeof lenis.resize === 'function') lenis.resize();
        scrollToY(keep > 0 ? guideY(keep) : 0, true);
        updateGuide();
      });
    }
    syncBtn();
  }

  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      pref = is3D ? 'list' : '3d';
      try { window.localStorage.setItem('k8-view', pref); } catch (e) { /* ignore */ }
      setMode(!is3D);
    });
  }
  const onMQ = () => setMode(pref !== 'list');
  if (mqWide.addEventListener) { mqWide.addEventListener('change', onMQ); mqRM.addEventListener('change', onMQ); }
  else if (mqWide.addListener) { mqWide.addListener(onMQ); mqRM.addListener(onMQ); }

  let rzRaf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rzRaf);
    rzRaf = requestAnimationFrame(() => {
      if (is3D && built) {
        const c = cam;
        layout();
        jumpCam(c, true);
      } else updateGuide();
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (!is3D || e.pointerType === 'touch') return;
    look.tx = (e.clientX / window.innerWidth - 0.5) * 7;
    look.ty = -(e.clientY / window.innerHeight - 0.5) * 4.5;
  }, { passive: true });

  let gRaf = 0;
  window.addEventListener('scroll', () => {
    if (is3D || gRaf) return;
    gRaf = requestAnimationFrame(() => { gRaf = 0; updateGuide(); });
  }, { passive: true });

  /* ------------------------------------------------------------------
     8. LIGHTBOX
     ------------------------------------------------------------------ */
  const lb = $('.lb');
  const lbImg = lb ? $('.lb-fig img', lb) : null;
  const lbTitle = lb ? $('.lb-title', lb) : null;
  const lbCount = lb ? $('.lb-count', lb) : null;
  const lbClose = lb ? $('.lb-x', lb) : null;
  let lbList = [];
  let lbIdx = 0;
  let lbLast = null;

  function frameInfo(a) {
    const img = $('img', a);
    const alt = img ? img.alt : '';
    return { src: a.getAttribute('href'), alt, title: alt };
  }
  function showLb(animate) {
    const info = frameInfo(lbList[lbIdx]);
    lbImg.src = info.src;
    lbImg.alt = info.alt;
    lbTitle.textContent = info.title;
    lbCount.textContent = pad2(lbIdx + 1) + ' / ' + pad2(lbList.length);
    if (animate && hasGsap && !mqRM.matches) {
      window.gsap.fromTo(lbImg, { opacity: 0, y: 26, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
    }
  }
  function openLb(a) {
    if (!lb || !lbImg || !lbTitle || !lbCount) return;
    lbList = $$('a.frame', is3D ? hall : guide);
    lbIdx = Math.max(0, lbList.indexOf(a));
    lbLast = doc.activeElement;
    lb.hidden = false;
    showLb(true);
    if (lenis) lenis.stop();
    if (lbClose) lbClose.focus();
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    if (lenis) lenis.start();
    if (lbLast && typeof lbLast.focus === 'function') {
      noFocusJump = true;
      try { lbLast.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      noFocusJump = false;
    }
  }
  function stepLb(d) {
    if (!lbList.length) return;
    lbIdx = (lbIdx + d + lbList.length) % lbList.length;
    showLb(true);
  }
  if (lb && lbImg && lbTitle && lbCount) {
    const lbPrev = $('.lb-prev', lb);
    const lbNext = $('.lb-next', lb);
    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', () => stepLb(-1));
    if (lbNext) lbNext.addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    doc.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'Tab') {
        const f = $$('button', lb);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     9. CLICK ROUTING (frames → lightbox, #room anchors → walk / scroll)
     ------------------------------------------------------------------ */
  doc.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const fr = e.target.closest('a.frame');
    if (fr) { e.preventDefault(); openLb(fr); return; }
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const ri = rooms.findIndex((r) => r.id === id);
    if (ri > -1) { e.preventDefault(); goRoom(ri); }
  });

  /* ------------------------------------------------------------------
     10. LOOP + INIT
     ------------------------------------------------------------------ */
  function tick(t) {
    if (lenis) lenis.raf(t);
    if (is3D && built) render3D();
  }
  if (hasGsap) {
    window.gsap.ticker.lagSmoothing(0);
    window.gsap.ticker.add((time) => tick(time * 1000));
  } else {
    const loop = (t) => { tick(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  armReveal();
  window.scrollTo(0, 0);
  setMode(pref !== 'list');
  syncBtn();
  if (!is3D) updateGuide();
})();
