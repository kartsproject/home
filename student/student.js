/* 학생 통합관리 — 화면. 학생 정보는 로그인 뒤 관문에서만 받고, 메모리에만 둔다(브라우저에 저장하지 않음).
   자동 로그인은 기한 있는 로그인 표시(토큰)만 저장한다. 접근코드는 저장하지 않는다.
   받은 값은 모두 글자로만 출력한다(innerHTML 쓰지 않음). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'st_token', DEV = 'st_device', HOUR = 60 * 60 * 1000;
  var FIELDS = ['음악', '무용', '전통예술', '미술'];
  var STATUS = ['참여', '대상', '확인 필요', '불참', '미선정'];
  var MSG = {
    AUTH_INVALID: '접근코드가 맞지 않거나 사용이 끝난 코드입니다.',
    AUTH_LOCKED: '여러 번 틀려 잠겼습니다. 10분 뒤 다시 시도해 주십시오.',
    TOKEN: '접속 시간이 지났습니다. 다시 로그인해 주십시오.',
    NET: '연결하지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'
  };
  var ALL = { k: '전체', v: '전체 학생' };
  var all = [], programs = [], conds = [], st = init(), rows = [], at = -1, timer;
  // chips: 검색 칸에 붙은 조건 [{k: 종류, v: 값}], q: 검색 칸의 글자
  function init() { return { q: '', chips: [], view: 'list', sort: '', dir: 1 }; }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'on') n.addEventListener('click', attrs.on); else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    [].concat(kids == null ? [] : kids).forEach(function (c) { n.append(c); });
    return n;
  }
  /* ===== 아이콘 =====
     24칸 선 그림. 이름은 시트의 분야 · 프로그램 · 상태 이름과 같게 둔다. 없는 이름이면 아이콘 없이 글자만 나온다. */
  function o(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  var RING = o(12, 12, 9), PERSON = o(12, 8, 4) + 'M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6', PIN = 'M12 21.5c4.6-4.6 7-8.1 7-11.5a7 7 0 1 0-14 0c0 3.4 2.4 6.9 7 11.5z' + o(12, 10, 2.5), BOX = 'M3 4.5h18v15H3z';
  var ICONS = {
    '음악': 'M9 18V5.5L20 3v13' + o(6.5, 18, 2.5) + o(17.5, 16, 2.5),
    '무용': o(13.5, 4, 2) + 'M4 6.5c3 2.5 5.5 3 9 2.5 2.5-.4 4.5-1.5 7-4M12.5 9l-1.5 5.5 3.5 2.5-1 5M11 14.5c-1.5 2-3.5 3.2-7 3.5',
    '전통예술': 'M1.8 12a2.7 8 0 1 0 5.4 0a2.7 8 0 1 0-5.4 0M16.8 12a2.7 8 0 1 0 5.4 0a2.7 8 0 1 0-5.4 0M4.5 4L11 10.3h2L19.5 4M4.5 20l6.5-6.3h2l6.5 6.3M11 10.3v3.4M13 10.3v3.4',
    '미술': 'M12 3a9 9 0 1 0 0 18c1.7 0 2.1-1.2 1.5-2.4-.7-1.5.2-2.8 1.8-2.8H18a3 3 0 0 0 3-3C21 7.3 17 3 12 3zM7.2 12.5h.01M8.8 8.3h.01M13 6.9h.01M16.9 9.6h.01',
    '워크숍': 'M3 4h18M4.5 4v11h15V4M12 15v3M8 21l4-3 4 3',
    '심화멘토링': 'M3 4h12v8.5H9L6 15v-2.5H3zM18.5 9H21v8.5h-2.5V20l-3-2.5H11V16',
    '융합창작': o(9, 12, 6) + o(15, 12, 6),
    '겨울캠프': 'M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 4.3L12 6.8l2.5-2.5M9.5 19.7l2.5-2.5 2.5 2.5',
    '참여': RING + 'M7.8 12.3l2.9 2.9 5.5-6', '대상': RING + o(12, 12, 3.5), '확인 필요': RING + 'M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.7M12 16.8h.01',
    '불참': RING + 'M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4', '미선정': RING + 'M8 12h8',
    '전체': o(9, 8, 3.5) + 'M2.5 20c.3-3.8 2.9-5.7 6.5-5.7s6.2 1.9 6.5 5.7M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2.1.8 3.3 2.5 3.5 5.2',
    '전공': 'M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 3 1.1-6.1-4.5-4.3 6.1-.8z', '지역': PIN, '주소': PIN,
    '성명': PERSON, '성별': PERSON, '생년월일': 'M3.5 5.5h17v15h-17zM3.5 10h17M8 3v4.5M16 3v4.5',
    '학교 · 학년': 'M2 9l10-5 10 5-10 5zM6 11.3V16c3 2.7 9 2.7 12 0v-4.7M22 9v5.5',
    '연락처': 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
    '이메일': 'M3 5.5h18v13H3zM3.5 6.3L12 13l8.5-6.7', '학생번호': BOX + o(8.5, 10.5, 2) + 'M5.5 16c.6-2 5.4-2 6 0M15 10h3M15 14h3',
    '새로 고침': 'M20 12a8 8 0 1 1-2.3-5.7L20.5 9M20.5 4v5h-5', '로그아웃': 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4', '닫기': 'M5.5 5.5l13 13M18.5 5.5l-13 13',
    '한 명씩': BOX + 'M10 4.5v15M5.5 8.5h2M5.5 12h2M5.5 15.5h2', '표': BOX + 'M3 9.5h18M3 14.5h18M9.5 4.5v15', '잠금': 'M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2'
  }, drawn = {};
  function icon(name) {
    if (!Object.prototype.hasOwnProperty.call(ICONS, name)) return '';
    if (!drawn[name]) {
      var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.append(p);
      drawn[name] = s;
    }
    return drawn[name].cloneNode(true);
  }
  document.querySelectorAll('[data-i]').forEach(function (n) { n.prepend(icon(n.dataset.i)); });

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
  // 자동 로그인이면 localStorage, 아니면 이 탭에서만 쓰는 sessionStorage
  function tok() { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY); }
  function keeps() { return !!localStorage.getItem(KEY); }
  function setTok(v, keep) { (keep ? localStorage : sessionStorage).setItem(KEY, v); (keep ? sessionStorage : localStorage).removeItem(KEY); }
  function dropTok() { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); }
  // 자동 로그인은 1시간마다 코드가 아직 쓸 수 있는지 확인하고, 아니면 1시간 뒤 화면의 학생 정보를 지운다
  function arm() { clearTimeout(timer); timer = setTimeout(function () { if (keeps()) renew(); else showLogin(MSG.TOKEN); }, HOUR); }

  function showLogin(msg, stay) {
    all = []; rows = []; ['tb', 'list', 'peek', 'cardBody', 'chips', 'quick'].forEach(function (id) { $(id).replaceChildren(); }); if ($('card').open) $('card').close();
    if (!stay) dropTok();
    clearTimeout(timer); st = init(); $('q').value = '';
    $('app').hidden = true; $('login').hidden = false; $('loginErr').textContent = msg || ''; $('code').value = ''; $('code').focus();
    warm();
  }
  // 관문이 명단을 미리 읽고 밀린 기록을 적게 한다. 받는 내용은 없다
  var warmAt = 0;
  function warm() { warmAt = Date.now(); call({ action: 'warm' }).catch(function () {}); }
  $('code').addEventListener('input', function () { if (Date.now() - warmAt > 45000) warm(); });
  $('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var b = $('loginBtn'); b.disabled = true; b.textContent = '확인하는 중입니다'; $('loginErr').textContent = '';
    try {
      var d = await call({ action: 'login', code: $('code').value, device: device(), keep: $('keep').checked });
      setTok(d.token, $('keep').checked);
      show(d);
    } catch (x) { $('loginErr').textContent = MSG[x.message] || MSG.NET; }
    b.disabled = false; b.textContent = '들어가기';
  });
  $('logout').addEventListener('click', function () { showLogin(); });
  $('reload').addEventListener('click', function () { load(true); });

  function ready(d) {
    // 기본은 이름 가나다순, 이름이 같으면 분야순. 목록과 표가 모두 이 순서를 따른다
    all = d.students.sort(function (a, b) { return a['성명'].localeCompare(b['성명'], 'ko', { numeric: true }) || FIELDS.indexOf(a['분야']) - FIELDS.indexOf(b['분야']); });
    programs = d.programs;
    all.forEach(function (s) { s._q = squash([s['성명'], s['분야'], s['전공'], s['지역'], s['학교명'], s['보호자 성명'], s['학생 연락처'], s['보호자 연락처'], s['학생번호']].join('\n')); });
  }
  function show(d, quiet) {
    setTok(d.token, keeps());
    ready(d);
    conds = conditions(); $('who').textContent = d.loadedAt + ' 기준';
    $('login').hidden = true; $('code').value = ''; $('app').hidden = false;
    arm();
    draw(); if (!quiet) $('q').focus();
    // 오래된 명단이면 먼저 보여 준 뒤 조용히 새로 받고, 아니면 접속기록만 옮기게 한다
    if (d.old) renew(); else warm();
  }
  async function renew() {
    var token = tok(), before = JSON.stringify(all);
    try {
      var d = await call({ action: 'students', token: token, fresh: true });
      if (tok() !== token) return;   // 그 사이 로그아웃했으면 버린다
      var now = all; ready(d); if (JSON.stringify(all) === before) { all = now; setTok(d.token, keeps()); arm(); $('who').textContent = d.loadedAt + ' 기준'; warm(); } else show(d, true);
    } catch (x) { if (x.message !== 'TOKEN') arm(); else if (tok() === token) showLogin(MSG.TOKEN); }
  }

  async function load(fresh) {
    $('busy').hidden = false;
    // 자동 로그인이면 명단을 기다리는 동안에도 검색어를 미리 칠 수 있게 검색 칸부터 띄운다
    if (!all.length) { $('login').hidden = true; $('app').hidden = false; draw(); $('q').focus(); }
    try {
      var d = await call({ action: 'students', token: tok(), fresh: fresh === true });
      show(d);
    } catch (x) {
      // 연결 문제로는 자동 로그인을 풀지 않는다
      if (x.message === 'TOKEN') showLogin(MSG.TOKEN); else if (!all.length) showLogin(MSG.NET, true); else alert(MSG.NET);
    }
    $('busy').hidden = true;
  }

  /* ===== 검색 ===== */
  function squash(v) { return String(v || '').toLowerCase().replace(/[\s-]/g, ''); }
  // 검색 칸에서 고를 수 있는 조건 — 시트에 있는 값에서 만든다
  function conditions() {
    var out = [];
    function add(k, list) { list.forEach(function (v) { if (v && !has(out, { k: k, v: v })) out.push({ k: k, v: v }); }); }
    add('분야', FIELDS); add('프로그램', programs.map(function (p) { return p.name; })); add('참여 상태', STATUS);
    add('전공', all.map(function (s) { return s['전공']; })); add('지역', all.map(function (s) { return s['지역']; }));
    return out;
  }
  function same(a, b) { return a.k === b.k && a.v === b.v; }
  function has(list, c) { return list.some(function (x) { return same(x, c); }); }
  function without(list, c) { return list.filter(function (x) { return !same(x, c); }); }
  // 조건 이름을 그대로 치면 조건으로 읽는다(「무용 겨울캠프」). 지역은 학교 이름과 겹치므로 글자로 찾는다.
  function parse(q) {
    var w = q.trim().split(/\s+/).filter(Boolean), out = { conds: [], words: [] };
    for (var i = 0; i < w.length;) {
      var hit = null, n = 3;
      for (; n > 0 && !hit; n--) {
        var t = squash(w.slice(i, i + n).join(''));
        hit = i + n <= w.length && conds.filter(function (c) { return c.k !== '지역' && squash(c.v) === t; })[0];
      }
      if (hit) { out.conds.push(hit); i += n + 1; } else out.words.push(w[i++]);
    }
    return out;
  }
  // 이름은 초성(ㄱㅁㅅ)이나 쓰다 만 글자(김미 → 김민)로도 찾는다
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function nameRe(w) {
    return new RegExp(w.split('').map(function (c, i) {
      var n = CHO.indexOf(c), x = c.charCodeAt(0) - 0xAC00;
      if (n >= 0) return '[' + String.fromCharCode(0xAC00 + n * 588) + '-' + String.fromCharCode(0xAC00 + n * 588 + 587) + ']';
      if (i === w.length - 1 && x >= 0 && x < 11172 && x % 28 === 0) return '[' + c + '-' + String.fromCharCode(0xAC00 + x + 27) + ']';
      return c.replace(/[^0-9a-z가-힣ㄱ-ㅣ]/g, '\\$&');
    }).join(''));
  }
  // 분야 · 전공 · 지역 · 상태는 같은 종류끼리 「또는」, 프로그램은 「모두」
  function find(cs, words) {
    function vals(k) { return cs.filter(function (c) { return c.k === k; }).map(function (c) { return c.v; }); }
    var ps = vals('프로그램'), ss = vals('참여 상태');
    var tests = words.map(squash).filter(Boolean).map(function (w) { return { w: w, re: nameRe(w) }; });
    return all.filter(function (s) {
      function ok(p) { return (ss.length ? ss : ['참여', '대상']).indexOf(s[p]) >= 0; }
      return ['분야', '전공', '지역'].every(function (k) { var v = vals(k); return !v.length || v.indexOf(s[k]) >= 0; })
        && (ps.length ? ps.every(ok) : !ss.length || programs.some(function (p) { return ok(p.name); }))
        && tests.every(function (t) { return s._q.indexOf(t.w) >= 0 || t.re.test(squash(s['성명'])); });
    });
  }
  // 글자로 친 조건까지 모두 검색 칸의 조건으로 바꾼 뒤 c를 켜거나 끈다
  function toggle(c) {
    var p = parse(st.q);
    p.conds.forEach(function (x) { if (!has(st.chips, x)) st.chips.push(x); });
    st.q = p.words.join(' ');
    st.chips = has(st.chips, c) ? without(st.chips, c) : without(st.chips, ALL).concat(c);
    if (!st.chips.some(function (x) { return x.k === '프로그램'; }) && c.k === '프로그램') st.chips = st.chips.filter(function (x) { return x.k !== '참여 상태'; });
    refresh();
  }
  // 치고 있는 마지막 낱말로 고를 만한 조건
  function suggest() {
    var m = /(\S+)$/.exec(st.q); if (!m) return [];
    var w = squash(m[1]), p = parse(st.q.slice(0, m.index)), now = st.chips.concat(p.conds);
    if (!w) return [];
    return conds.filter(function (c) { return squash(c.v).indexOf(w) >= 0 && !has(now, c); })
      .map(function (c) { return { c: c, n: find(now.concat(c), p.words).length, i: squash(c.v).indexOf(w) }; })
      .filter(function (x) { return x.n; }).sort(function (a, b) { return a.i - b.i; }).slice(0, 5);
  }
  function choose(c) { st.q = st.q.replace(/\S+$/, ''); toggle(c); }
  function refresh() { $('q').value = st.q; draw(); $('q').focus(); }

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
  function badge(v) { var i = STATUS.indexOf(v); return v ? el('span', { class: 'st s' + (i + 1) }, [icon(v), v]) : ''; }
  function cell(s, h) {
    if (h === '성명') return el('td', {}, el('button', { type: 'button', class: 'nm', on: function () { card(s); } }, s[h]));
    if (programs.some(function (p) { return p.name === h; })) return el('td', {}, badge(s[h]));
    if (h === '분야') return el('td', {}, el('span', { class: 'fd' }, [icon(s[h]), s[h] || '']));
    if (h === '생년월일') return el('td', {}, birth(s[h]));
    if (h === '보호자 성명') return el('td', {}, guardian(s));
    return el('td', { class: h === '주소' ? 'wide' : null }, s[h] || '');
  }

  /* ===== 화면 ===== */
  function quick(cs, words) {
    function group(name, k, list, skip) {
      var base = cs.filter(function (c) { return c.k !== skip; });
      var kids = list.map(function (v) { return { k: k, v: v }; }).map(function (c) {
        var on = has(cs, c), n = find(on ? base.concat(has(base, c) ? [] : c) : base.concat(c), words).length;
        return on || n ? el('button', { type: 'button', 'aria-pressed': String(on), on: function () { toggle(c); } }, [icon(c.v), c.v, el('b', {}, String(n))]) : '';
      }).filter(Boolean);
      return kids.length ? el('div', { role: 'group', 'aria-label': name }, [el('span', {}, name)].concat(kids)) : '';
    }
    if (!all.length) return [];
    var prog = cs.some(function (c) { return c.k === '프로그램' || c.k === '참여 상태'; });
    var home = $('app').classList.contains('home');
    return [group('분야', '분야', FIELDS, '분야'), group('프로그램', '프로그램', programs.map(function (p) { return p.name; })),
      prog ? group('참여 상태', '참여 상태', STATUS, '참여 상태') : '',
      home ? el('div', {}, el('button', { type: 'button', on: function () { toggle(ALL); } }, [icon('전체'), '전체 보기', el('b', {}, String(all.length))])) : ''].filter(Boolean);
  }
  function mark(v, words) {
    for (var i = 0; i < words.length; i++) {
      var m = nameRe(squash(words[i])).exec(v);
      if (m && m[0]) return [v.slice(0, m.index), el('mark', {}, m[0]), v.slice(m.index + m[0].length)];
    }
    return v;
  }
  function draw() {
    var p = parse(st.q), cs = st.chips.concat(p.conds.filter(function (c) { return !has(st.chips, c); }));
    var home = !all.length || (!cs.length && !p.words.length), table = st.view === 'table';
    $('app').className = home ? 'home' : table ? 'table' : '';
    $('chips').replaceChildren.apply($('chips'), st.chips.map(function (c) {
      return el('button', { type: 'button', 'aria-label': c.k + ' ' + c.v + ' 조건 빼기', on: function () { st.chips = without(st.chips, c); refresh(); } }, [icon(c.v), c.v]);
    }));
    $('q').placeholder = st.chips.length ? '더 좁히기' : innerWidth < 760 ? '이름, 학교, 분야' : '이름, 학교, 분야, 프로그램을 입력해 주십시오';
    $('clear').hidden = !st.chips.length && !st.q;
    $('quick').replaceChildren.apply($('quick'), quick(cs, p.words));
    $('panel').hidden = home; $('q').setAttribute('aria-expanded', String(!home && !table));
    $('hint').textContent = home ? '「무용 겨울캠프」처럼 이어서 치거나, 「ㄱㅁㅅ」처럼 초성만 쳐도 찾습니다.' : table ? '' : '↑ ↓ 이동    Enter 고르기    Esc 지우기';
    rows = []; at = -1;
    if (home) { ['tb', 'list', 'peek'].forEach(function (id) { $(id).replaceChildren(); }); return; }

    var list = find(cs, p.words), first = p.words.map(function (w) { return nameRe(squash(w)); });
    function rank(s) { var b = 2; first.forEach(function (re) { var i = squash(s['성명']).search(re); if (i >= 0) b = Math.min(b, i ? 1 : 0); }); return b; }
    list = list.map(function (s) { return { s: s, r: rank(s) }; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.s; });
    var tips = table ? [] : suggest().filter(function (x) { return !has(cs, x.c); });   // 이미 걸린 조건은 다시 권하지 않는다
    $('count').textContent = '학생 ' + list.length + '명';
    $('vList').setAttribute('aria-pressed', String(!table)); $('vTable').setAttribute('aria-pressed', String(table));
    $('fullBox').hidden = !table || !list.length;
    $('empty').hidden = !!(list.length || tips.length);
    $('split').hidden = table || !(list.length || tips.length); $('scroll').hidden = !table || !list.length;
    if (table) { $('list').replaceChildren(); $('peek').replaceChildren(); return drawTable(list); }
    $('tb').replaceChildren();

    var nodes = [];
    function row(x, kids) {
      var i = rows.length;
      x.el = el('div', { role: 'option', id: 'o' + i, class: 'opt', 'aria-selected': 'false', on: function () { move(i); act(x, true); } }, kids);
      rows.push(x); nodes.push(x.el);
    }
    if (tips.length) nodes.push(el('h2', { role: 'presentation' }, '조건으로 좁히기'));
    tips.forEach(function (t) { row({ c: t.c, n: t.n }, [icon(t.c.v) || icon(t.c.k) || el('s'), el('strong', {}, t.c.v), el('span', {}, t.c.k), el('i', {}, t.n + '명')]); });
    if (list.length) nodes.push(el('h2', { role: 'presentation' }, '학생'));
    list.forEach(function (s) {
      row({ s: s }, [icon(s['분야']) || el('s'), el('strong', {}, mark(s['성명'], p.words)), el('span', {}, [s['분야'], s['전공'], s['학교명']].filter(Boolean).join(' · ')), el('i', {}, s['학년'] ? s['학년'] + '학년' : '')]);
    });
    $('list').replaceChildren.apply($('list'), nodes); $('list').scrollTop = 0;
    // 이름이 맞는 학생이 있으면 그 학생을, 아니면 맨 위 조건을 먼저 고른다
    move(tips.length && list.length && (!p.words.length || rank(list[0]) < 2) && !p.conds.length ? tips.length : 0);
    $('list').scrollTop = 0;
  }
  function move(i) {
    if (!rows[i]) return;
    if (rows[at]) rows[at].el.setAttribute('aria-selected', 'false');
    at = i; var x = rows[i];
    x.el.setAttribute('aria-selected', 'true'); x.el.scrollIntoView({ block: 'nearest' });
    $('q').setAttribute('aria-activedescendant', x.el.id);
    $('peek').replaceChildren.apply($('peek'), x.s ? info(x.s) : [el('p', { class: 'lead' }, x.c.k), el('p', { class: 'name' }, x.c.v), el('p', { class: 'big' }, x.n + '명'), el('p', { class: 'lead' }, 'Enter를 누르면 이 조건의 학생만 봅니다.')]);
    $('peek').scrollTop = 0;
  }
  // 학생을 누르면 넓은 화면은 오른쪽에 바로 나오므로, 좁은 화면과 Enter에서만 창을 연다
  function act(x, click) { if (x.c) choose(x.c); else if (!click || innerWidth <= 760) card(x.s); }

  function drawTable(list) {
    if (st.sort) list.sort(function (a, b) { return st.dir * String(a[st.sort] || '').localeCompare(String(b[st.sort] || ''), 'ko', { numeric: true }); });
    var cols = columns();
    $('th').replaceChildren(el('tr', {}, cols.map(function (h) {
      return el('th', { scope: 'col', 'aria-sort': st.sort === h ? (st.dir > 0 ? 'ascending' : 'descending') : null },
        el('button', { type: 'button', on: function () { st.dir = st.sort === h ? -st.dir : 1; st.sort = h; draw(); } }, h));
    })));
    $('tb').replaceChildren.apply($('tb'), list.map(function (s) { return el('tr', {}, cols.map(function (h) { return cell(s, h); })); }));
  }

  /* ===== 학생 한 명 ===== */
  function link(kind, v) { return v ? el('a', { href: kind + v.replace(/\s/g, '') }, v) : ''; }
  function part(title, rows) {
    return [el('h3', {}, title), el('dl', {}, rows.reduce(function (a, r) { return a.concat(el('dt', {}, [icon(r[0].replace(/^학생 (?=연락처|이메일)/, '')), r[0]]), el('dd', {}, r[1] || '-')); }, []))];
  }
  function info(s) {
    var known = ['학생번호', '분야', '전공', '성명', '성별', '생년월일', '학교급', '학교명', '학년', '지역', '학생 연락처', '학생 이메일',
      '보호자 성명', '관계', '보호자 연락처', '보호자 이메일', '주소', '_q'];
    programs.forEach(function (p) { known.push(p.name, p.name + ' 상세'); });
    var rest = Object.keys(s).filter(function (k) { return known.indexOf(k) < 0 && s[k]; });
    return [el('div', { class: 'info' }, [el('h2', { class: 'name' }, s['성명']), el('p', { class: 'lead fd' }, [icon(s['분야']), s['분야'] + ' · ' + s['전공']]),
      el('ul', { class: 'progs' }, programs.filter(function (p) { return s[p.name]; }).map(function (p) { return el('li', {}, [icon(p.name), p.name + ' ', badge(s[p.name])]); }))].concat(
      part('인적 사항', [['생년월일', birth(s['생년월일'])], ['성별', s['성별']],
        ['학교 · 학년', [s['학교명'], s['학년'] && s['학년'] + '학년'].filter(Boolean).join(' ')], ['학생 연락처', link('tel:', s['학생 연락처'])],
        ['학생 이메일', link('mailto:', s['학생 이메일'])], ['주소', s['주소']], ['학생번호', s['학생번호']]]),
      part('보호자', [['성명', guardian(s)], ['연락처', link('tel:', s['보호자 연락처'])], ['이메일', link('mailto:', s['보호자 이메일'])]]),
      part('프로그램 참여', programs.map(function (p) {
        var d = s[p.name + ' 상세'];
        return [p.name, s[p.name] ? el('span', {}, [badge(s[p.name]), d ? '\n' + d : '']) : '해당 없음'];
      })),
      rest.length ? part('참고', rest.map(function (k) { return [k, s[k]]; })) : []))];
  }
  function card(s) {
    $('cardBody').replaceChildren.apply($('cardBody'), info(s));
    $('card').showModal(); $('card').scrollTop = 0;
  }
  $('card').addEventListener('click', function (e) { if (e.target === $('card')) $('card').close(); });

  $('cardClose').addEventListener('click', function () { $('card').close(); });

  $('q').addEventListener('input', function () { st.q = this.value; draw(); });
  $('q').addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;   // 한글을 조합하는 중의 키는 입력기가 쓴다
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (rows.length) { e.preventDefault(); move(Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))); } }
    else if (e.key === 'Enter') { e.preventDefault(); if (rows[at]) act(rows[at]); }
    else if (e.key === 'Escape') { e.preventDefault(); if (st.q) st.q = ''; else st.chips = []; refresh(); }
    else if (e.key === 'Backspace' && !this.value && st.chips.length) { st.chips.pop(); refresh(); }
  });
  // 어디서든 Ctrl+K 또는 / 로 검색 칸으로
  document.addEventListener('keydown', function (e) {
    if ($('app').hidden || $('card').open) return;
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && e.target !== $('q'))) { e.preventDefault(); $('q').focus(); $('q').select(); }
  });
  $('bar').addEventListener('click', function (e) { if (e.target === this) $('q').focus(); });
  $('clear').addEventListener('click', function () { st.q = ''; st.chips = []; refresh(); });
  $('vList').addEventListener('click', function () { st.view = 'list'; draw(); });
  $('vTable').addEventListener('click', function () { st.view = 'table'; draw(); });
  $('full').addEventListener('change', draw);

  // 다른 탭에서 로그아웃하면 이 탭도 함께 닫는다
  window.addEventListener('storage', function (e) { if (e.key === KEY && !e.newValue && !tok()) showLogin(); });

  if (tok()) load(); else showLogin();
})();
