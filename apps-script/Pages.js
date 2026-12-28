/**
 * 페이지 직접 편집 (2026-11-04 WBS 18). 운영진이 사이트 화면에서 고친 글자 · 목록을 페이지마다 한 줄로 둔다.
 * 「페이지」 탭: 페이지(index · about …) | 내용(JSON) | 수정자 | 수정시각. 공개 사이트에 그대로 나가는 글이라 공개여부가 없다.
 *
 * 내용 모양 (assets/js/content.js가 읽는다 — docs/sheet-schema.md 2-11)
 *   { t: { k12: "고친 글", … },                         // 글자 칸(data-e) — 고친 칸만
 *     l: { l1: [ { s: 0, t: { "2": "글" }, p: "mu1-x4k2" }, … ] } }   // 목록(data-list) — 바꾼 목록만, 화면 순서대로
 *        s: HTML의 몇 번째 항목을 본뜬 것인지(0부터), t: 항목 안 글자 칸(data-ei) 중 고친 것, p: 복제한 항목의 새 사진 자리
 *     a: { k5: ["더한 문단", …] },                        // 글자 칸 k5(문단) 바로 뒤에 더한 문단 (WBS 18.7)
 *     x: { s4: [ { k, h, d, p, i, ph }, … ] },           // 구역 자리 s4 바로 뒤에 더한 구역 (WBS 18.7)
 *     h: [ "s3", … ],                                   // 숨긴 원래 구역(HTML의 data-sec) — 사이트에서 보이지 않는다 (2026-11-24, WBS 22.16)
 *     hx: [ "k11", … ] }                                // 지운 글자 칸(data-e). 목록 항목 안은 항목마다 o: [ "2", … ](data-ei) (2026-11-24, WBS 22.17)
 *        k: text · photo · table · cards · steps, h: 제목, d: 제목 밑 설명, p: [문단], i: [[제목 · 항목, 설명 · 내용]], ph: 사진 자리
 * 글은 **굵게** · ==형광== · 줄바꿈(\n)만 쓴다. 화면은 textContent · DOM으로만 넣는다(CLAUDE.md 보안 5).
 * 탭은 처음 저장할 때 만든다(setup을 다시 돌리지 않아도 되게, 사진 · 모집요강 탭과 같은 방식).
 *
 * 이전 버전 (2026-11-24 사용자 「이전 버전을 5개 정도 저장해서 잘못 편집했을 때 되돌릴 수 있게」, WBS 22.16)
 *   「페이지기록」 탭: 기록ID | 페이지 | 내용 | 수정자 | 수정시각(그 버전을 저장한 사람 · 때) | 보관시각
 *   저장할 때 지금 내용과 달라지면, 덮어쓰기 전의 내용을 기록에 남기고 페이지마다 새것 5개만 둔다.
 *   그 페이지를 처음 저장할 때는 「편집 전 처음 모습」(빈 내용 = HTML 그대로)을 남긴다.
 *   pageVersions로 목록 · 내용을 받고, 편집 화면이 그 내용을 불러와 보여 준 뒤 운영진이 [저장]하면 되돌아간다
 *   (되돌리기도 저장이라 되돌리기 전 내용이 다시 기록에 남는다 — 되돌리기를 되돌릴 수 있다).
 *   사진 자리의 사진(Photos.js)은 누르는 즉시 따로 저장되므로 버전에 들어가지 않는다.
 */
var PAGE_TAB_ = '페이지';
var PAGE_HISTORY_TAB_ = '페이지기록';
var PAGE_KEEP_VERSIONS_ = 5;
var PAGE_IDS_ = ['index', 'about', 'recruit', 'programs', 'mentoring', 'camp', 'news', 'home', 'invitation'];   // invitation = GALA 모바일 초청장(Invitation.js, WBS 29). home = 한 페이지 메인(2026-12-01 WBS 25). 예전 이름의 고친 글은 그대로 남긴다
var PAGE_LIMITS_ = { hidden: 60, text: 3000, texts: 400, lists: 30, items: 60, itemTexts: 40, paraAnchors: 100, paras: 20, secAnchors: 60, secs: 10, secParas: 30, json: 45000 };
var PAGE_SEC_KINDS_ = ['text', 'photo', 'table', 'cards', 'steps'];   // 시트 한 칸은 5만 자까지

function pageTabMissing_() {
  return !SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PAGE_TAB_);
}

// 잠금 안에서만 부른다
function ensurePageTab_(name) {
  name = name || PAGE_TAB_;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  var headers = TAB_HEADERS_[name];
  if (sheet) { addMissingHeaders_(sheet, name); return; }
  sheet = ss.insertSheet(name, ss.getSheets().length);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  (TEXT_COLUMNS_[name] || []).forEach(function (h) {
    sheet.getRange(2, headers.indexOf(h) + 1, sheet.getMaxRows() - 1, 1).setNumberFormat('@');
  });
}

