/**
 * 학생 통합관리 관문 — /student 페이지만 부른다. 홍보 사이트 관문(apps-script/)과 시트 · 프로젝트 · 접근코드가 모두 다르다.
 * 응답은 JSON만 { ok, error, data }. 토큰은 요청 본문으로만 받는다(URL 금지). 학생 정보를 고치는 곳은 save_ 하나다.
 */
var TOKEN_MS_ = 60 * 60 * 1000;   // 1시간
var KEEP_MS_ = 30 * 24 * 60 * 60 * 1000;   // 자동 로그인 — 마지막으로 쓴 날부터 30일
var FAIL_LIMIT_ = 5;              // 기기별 연속 실패
var LOCK_SEC_ = 10 * 60;
var ALL_FAIL_LIMIT_ = 20;         // 모든 기기를 합친 실패 — 공용 코드라 기기를 바꿔 가며 맞혀 보는 것을 막는다

var KEEP_SEC_ = 6 * 60 * 60;      // 명단을 기억해 두는 시간(시트를 고치면 onEdit이 바로 버린다)
var OLD_MS_ = 5 * 60 * 1000;      // 이보다 오래된 명단이면 화면을 먼저 띄운 뒤 새로 읽게 한다
var KEEP_CODES_SEC_ = 60;         // 접근코드 목록은 짧게 — 「정지」가 늦어도 1분 안에 듣는다

function doGet() { return json_(false, 'METHOD', null); }

function doPost(e) {
  props_ = null;
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.action === 'login') return login_(req);
    if (req.action === 'students') return students_(req);
    if (req.action === 'save') return save_(req);
    if (req.action === 'warm') return warm_();
    return json_(false, 'ACTION', null);
  } catch (err) {
    console.error(err);   // 오류 문장에 학생 정보가 섞일 수 있어 화면으로 보내지 않는다
    return json_(false, 'SERVER_ERROR', null);
  }
}

function json_(ok, error, data) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, error: error, data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function login_(req) {
  var device = String(req.device || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 60);
  var code = normCode_(req.code);
  if (!device || !code) return json_(false, 'AUTH_INVALID', null);
  var cache = CacheService.getScriptCache(), lock = lockPrefix_(), key = lock + device;
  var fails = Number(cache.get(key)) || 0;
  var allFails = Number(cache.get(lock + 'all')) || 0;
  if (fails >= FAIL_LIMIT_ || allFails >= ALL_FAIL_LIMIT_) return json_(false, 'AUTH_LOCKED', null);

  var hash = hashCode_(code);
  var row = codes_().filter(function (r) { return r['코드 확인값'] === hash; })
    .sort(function (a, b) { return codeUsable_(b) - codeUsable_(a); })[0];   // 같은 코드가 여러 줄이면 쓸 수 있는 줄
  if (!row || !codeUsable_(row)) {
    cache.put(key, String(fails + 1), LOCK_SEC_);
    cache.put(lock + 'all', String(allFails + 1), LOCK_SEC_);
    log_('로그인 실패', row ? row['사용자'] : '', device);
    return json_(false, 'AUTH_INVALID', null);
  }
  cache.remove(key);
  // 요청을 두 번 하지 않도록 명단까지 함께 보낸다
  row.keep_ = req.keep === true;
  var d = reply_(row, false);
  later_('로그인 · 명단 조회', row['사용자'], device);
  return json_(true, null, d);
}

function students_(req) {
  var row = verify_(req.token);
  if (!row) return json_(false, 'TOKEN', null);
  var d = reply_(row, req.fresh === true);
  later_('명단 조회', row['사용자'], d.students.length + '명');
  return json_(true, null, d);
}
function reply_(row, fresh) {
  var d = snapshot_(fresh);
  d.name = row['사용자'];
  d.token = issue_(row);   // 쓸 때마다 기한을 다시 센다
  return d;
}
// 로그인 화면이 열릴 때와 명단을 띄운 뒤에 부른다. 명단을 미리 읽고 밀린 기록을 적으며, 내용은 아무것도 돌려주지 않는다.
function warm_() {
  codes_();
  var at = CacheService.getScriptCache().get('snap');
  if (!at || Date.now() - at.split('|')[2] > OLD_MS_) snapshot_(true);
  flush_();
  return json_(true, null, null);
}

/* ===== 학생 정보 고치기 =====
   화면이 보낸 「고치기 전 값」이 지금 시트와 다르면 아무것도 쓰지 않고 지금 값을 돌려준다(시트에서 고친 내용을 덮어쓰지 않게).
   바뀐 칸만 쓰고, 이전 값과 새 값을 접속기록에 남긴다. 학생번호는 학생을 찾는 열쇠라 고치지 않는다. */
