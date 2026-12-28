/**
 * 학생 통합관리 관문 — /student 페이지만 부른다. 홍보 사이트 관문(apps-script/)과 시트 · 프로젝트 · 접근코드가 모두 다르다.
 * 응답은 JSON만 { ok, error, data }. 토큰은 요청 본문으로만 받는다(URL 금지). 조회만 하고 학생 정보는 고치지 않는다.
 */
var TOKEN_MS_ = 60 * 60 * 1000;   // 1시간
var FAIL_LIMIT_ = 5;              // 기기별 연속 실패
var LOCK_SEC_ = 10 * 60;
var ALL_FAIL_LIMIT_ = 20;         // 모든 기기를 합친 실패 — 공용 코드라 기기를 바꿔 가며 맞혀 보는 것을 막는다

function doGet() { return json_(false, 'METHOD', null); }

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    if (req.action === 'login') return login_(req);
    if (req.action === 'students') return students_(req);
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
  var row = readRows_(TAB_.codes).filter(function (r) { return r['코드 확인값'] === hash; })
    .sort(function (a, b) { return codeUsable_(b) - codeUsable_(a); })[0];   // 같은 코드가 여러 줄이면 쓸 수 있는 줄
  if (!row || !codeUsable_(row)) {
    cache.put(key, String(fails + 1), LOCK_SEC_);
    cache.put(lock + 'all', String(allFails + 1), LOCK_SEC_);
    log_('로그인 실패', row ? row['사용자'] : '', device);
    return json_(false, 'AUTH_INVALID', null);
  }
  cache.remove(key);
  log_('로그인', row['사용자'], device);
  return json_(true, null, { token: issue_(row) });
}

function students_(req) {
  var row = verify_(req.token);
  if (!row) return json_(false, 'TOKEN', null);
  var list = readRows_(TAB_.students).filter(function (s) { return s['성명']; });
  log_('명단 조회', row['사용자'], list.length + '명');
  return json_(true, null, {
    name: row['사용자'],
    token: issue_(row),   // 새로 고칠 때마다 1시간 연장
    programs: readRows_(TAB_.programs).filter(function (p) { return p['프로그램']; })
      .map(function (p) { return { name: p['프로그램'] }; }),
    students: list,
    loadedAt: Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm')
  });
}

// 실패 횟수를 세는 이름표. 시트 메뉴 「로그인 잠금 풀기」가 번호를 올리면 지금까지 센 횟수가 모두 버려진다.
function lockPrefix_() {
  return 'lock' + (PropertiesService.getScriptProperties().getProperty('LOCK_NO') || '0') + '_';
}

/* ===== 접근코드 · 토큰 ===== */
function secret_() {
  var s = PropertiesService.getScriptProperties().getProperty('SECRET');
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
  var body = Utilities.base64EncodeWebSafe(JSON.stringify({ c: row['코드 확인값'].slice(0, 16), x: Date.now() + TOKEN_MS_ }));
  return body + '.' + hmac_('token:' + body);
}
// 요청마다 서명 · 만료 · 코드 상태를 다시 본다 — 시트에서 「정지」로 바꾸면 바로 끊긴다.
function verify_(token) {
  var p = String(token || '').split('.');
  if (p.length !== 2 || hmac_('token:' + p[0]) !== p[1]) return null;
  var d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());
  if (!d.x || Date.now() > d.x) return null;
  return readRows_(TAB_.codes).filter(function (r) {
    return r['코드 확인값'] && r['코드 확인값'].slice(0, 16) === d.c && codeUsable_(r);
  })[0] || null;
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
function log_(what, who, memo) {
  try {
    sheet_(TAB_.log).appendRow([Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss'), what, who, memo]);
  } catch (err) { console.error(err); }   // 기록 실패가 조회를 막지 않게 한다
}
