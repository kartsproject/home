/**
 * 시트 만들기 · 메뉴. setup()은 처음 한 번만 실행한다(「학생」 탭이 있으면 아무것도 바꾸지 않음).
 * 학생 자료(IMPORT_)는 저장소에 두지 않는다 — 처음 채울 때만 임시 파일로 올리고, 채운 뒤 지운다.
 */
var TAB_ = { guide: '안내', students: '학생', programs: '프로그램', codes: '접근코드', log: '접속기록' };
var INK_ = '#212326', TEAL_ = '#0F4A5C', PALE_ = '#E7F0F3', LINE_ = '#C9CED2';
var FIELDS_ = ['음악', '무용', '전통예술', '미술'];
var STATUS_ = ['참여', '대상', '확인 필요', '불참', '미선정'];
var PROGRAMS_ = [
  ['워크숍', '2026. 7. ~ 8.', '분야별 상이', '음악 8/7~8 · 8/21~22, 무용 7/17~19, 전통예술 7/29 · 8/15 · 8/17 · 8/23 · 8/29, 미술 8/10 · 8/12 · 8/14'],
  ['심화멘토링', '2026. 9. ~ 12.', '분야별 상이', '워크숍 참가자 가운데 심화과정으로 선정된 학생'],
  ['융합창작', '2026. 10. ~ 12.', '한예종 석관동캠퍼스', '전통예술 심화과정 안의 별도 과정. 최종 선정 14명'],
  ['겨울캠프', '2027. 1. 24. ~ 1. 30.', '광주', '심화과정 참여자를 「대상」으로 표시. 참가가 확정되면 「참여」로 변경']
];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('학생 관리').addItem('공용 접근코드 정하기', 'setSharedCode').addItem('개인별 접근코드 발급', 'newCode').addItem('로그인 잠금 풀기', 'unlock').addToUi();
}

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), props = PropertiesService.getScriptProperties();
  if (ss.getSheetByName(TAB_.students)) { console.log('이미 만들어져 있어 바꾸지 않았습니다.'); return; }
  if (typeof IMPORT_ === 'undefined') throw new Error('학생 자료가 없습니다.');
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  ss.setSpreadsheetTimeZone('Asia/Seoul');
  var first = ss.getSheets()[0];
  buildStudents_(ss);
  buildTable_(ss, TAB_.programs, ['프로그램', '기간', '장소', '설명'], PROGRAMS_, [120, 170, 170, 620]);
  var codes = buildTable_(ss, TAB_.codes, ['사용자', '상태', '사용기한', '발급일', '코드 확인값'], [], [160, 80, 120, 120, 380]);
  codes.getRange('B2:B200').setDataValidation(list_(['사용', '정지']));
  buildTable_(ss, TAB_.log, ['일시', '내용', '사용자', '비고'], [], [170, 120, 160, 300]);
  buildGuide_(ss);
  ss.deleteSheet(first);
  console.log('완료: 학생 ' + IMPORT_.rows.length + '명');
}

function list_(items) {
  return SpreadsheetApp.newDataValidation().requireValueInList(items, true).setAllowInvalid(false).build();
}
function head_(sh, n) {
  sh.getRange(1, 1, 1, n).setBackground(TEAL_).setFontColor('#FFFFFF').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 38);
  sh.setFrozenRows(1);
}
function buildTable_(ss, name, headers, rows, widths) {
  var sh = ss.insertSheet(name, ss.getNumSheets());
  sh.getRange(1, 1, sh.getMaxRows(), headers.length).setNumberFormat('@').setFontSize(10).setFontColor(INK_).setVerticalAlignment('middle');
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows).setWrap(true);
  widths.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  head_(sh, headers.length);
  return sh;
}

