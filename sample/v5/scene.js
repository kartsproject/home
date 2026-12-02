/* =========================================================
   K예술영재 — 시안 5 CONSTELLATION · WebGL scene (Three.js r160)
   - 수천 개의 별(Points + twinkle shader, additive)
   - 스크롤 → 카메라가 우주 공간을 비행
   - 섹션마다 흩어진 별이 모여 별자리(엠블럼)로 변형, 선이 그려짐
   실패하면 CSS 정적 별하늘(.sky__stars)이 그대로 남습니다.
   ========================================================= */
import * as THREE from 'three';

const TAU = Math.PI * 2;
const KS = (window.KSTAR = window.KSTAR || { scene: 'hero', progress: 0, sfocus: -1, ffocus: -1 });
// recruit / programs: field index (KS.ffocus, set by main.js) → constellation state
const FIELD_ORDER = ['music', 'dance', 'trad', 'art'];
// section data-scene (main.js → KS.scene) → constellation state; unknown names fall back to 'logo'
// 13 screens (data-screen) — sub-screens share the constellation of their area
const SCENE_STATE = {
  intro: 'gallery',     // loose halo — keeps the video band readable
  about: 'about',       // 발굴·육성·확산 three orbits
  system: 'fields',     // 추진체계 → four fields diamond
  method: 'journey',    // the path (5 steps)
  recruit: 'fields',    // four fields diamond
  'recruit-fields': 'fields', // (until a card is focused)
  programs: 'fields',
  'programs-2': 'fields',
  mentoring: 'mentor',  // binary star
  camp: 'mentor',
  news: 'join',         // everything condenses into one bright star
  footer: 'join'
};
// screens whose field cards / rows focus a single field constellation (KS.ffocus)
const FIELD_SCENES = ['recruit-fields', 'programs', 'programs-2'];

