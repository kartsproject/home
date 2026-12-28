/* 학생 통합관리 — 화면. 학생 정보는 로그인 뒤 관문에서만 받고, 메모리에만 둔다(브라우저에 저장하지 않음).
   받은 값은 모두 글자로만 출력한다(innerHTML 쓰지 않음). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'st_token', DEV = 'st_device', HOUR = 60 * 60 * 1000;
  var FIELDS = ['음악', '무용', '전통예술', '미술'];
  var STATUS = ['참여', '대상', '확인 필요', '불참', '미선정'];
  var JOIN = '참여 · 대상';   // 프로그램을 고르면 처음에 보여 주는 상태
  var MSG = {
    AUTH_INVALID: '접근코드가 맞지 않거나 사용이 끝난 코드입니다.',
    AUTH_LOCKED: '여러 번 틀려 잠겼습니다. 10분 뒤 다시 시도해 주십시오.',
    TOKEN: '접속 시간이 지났습니다. 다시 로그인해 주십시오.',
    NET: '연결하지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'
  };
  var all = [], programs = [], st = init(), timer;
  function init() { return { q: '', field: '', program: '', status: JOIN, major: '', sort: '', dir: 1 }; }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'on') n.addEventListener('click', attrs.on); else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    [].concat(kids == null ? [] : kids).forEach(function (c) { n.append(c); });
    return n;
  }
  function device() {
    var d = localStorage.getItem(DEV);
    if (!d) { d = crypto.randomUUID(); localStorage.setItem(DEV, d); }
    return d;
  }
  async function call(body) {
    var r;
    try {
      r = await (await fetch(window.ST_GATEWAY, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })).json();
    } catch (x) { throw new Error('NET'); }
    if (!r.ok) throw new Error(r.error);
    return r.data;
  }

  /* ===== 로그인 ===== */
  function showLogin(msg) {
    all = []; $('tb').replaceChildren(); $('cardBody').replaceChildren(); if ($('card').open) $('card').close();
    sessionStorage.removeItem(KEY); clearTimeout(timer); st = init(); $('q').value = '';
    $('app').hidden = true; $('login').hidden = false; $('loginErr').textContent = msg || ''; $('code').value = ''; $('code').focus();
  }
  $('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var b = $('loginBtn'); b.disabled = true; b.textContent = '확인하는 중입니다'; $('loginErr').textContent = '';
    try {
      var d = await call({ action: 'login', code: $('code').value, device: device() });
      sessionStorage.setItem(KEY, d.token);
      await load();
    } catch (x) { $('loginErr').textContent = MSG[x.message] || MSG.NET; }
    b.disabled = false; b.textContent = '들어가기';
  });
  $('logout').addEventListener('click', function () { showLogin(); });
  $('reload').addEventListener('click', load);

  async function load() {
    $('busy').hidden = false;
    try {
      var d = await call({ action: 'students', token: sessionStorage.getItem(KEY) });
      sessionStorage.setItem(KEY, d.token);
      all = d.students; programs = d.programs;
      all.forEach(function (s) { s._q = squash([s['성명'], s['학교명'], s['보호자 성명'], s['학생 연락처'], s['보호자 연락처'], s['학생번호']].join('\n')); });
      $('who').textContent = d.name + ' 님'; $('asof').textContent = d.loadedAt + ' 기준';
      $('login').hidden = true; $('code').value = ''; $('app').hidden = false;
      // 토큰이 끝나는 1시간 뒤에는 화면에서도 학생 정보를 지운다
      clearTimeout(timer); timer = setTimeout(function () { showLogin(MSG.TOKEN); }, HOUR);
      draw();
    } catch (x) {
      if (x.message === 'TOKEN' || !all.length) showLogin(MSG[x.message] || MSG.NET); else alert(MSG.NET);
    }
    $('busy').hidden = true;
  }

  /* ===== 검색 ===== */
  function squash(v) { return String(v || '').toLowerCase().replace(/[\s-]/g, ''); }
  function hasStatus(s, p, want) { var v = s[p] || ''; return want === JOIN ? v === '참여' || v === '대상' : v === want; }
  // skip: 그 조건만 빼고 거른다 — 버튼 옆 숫자를 「누르면 나올 인원」으로 맞추기 위함
  function pick(skip) {
    var words = st.q.trim().split(/\s+/).map(squash).filter(Boolean);
    return all.filter(function (s) {
      return (skip === 'field' || ((!st.field || s['분야'] === st.field) && (!st.major || s['전공'] === st.major)))
        && (skip === 'program' || skip === 'status' || !st.program || hasStatus(s, st.program, st.status))
        && words.every(function (w) { return s._q.indexOf(w) >= 0; });
    });
  }
  function buttons(box, items, now, set) {
    var at = [].indexOf.call(box.children, document.activeElement);
    box.replaceChildren.apply(box, items.map(function (x) {
      return el('button', { type: 'button', 'aria-pressed': String(x.v === now), on: function () { set(x.v); draw(); } }, [x.t, el('b', {}, String(x.n))]);
    }));
    if (at >= 0 && box.children[at]) box.children[at].focus();
  }

  /* ===== 표 ===== */
  function columns() {
    var c = ['성명', '분야', '전공', '성별', '생년월일', '학교명', '학년', '지역', '학생 연락처', '보호자 성명', '보호자 연락처'];
    if ($('full').checked) c = c.concat(['학생 이메일', '보호자 이메일', '주소']);
    return c.concat(programs.map(function (p) { return p.name; }));
  }
  function birth(b) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(b); if (!m) return b || '';
    var n = new Date(), a = n.getFullYear() - m[1]; if ((n.getMonth() + 1) * 100 + n.getDate() < m[2] * 100 + +m[3]) a--;
    return b + ' (만 ' + a + '세)';
  }
  function guardian(s) { return (s['보호자 성명'] || '') + (s['관계'] ? ' (' + s['관계'] + ')' : ''); }
  function badge(v) { var i = STATUS.indexOf(v); return v ? el('span', { class: 'st s' + (i + 1) }, v) : ''; }
  function cell(s, h) {
    if (h === '성명') return el('td', {}, el('button', { type: 'button', class: 'nm', on: function () { card(s); } }, s[h]));
    if (programs.some(function (p) { return p.name === h; })) return el('td', {}, badge(s[h]));
    if (h === '생년월일') return el('td', {}, birth(s[h]));
    if (h === '보호자 성명') return el('td', {}, guardian(s));
    return el('td', { class: h === '주소' ? 'wide' : null }, s[h] || '');
  }
  function count(list, fn) { return list.filter(fn).length; }
  function draw() {
    var by = pick('field');
    buttons($('fields'), [{ v: '', t: '전체', n: by.length }].concat(FIELDS.map(function (f) {
      return { v: f, t: f, n: count(by, function (s) { return s['분야'] === f; }) };
    })), st.field, function (v) { st.field = v; st.major = ''; });

    by = pick('program');
    buttons($('programs'), [{ v: '', t: '전체', n: by.length }].concat(programs.map(function (p) {
      return { v: p.name, t: p.name, n: count(by, function (s) { return hasStatus(s, p.name, JOIN); }) };
    })), st.program, function (v) { st.program = v; st.status = JOIN; });

    $('statusRow').hidden = !st.program;
    if (st.program) buttons($('statuses'), [JOIN, '확인 필요', '불참', '미선정'].map(function (v) {
      return { v: v, t: v, n: count(by, function (s) { return hasStatus(s, st.program, v); }) };
    }), st.status, function (v) { st.status = v; });

    var majors = [];
    all.forEach(function (s) { if ((!st.field || s['분야'] === st.field) && majors.indexOf(s['전공']) < 0) majors.push(s['전공']); });
    $('major').replaceChildren.apply($('major'), [el('option', { value: '' }, '전체')].concat(majors.map(function (m) { return el('option', { value: m }, m); })));
    $('major').value = st.major;

    var list = pick();
    if (st.sort) list.sort(function (a, b) { return st.dir * String(a[st.sort] || '').localeCompare(String(b[st.sort] || ''), 'ko', { numeric: true }); });
    var cols = columns();
    $('th').replaceChildren(el('tr', {}, cols.map(function (h) {
      return el('th', { scope: 'col', 'aria-sort': st.sort === h ? (st.dir > 0 ? 'ascending' : 'descending') : null },
        el('button', { type: 'button', on: function () { st.dir = st.sort === h ? -st.dir : 1; st.sort = h; draw(); } }, h));
    })));
    $('tb').replaceChildren.apply($('tb'), list.map(function (s) { return el('tr', {}, cols.map(function (h) { return cell(s, h); })); }));
    $('count').textContent = '학생 ' + list.length + '명';
    $('empty').hidden = list.length > 0; $('scroll').hidden = !list.length;
  }

  /* ===== 학생 한 명 ===== */
  function link(kind, v) { return v ? el('a', { href: kind + v.replace(/\s/g, '') }, v) : ''; }
  function part(title, rows) {
    return [el('h3', {}, title), el('dl', {}, rows.reduce(function (a, r) { return a.concat(el('dt', {}, r[0]), el('dd', {}, r[1] || '-')); }, []))];
  }
  function card(s) {
    var known = ['학생번호', '분야', '전공', '성명', '성별', '생년월일', '학교급', '학교명', '학년', '지역', '학생 연락처', '학생 이메일',
      '보호자 성명', '관계', '보호자 연락처', '보호자 이메일', '주소', '_q'];
    programs.forEach(function (p) { known.push(p.name, p.name + ' 상세'); });
    var rest = Object.keys(s).filter(function (k) { return known.indexOf(k) < 0 && s[k]; });
    var nodes = [el('div', { class: 'chd' }, [el('h2', { id: 'cardName' }, s['성명']), el('p', {}, s['분야'] + ' · ' + s['전공']),
      el('button', { type: 'button', on: function () { $('card').close(); } }, '닫기')])].concat(
      part('인적 사항', [['생년월일', birth(s['생년월일'])], ['성별', s['성별']],
        ['학교 · 학년', [s['학교명'], s['학년'] && s['학년'] + '학년'].filter(Boolean).join(' ')], ['학생 연락처', link('tel:', s['학생 연락처'])],
        ['학생 이메일', link('mailto:', s['학생 이메일'])], ['주소', s['주소']], ['학생번호', s['학생번호']]]),
      part('보호자', [['성명', guardian(s)], ['연락처', link('tel:', s['보호자 연락처'])], ['이메일', link('mailto:', s['보호자 이메일'])]]),
      part('프로그램 참여', programs.map(function (p) {
        var d = s[p.name + ' 상세'];
        return [p.name, s[p.name] ? el('span', {}, [badge(s[p.name]), d ? '\n' + d : '']) : '해당 없음'];
      })),
      rest.length ? part('참고', rest.map(function (k) { return [k, s[k]]; })) : []);
    $('cardBody').replaceChildren.apply($('cardBody'), nodes);
    $('card').showModal(); $('card').scrollTop = 0;
  }
  $('card').addEventListener('click', function (e) { if (e.target === $('card')) $('card').close(); });

  $('q').addEventListener('input', function () { st.q = this.value; draw(); });
  $('major').addEventListener('change', function () { st.major = this.value; draw(); });
  $('full').addEventListener('change', draw);
  $('reset').addEventListener('click', function () { st = init(); $('q').value = ''; draw(); });

  if (sessionStorage.getItem(KEY)) load(); else showLogin();
})();