function save_(req) {
  var who = verify_(req.token);
  if (!who) return json_(false, 'TOKEN', null);
  var id = String(req.id || ''), before = req.before || {}, after = req.after || {}, keys = Object.keys(after);
  if (!id || !keys.length) return json_(false, 'INVALID', null);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_(false, 'BUSY', null);
  try {
    var sh = sheet_(TAB_.students), v = sh.getDataRange().getDisplayValues(), head = v[0], idCol = head.indexOf('학생번호'), at = [];
    for (var i = 1; i < v.length; i++) if (idCol >= 0 && v[i][idCol] === id) at.push(i);
    if (at.length !== 1) return json_(false, 'NOT_FOUND', null);   // 없거나 번호가 겹치면 누구인지 정할 수 없다
    var row = v[at[0]], names = readRows_(TAB_.programs).map(function (p) { return p['프로그램']; });
    var now = function () { var o = {}; head.forEach(function (h, c) { if (h) o[h] = row[c]; }); return o; };
    var todo = [], clash = [];
    for (var k = 0; k < keys.length; k++) {
      var h = keys[k], c = head.indexOf(h), to = String(after[h] == null ? '' : after[h]).trim();
      if (c < 0 || c === idCol || !valid_(h, to, names)) return json_(false, 'INVALID', { field: c < 0 ? '' : h });
      if (row[c] === to) continue;   // 이미 그 값(같은 저장을 두 번 보낸 때)
      if (row[c] !== String(before[h] == null ? '' : before[h])) clash.push(h); else todo.push({ h: h, c: c, from: row[c], to: to });
    }
    if (clash.length) return json_(false, 'CONFLICT', { fields: clash, student: now() });
    if (todo.length) {
      todo.forEach(function (x) { sh.getRange(at[0] + 1, x.c + 1).setNumberFormat('@').setValue(x.to); });
      SpreadsheetApp.flush();
      forget_();
      row = sh.getRange(at[0] + 1, 1, 1, head.length).getDisplayValues()[0];   // 실제로 들어간 값을 돌려준다
      later_('정보 수정', who['사용자'], (id + ' — ' + todo.map(function (x) { return x.h + ': ' + (x.from || '(빈칸)') + ' → ' + (x.to || '(빈칸)'); }).join(' / ')).slice(0, 2000));
    }
    return json_(true, null, { student: now(), token: issue_(who) });
  } finally { lock.releaseLock(); }
}
function valid_(h, v, programs) {
  if (v.length > 2000 || v.charAt(0) === '=') return false;   // = 로 시작하면 시트가 수식으로 읽는다
  if (h === '성명') return !!v;
  if (h === '분야') return FIELDS_.indexOf(v) >= 0;
  if (h === '생년월일') return !v || /^\d{4}-\d\d-\d\d$/.test(v);
  return programs.indexOf(h) < 0 || !v || STATUS_.indexOf(v) >= 0;
}

/* ===== 기억해 두기 — 시트를 읽는 데 1초 넘게 걸려, 읽은 명단을 이 스크립트의 캐시에만 잠시 둔다 ===== */
function snapshot_(fresh) {
  var cache = CacheService.getScriptCache(), at = !fresh && cache.get('snap');
  if (at) {
    var p = at.split('|'), keys = [];
    for (var i = 0; i < +p[1]; i++) keys.push('snap_' + p[0] + '_' + i);
    var got = cache.getAll(keys), text = keys.map(function (k) { return got[k] || ''; });
    if (text.every(String)) {
      var kept = JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text.join('')), 'application/x-gzip')).getDataAsString());
      kept.old = Date.now() - p[2] > OLD_MS_;
      return kept;
    }
  }
  var cut = cache.get('cut');
  var d = {
    programs: readRows_(TAB_.programs).filter(function (p) { return p['프로그램']; }).map(function (p) { return { name: p['프로그램'] }; }),
    students: readRows_(TAB_.students).filter(function (s) { return s['성명']; }),
    loadedAt: Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm')
  };
  try {   // 한 칸에 100KB까지라 압축해서 나눠 담는다
    var z = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(d), 'application/json')).getBytes());
    var parts = z.match(/.{1,90000}/g), id = Utilities.getUuid().slice(0, 8), all = {};
    parts.forEach(function (x, i) { all['snap_' + id + '_' + i] = x; });
    if (cache.get('cut') !== cut) return d;   // 읽는 사이에 시트가 바뀌었으면 기억하지 않는다
    cache.putAll(all, KEEP_SEC_);
    cache.put('snap', id + '|' + parts.length + '|' + Date.now(), KEEP_SEC_);
  } catch (err) { console.error(err); }   // 담지 못해도 조회는 된다
  return d;
}
function codes_() {
  var cache = CacheService.getScriptCache(), c = cache.get('codes');
  if (c) return JSON.parse(c);
  var rows = readRows_(TAB_.codes);
  cache.put('codes', JSON.stringify(rows), KEEP_CODES_SEC_);
  return rows;
}
function forget_() {
  var cache = CacheService.getScriptCache();
  cache.put('cut', Utilities.getUuid(), KEEP_SEC_);
  cache.removeAll(['snap', 'codes']);
}
// 시트를 손으로 고치면 구글이 자동으로 부른다
function onEdit() { forget_(); }

