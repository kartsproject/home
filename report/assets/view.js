/* 최종본 열람 — 「최종본 열람」 권한이 있는 계정으로 로그인해서 봄(한예종 열람 계정 · 운영자). 기본은 문서 보기 */
(async function () {
  'use strict';
  var KR = window.KR, R = window.KRReport, h = KR.h;
  var app = document.getElementById('app');
  var S = { list: [], kind: 'W', key: KR.param('key'), ver: KR.param('ver'), mode: KR.param('mode') || 'doc', cur: null, mt: null, isOp: false, me: null };
  try { sessionStorage.removeItem('kr4_vcode'); } catch (e) { }   // 예전 열람 코드 방식의 흔적 지우기
  if (S.key) S.kind = S.key[0];

  // 「최종본 열람」 권한으로 로그인한 상태여야 봄
  if (!KR.token() && KR.deviceId(false)) await KR.autoLogin();   // 자동 로그인이 켜진 기기
  if (KR.token()) { try { var b = await KR.me(); var pp = b.user.perm || {}; if (pp.view || pp.compile || pp.open || pp.admin) { S.isOp = true; S.me = b; KR.boot = b; } } catch (e) { } }

  async function api(action, data) { return KR.call(action, data || {}); }

  /** 로그인이 없거나 「최종본 열람」 권한이 없을 때 */
  function noAccess(msg) {
    app.innerHTML = '';
    KR.demoBar();
    app.appendChild(h('div', { class: 'login single' }, [h('div', { class: 'login-card narrow' }, [
      h('div', { class: 'eyebrow', text: 'K ARTS GIFTED PROJECT' }), h('h2', { text: '업무보고 열람' }),
      h('p', { text: msg || '이 계정에는 「최종본 열람」 권한이 없습니다. 케이브레인 관리자에게 요청하세요.' }),
      h('a', { class: 'btn primary lg block', href: '#/login?next=view' }, '다른 계정으로 로그인')
    ])]));
  }
  async function loadList() {
    // 목록과 처음 열 보고서를 한 번에 받음 — 지난번에 받은 것을 바로 보여 주고, 뒤에서 새로 받아 바뀌었으면 다시 그림(회의 화면을 띄운 중에는 그대로 둠)
    var r = await KR.fast('view.list', { first: { key: S.key, ver: S.ver, kind: S.kind } }, function (r2) {
      applyList(r2);
      if (listSel && !S.mt) { fillList(); open(); }
    });
    applyList(r);
  }
  function applyList(r) {
    S.list = r.list; S.soon = r.soon || [];
    if (r.cur) { DOCS[r.cur.key + '|' + r.cur.ver] = r.cur; if (!S.key || S.key !== r.cur.key) { S.key = r.cur.key; S.kind = r.cur.key[0]; } }
  }
  var DOCS = {};   // 목록과 함께 받은 처음 보고서(한 번만 씀). 한예종 작성분은 바로 반영되므로 열 때마다 새로 받는다
  async function getDoc(key, ver) {
    var lv = ver || ((S.list.filter(function (x) { return x.key === key; })[0] || {}).ver) || '';
    var d = DOCS[key + '|' + lv];
    if (d) delete DOCS[key + '|' + lv];
    else d = await KR.fast('view.get', { key: key, ver: ver || '' }, function (d2) {   // 지난번 것을 먼저 보여 주고 새것이 다르면 바꿈
      if (S.key === key && !S.mt) { S.cur = prep(d2); render(); }
    });
    return prep(d);
  }
  function prep(d) {
    d = JSON.parse(JSON.stringify(d));
    // 한예종 작성분을 공유본(없으면 빈 보고서) 위에 덧씌움
    d.base = d.doc; d.doc = R.withLive(d.doc, d.live, KR.fromKey(d.key));
    d.versions = d.versions || [];
    return d;
  }
  function canOpen() { return S.isOp && window.KROpen && window.KROpen.can(S.me.user.perm); }
  function soonOf(kind) { return (S.soon || []).filter(function (x) { return x.key[0] === kind; })[0]; }
  function soonLine(x) { return h('p', {}, [h('b', { text: x.title || KR.fromKey(x.key).title }), document.createTextNode('는 ' + window.KROpen.when(x.openAt) + '에 공개됩니다.')]); }

  var shell, listSel, verSel, stage, modeSeg;
  function start() {
    app.innerHTML = '';
    var top = h('header', { class: 'vtop vsub' }, h('div', { class: 'in' }, [
      h('div', { class: 'seg kind', role: 'tablist' }, [['W', '주간'], ['M', '월간']].map(function (k) { return h('button', { class: S.kind === k[0] ? 'on' : '', onclick: function () { S.kind = k[0]; S.key = ''; S.ver = ''; fillList(); open(); } }, k[1]); })),
      listSel = h('select', { class: 'input sel', 'aria-label': '보고서 고르기', onchange: function () { S.key = listSel.value; S.ver = ''; open(); } }),
      verSel = h('select', { class: 'input sel ver', 'aria-label': '판 고르기', onchange: function () { S.ver = verSel.value; open(); } }),
      h('span', { class: 'spacer' }),
      modeSeg = h('div', { class: 'seg' }, [['doc', '문서 보기'], ['meet', '회의 화면']].map(function (m) { return h('button', { 'data-m': m[0], class: S.mode === m[0] ? 'on' : '', onclick: function () { S.mode = m[0]; syncUrl(); render(); } }, m[1]); })),
      h('button', { class: 'btn-ghost-w', onclick: function () { if (S.cur) R.print(S.cur.doc); } }, '인쇄·PDF'),
      h('button', { class: 'btn-ghost-w', onclick: function () { if (S.cur) R.hwpx(S.cur.doc, S.cur.ver).catch(function (e) { KR.toast(e.message, true); }); } }, '한글 파일 받기')
    ]));
    document.body.insertBefore(top, document.body.firstChild);
    KR.topbar(S.me, 'view');   // 다른 화면과 같은 상단 메뉴(일정 · 주간회의자료 · 회의록 …) — 체험 막대도 여기서
    stage = h('div', { class: 'vstage' });
    app.appendChild(stage);
    fillList(); open();
  }
  function fillList() {
    Array.prototype.forEach.call(document.querySelectorAll('.seg.kind button'), function (bt, i) { bt.classList.toggle('on', (i === 0 ? 'W' : 'M') === S.kind); });
    var list = S.list.filter(function (x) { return x.key[0] === S.kind; });
    listSel.innerHTML = '';
    list.forEach(function (x) { var w = KR.fromKey(x.key); listSel.appendChild(h('option', { value: x.key, text: x.title || w.title, selected: x.key === S.key })); });
    if (!S.key && list.length) S.key = list[0].key;
    listSel.hidden = !list.length; verSel.hidden = !list.length;
  }
  function syncUrl() { KR.setParams({ key: S.key, ver: S.ver, mode: S.mode === 'doc' ? '' : S.mode }); }
  async function open() {
    if (S.mt) { S.mt.destroy(); S.mt = null; }
    if (!S.key || !S.list.some(function (x) { return x.key === S.key; })) {
      S.cur = null; stage.innerHTML = '';
      var sn = soonOf(S.kind);
      stage.appendChild(h('div', { class: 'empty-state' }, [h('div', { class: 'es-ic', text: S.kind === 'M' ? '▦' : '◎' }),
        h('h3', { text: sn ? (sn.title || KR.fromKey(sn.key).title) + ' 공개 예정' : S.kind === 'M' ? '월간 보고서가 아직 공개되지 않았습니다' : '주간 보고서가 아직 공유되지 않았습니다' }),
        h('p', { text: sn ? window.KROpen.when(sn.openAt) + '부터 이곳에서 볼 수 있습니다.' : '케이브레인컴퍼니에서 ' + (S.kind === 'M' ? '공개' : '공유') + '하면 이곳에 나타납니다.' })]));
      return;
    }
    stage.innerHTML = '<div class="loading">불러오는 중…</div>';
    try { S.cur = await getDoc(S.key, S.ver); }
    catch (e) { stage.innerHTML = ''; stage.appendChild(h('div', { class: 'notice warn', text: e.message })); return; }
    verSel.innerHTML = '';
    S.cur.versions.slice().reverse().forEach(function (v, i) { verSel.appendChild(h('option', { value: v.ver, text: 'v' + v.ver + (i === 0 ? ' (최신)' : '') + ' · ' + KR.fmtTime(v.at) + (v.memo ? ' · ' + v.memo : ''), selected: v.ver === S.cur.ver })); });
    if (!S.cur.versions.length) verSel.appendChild(h('option', { value: '', text: '공유 전 · 한예종 작성분만' }));
    syncUrl(); render();
  }
  function render() {
    Array.prototype.forEach.call(modeSeg.children, function (bt) { bt.classList.toggle('on', bt.getAttribute('data-m') === S.mode); });
    if (S.mt) { S.mt.destroy(); S.mt = null; }
    stage.innerHTML = '';
    if (!S.cur) return;
    var doc = S.cur.doc;
    document.title = doc.title + ' · K예술영재 프로젝트';
    if (S.mode === 'meet') { S.mt = R.meeting(function () { return doc; }, { files: S.cur.files || [], fileGet: function (f) { return api('view.file', { id: f.id }); }, fileDel: function (f) { return api('file.del', { id: f.id }).then(function () { S.cur.files = (S.cur.files || []).filter(function (x) { return x.id !== f.id; }); KR.fastClear(); }); } }); stage.appendChild(S.mt.el); stage.classList.add('is-meet'); }
    else {
      stage.classList.remove('is-meet');
      var sch = R.docSchedule(doc), sn = soonOf(S.kind);
      if (canOpen()) stage.appendChild(h('div', { class: 'openstrip' }, [window.KROpen.panel(S.key, { dark: true })]));
      if (S.cur.live && S.cur.live.length) stage.appendChild(h('div', { class: 'v-live' }, [h('b', { text: S.cur.base ? '한예종 작성분 바로 반영' : '아직 공유 전' }),
        document.createTextNode(S.cur.base ? ' — [한예종] 표시가 붙은 항목은 한예종이 저장하는 즉시 여기에 반영됩니다.' : ' — 케이브레인 공유본이 올라오기 전이라 한예종이 작성한 내용만 보입니다.')]));
      else if (sn && sn.key > S.key) stage.appendChild(h('div', { class: 'v-soon' }, [soonLine(sn)]));
      stage.appendChild(h('div', { class: 'docwrap' }, [
        h('div', { class: 'paper big' }, [R.docEl(doc)]),
        sch.length ? h('section', { class: 'paper sched' }, [h('h2', { text: '다가오는 일정' }), R.agendaEl(sch)]) : null
      ]));
    }
  }

  if (S.isOp) { try { await Promise.all([loadList(), R.loadMaster()]); start(); } catch (e) { noAccess(e.message); } }
  else if (!KR.token()) KR.go('#/login?next=view');
  else noAccess();
})();