// 글 한 칸: 문자열만, 줄바꿈은 \n 하나로, 보이지 않는 제어 문자는 뺀다. 너무 길면 null
function cleanPageText_(v) {
  if (typeof v !== 'string') return null;
  var s = v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  return s.length > PAGE_LIMITS_.text ? null : s;
}

function isPlainObject_(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

// 글자 칸 하나: 예전 글(문자열, **굵게** ==형광==) 또는 글쓰기 도구로 쓴 { r:[조각], a:'l'|'c'|'r' } (Rich.js, 2026-11-05).
// 글자는 3,000자까지. 아니면 null
function cleanPageCell_(v) {
  if (typeof v === 'string') return cleanPageText_(v);
  if (!isPlainObject_(v)) return null;
  var runs = cleanRuns_(v.r == null ? [] : v.r, 300);
  if (!runs || richRunsText_(runs).length > PAGE_LIMITS_.text) return null;
  var o = { r: runs };
  if (v.a != null) {
    if (RICH_ALIGNS_.indexOf(v.a) === -1) return null;
    o.a = v.a;
  }
  return o;
}
function pageCellEmpty_(v) { return typeof v === 'string' ? !v : !v.r.length && !v.a; }

// 통과하면 정리한 내용, 아니면 null(INVALID_INPUT). 빈 칸 · 빈 목록도 그대로 둔다(운영진이 일부러 비운 것)
function validatePageContent_(c) {
  if (!isPlainObject_(c)) return null;
  var out = { t: {}, l: {} };
  var t = c.t == null ? {} : c.t, l = c.l == null ? {} : c.l, a = c.a == null ? {} : c.a, x = c.x == null ? {} : c.x;
  if (!isPlainObject_(t) || !isPlainObject_(l) || !isPlainObject_(a) || !isPlainObject_(x)) return null;
  // 숨긴 원래 구역 (WBS 22.16) — 같은 열쇠는 한 번만
  if (c.h != null) {
    if (!Array.isArray(c.h) || c.h.length > PAGE_LIMITS_.hidden) return null;
    var hid = [];
    for (var hi = 0; hi < c.h.length; hi++) {
      if (typeof c.h[hi] !== 'string' || !/^s\d{1,3}$/.test(c.h[hi])) return null;
      if (hid.indexOf(c.h[hi]) === -1) hid.push(c.h[hi]);
    }
    if (hid.length) out.h = hid;
  }
  // 지운 글자 칸 (WBS 22.17)
  if (c.hx != null) {
    var hx = cleanKeyList_(c.hx, /^k\d{1,4}$/, PAGE_LIMITS_.texts);
    if (!hx) return null;
    if (hx.length) out.hx = hx;
  }
  var tk = Object.keys(t), lk = Object.keys(l);
  if (tk.length > PAGE_LIMITS_.texts || lk.length > PAGE_LIMITS_.lists) return null;
  for (var i = 0; i < tk.length; i++) {
    if (!/^k\d{1,4}$/.test(tk[i])) return null;
    var s = cleanPageCell_(t[tk[i]]);
    if (s === null) return null;
    out.t[tk[i]] = s;
  }
  for (var j = 0; j < lk.length; j++) {
    var items = l[lk[j]];
    if (!/^l\d{1,3}$/.test(lk[j]) || !Array.isArray(items) || items.length > PAGE_LIMITS_.items) return null;
    var list = [];
    for (var n = 0; n < items.length; n++) {
      var it = items[n];
      if (!isPlainObject_(it)) return null;
      var src = it.s;
      if (typeof src !== 'number' || src !== Math.floor(src) || src < 0 || src > 199) return null;
      var o = { s: src };
      if (it.t != null) {
        if (!isPlainObject_(it.t)) return null;
        var rk = Object.keys(it.t);
        if (rk.length > PAGE_LIMITS_.itemTexts) return null;
        o.t = {};
        for (var r = 0; r < rk.length; r++) {
          if (!/^\d{1,3}$/.test(rk[r])) return null;
          var rs = cleanPageCell_(it.t[rk[r]]);
          if (rs === null) return null;
          o.t[rk[r]] = rs;
        }
      }
      if (it.o != null) {
        var off = cleanKeyList_(it.o, /^\d{1,3}$/, PAGE_LIMITS_.itemTexts);
        if (!off) return null;
        if (off.length) o.o = off;
      }
      if (it.p != null) {
        if (typeof it.p !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(it.p) || it.p.length > 48) return null;
        o.p = it.p;
      }
      list.push(o);
    }
    out.l[lk[j]] = list;
  }
  // 더한 문단 · 구역 (WBS 18.7)
  var ak = Object.keys(a), xk = Object.keys(x);
  if (ak.length > PAGE_LIMITS_.paraAnchors || xk.length > PAGE_LIMITS_.secAnchors) return null;
  for (var q = 0; q < ak.length; q++) {
    if (!/^k\d{1,4}$/.test(ak[q])) return null;
    var ps = cleanPageTexts_(a[ak[q]], PAGE_LIMITS_.paras);
    if (!ps) return null;
    if (ps.length) { out.a = out.a || {}; out.a[ak[q]] = ps; }
  }
  for (var w = 0; w < xk.length; w++) {
    var secs = x[xk[w]];
    if (!/^s\d{1,3}$/.test(xk[w]) || !Array.isArray(secs) || secs.length > PAGE_LIMITS_.secs) return null;
    var cleanSecs = [];
    for (var v = 0; v < secs.length; v++) {
      var sec = cleanPageSection_(secs[v]);
      if (!sec) return null;
      cleanSecs.push(sec);
    }
    if (cleanSecs.length) { out.x = out.x || {}; out.x[xk[w]] = cleanSecs; }
  }
  return JSON.stringify(out).length > PAGE_LIMITS_.json ? null : out;
}

// 열쇠 목록: 배열 max개까지, 모두 re에 맞는 문자열. 같은 값은 하나로. 아니면 null
function cleanKeyList_(v, re, max) {
  if (!Array.isArray(v) || v.length > max) return null;
  var out = [];
  for (var i = 0; i < v.length; i++) {
    if (typeof v[i] !== 'string' || !re.test(v[i])) return null;
    if (out.indexOf(v[i]) === -1) out.push(v[i]);
  }
  return out;
}

// 글자 칸 배열(max개까지)을 정리한다. 아니면 null
function cleanPageTexts_(v, max) {
  if (!Array.isArray(v) || v.length > max) return null;
  var out = [];
  for (var i = 0; i < v.length; i++) {
    var s = cleanPageCell_(v[i]);
    if (s === null) return null;
    out.push(s);
  }
  return out;
}

// 더한 구역 하나: { k, h, d?, b?|p?(text · photo), i?(table · cards · steps), ph?(photo) }. 아니면 null
//   b: 글 묶음의 문단들(글쓰기 도구 — 소제목 · 목록 가능, 2026-11-05), p: 예전 문단 글 목록
function cleanPageSection_(sec) {
  if (!isPlainObject_(sec) || PAGE_SEC_KINDS_.indexOf(sec.k) === -1) return null;
  var h = cleanPageCell_(sec.h == null ? '' : sec.h), d = cleanPageCell_(sec.d == null ? '' : sec.d);
  if (h === null || d === null) return null;
  var o = { k: sec.k, h: h };
  if (!pageCellEmpty_(d)) o.d = d;
  if (sec.k === 'text' || sec.k === 'photo') {
    if (sec.b != null) {
      var doc = cleanRichDoc_({ v: 1, b: sec.b }, { blocks: 60, runs: 200, items: 60 });
      if (!doc || richDocText_(doc).length > PAGE_LIMITS_.text * 3) return null;
      o.b = doc.b;
    } else {
      var p = cleanPageTexts_(sec.p == null ? [] : sec.p, PAGE_LIMITS_.secParas);
      if (!p) return null;
      o.p = p;
    }
    if (sec.k === 'photo' && sec.ph != null) {
      if (typeof sec.ph !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sec.ph) || sec.ph.length > 48) return null;
      o.ph = sec.ph;
    }
  } else {
    var items = sec.i == null ? [] : sec.i;
    if (!Array.isArray(items) || items.length > PAGE_LIMITS_.items) return null;
    o.i = [];
    for (var n = 0; n < items.length; n++) {
      var pair = cleanPageTexts_(items[n], 2);
      if (!pair || pair.length !== 2) return null;
      o.i.push(pair);
    }
  }
  return o;
}

