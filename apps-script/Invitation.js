/**
 * GALA 모바일 초청장 편집 (2026-12-28 사용자, WBS 29). invitation/admin.html이 savePage · pageVersions를 page:'invitation'으로 부른다.
 * 로그인 · 「페이지」 탭 저장 · 이전 버전 5개 · 발행(data/posts.json의 pages.invitation)은 Pages.js와 같고, 내용 모양만 다르다.
 *
 * 내용 모양 (invitation/index.html의 apply가 읽는다. 바꾼 것만 들어 있다)
 *   { t: { gh: "문구", … },                                   // 문구(data-k). 줄바꿈 \n, 빈 글은 비운 것
 *     s: { cname: { z, x, y, m, a, c, h }, … },               // 모양(data-s): 크기 % · 가로 · 세로 이동(화면 너비의 %) · 위 여백 px · 정렬 · 색 · 숨김
 *     r: { r1: [ ["일시", "2027년 …"], … ] },                  // 표(data-r): [항목, 내용]
 *     o: { rsvp, tel, l1u, l2u, len, fx },                    // fx: 여는 효과 page(표지 넘기기) · pull(손으로 걷기). 회신 주소 · 문의 전화 · 지도 주소 2개 · 커튼이 다 열리는 스크롤 길이(화면 높이의 %)
 *     ord: ["info","gala","art","way"], hid: ["gala"] }             // 구역 순서 · 숨긴 구역
 */
var INVITE_SECS_ = ['info', 'gala', 'art', 'way'];
var INVITE_NUM_ = { z: [50, 200], x: [-100, 100], y: [-200, 200], m: [0, 200] };

function validateInvite_(c) {
  if (!isPlainObject_(c)) return null;
  var out = {}, KEY = /^[a-z][a-z0-9]{0,11}$/, ok = true;
  var each = function (o, max, fn) {
    if (o == null) return null;
    if (!isPlainObject_(o)) { ok = false; return null; }
    var ks = Object.keys(o), res = {};
    if (ks.length > max) { ok = false; return null; }
    ks.forEach(function (k) {
      var v = KEY.test(k) ? fn(o[k], k) : null;
      if (v === null) ok = false; else res[k] = v;
    });
    return ks.length ? res : null;
  };
  var t = each(c.t, 80, function (v) { return cleanPageText_(v); });
  if (t) out.t = t;
  var s = each(c.s, 80, function (v) {
    if (!isPlainObject_(v)) return null;
    var o = {}, bad = false;
    Object.keys(v).forEach(function (k) {
      var x = v[k], n = INVITE_NUM_[k];
      if (n) { if (typeof x === 'number' && isFinite(x) && x >= n[0] && x <= n[1]) o[k] = Math.round(x * 10) / 10; else bad = true; }
      else if (k === 'a' && ['left', 'center', 'right'].indexOf(x) !== -1) o.a = x;
      else if (k === 'c' && ['wine', 'gold', 'ink', 'white'].indexOf(x) !== -1) o.c = x;
      else if (k === 'h' && x === 1) o.h = 1;
      else bad = true;
    });
    return bad ? null : o;
  });
  if (s) out.s = s;
  var r = each(c.r, 9, function (v) {
    if (!Array.isArray(v) || v.length > 12) return null;
    var rows = v.map(function (p) { return Array.isArray(p) && p.length === 2 ? p.map(cleanPageText_) : null; });
    return rows.some(function (p) { return !p || p[0] === null || p[1] === null; }) ? null : rows;
  });
  if (r) out.r = r;
  var op = each(c.o, 6, function (v, k) {
    if (k === 'len') return typeof v === 'number' && v >= 100 && v <= 500 ? Math.round(v) : null;
    if (typeof v !== 'string') return null;
    if (k === 'fx') return v === 'page' || v === 'pull' ? v : null;
    if (k === 'tel') return /^[0-9+\-() ]{0,30}$/.test(v) ? v : null;
    if (k === 'rsvp' || k === 'l1u' || k === 'l2u') return v === '' || (v.length <= 500 && /^https:\/\/[^\s"'<>]+$/.test(v)) ? v : null;
    return null;
  });
  if (op) out.o = op;
  ['ord', 'hid'].forEach(function (k) {
    if (c[k] == null) return;
    if (!Array.isArray(c[k]) || c[k].length > INVITE_SECS_.length) { ok = false; return; }
    var list = c[k].filter(function (x, i, a) { return INVITE_SECS_.indexOf(x) !== -1 && a.indexOf(x) === i; });
    if (list.length !== c[k].length) ok = false;
    if (list.length) out[k] = list;
  });
  return ok && JSON.stringify(out).length <= PAGE_LIMITS_.json ? out : null;
}

// 페이지 이름에 맞는 검사. 초청장만 모양이 다르다
function validatePageOf_(id, c) {
  return id === 'invitation' ? validateInvite_(c) : validatePageContent_(c);
}