function buildStudents_(ss) {
  var H = IMPORT_.headers, R = IMPORT_.rows, n = H.length, max = 400;
  var W = { '학생번호': 100, '분야': 76, '전공': 76, '성명': 76, '성별': 48, '학교급': 76, '학교명': 160, '학년': 48, '지역': 56,
    '학생 연락처': 116, '학생 이메일': 180, '보호자 성명': 84, '관계': 48, '보호자 연락처': 116, '보호자 이메일': 180, '주소': 320,
    '심화멘토링 상세': 240, '지원 작품·곡목': 240, '관리번호': 130, '확인 사항': 320, '메모': 240 };
  var LEFT = ['학교명', '학생 이메일', '보호자 이메일', '주소', '심화멘토링 상세', '지원 작품·곡목', '확인 사항', '메모'];
  var sh = ss.insertSheet(TAB_.students, 0), nameCol = H.indexOf('성명') + 1;
  if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
  if (sh.getMaxColumns() > n) sh.deleteColumns(n + 1, sh.getMaxColumns() - n);
  if (sh.getMaxRows() > max) sh.deleteRows(max + 1, sh.getMaxRows() - max);
  // 글자 형식을 먼저 정한다 — 전화번호 앞자리 0과 +60 번호가 숫자로 바뀌지 않게
  sh.getRange(1, 1, max, n).setNumberFormat('@').setFontSize(10).setFontColor(INK_)
    .setVerticalAlignment('middle').setHorizontalAlignment('center').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(1, 1, 1, n).setValues([H]);
  sh.getRange(2, 1, R.length, n).setValues(R);
  H.forEach(function (h, i) {
    sh.setColumnWidth(i + 1, W[h] || 92);
    if (LEFT.indexOf(h) >= 0) sh.getRange(2, i + 1, max - 1, 1).setHorizontalAlignment('left');
  });
  head_(sh, n);
  sh.setFrozenColumns(nameCol);
  sh.getRange(2, nameCol, max - 1, 1).setFontWeight('bold');
  sh.getRange(1, 1, max, n).setBorder(null, null, null, null, false, true, LINE_, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(2, H.indexOf('분야') + 1, max - 1, 1).setDataValidation(list_(FIELDS_));
  var area = sh.getRange(2, H.indexOf(PROGRAMS_[0][0]) + 1, max - 1, PROGRAMS_.length);
  area.setDataValidation(list_(STATUS_));
  function rule(text, bg, fg) {
    return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(text).setBackground(bg).setFontColor(fg).setRanges([area]).build();
  }
  sh.setConditionalFormatRules([rule('참여', '#DDEFE3', '#14532D'), rule('대상', '#DCE9F7', '#173F6B'),
    rule('확인 필요', '#FFE8A3', '#5C4300'), rule('불참', '#F8DCDC', '#7A1C1C'), rule('미선정', '#ECEEEF', '#4A5055')]);
  sh.getRange(1, 1, max, n).createFilter();
}

// 인원 요약(수식) + 쓰는 법
function buildGuide_(ss) {
  var sh = ss.insertSheet(TAB_.guide, 0), H = IMPORT_.headers, src = ss.getSheetByName(TAB_.students);
  function ref(h) {
    var L = src.getRange(1, H.indexOf(h) + 1).getA1Notation().replace(/\d+/, '');
    return TAB_.students + '!$' + L + '$2:$' + L;
  }
  var cols = [['전체'], ['워크숍\n참여', '워크숍', '참여'], ['심화멘토링\n참여', '심화멘토링', '참여'], ['심화멘토링\n확인 필요', '심화멘토링', '확인 필요'],
    ['융합창작\n참여', '융합창작', '참여'], ['겨울캠프\n대상', '겨울캠프', '대상'], ['겨울캠프\n참여 확정', '겨울캠프', '참여']];
  var n = cols.length + 1;
  sh.setHiddenGridlines(true);
  sh.getRange(1, 1, 40, n).setFontSize(10).setFontColor(INK_).setVerticalAlignment('middle');
  sh.getRange('A1').setValue('K예술영재 학생 통합관리').setFontSize(18).setFontWeight('bold');
  sh.getRange('A2').setValue('학생 · 보호자 개인정보가 들어 있습니다. 링크 공유를 켜지 말고, 필요한 사람에게만 공유해 주십시오.').setFontColor('#7A1C1C');
  sh.getRange('A4').setValue('인원 요약').setFontSize(12).setFontWeight('bold');
  sh.getRange(5, 1, 1, n).setValues([['분야'].concat(cols.map(function (c) { return c[0]; }))])
    .setBackground(TEAL_).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setWrap(true);
  FIELDS_.forEach(function (f, i) {
    var r = 6 + i;
    sh.getRange(r, 1).setValue(f);
    cols.forEach(function (c, k) {
      sh.getRange(r, k + 2).setFormula('=COUNTIFS(' + ref('분야') + ',$A' + r + (c[1] ? ',' + ref(c[1]) + ',"' + c[2] + '"' : '') + ')');
    });
  });
  sh.getRange(10, 1).setValue('합계');
  for (var k = 2; k <= n; k++) { var L = String.fromCharCode(64 + k); sh.getRange(10, k).setFormula('=SUM(' + L + '6:' + L + '9)'); }
  sh.getRange(10, 1, 1, n).setFontWeight('bold').setBackground(PALE_);
  sh.getRange(6, 1, 5, n).setHorizontalAlignment('center').setBorder(null, null, true, null, null, true, LINE_, SpreadsheetApp.BorderStyle.SOLID);
  [
    ['쓰는 법', ''],
    ['학생 정보 수정', '「학생」 탭에서 바로 고칩니다. 조회 페이지는 [새로 고침]을 누르면 고친 내용을 보여 줍니다.'],
    ['학생 추가', '「학생」 탭의 마지막 학생 아래 줄에 적습니다. 학생번호는 다른 학생과 겹치지 않게 적습니다.'],
    ['프로그램 추가', '「프로그램」 탭에 한 줄을 추가하고, 「학생」 탭에 같은 이름의 열을 만듭니다. 조회 페이지의 검색 조건에 자동으로 나타납니다.'],
    ['참여 상태', '참여 · 대상(참가 확정 전) · 확인 필요 · 불참 · 미선정 가운데 고릅니다. 해당하지 않으면 비워 둡니다.'],
    ['조회 권한', '메뉴 「학생 관리 › 공용 접근코드 정하기」에서 함께 쓰는 코드를 정합니다. 「접근코드」 탭의 상태를 「정지」로 바꾸면 바로 접속이 끊깁니다.'],
    ['주의', '탭 이름과 열 이름(성명 · 분야 등)은 바꾸지 않습니다. 조회 페이지가 이름으로 자료를 찾습니다.'],
    ['자료 기준', '참가자 명단 Ver.1.0(2026. 11. 18.) + 융합창작 최종 참여자 명단 + 전통예술 3 · 4회차 멘토링 운영계획안 대조']
  ].forEach(function (x, i) {
    sh.getRange(12 + i, 1).setValue(x[0]).setFontWeight('bold');
    if (x[1]) sh.getRange(12 + i, 2, 1, n - 1).merge().setValue(x[1]).setWrap(true);
    sh.setRowHeight(12 + i, i ? 38 : 28);
  });
  sh.getRange('A12').setFontSize(12);
  sh.setColumnWidth(1, 130);
  for (var c = 2; c <= n; c++) sh.setColumnWidth(c, 104);
  sh.setRowHeight(1, 40);
  sh.setRowHeight(5, 42);
  ss.setActiveSheet(sh);
}

function unlock() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('LOCK_NO', String((Number(props.getProperty('LOCK_NO')) || 0) + 1));
  SpreadsheetApp.getUi().alert('로그인 잠금을 모두 풀었습니다.');
}