// { index: { t, l }, … } — 탭이 없거나 내용이 깨진 줄은 넣지 않는다(화면은 HTML 글 그대로)
function readPages_() {
  var out = {};
  if (pageTabMissing_()) return out;
  readTab_(PAGE_TAB_).forEach(function (r) {
    var id = String(r['페이지']);
    if (PAGE_IDS_.indexOf(id) === -1) return;
    try {
      var c = validatePageOf_(id, JSON.parse(String(r['내용'] || '{}')));
      if (c) out[id] = c;
    } catch (err) { console.error('페이지 내용 읽기 실패: ' + id); }
  });
  return out;
}

// 관리용 — 페이지마다 마지막으로 고친 사람 · 때
function readPageMeta_() {
  var out = {};
  if (pageTabMissing_()) return out;
  readTab_(PAGE_TAB_).forEach(function (r) {
    out[String(r['페이지'])] = { updatedBy: String(r['수정자']), updatedAt: formatDateTimeCell_(r['수정시각']) };
  });
  return out;
}

// docs/api.md 3-8: { action:'savePage', token, page, content } → { published }
function handleSavePage_(req) {
  var auth = requireAuth_(req);
  if (!auth.ok) return jsonResponse_(false, auth.error, null);
  if (PAGE_IDS_.indexOf(req.page) === -1) return jsonResponse_(false, 'INVALID_INPUT', null);
  var content = validatePageOf_(req.page, req.content);
  if (!content) return jsonResponse_(false, 'INVALID_INPUT', null);

  return withLock_(function () {
    ensurePageTab_();
    var row = readTab_(PAGE_TAB_).filter(function (r) { return String(r['페이지']) === req.page; })[0];
    var json = JSON.stringify(content);
    keepPageVersion_(req.page, row, json);
    writeRow_(PAGE_TAB_, { '페이지': req.page, '내용': json, '수정자': auth.name, '수정시각': new Date() }, row && row._row);
    logAccess_('성공', auth.code, auth.name, '', 'savePage', req.page);
    var published = publish_(auth.name);
    return jsonResponse_(true, null, { published: published.ok });
  });
}