// 실패 횟수를 세는 이름표. 시트 메뉴 「로그인 잠금 풀기」가 번호를 올리면 지금까지 센 횟수가 모두 버려진다.
function lockPrefix_() {
  return 'lock' + (prop_('LOCK_NO') || '0') + '_';
}

/* ===== 접근코드 · 토큰 ===== */
var props_ = null;   // 요청 하나 안에서는 한 번만 읽는다
function prop_(k) {
  props_ = props_ || PropertiesService.getScriptProperties().getProperties();
  return props_[k];
}
function secret_() {
  var s = prop_('SECRET');
  if (!s) throw new Error('SECRET 없음 — setup()을 먼저 실행');
  return s;
}
function hmac_(text) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(text, secret_(), Utilities.Charset.UTF_8));
}
function normCode_(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function hashCode_(code) { return hmac_('code:' + code); }

function codeUsable_(row) {
  if (row['상태'] !== '사용') return false;
  var until = String(row['사용기한'] || '').trim();
  if (!until) return true;
  var end = new Date(until + 'T23:59:59+09:00').getTime();
  return !isNaN(end) && Date.now() <= end;
}
function issue_(row) {
  var body = Utilities.base64EncodeWebSafe(JSON.stringify({ c: row['코드 확인값'].slice(0, 16), k: row.keep_ ? 1 : 0, x: Date.now() + (row.keep_ ? KEEP_MS_ : TOKEN_MS_) }));
  return body + '.' + hmac_('token:' + body);
}
// 요청마다 서명 · 만료 · 코드 상태를 다시 본다 — 시트에서 「정지」로 바꾸면 바로(늦어도 1분 안에) 끊긴다.
function verify_(token) {
  var p = String(token || '').split('.');
  if (p.length !== 2 || hmac_('token:' + p[0]) !== p[1]) return null;
  var d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());
  if (!d.x || Date.now() > d.x) return null;
  var row = codes_().filter(function (r) {
    return r['코드 확인값'] && r['코드 확인값'].slice(0, 16) === d.c && codeUsable_(r);
  })[0] || null;
  if (row) row.keep_ = d.k === 1;
  return row;
}

/* ===== 시트 ===== */
function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('탭 없음: ' + name);
  return sh;
}
// 1행 머리글 기준 객체 목록. 화면에 보이는 글자 그대로 읽는다(날짜 · 전화번호 형식이 바뀌지 않게).
function readRows_(name) {
  var v = sheet_(name).getDataRange().getDisplayValues(), head = v[0], out = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i].join('')) continue;
    var o = {};
    for (var c = 0; c < head.length; c++) if (head[c]) o[head[c]] = v[i][c];
    out.push(o);
  }
  return out;
}
function logRow_(what, who, memo) { return [Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss'), what, who, memo]; }
// 시트에 적는 데 0.5초쯤 걸려, 스크립트 속성에 먼저 남기고 화면이 열린 뒤(warm_)에 옮긴다.
// 화면이 바로 닫혀도 기록은 남아 있다가 다음에 옮겨진다.
function later_(what, who, memo) {
  PropertiesService.getScriptProperties()
    .setProperty('log_' + Date.now() + '_' + Utilities.getUuid().slice(0, 8), JSON.stringify(logRow_(what, who, memo)));
}
function flush_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;   // 다른 요청이 옮기는 중
  try {
    var props = PropertiesService.getScriptProperties(), all = props.getProperties();
    Object.keys(all).filter(function (k) { return k.indexOf('log_') === 0; }).sort().forEach(function (k) {
      sheet_(TAB_.log).appendRow(JSON.parse(all[k]));
      props.deleteProperty(k);
    });
  } catch (err) { console.error(err); } finally { lock.releaseLock(); }
}
function log_(what, who, memo) {
  try {
    sheet_(TAB_.log).appendRow(logRow_(what, who, memo));
  } catch (err) { console.error(err); }   // 기록 실패가 조회를 막지 않게 한다
}
