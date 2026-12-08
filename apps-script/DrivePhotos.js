/**
 * 사이트 사진 일괄 바꾸기 — 드라이브 폴더에 올리면 반영 (2026-12-08 사용자 「20개 넘는 사진을 일일이 바꾸기 번거로움」, WBS 25.72).
 *
 *  「K예술영재 홍보 사이트 첨부」(DRIVE_FOLDER_ID)
 *    └ 사진 일괄 바꾸기          ← 운영진이 사진을 올리는 곳 (처음 실행 때 만든다)
 *        ├ 파일 이름 안내.txt     ← 칸 이름 · 카드 제목 목록
 *        └ 확인 필요              ← 이름이 어느 칸에도 맞지 않거나 사진이 아닌 파일
 *  반영된 파일은 「사이트 사진」 폴더로 옮겨져 그대로 그 칸의 첨부가 된다(복사하지 않음)
 *
 * 파일 이름 = 칸 이름 또는 카드 제목. 예) da4.jpg · da4_피지컬.jpg · 피지컬 트레이닝.jpg 모두 「피지컬 트레이닝」 칸.
 *  - 띄어쓰기 · 가운뎃점(·) · 대소문자는 무시한다. 같은 칸에 여러 장이면 가장 나중에 올린 것만 쓰고 나머지는 「확인 필요」로.
 *  - JPG · PNG만. 크기는 줄이지 않는다(사이트는 드라이브 썸네일을 보이는 크기에 맞춰 받는다). 한 장 15MB까지.
 *  - 반영하면: 파일을 「사이트 사진」 폴더로 옮겨 링크 공유 → 「첨부」 행 추가 → 그 칸의 예전 사진은 휴지통 → 보이는 위치는 가운데로 → 사이트 발행 한 번.
 *
 * 쓰는 법: Apps Script 편집기에서 DrivePhotos.gs → applyDrivePhotos ▶ 실행(처음 한 번은 폴더를 만든다).
 * 자동으로 하려면 편집기 「트리거」에서 applyDrivePhotos · 시간 기반 · 10분마다를 더한다(관문 권한은 그대로).
 */
var DRIVE_PHOTO_FOLDER_ = '사진 일괄 바꾸기';
var DRIVE_PHOTO_CHECK_ = '확인 필요';
var DRIVE_PHOTO_GUIDE_ = '파일 이름 안내.txt';
var DRIVE_PHOTO_MAX_BYTES_ = 15 * 1024 * 1024;

// 칸 → 카드 제목 (site/main.html 한 페이지 메인 기준). 제목은 페이지 직접 편집으로 바뀔 수 있어 칸 이름이 기준이다
var DRIVE_PHOTO_TITLES_ = {
  'ab-music': '분야 음악', 'ab-dance': '분야 무용', 'ab-trad': '분야 전통예술', 'ab-art': '분야 미술',
  mu1: '전공별 1:1 레슨', mu2: '마스터클래스 · 특강', mu3: '연주회',
  da1: '발레 클라스', da2: '발레 레퍼토리', da3: '발레 클라스의 역사', da4: '피지컬 트레이닝',
  tr1: '전공 실기', tr3: '신체·음악 표현', tr4: '소리 탐색 및 창작', tr5: '현장 체험',
  ar1: '관찰과 탐구', ar2: '예술가 특강 및 창작 실습', ar3: '주제 탐색 및 작품 구상', ar4: '개별 작품 제작', ar5: '작품 발표 및 공유',
  me1: '전공실기 1:1 심화', me2: '공연·창작 활동', me3: '크로스오버 프로젝트',
  ca1: '정상급 아티스트 마스터클래스', ca2: '국내외 거장 협연', ca3: '하이라이트 갈라 공연', ca4: '예술가 마인드셋 트레이닝'
};

function normPhotoName_(s) {
  return String(s || '').toLowerCase().replace(/\.[a-z0-9]{2,5}$/, '').replace(/[\s·・‧.,_()\[\]-]+/g, '');
}