// 모두 함께 쓰는 코드 하나로 통일한다. 다른 코드는 「정지」로 바꾸고, 전에 정한 공용 코드도 바로 끊긴다.
function setSharedCode() {
  var ui = SpreadsheetApp.getUi();
  var a = ui.prompt('공용 접근코드 정하기', '함께 쓸 코드를 적어 주십시오(영문 · 숫자 8자 이상, 대소문자 구분 없음).\n지금 쓰는 다른 코드는 모두 정지됩니다.', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var code = a.getResponseText().trim();
  if (!/^[A-Za-z0-9-]+$/.test(code) || normCode_(code).length < 8) { ui.alert('영문과 숫자로 8자 이상 적어 주십시오. 바뀐 것은 없습니다.'); return; }
  var sh = sheet_(TAB_.codes), n = readRows_(TAB_.codes).length;
  if (n) sh.getRange(2, 2, n, 1).setValues(Array.from({ length: n }, function () { return ['정지']; }));
  addCode_('공용', code);
  ui.alert('공용 접근코드를 정했습니다. 이제 이 코드로 조회 페이지에 들어갈 수 있습니다.');
}
function addCode_(name, code) {
  // 상태 칸의 선택 목록은 빈 줄로 세므로, 내용이 있는 줄 수로 다음 줄을 찾는다
  sheet_(TAB_.codes).getRange(readRows_(TAB_.codes).length + 2, 1, 1, 5).setNumberFormat('@')
    .setValues([[name, '사용', '2027-03-31', Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), hashCode_(normCode_(code))]]);
  forget_();   // 스크립트가 고친 것은 onEdit이 불리지 않는다
}

// 접근코드는 이 창에서 한 번만 보여 주고, 시트에는 되돌릴 수 없는 확인값만 남긴다.
function newCode() {
  var ui = SpreadsheetApp.getUi();
  var a = ui.prompt('접근코드 발급', '사용할 사람의 이름을 적어 주십시오.', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  var name = a.getResponseText().trim().replace(/^[=+\-@]+/, '').slice(0, 20);
  if (!name) { ui.alert('이름이 비어 있어 발급하지 않았습니다.'); return; }
  var code = makeCode_();
  addCode_(name, code);
  ui.alert('접근코드', name + ' 님의 접근코드입니다. 지금만 볼 수 있으니 바로 전달해 주십시오.\n\n' + code
    + '\n\n사용기한은 2027-03-31이며 「접근코드」 탭에서 바꿀 수 있습니다.', ui.ButtonSet.OK);
}
// 헷갈리는 글자(0 O 1 I L)를 뺀 12자리. 난수(UUID)를 해시해 뽑는다.
function makeCode_() {
  var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '';
  while (out.length < 12) {
    var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
    for (var i = 0; i < b.length && out.length < 12; i++) { var v = b[i] & 255; if (v < 248) out += abc[v % 31]; }
  }
  return out.replace(/(.{4})(?=.)/g, '$1-');
}