/* ---------- small helpers ---------- */
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
const WHITE = [1, 1, 1];
const C = {
  music: '#7cc8ff', dance: '#ff8ac6', trad: '#ffc163', art: '#7cf2cf',
  violet: '#a995ff', ice: '#cfe0ff', indigo: '#6f7dff', gold: '#ffd99a'
};
function randDir() {
  const u = rnd(-1, 1), t = rnd(0, TAU), s = Math.sqrt(1 - u * u);
  return [s * Math.cos(t), s * Math.sin(t), u];
}
function circle(cx, cy, r, n = 24, rx = r, z = 0) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * r, z]); }
  return p;
}
function rotX(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
function rotZ(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
function rotY(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
function hsl(h, s, l) {
  const k = (n) => (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}
const iriAt = (t) => { // iridescent ramp 0..1
  const stops = [hex('#9fd8ff'), hex('#a995ff'), hex('#ff9ad0'), hex('#ffd08a'), hex('#9fd8ff')];
  const x = ((t % 1) + 1) % 1 * 4, i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
};

/* =========================================================
   SHADERS
   ========================================================= */
const STAR_VS = /* glsl */`
  uniform float uTime; uniform float uPR; uniform float uScale; uniform float uMotion;
  attribute float aSize; attribute float aPhase; attribute vec3 aColor;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float depth = -mv.z;
    float tw = 0.62 + 0.38 * sin(uTime * (0.5 + aPhase * 2.6) * uMotion + aPhase * 61.0);
    float s = aSize * uScale / max(depth, 0.1);
    vAlpha = clamp(s / 1.6, 0.16, 1.0) * tw * smoothstep(1.0, 12.0, depth) * (1.0 - smoothstep(420.0, 560.0, depth));
    gl_PointSize = clamp(s, 1.4, 13.0) * uPR;
    vColor = aColor;
    gl_Position = projectionMatrix * mv;
  }`;
const STAR_FS = /* glsl */`
  varying vec3 vColor; varying float vAlpha;
  void main(){
    vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float a = exp(-d * d * 5.5) + 0.12 * exp(-d * 2.5);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }`;

const MORPH_VS = /* glsl */`
  uniform float uTime; uniform float uPR; uniform float uSizeMul; uniform float uIntensity; uniform float uMotion;
  attribute float aSize; attribute float aPhase; attribute vec3 aColor;
  varying vec3 vColor; varying float vAlpha; varying float vSharp; varying float vSpike;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = 0.78 + 0.22 * sin(uTime * (1.1 + aPhase * 3.0) * uMotion + aPhase * 40.0);
    float s = aSize * uSizeMul * (30.0 / max(-mv.z, 0.1));
    gl_PointSize = clamp(s, 1.5, 72.0) * uPR;
    vAlpha = uIntensity * tw * clamp(s / 2.2, 0.3, 1.0);
    vSharp = smoothstep(4.0, 16.0, s);
    vSpike = smoothstep(11.0, 26.0, s);
    vColor = aColor;
    gl_Position = projectionMatrix * mv;
  }`;
const MORPH_FS = /* glsl */`
  varying vec3 vColor; varying float vAlpha; varying float vSharp; varying float vSpike;
  void main(){
    vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * mix(4.5, 16.0, vSharp));
    float halo = exp(-d * 4.2) * 0.32 * vSharp;
    float spike = (exp(-abs(c.x) * 70.0) * exp(-abs(c.y) * 5.5) + exp(-abs(c.y) * 70.0) * exp(-abs(c.x) * 5.5)) * vSpike;
    float a = core + halo + spike * 0.85;
    vec3 col = mix(vColor, vec3(1.0), core * 0.55 * vSharp);
    gl_FragColor = vec4(col, a * vAlpha);
  }`;

const LINE_VS = /* glsl */`
  attribute float aProg; attribute vec3 aColor;
  varying float vProg; varying vec3 vColor;
  void main(){ vProg = aProg; vColor = aColor; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LINE_FS = /* glsl */`
  uniform float uDraw; uniform float uOpacity;
  varying float vProg; varying vec3 vColor;
  void main(){
    if (vProg > uDraw) discard;
    float head = smoothstep(uDraw - 0.14, uDraw, vProg);
    float a = uOpacity * (0.30 + 0.85 * head);
    gl_FragColor = vec4(mix(vColor, vec3(1.0), head * 0.6), a);
  }`;

/* =========================================================
   CONSTELLATION DEFINITIONS  (normalized space, ~[-1,1])
   ========================================================= */
function shapeDefs() {
  const defs = {};

  /* --- hero logo: four-pointed star + tilted orbit ring (text-less emblem) --- */
  {
    const star = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU, c = Math.cos(a), s = Math.sin(a);
      star.push([0.62 * c * c * c, 1.0 * s * s * s, 0]);
    }
    const ring = [];
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; ring.push(rotZ(rotX([Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0], 1.22), -0.32)); }
    const tipColor = (x, y) => {
      if (Math.abs(y) > Math.abs(x) * 1.2) return y > 0 ? hex(C.music) : hex(C.trad);
      return x > 0 ? hex(C.dance) : hex(C.art);
    };
    defs.logo = {
      color: C.violet,
      strokes: [
        { pts: star, closed: true, spacing: 0.11, colorFn: (x, y) => mix(tipColor(x, y), WHITE, 0.25) },
        { pts: ring, closed: true, spacing: 0.17, colorFn: (x, y, z) => iriAt(Math.atan2(z, x) / TAU + 0.5), dust: 1.3 },
        { pts: circle(0, 0, 0.17, 12), closed: true, spacing: 0.09, color: '#ffffff', dust: 0.4 }
      ],
      clusters: [{ c: [0, 0, 0], r: 0.09, n: 40, color: '#ffffff', size: 6, pow: 1.4 }],
      halo: { r0: 1.35, r1: 2.6, flat: 0.5 },
      // hero: emblem sits around the photo porthole (CSS .porthole top:33vh)
      lay: { x: 0, y: 0.34, s: 0.46, w: 0.5 },
      mlay: { x: 0, y: 0.34, s: 0.36, w: 0.62 }
    };
  }

  /* --- about (+vision): three orbits (발굴·육성·확산) with orbiting planets --- */
  {
    const ringC = [C.music, C.violet, C.trad];
    const ringFn = (k, a) => rotZ(rotX([Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0], 1.18), k * Math.PI / 3 + 0.25);
    const strokes = [0, 1, 2].map((k) => {
      const pts = []; for (let i = 0; i < 36; i++) pts.push(ringFn(k, (i / 36) * TAU));
      return { pts, closed: true, spacing: 0.2, color: ringC[k] };
    });
    defs.about = {
      color: C.violet, strokes,
      clusters: [{ c: [0, 0, 0], r: 0.13, n: 60, color: '#fff4dc', size: 6, pow: 1.6 }],
      orbiters: [0, 1, 2].map((k) => ({ fn: (a) => ringFn(k, a), speed: 0.32 + k * 0.07, phase: k * 2.1, n: 46, r: 0.075, color: ringC[k] })),
      halo: { r0: 1.3, r1: 2.5, flat: 0.4 },
      lay: { x: 0.55, y: 0.02, s: 0.6, w: 0.38 }, mlay: { x: 0, y: 0.5, s: 0.34, w: 0.7 }
    };
  }

  /* --- fields: four colored clusters joined in a diamond (shown before a field is focused) --- */
  {
    const P4 = [[0, 0.78, 0], [0.78, 0, 0], [0, -0.78, 0], [-0.78, 0, 0]];
    const cols = [C.music, C.dance, C.trad, C.art];
    defs.fields = {
      color: C.violet,
      strokes: P4.map((p, i) => ({ pts: [p, P4[(i + 1) % 4]], spacing: 0.2, colorFn: (x, y) => mix(hex(cols[i]), hex(cols[(i + 1) % 4]), 0.5), dust: 0.6 }))
        .concat(P4.map((p, i) => ({ pts: [[0, 0, 0], p], spacing: 0.26, color: cols[i], dust: 0.3 }))),
      clusters: P4.map((p, i) => ({ c: p, r: 0.16, n: 80, color: cols[i], size: 5, pow: 1.3 })),
      halo: { r0: 1.2, r1: 2.4, flat: 0.5 },
      lay: { x: 0.55, y: 0.0, s: 0.56, w: 0.36 },
      mlay: { x: 0, y: 0.5, s: 0.32, w: 0.66 }, intensity: 0.9
    };
  }

  /* --- MUSIC: treble clef + beamed eighth notes (Lyra Nova) --- */
  {
    const clef = [
      [0.02, -0.28], [0.12, -0.22], [0.14, -0.1], [0.05, -0.02], [-0.12, -0.04], [-0.24, -0.18], [-0.22, -0.38],
      [-0.08, -0.5], [0.12, -0.5], [0.3, -0.4], [0.38, -0.2], [0.3, 0.02], [0.12, 0.18], [-0.06, 0.32], [-0.16, 0.5],
      [-0.14, 0.7], [-0.04, 0.88], [0.06, 0.92], [0.12, 0.8], [0.08, 0.6], [-0.02, 0.4], [-0.04, 0.1], [-0.02, -0.3],
      [0.0, -0.7], [-0.04, -0.88], [-0.14, -0.95], [-0.24, -0.88], [-0.22, -0.78], [-0.14, -0.76]
    ];
    const head = (cx, cy) => { const p = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; p.push(rotZ([Math.cos(a) * 0.1, Math.sin(a) * 0.066, 0], 0.4).map((v, j) => v + (j === 0 ? cx : j === 1 ? cy : 0))); } return p; };
    const sh = (pts) => pts.map((p) => [(p[0] - 0.36) * 1.08, p[1] * 1.0, p[2] || 0]);
    defs.music = {
      color: C.music,
      strokes: [
        { pts: sh(clef), spacing: 0.12 },
        { pts: sh(head(0.45, -0.42)), closed: true, spacing: 0.08, dust: 0.6 },
        { pts: sh(head(0.85, -0.28)), closed: true, spacing: 0.08, dust: 0.6 },
        { pts: sh([[0.54, -0.38], [0.54, 0.32]]), spacing: 0.14 },
        { pts: sh([[0.94, -0.24], [0.94, 0.46]]), spacing: 0.14 },
        { pts: sh([[0.54, 0.32], [0.94, 0.46]]), spacing: 0.13, color: '#d6ecff' }
      ],
      halo: { r0: 1.15, r1: 2.3, flat: 0.45, color: '#5d7dff' },
      lay: { x: 0.55, y: 0.0, s: 0.62, w: 0.36 }, mlay: { x: 0, y: 0.5, s: 0.34, w: 0.6 }
    };
  }

  /* --- DANCE: grand jeté figure + leap trajectory (Saltatrix) --- */
  defs.dance = {
    color: C.dance,
    strokes: [
      { pts: circle(0.18, 0.62, 0.1, 10), closed: true, spacing: 0.07, dust: 0.6 },
      { pts: [[0.14, 0.5], [0.09, 0.3], [0.0, 0.06]], spacing: 0.1 },
      { pts: [[0.0, 0.06], [0.42, 0.02], [0.9, 0.16]], spacing: 0.12 },
      { pts: [[0.0, 0.06], [-0.42, 0.04], [-0.88, 0.24]], spacing: 0.12 },
      { pts: [[0.12, 0.44], [0.36, 0.6], [0.64, 0.84]], spacing: 0.11 },
      { pts: [[0.12, 0.44], [-0.18, 0.5], [-0.52, 0.64]], spacing: 0.11 },
      { pts: [[-1.02, -0.72], [-0.5, -0.42], [0.0, -0.34], [0.5, -0.42], [1.02, -0.72]], spacing: 0.17, color: '#ffc6e3', dust: 0.5 }
    ].map((s) => ({ ...s, pts: s.pts.map((p) => [p[0], p[1] - 0.04, 0]) })),
    halo: { r0: 1.2, r1: 2.3, flat: 0.45, color: '#8a5dff' },
    lay: { x: 0.55, y: 0.0, s: 0.6, w: 0.36 }, mlay: { x: 0, y: 0.5, s: 0.34, w: 0.62 }
  };

  /* --- TRAD: drum face with 삼태극 swirl + rim tacks (Tympanum) --- */
  {
    const arms = [0, 1, 2].map((k) => {
      const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; const a = k * TAU / 3 + 2.3 * t; const r = 0.86 * Math.sqrt(t) * 1.0; p.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
      return p;
    });
    const armC = [C.trad, '#ff7a6b', '#6fa8ff'];
    const tacks = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.31; tacks.push({ c: [Math.cos(a) * 1.07, Math.sin(a) * 1.07, 0], r: 0.025, n: 7, color: C.gold, size: 5, pow: 1 }); }
    defs.trad = {
      color: C.trad,
      strokes: [
        { pts: circle(0, 0, 0.9, 40), closed: true, spacing: 0.15 },
        ...arms.map((pts, k) => ({ pts, spacing: 0.12, color: armC[k] }))
      ].map((s) => ({ ...s, pts: s.pts.map((p) => rotX(p, -0.28)) })),
      clusters: tacks.map((t) => ({ ...t, c: rotX(t.c, -0.28) })),
      halo: { r0: 1.25, r1: 2.3, flat: 0.45, color: '#ff8a5d' },
      lay: { x: 0.55, y: 0.0, s: 0.58, w: 0.36 }, mlay: { x: 0, y: 0.5, s: 0.32, w: 0.64 }
    };
  }

  /* --- ART: palette + brush (Pictor) --- */
  {
    const pal = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU; let da = a - (TAU - 0.35); da = Math.atan2(Math.sin(da), Math.cos(da));
      const k = 1 - 0.3 * Math.exp(-(da * da) / 0.05);
      pal.push([-0.1 + Math.cos(a) * 0.82 * k, -0.12 + Math.sin(a) * 0.6 * k, 0]);
    }
    const dots = [[-0.52, 0.12, C.music], [-0.24, 0.3, C.dance], [0.08, 0.3, C.trad], [-0.56, -0.26, C.violet]];
    defs.art = {
      color: C.art,
      strokes: [
        { pts: pal, closed: true, spacing: 0.15 },
        { pts: circle(0.32, -0.14, 0.09, 8), closed: true, spacing: 0.08, dust: 0.4 },
        ...dots.map((d) => ({ pts: circle(d[0], d[1], 0.075, 7), closed: true, spacing: 0.07, color: d[2], dust: 0.5 })),
        { pts: [[1.0, 0.98], [0.46, 0.42]], spacing: 0.13, color: '#e6fff7' },
        { pts: [[0.5, 0.44], [0.36, 0.32], [0.2, 0.12], [0.1, 0.0]], spacing: 0.08 },
        { pts: [[0.44, 0.48], [0.3, 0.28], [0.1, 0.0]], spacing: 0.08 }
      ].map((s) => ({ ...s, pts: s.pts.map((p) => [p[0] - 0.04, p[1] - 0.02, 0]) })),
      halo: { r0: 1.2, r1: 2.3, flat: 0.45, color: '#4fb8ff' },
      lay: { x: 0.55, y: 0.0, s: 0.6, w: 0.36 }, mlay: { x: 0, y: 0.5, s: 0.34, w: 0.62 }
    };
  }

  /* --- journey: wide tilted orbit --- */
  {
    const ell = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; ell.push(rotX([Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0], 1.25)); }
    const ell2 = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; ell2.push(rotZ(rotX([Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0], 1.32), 0.18)); }
    defs.journey = {
      color: C.violet,
      strokes: [
        { pts: ell, closed: true, spacing: 0.22, colorFn: (x, y, z) => iriAt(Math.atan2(z, x) / TAU), dust: 1.4 },
        { pts: ell2, closed: true, spacing: 0.3, color: C.ice, dust: 0.8 }
      ],
      clusters: [{ c: [0, 0, 0], r: 0.1, n: 50, color: '#fff2d6', size: 6, pow: 1.5 }],
      halo: { r0: 1.7, r1: 2.8, flat: 0.3 }, intensity: 0.7,
      lay: { x: 0, y: -0.1, s: 0.75, w: 0.62 }, mlay: { x: 0, y: 0.1, s: 0.6, w: 0.7 }
    };
  }

  /* --- mentoring · camp: binary star (mentor ↔ mentee) — two orbits joined by a bright bridge --- */
  {
    const ringA = [], ringB = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      ringA.push(rotX([-0.5 + Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0], 0.5));
      ringB.push(rotX([0.5 + Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0], -0.5));
    }
    defs.mentor = {
      color: C.gold,
      strokes: [
        { pts: ringA, closed: true, spacing: 0.13, color: C.music },
        { pts: ringB, closed: true, spacing: 0.12, color: C.dance },
        { pts: [[-0.5, 0, 0], [0, 0.08, 0], [0.5, 0, 0]], spacing: 0.12, color: '#fff4dc', dust: 0.6 }
      ],
      clusters: [
        { c: [-0.5, 0, 0], r: 0.1, n: 44, color: '#e6f3ff', size: 6, pow: 1.5 },
        { c: [0.5, 0, 0], r: 0.08, n: 34, color: '#ffe3f1', size: 5.5, pow: 1.5 }
      ],
      halo: { r0: 1.2, r1: 2.4, flat: 0.45, color: '#7a6bff' }, intensity: 0.85,
      lay: { x: 0.55, y: 0.0, s: 0.6, w: 0.36 }, mlay: { x: 0, y: 0.5, s: 0.32, w: 0.62 }
    };
  }

  /* --- gallery: open halo framing the photos --- */
  defs.gallery = {
    color: C.ice, strokes: [], looseN: 26, looseR: 1.9, dustFrac: 0,
    halo: { r0: 1.05, r1: 2.1, flat: 0.25 }, intensity: 0.65,
    lay: { x: 0, y: 0, s: 1.0, w: 2 }, mlay: { x: 0, y: 0, s: 1.0, w: 2 }
  };

  /* --- join: everything condenses into one bright star --- */
  defs.join = {
    color: '#fff3dc', strokes: [], dustFrac: 0,
    nodesExtra: [{ p: [0, 0, 0], c: [1, 1, 1], s: 46 }],
    clustersFrac: [{ c: [0, 0, 0], r: 0.32, frac: 0.62, color: '#fff1d6', size: 3.2, pow: 2.6, flat: 1 }],
    halo: { r0: 0.45, r1: 1.6, flat: 0.25, color: '#a995ff' },
    lay: { x: 0, y: 0.5, s: 0.42, w: 0.6 }, mlay: { x: 0, y: 0.56, s: 0.36, w: 0.7 }
  };

  return defs;
}

/* =========================================================
   INIT
   ========================================================= */
function init() {
  const canvas = document.getElementById('cosmos');
  if (!canvas) return;
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 820;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  const gl = renderer.getContext();
  if (!gl) return;
  const PR = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1400);
  scene.add(camera);

  /* ---------- background star field ---------- */
  const STAR_N = small ? 2000 : 7000;
  const PATH_L = 420;
  {
    const pos = new Float32Array(STAR_N * 3), size = new Float32Array(STAR_N), col = new Float32Array(STAR_N * 3), ph = new Float32Array(STAR_N);
    const pal = ['#ffffff', '#ffffff', '#dfe8ff', '#c9d6ff', '#ffe8cc', '#e3d4ff', '#c8f4ff', '#ffd6ec'].map(hex);
    for (let i = 0; i < STAR_N; i++) {
      const a = rnd(0, TAU), r = 7 + Math.pow(Math.random(), 1.35) * 250;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r * 0.82;
      pos[i * 3 + 2] = 70 - Math.random() * (PATH_L + 380);
      size[i] = 0.32 + Math.pow(Math.random(), 6) * 1.9;
      col.set(pal[(Math.random() * pal.length) | 0], i * 3);
      ph[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    var starMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uScale: { value: window.innerHeight * 0.5 }, uMotion: { value: reduce ? 0 : 1 } },
      vertexShader: STAR_VS, fragmentShader: STAR_FS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const stars = new THREE.Points(g, starMat);
    stars.frustumCulled = false;
    scene.add(stars);
  }

  /* ---------- glow textures / nebulae ---------- */
  function glowTex(spikes) {
    const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
    const x = cv.getContext('2d');
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.45)');
    g.addColorStop(0.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    if (spikes) {
      x.globalCompositeOperation = 'lighter';
      [[s, 3], [3, s]].forEach(([w, h]) => {
        const lg = x.createLinearGradient(w > h ? 0 : s / 2, w > h ? s / 2 : 0, w > h ? s : s / 2, w > h ? s / 2 : s);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = lg; x.fillRect((s - w) / 2, (s - h) / 2, w, h);
      });
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const softTex = glowTex(false), flareTex = glowTex(true);
  {
    const nebCols = ['#3a48c9', '#6a3fc0', '#1f6fa8', '#a33f86', '#2d3aa8', '#4b2fa0', '#0f7d8a', '#7a3a9a'];
    for (let i = 0; i < 11; i++) {
      const m = new THREE.SpriteMaterial({ map: softTex, color: nebCols[i % nebCols.length], transparent: true, opacity: rnd(0.16, 0.3), depthWrite: false, blending: THREE.AdditiveBlending });
      const sp = new THREE.Sprite(m);
      const side = i % 2 ? 1 : -1;
      sp.position.set(side * rnd(55, 130), rnd(-60, 60), 20 - (i / 10) * (PATH_L + 120) - rnd(0, 30));
      const sc = rnd(110, 220); sp.scale.set(sc, sc * rnd(0.6, 1), 1);
      scene.add(sp);
    }
  }

  /* ---------- constellation stage (rides with the camera) ---------- */
  const D = 30;
  const stage = new THREE.Group(); stage.position.set(0, 0, -D); camera.add(stage);
  const cons = new THREE.Group(); stage.add(cons);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#6f7dff', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(4.2, 4.2, 1); cons.add(glow);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flare.scale.set(2.2, 2.2, 1); cons.add(flare);

  const P = small ? 800 : 1800;
  const mPos = new Float32Array(P * 3), mSize = new Float32Array(P), mCol = new Float32Array(P * 3), mPh = new Float32Array(P), mK = new Float32Array(P);
  for (let i = 0; i < P; i++) {
    const d = randDir(), r = rnd(3, 7);
    mPos[i * 3] = d[0] * r; mPos[i * 3 + 1] = d[1] * r; mPos[i * 3 + 2] = d[2] * r * 0.5;
    mSize[i] = 2; mCol.set([0.6, 0.65, 1], i * 3); mPh[i] = Math.random(); mK[i] = rnd(0.022, 0.075);
  }
  const mGeo = new THREE.BufferGeometry();
  const aPos = new THREE.BufferAttribute(mPos, 3), aSize = new THREE.BufferAttribute(mSize, 1), aCol = new THREE.BufferAttribute(mCol, 3);
  aPos.setUsage(THREE.DynamicDrawUsage); aSize.setUsage(THREE.DynamicDrawUsage); aCol.setUsage(THREE.DynamicDrawUsage);
  mGeo.setAttribute('position', aPos); mGeo.setAttribute('aSize', aSize); mGeo.setAttribute('aColor', aCol);
  mGeo.setAttribute('aPhase', new THREE.BufferAttribute(mPh, 1));
  const mMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: PR }, uSizeMul: { value: small ? 0.85 : 1 }, uIntensity: { value: 1 }, uMotion: { value: reduce ? 0 : 1 } },
    vertexShader: MORPH_VS, fragmentShader: MORPH_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const morph = new THREE.Points(mGeo, mMat); morph.frustumCulled = false; cons.add(morph);

  /* ---------- build states ---------- */
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function strokeCurve(st) {
    const v = st.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0));
    if (v.length === 2) return new THREE.LineCurve3(v[0], v[1]);
    return new THREE.CatmullRomCurve3(v, !!st.closed, 'centripetal', 0.5);
  }

  function buildState(name, def) {
    const pos = new Float32Array(P * 3), size = new Float32Array(P), col = new Float32Array(P * 3);
    const base = hex(def.color);
    const nodes = [], edges = [], dustSrc = [];
    let totalLen = 0;
    const addNode = (p, c, s) => {
      for (let k = 0; k < nodes.length; k++) {
        const q = nodes[k].p;
        if (Math.abs(q[0] - p[0]) < 0.03 && Math.abs(q[1] - p[1]) < 0.03 && Math.abs(q[2] - p[2]) < 0.03) { nodes[k].s = Math.max(nodes[k].s, s); return k; }
      }
      nodes.push({ p, c, s }); return nodes.length - 1;
    };
    for (const st of def.strokes || []) {
      const curve = strokeCurve(st);
      const len = curve.getLength();
      const n = Math.max(1, Math.round(len / (st.spacing || 0.14)));
      const pts = curve.getSpacedPoints(n);
      if (st.closed) pts.pop();
      const sc = st.color ? hex(st.color) : base;
      const idx = pts.map((v, j) => {
        const cc = st.colorFn ? st.colorFn(v.x, v.y, v.z) : sc;
        const s = (j % 3 === 0 ? 15 : 10.5) * rnd(0.85, 1.15);
        return addNode([v.x, v.y, v.z], mix(cc, WHITE, 0.45), s);
      });
      const m = st.closed ? idx.length : idx.length - 1;
      for (let j = 0; j < m; j++) {
        const a = idx[j], b = idx[(j + 1) % idx.length];
        if (a !== b) edges.push({ a, b, pa: j / m, pb: (j + 1) / m });
      }
      const w = st.dust === undefined ? 1 : st.dust;
      if (w > 0) { dustSrc.push({ curve, w: len * w, c: sc, fn: st.colorFn }); totalLen += len * w; }
    }
    // loose (unconnected) bright stars
    for (let i = 0; i < (def.looseN || 0); i++) {
      const d = randDir(), r = def.looseR * Math.pow(Math.random(), 0.6);
      const c = mix(Math.random() < 0.5 ? hex(C.ice) : iriAt(Math.random()), WHITE, 0.35);
      nodes.push({ p: [d[0] * r * 1.2, d[1] * r * 0.8, d[2] * r * 0.4], c, s: rnd(7, 17) });
    }
    for (const n of def.nodesExtra || []) nodes.push(n);

    const perm = shuffle([...Array(P).keys()]);
    let k = 0;
    const put = (p, c, s) => {
      if (k >= P) return -1;
      const i = perm[k++];
      pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2];
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      size[i] = s; return i;
    };
    const nodeSlots = nodes.map((n) => put(n.p, n.c, n.s));
    const cluster = (cl, count) => {
      const c = hex(cl.color || def.color), out = [];
      for (let j = 0; j < count; j++) {
        const d = randDir(), r = cl.r * Math.pow(Math.random(), cl.pow || 0.6);
        out.push(put([cl.c[0] + d[0] * r, cl.c[1] + d[1] * r, (cl.c[2] || 0) + d[2] * r * (cl.flat ?? 0.6)],
          mix(c, WHITE, Math.random() * 0.5), (cl.size || 4) * rnd(0.55, 1.35)));
      }
      return out;
    };
    for (const cl of def.clusters || []) cluster(cl, cl.n);
    for (const cl of def.clustersFrac || []) cluster(cl, Math.floor(P * cl.frac));
    const orbiters = (def.orbiters || []).map((o) => {
      const offs = [];
      const slots = [];
      for (let j = 0; j < o.n; j++) {
        const d = randDir(), r = o.r * Math.pow(Math.random(), 1.2);
        const off = [d[0] * r, d[1] * r, d[2] * r];
        const i = put(off, mix(hex(o.color), WHITE, Math.random() * 0.6), j === 0 ? 20 : rnd(3, 6.5));
        if (i >= 0) { slots.push(i); offs.push(off); }
      }
      return { ...o, slots, offs };
    });
    // dust along strokes
    const remaining = P - k;
    const dustN = totalLen > 0 ? Math.floor(remaining * (def.dustFrac ?? 0.55)) : 0;
    for (const d of dustSrc) {
      const n = Math.round(dustN * d.w / totalLen);
      for (let j = 0; j < n; j++) {
        const v = d.curve.getPointAt(Math.random());
        const cc = d.fn ? d.fn(v.x, v.y, v.z) : d.c;
        put([v.x + gauss() * 0.018, v.y + gauss() * 0.018, v.z + gauss() * 0.04], mix(cc, WHITE, Math.random() * 0.3), rnd(2.6, 5.8));
      }
    }
    // halo (scattered field stars) for the rest
    const H = def.halo || { r0: 1.2, r1: 2.4, flat: 0.5 };
    const hc = hex(H.color || C.indigo);
    while (k < P) {
      const d = randDir(), r = H.r0 + Math.pow(Math.random(), 1.5) * (H.r1 - H.r0);
      const c = scl(mix(hc, base, Math.random() * 0.6), rnd(0.45, 0.95));
      put([d[0] * r * 1.25, d[1] * r * 0.85, d[2] * r * H.flat], c, rnd(1.8, 4.2));
    }

    // constellation lines
    let lines = null;
    if (edges.length) {
      const lp = new Float32Array(edges.length * 6), lg = new Float32Array(edges.length * 2), lc = new Float32Array(edges.length * 6);
      edges.forEach((e, j) => {
        const A = nodes[e.a], B = nodes[e.b];
        lp.set(A.p, j * 6); lp.set(B.p, j * 6 + 3);
        lg[j * 2] = e.pa; lg[j * 2 + 1] = e.pb;
        lc.set(scl(A.c, 0.85), j * 6); lc.set(scl(B.c, 0.85), j * 6 + 3);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(lp, 3));
      g.setAttribute('aProg', new THREE.BufferAttribute(lg, 1));
      g.setAttribute('aColor', new THREE.BufferAttribute(lc, 3));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uDraw: { value: 0 }, uOpacity: { value: 0 } },
        vertexShader: LINE_VS, fragmentShader: LINE_FS,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      });
      lines = new THREE.LineSegments(g, mat);
      lines.visible = false; lines.frustumCulled = false;
      cons.add(lines);
    }

    // anchors → nearest node slot (for focus highlighting)
    const anchorSlots = (def.anchors || []).map((a) => {
      let best = -1, bd = 1e9;
      nodes.forEach((n, j) => { const d = (n.p[0] - a[0]) ** 2 + (n.p[1] - a[1]) ** 2; if (d < bd) { bd = d; best = j; } });
      return best >= 0 ? nodeSlots[best] : -1;
    });

    return { name, pos, size, col, lines, orbiters, anchorSlots, lay: def.lay, mlay: def.mlay, intensity: def.intensity ?? 1, glow: def.color };
  }

  const defs = shapeDefs();
  const states = {};
  for (const name in defs) states[name] = buildState(name, defs[name]);

  /* galaxy (hero intro) — dynamic swirl */
  {
    const pos = new Float32Array(P * 3), size = new Float32Array(P), col = new Float32Array(P * 3);
    const gR = new Float32Array(P), gA = new Float32Array(P), gY = new Float32Array(P);
    const armCols = [hex('#7c9bff'), hex('#c08bff'), hex('#7cd8ff')];
    const core = hex('#fff1d6');
    for (let i = 0; i < P; i++) {
      const arm = i % 3;
      const r = 0.04 + Math.pow(Math.random(), 0.75) * 1.55;
      gR[i] = r;
      gA[i] = arm * TAU / 3 + r * 2.6 + gauss() * 0.32 / (0.4 + r);
      gY[i] = gauss() * 0.05 * (1.7 - r);
      const t = Math.min(1, r / 1.1);
      const c = mix(core, armCols[arm], t);
      col.set(scl(c, rnd(0.7, 1)), i * 3);
      size[i] = (r < 0.25 ? rnd(4, 9) : rnd(2.2, 5.5)) * (Math.random() < 0.03 ? 2.6 : 1);
    }
    const tilt = 1.08, ct = Math.cos(tilt), st = Math.sin(tilt);
    states.galaxy = {
      name: 'galaxy', pos, size, col, lines: null, orbiters: [], anchorSlots: [],
      lay: { x: 0, y: 0.34, s: 0.5, w: 0.5 }, mlay: { x: 0, y: 0.34, s: 0.4, w: 0.7 }, intensity: 1, glow: '#7c6bff',
      update(t) {
        for (let i = 0; i < P; i++) {
          const a = gA[i] + t * (0.55 / (0.3 + gR[i]));
          const x = Math.cos(a) * gR[i], z = Math.sin(a) * gR[i], y = gY[i];
          pos[i * 3] = x; pos[i * 3 + 1] = y * ct - z * st; pos[i * 3 + 2] = y * st + z * ct;
        }
      }
    };
    states.galaxy.update(0);
  }
  /* orbiters (vision planets) are dynamic */
  for (const n in states) {
    const s = states[n];
    if (s.orbiters && s.orbiters.length && !s.update) {
      s.update = (t) => {
        for (const o of s.orbiters) {
          const c = o.fn(o.phase + t * o.speed);
          o.slots.forEach((i, j) => {
            s.pos[i * 3] = c[0] + o.offs[j][0]; s.pos[i * 3 + 1] = c[1] + o.offs[j][1]; s.pos[i * 3 + 2] = c[2] + o.offs[j][2];
          });
        }
      };
      s.update(0);
    }
  }
  const lineStates = Object.values(states).filter((s) => s.lines);

  /* ---------- input ---------- */
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  /* ---------- resize ---------- */
  let vw = 0, vh = 0;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === vw && Math.abs(h - vh) < 2) return;
    vw = w; vh = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    starMat.uniforms.uScale.value = h * 0.5;
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- loop ---------- */
  const t0 = performance.now() / 1000;
  let last = t0, camP = KS.progress || 0;
  let active = null, activeSince = 0;
  const glowCol = new THREE.Color();
  const stageT = { x: 0, y: 0, s: 1 };
  let first = true;
  stage.position.set(0, 0, -D);

  function frame() {
    const now = performance.now() / 1000;
    const dt = Math.min(now - last, 0.05); last = now;
    const t = reduce ? 0 : now - t0;
    const f60 = dt * 60;
    const isFirst = first;

    // choose state
    let name = KS.scene || 'hero';
    if (name === 'hero') name = (reduce || now - t0 > 2.4) ? 'logo' : 'galaxy';
    else if (FIELD_SCENES.indexOf(name) > -1 && KS.ffocus >= 0) name = FIELD_ORDER[KS.ffocus] || 'fields';
    else name = SCENE_STATE[name] || name;
    const st = states[name] || states.logo;
    if (st !== active) { active = st; activeSince = now; }
    if (active.update) active.update(t);

    // morph particles toward target
    const narrow = vw < 1024;
    const focusSlot = (active.anchorSlots.length && KS.sfocus >= 0) ? active.anchorSlots[KS.sfocus] : -1;
    const tp = active.pos, ts = active.size, tc = active.col;
    const wob = reduce ? 0 : 0.012;
    for (let i = 0; i < P; i++) {
      const k = reduce || first ? (first ? 0 : 1) : Math.min(1, mK[i] * f60);
      const i3 = i * 3, ph = mPh[i] * 50;
      const tx = tp[i3] + Math.sin(t * 0.7 + ph) * wob, ty = tp[i3 + 1] + Math.cos(t * 0.6 + ph) * wob;
      mPos[i3] += (tx - mPos[i3]) * k;
      mPos[i3 + 1] += (ty - mPos[i3 + 1]) * k;
      mPos[i3 + 2] += (tp[i3 + 2] - mPos[i3 + 2]) * k;
      const sz = i === focusSlot ? ts[i] * 2.6 : ts[i];
      const ks = Math.min(1, k * 1.4);
      mSize[i] += (sz - mSize[i]) * ks;
      mCol[i3] += (tc[i3] - mCol[i3]) * ks; mCol[i3 + 1] += (tc[i3 + 1] - mCol[i3 + 1]) * ks; mCol[i3 + 2] += (tc[i3 + 2] - mCol[i3 + 2]) * ks;
    }
    first = false;
    aPos.needsUpdate = true; aSize.needsUpdate = true; aCol.needsUpdate = true;

    // constellation lines draw-in
    for (const s of lineStates) {
      const u = s.lines.material.uniforms;
      if (s === active && (reduce || now - activeSince > 0.7)) {
        s.lines.visible = true;
        u.uOpacity.value += (1 - u.uOpacity.value) * Math.min(1, dt * 3);
        u.uDraw.value = reduce ? 1.02 : Math.min(1.02, u.uDraw.value + dt * 0.6);
      } else if (s.lines.visible) {
        u.uOpacity.value *= Math.max(0, 1 - dt * 6);
        if (u.uOpacity.value < 0.01) { u.uDraw.value = 0; u.uOpacity.value = 0; s.lines.visible = false; }
      }
    }

    // stage layout
    const lay = (narrow && active.mlay) ? active.mlay : active.lay;
    const halfH = D * Math.tan((camera.fov * Math.PI) / 360), halfW = halfH * camera.aspect;
    stageT.x = lay.x * halfW; stageT.y = lay.y * halfH;
    stageT.s = Math.min(lay.s * halfH, (lay.w || 0.6) * halfW);
    const ke = (reduce || isFirst) ? 1 : Math.min(1, 0.045 * f60);
    cons.position.x += (stageT.x - cons.position.x) * ke;
    cons.position.y += (stageT.y - cons.position.y) * ke;
    const ns = cons.scale.x + (stageT.s - cons.scale.x) * ke;
    cons.scale.set(ns, ns, ns);

    // intensity, glow, flare
    mMat.uniforms.uIntensity.value += ((active.intensity ?? 1) - mMat.uniforms.uIntensity.value) * Math.min(1, dt * 2);
    mMat.uniforms.uTime.value = t; starMat.uniforms.uTime.value = t;
    glowCol.set(active.glow || '#6f7dff');
    glow.material.color.lerp(glowCol, Math.min(1, dt * 2));
    glow.material.opacity += ((active.name === 'gallery' ? 0.05 : 0.22) - glow.material.opacity) * Math.min(1, dt * 2);
    const isJoin = active.name === 'join';
    flare.material.opacity += ((isJoin ? 1 : 0) - flare.material.opacity) * Math.min(1, dt * (isJoin ? 1.2 : 4));
    const fs = 2.2 + (reduce ? 0 : Math.sin(t * 1.6) * 0.18);
    flare.scale.set(fs, fs, 1);
    flare.material.rotation = reduce ? 0 : t * 0.05;

    // camera path through space
    camP += ((KS.progress || 0) - camP) * (reduce ? 1 : Math.min(1, dt * 2.6));
    mx += (tmx - mx) * Math.min(1, dt * 2.5); my += (tmy - my) * Math.min(1, dt * 2.5);
    const z = -camP * PATH_L;
    const px = Math.sin(camP * TAU) * 14, py = Math.sin(camP * TAU * 1.5) * 7;
    camera.position.set(px + mx * 1.8, py - my * 1.2, z);
    const pa = camP + 0.04;
    camera.lookAt(Math.sin(pa * TAU) * 14 + mx * 5, Math.sin(pa * TAU * 1.5) * 7 - my * 3.5, z - 60);
    camera.rotateZ(Math.sin(camP * TAU) * 0.07);

    // gentle 3D sway of the emblem + mouse parallax
    const sway = reduce ? 0 : 1;
    cons.rotation.y = mx * 0.38 + Math.sin(t * 0.23) * 0.16 * sway;
    cons.rotation.x = my * 0.22 + Math.sin(t * 0.17) * 0.06 * sway;
    cons.rotation.z = active.name === 'journey' || active.name === 'about' ? Math.sin(t * 0.1) * 0.08 * sway : 0;

    renderer.render(scene, camera);
  }

  let raf = 0;
  function loop() { raf = requestAnimationFrame(loop); frame(); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { last = performance.now() / 1000; loop(); }
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; html.classList.remove('webgl'); });

  frame();
  html.classList.add('webgl');
  if (!document.hidden) loop();
}

try { init(); }
catch (err) {
  console.warn('[K-ARTS] WebGL scene disabled — static starfield fallback.', err);
  document.documentElement.classList.remove('webgl');
}