// 파일 이름 → 칸(da4 · ab-music …). 못 찾으면 null
function slotOfFileName_(fileName) {
  var raw = String(fileName || '').toLowerCase().replace(/\.[a-z0-9]{2,5}$/, '').trim();
  var slots = Object.keys(DRIVE_PHOTO_TITLES_);
  // 1) 칸 이름으로 시작 (da4 · da4_피지컬 · ab-music 사진). 긴 이름부터 — 「ar1」이 「ar10」을 잘못 잡지 않게 뒤 글자가 숫자 · 영문이면 아님
  var byId = slots.slice().sort(function (a, b) { return b.length - a.length; }).filter(function (s) {
    return raw.indexOf(s) === 0 && !/[a-z0-9]/.test(raw.charAt(s.length));
  })[0];
  if (byId) return byId;
  // 2) 카드 제목과 같거나 제목으로 시작
  var n = normPhotoName_(raw);
  if (!n) return null;
  var hits = slots.filter(function (s) { var t = normPhotoName_(DRIVE_PHOTO_TITLES_[s]); return n === t || n.indexOf(t) === 0; });
  if (hits.length > 1) hits = hits.filter(function (s) { return normPhotoName_(DRIVE_PHOTO_TITLES_[s]) === n; });
  return hits.length === 1 ? hits[0] : null;
}

function childFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  while (it.hasNext()) { var f = it.next(); if (!f.isTrashed()) return f; }
  return parent.createFolder(name);
}

function writePhotoGuide_(folder) {
  var it = folder.getFilesByName(DRIVE_PHOTO_GUIDE_);
  if (it.hasNext()) return;
  var lines = [
    '이 폴더에 사진을 올리면 홈페이지의 같은 이름 칸 사진이 바뀝니다.',
    '파일 이름은 아래 「칸 이름」(예: da4.jpg) 또는 「카드 제목」(예: 피지컬 트레이닝.jpg)으로 붙여 주세요.',
    'JPG · PNG만, 한 장 15MB까지. 반영된 사진은 이 폴더에서 사라지고, 이름이 맞지 않는 파일은 「확인 필요」 폴더로 옮겨집니다.',
    '',
    '칸 이름\t카드 제목'
  ];
  Object.keys(DRIVE_PHOTO_TITLES_).forEach(function (s) { lines.push(s + '\t' + DRIVE_PHOTO_TITLES_[s]); });
  folder.createFile(DRIVE_PHOTO_GUIDE_, lines.join('\n'), MimeType.PLAIN_TEXT);
}

// PNG 머리(IHDR)에서 가로 · 세로
function pngSize_(bytes) {
  if (bytes.length < 24 || (bytes[0] & 0xFF) !== 0x89 || bytes[1] !== 0x50) return { w: 0, h: 0 };
  var u = function (i) { return ((bytes[i] & 0xFF) << 24 >>> 0) + ((bytes[i + 1] & 0xFF) << 16) + ((bytes[i + 2] & 0xFF) << 8) + (bytes[i + 3] & 0xFF); };
  return { w: u(16), h: u(20) };
}

