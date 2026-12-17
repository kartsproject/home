/**
 * 워크숍 사진을 예전 실제 촬영 사진으로 되돌리기 (2026-12-16 사용자 요청, WBS 25.77).
 *
 * 12/8 「드라이브 일괄 사진」으로 프로그램 › 분야별 워크숍 16칸이 새 이미지로 바뀌었다.
 * 그 전(11/30 발행본 data/posts.json photos)에 붙어 있던 실제 촬영 사진은 휴지통에 남아 있다.
 * 이 함수는 그 파일을 「사진 일괄 바꾸기」 폴더에 칸 이름(mu1.jpg …)으로 복사한 뒤 applyDrivePhotos를 한 번 돌린다
 * — 반영 · 공유 · 첨부 행 · 예전 사진 휴지통 · 발행은 모두 applyDrivePhotos가 하던 그대로.
 *
 * 아래 파일 ID는 이미 공개된 data/posts.json(11/30 커밋 3234769)에 실려 있던 사진 파일이다(비밀값 아님).
 * 쓰는 법: Apps Script 편집기 → RestorePhotos.gs → restoreWorkshopPhotos ▶ 실행(한 번만. 두 번째부터는 건너뜀).
 */
var RESTORE_WORKSHOP_ = {
  mu1: '1oCCSHLHgv5izc-iXc_Ekn3dKzAqDOvUy', mu2: '1aOjIjll1dudjzqlUmjBeOe3iG3UgEQXd', mu3: '1yAaH5vnjjxEAPzdOIDXv3okYP8H_uU8k',
  da1: '10QvBsF31jgIWJsdHXC3-oyV6Ay1JhIUj', da2: '1aAFawB_0kmJAZxppdK1k3eUd5d95HHqS', da3: '18FvCuCYYy-64zaHtHmFddHzpXzCEDDFS', da4: '1AxxLWXDvHT5xgPgCjg7JrkKgQxTy8BU5',
  tr1: '1ANAI8IE55rmdkRybmrUzOK20F1GofdfV', tr3: '1M3Z1ZDIcRNhuoNdPMnhoBrSdmo5sAe6v', tr4: '16iUwsIlgwHBp61Wz3x27GIrvkhx4Ts1z', tr5: '1h9V2_brPFM7NsK5RXHtZXhLiEnFzunVT',
  ar1: '1Pyb18RcXAx6bcI5yBvs4juMIRnC20cIL', ar2: '1s7HsfHxmUMVABERyp5R7-q96yGhWdp6o', ar3: '1o9Jq4qc3uJInMyf9zeXohrfwuOcmMfr7', ar4: '1_rAQ81LtQ1tcSXABZGW-lFXUiBT7PgIa', ar5: '1BaFwov_Fg_3yedzHQncKc-CMw1QcwyGJ'
};

function restoreWorkshopPhotos() {
  var props = PropertiesService.getScriptProperties(), done = 'RESTORED_WORKSHOP_20261216';
  if (props.getProperty(done)) { Logger.log('이미 되돌렸음(' + props.getProperty(done) + ') — 건너뜀'); return; }
  var inbox = childFolder_(getUploadFolder_(), DRIVE_PHOTO_FOLDER_), copied = [], failed = [];
  Object.keys(RESTORE_WORKSHOP_).forEach(function (slot) {
    try {
      var src = DriveApp.getFileById(RESTORE_WORKSHOP_[slot]);
      var ext = src.getMimeType() === MimeType.PNG ? '.png' : '.jpg';
      src.makeCopy(slot + ext, inbox);   // 휴지통 원본은 그대로 두고 복사본을 반영한다
      copied.push(slot);
    } catch (err) { failed.push(slot + '(' + err.message + ')'); }
  });
  Logger.log('복사 ' + copied.length + '장' + (failed.length ? ' · 실패: ' + failed.join(', ') : ''));
  if (!copied.length) return;
  props.setProperty(done, Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'));
  applyDrivePhotos();
}

/**
 * 추진체계 분야 사진 4칸을 예전 실제 촬영 사진으로 되돌리기 (2026-12-17 사용자 요청, WBS 25.78).
 * 12/8 18:05~18:11 운영자 교체(그리고 12/11 미술)로 바뀌기 전, 12/8 17:46 발행본(커밋 c847669) photos에 있던 사진 파일이다.
 * 쓰는 법: Apps Script 편집기 → RestorePhotos.gs → restoreSystemPhotos ▶ 실행(한 번만).
 */
var RESTORE_SYSTEM_ = {
  'ab-music': '1CSrBCHK-aM6JTOtUPmviH775F9hj3JmK', 'ab-dance': '1cG4wdH-CSU1EbAuN4ceTbcT3H-cOHjLI',
  'ab-trad': '1tCfN69inaMW-KErPL6Je7uHOr_UVh-Gw', 'ab-art': '1x_g2uWHwbiLEaCC95zQE1bYJSNx3SBhL'
};

function restoreSystemPhotos() {
  var props = PropertiesService.getScriptProperties(), done = 'RESTORED_SYSTEM_20261217';
  if (props.getProperty(done)) { Logger.log('이미 되돌렸음(' + props.getProperty(done) + ') — 건너뜀'); return; }
  var inbox = childFolder_(getUploadFolder_(), DRIVE_PHOTO_FOLDER_), copied = [], failed = [];
  Object.keys(RESTORE_SYSTEM_).forEach(function (slot) {
    try {
      var src = DriveApp.getFileById(RESTORE_SYSTEM_[slot]);
      var ext = src.getMimeType() === MimeType.PNG ? '.png' : '.jpg';
      src.makeCopy(slot + ext, inbox);
      copied.push(slot);
    } catch (err) { failed.push(slot + '(' + err.message + ')'); }
  });
  Logger.log('복사 ' + copied.length + '장' + (failed.length ? ' · 실패: ' + failed.join(', ') : ''));
  if (!copied.length) return;
  props.setProperty(done, Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'));
  applyDrivePhotos();
}