/* ---------- 이전 버전 (2026-11-24, WBS 22.16) ---------- */
var PAGE_EMPTY_JSON_ = '{"t":{},"l":{}}';

// 잠금 안에서만 부른다. row = 덮어쓰기 전 「페이지」 줄(없으면 처음 저장), next = 새로 쓸 내용(JSON)
function keepPageVersion_(page, row, next) {
  var prev = row ? String(row['내용'] || '') : PAGE_EMPTY_JSON_;
  if (samePageJson_(prev, next)) return;
  ensurePageTab_(PAGE_HISTORY_TAB_);
  var rows = readTab_(PAGE_HISTORY_TAB_);
  writeRow_(PAGE_HISTORY_TAB_, {
    '기록ID': nextId_('V', 5, rows.map(function (r) { return String(r['기록ID']); })),
    '페이지': page,
    '내용': prev,
    '수정자': row ? String(row['수정자'] || '') : '',
    '수정시각': row && isDate_(row['수정시각']) ? row['수정시각'] : '',
    '보관시각': new Date()
  });
  // 페이지마다 새것 PAGE_KEEP_VERSIONS_개만 (아래로 쌓이므로 위쪽 줄이 오래된 것)
  var mine = rows.filter(function (r) { return String(r['페이지']) === page; });
  var extra = mine.length + 1 - PAGE_KEEP_VERSIONS_;
  if (extra > 0) deleteRows_(PAGE_HISTORY_TAB_, mine.slice(0, extra).map(function (r) { return r._row; }));
}

function isDate_(v) { return Object.prototype.toString.call(v) === '[object Date]'; }

function samePageJson_(a, b) {
  try { return JSON.stringify(JSON.parse(a)) === JSON.stringify(JSON.parse(b)); } catch (err) { return a === b; }
}

// docs/api.md 3-8-1: { action:'pageVersions', token, page } → { versions:[ { id, savedBy, savedAt, first, content } ] } (새것부터)
//   first: 편집 전 처음 모습(HTML 그대로). content는 Pages 모양 그대로 다시 검사해 깨진 것은 뺀다
function handlePageVersions_(req) {
  var auth = requireAuth_(req);
  if (!auth.ok) return jsonResponse_(false, auth.error, null);
  if (PAGE_IDS_.indexOf(req.page) === -1) return jsonResponse_(false, 'INVALID_INPUT', null);
  var ss = SpreadsheetApp.getActiveSpreadsheet(), out = [];
  if (ss.getSheetByName(PAGE_HISTORY_TAB_)) {
    readTab_(PAGE_HISTORY_TAB_).filter(function (r) { return String(r['페이지']) === req.page; }).reverse().forEach(function (r) {
      var content = null;
      try { content = validatePageOf_(req.page, JSON.parse(String(r['내용'] || '{}'))); } catch (err) { content = null; }
      if (!content) return;
      var by = String(r['수정자'] || '');
      out.push({
        id: String(r['기록ID']),
        savedBy: by,
        savedAt: isDate_(r['수정시각']) ? formatDateTimeCell_(r['수정시각']) : '',
        first: !by && (JSON.stringify(content) === '{}' || samePageJson_(JSON.stringify(content), PAGE_EMPTY_JSON_)),
        content: content
      });
    });
  }
  return jsonResponse_(true, null, { versions: out.slice(0, PAGE_KEEP_VERSIONS_) });
}