function applyDrivePhotos() {
  var root = getUploadFolder_();
  var inbox = childFolder_(root, DRIVE_PHOTO_FOLDER_);
  var check = childFolder_(inbox, DRIVE_PHOTO_CHECK_);
  writePhotoGuide_(inbox);

  // 1. 올라온 파일을 칸별로 모은다(같은 칸이면 가장 나중 것)
  var bySlot = {}, rejected = [];
  var files = inbox.getFiles();
  while (files.hasNext()) {
    var f = files.next();
    if (f.getName() === DRIVE_PHOTO_GUIDE_) continue;
    var mime = f.getMimeType(), slot = slotOfFileName_(f.getName());
    if (!slot || (mime !== MimeType.JPEG && mime !== MimeType.PNG) || f.getSize() > DRIVE_PHOTO_MAX_BYTES_) {
      rejected.push([f, !slot ? '이름이 어느 칸에도 맞지 않음' : f.getSize() > DRIVE_PHOTO_MAX_BYTES_ ? '15MB 넘음' : 'JPG · PNG가 아님']);
      continue;
    }
    var prev = bySlot[slot];
    if (prev && prev.getDateCreated() > f.getDateCreated()) { rejected.push([f, '같은 칸에 더 나중 사진이 있음']); continue; }
    if (prev) rejected.push([prev, '같은 칸에 더 나중 사진이 있음']);
    bySlot[slot] = f;
  }
  rejected.forEach(function (r) {
    r[0].moveTo(check);
    r[0].setDescription('반영 안 함: ' + r[1] + ' (' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm') + ')');
    Logger.log('⚠️ ' + r[0].getName() + ' → 확인 필요: ' + r[1]);
  });
  var slots = Object.keys(bySlot);
  if (!slots.length) { Logger.log('반영할 사진 없음' + (rejected.length ? ' (확인 필요 ' + rejected.length + '장)' : '')); return; }

  // 2. 파일을 「사이트 사진」 폴더로 옮기고 링크 공유 — 시간이 걸려 잠금 밖에서
  var dest = getBoardFolder_('photo'), ready = [];
  slots.forEach(function (slot) {
    var f = bySlot[slot];
    try {
      var bytes = f.getBlob().getBytes();
      var size = f.getMimeType() === MimeType.PNG ? pngSize_(bytes) : jpegSize_(bytes);
      f.moveTo(dest);
      shareByLink_(f);
      ready.push({ slot: slot, file: f, size: size, bytes: bytes.length });
    } catch (err) {
      Logger.log('❌ ' + f.getName() + ': ' + err.message);
      try { f.moveTo(check); f.setDescription('반영 실패: ' + err.message); } catch (e) { /* 그대로 둔다 */ }
    }
  });
  if (!ready.length) return;

  // 3. 시트에 붙이고 예전 사진을 버린 뒤 한 번 발행
  var out = withLock_(function () {
    ensurePhotoSlots_();
    var attachments = readTab_('첨부'), rows = readTab_(PHOTO_TAB_), now = new Date(), dropped = [];
    ready.forEach(function (r) {
      var postId = 'S-' + r.slot;
      attachments.forEach(function (a) { if (a['글ID'] === postId && a['구분'] === '사진') dropped.push(a); });
      var id = nextId_('A', 5, readTab_('첨부').map(function (x) { return x['첨부ID']; }));
      writeRow_('첨부', {
        '첨부ID': id, '글ID': postId, '구분': '사진', '순서': 1,
        '파일ID': r.file.getId(), '파일명': r.file.getName(), '크기': r.bytes,
        '가로': r.size.w || '', '세로': r.size.h || '', '공유': '공유',
        '올린사람': '드라이브 일괄', '올린시각': now
      });
      var row = rows.filter(function (x) { return x['글ID'] === postId; })[0];
      if (row) { row['위치'] = ''; row['수정자'] = '드라이브 일괄'; row['수정시각'] = now; writeRow_(PHOTO_TAB_, row, row._row); }
    });
    dropped.forEach(discardAttachment_);
    deleteRows_('첨부', dropped.map(function (a) { return a._row; }));
    return jsonResponse_(publish_('드라이브 일괄 사진', true).ok, null, null);
  });
  var res = JSON.parse(out.getContent()), ok = res.ok;
  if (!ok && res.error === 'BUSY') {
    // 다른 저장이 잠금을 잡고 있어 시트에 붙이지 못함 — 파일을 다시 올린 폴더로 돌려 다음 실행 때 처리
    ready.forEach(function (r) { try { r.file.moveTo(inbox); } catch (e) { console.error(e); } });
    Logger.log('⏳ 다른 저장이 진행 중 — 사진 ' + ready.length + '장은 그대로 두고 다음 실행 때 반영');
    return;
  }
  Logger.log((ok ? '✅ ' : '❌ ') + '사진 ' + ready.length + '장 반영(' + ready.map(function (r) { return r.slot; }).join(', ') + ')' +
    (ok ? ' — 사이트에 발행함' : ' — 발행 실패 또는 다른 저장 중(BUSY). 관리자 페이지 [다시 반영]으로 발행'));
}
