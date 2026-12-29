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
    INVALID: '시트에 넣을 수 없는 값이 있습니다.',
    NOT_FOUND: '시트에서 이 학생을 찾지 못했습니다. 학생번호가 바뀌었거나 겹치는지 확인해 주십시오.',
    BUSY: '다른 저장이 진행 중입니다. 잠시 뒤 다시 저장해 주십시오.',
    SERVER_ERROR: '시트에 저장하지 못했습니다. 잠시 뒤 다시 저장해 주십시오.',
    NET: '연결하지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'
  };
  var ALL = { k: '전체', v: '전체 학생' };
  var all = [], programs = [], conds = [], st = init(), rows = [], shown = [], at = -1, timer, saves = 0;   // shown: 지금 화면에 나온 학생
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
    '수정': 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5', '새로 고침': 'M20 12a8 8 0 1 1-2.3-5.7L20.5 9M20.5 4v5h-5', '로그아웃': 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4', '닫기': 'M5.5 5.5l13 13M18.5 5.5l-13 13',
    '내려받기': 'M12 3.5v12M7 11l5 5 5-5M4 20.5h16',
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
    if (!r.ok) { var x = new Error(r.error); x.data = r.data; throw x; }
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
    all = []; rows = []; shown = []; ['tb', 'list', 'peek', 'cardBody', 'chips', 'quick'].forEach(function (id) { $(id).replaceChildren(); }); if ($('card').open) $('card').close();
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
  // 새로 받은 명단이 화면과 같으면 보던 자리를 그대로 두고 시각만 바꾼다
  function take(d) {
    var now = all, before = JSON.stringify(all);
    ready(d);
    if (JSON.stringify(all) !== before) return show(d, true);
    all = now; setTok(d.token, keeps()); arm(); $('who').textContent = d.loadedAt + ' 기준'; warm();
  }
  async function renew() {
    var token = tok(), n = saves;
    try {
      var d = await call({ action: 'students', token: token, fresh: true });
      if (saves !== n) return renew();   // 읽는 사이에 저장했으면 옛 명단이므로 다시 읽는다
      if (tok() !== token) return;   // 그 사이 로그아웃했으면 버린다
      take(d);
    } catch (x) { if (x.message !== 'TOKEN') arm(); else if (tok() === token) showLogin(MSG.TOKEN); }
  }

  async function load(fresh) {
    var n = saves;
    $('busy').hidden = false;
    // 자동 로그인이면 명단을 기다리는 동안에도 검색어를 미리 칠 수 있게 검색 칸부터 띄운다
    if (!all.length) { $('login').hidden = true; $('app').hidden = false; draw(); $('q').focus(); }
    try {
      var d = await call({ action: 'students', token: tok(), fresh: fresh === true });
      if (saves !== n) return load(true);
      show(d);
    } catch (x) {
      // 연결 문제로는 자동 로그인을 풀지 않는다
      if (x.message === 'TOKEN') showLogin(MSG.TOKEN); else if (!all.length) showLogin(MSG.NET, true); else toast(MSG.NET);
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
    rows = []; at = -1; setShown(all);
    if (home) { ['tb', 'list', 'peek'].forEach(function (id) { $(id).replaceChildren(); }); return; }

    var list = find(cs, p.words), first = p.words.map(function (w) { return nameRe(squash(w)); });
    function rank(s) { var b = 2; first.forEach(function (re) { var i = squash(s['성명']).search(re); if (i >= 0) b = Math.min(b, i ? 1 : 0); }); return b; }
    list = list.map(function (s) { return { s: s, r: rank(s) }; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.s; });
    var tips = table ? [] : suggest().filter(function (x) { return !has(cs, x.c); });   // 이미 걸린 조건은 다시 권하지 않는다
    setShown(list);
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
    $('peek').replaceChildren.apply($('peek'), x.s ? info(x.s, false) : [el('p', { class: 'lead' }, x.c.k), el('p', { class: 'name' }, x.c.v), el('p', { class: 'big' }, x.n + '명'), el('p', { class: 'lead' }, 'Enter를 누르면 이 조건의 학생만 봅니다.')]);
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

  /* ===== 엑셀 파일로 받기 =====
     시트를 새로 읽은 뒤, 지금 화면에 나온 학생을 보이는 순서대로 「학생」 탭의 모든 열과 함께 담는다. 파일은 이 브라우저 안에서 만든다. */
  var getting = false;
  // 오른쪽 위 단추 하나로, 첫 화면에서는 전체를 · 결과 화면에서는 지금 보이는 학생을 받는다
  function setShown(list) { shown = list; $('down').hidden = !list.length; $('down').title = (list === all ? '전체 학생 ' : '지금 보이는 학생 ') + list.length + '명을 엑셀 파일로 받기'; }
  async function download() {
    if (getting) return;
    var token = tok(), n, d;
    getting = true; $('down').disabled = true; $('busy').hidden = false;
    try {
      do { n = saves; d = await call({ action: 'students', token: token, fresh: true }); } while (saves !== n);
      if (tok() === token) {   // 그 사이 로그아웃했으면 만들지 않는다
        take(d);
        if (shown.length) {
          var p = parse(st.q), names = st.chips.concat(p.conds).filter(function (c) { return !same(c, ALL); }).map(function (c) { return c.v; }).concat(p.words);
          var heads = Object.keys(shown[0]).filter(function (h) { return h !== '_q'; });
          var url = URL.createObjectURL(xlsx(heads, shown.map(function (s) { return heads.map(function (h) { return s[h]; }); })));
          el('a', { href: url, download: ['K예술영재 학생 명단'].concat(names.length ? names : '전체', shown.length + '명', d.loadedAt.slice(0, 10)).join('_').replace(/[\\/:*?"<>|\s]+/g, ' ') + '.xlsx' }).click();
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
          toast('학생 ' + shown.length + '명의 명단을 받았습니다. 개인정보가 들어 있으니 보관과 전달에 주의해 주십시오.');
        } else toast('지금 조건에 맞는 학생이 없어 파일을 만들지 않았습니다.');
      }
    } catch (x) {
      if (x.message !== 'TOKEN') toast('명단 파일을 만들지 못했습니다. 잠시 뒤 다시 시도해 주십시오.'); else if (tok() === token) showLogin(MSG.TOKEN);
    }
    getting = false; $('down').disabled = false; $('busy').hidden = true;
  }
  // 모든 칸을 글자로 넣는다 — 전화번호 앞자리 0이 남고, 「=」로 시작하는 값도 수식이 되지 않는다
  function xlsx(heads, list) {
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    function esc(v) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function col(i) { return (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26); }
    function line(v, r, s) { return '<row r="' + r + '"' + (r === 1 ? ' ht="26" customHeight="1"' : ' ht="18" customHeight="1"') + '>' + v.map(function (x, i) { var a = ' r="' + col(i) + r + '" s="' + s + '"'; return x ? '<c' + a + ' t="inlineStr"><is><t xml:space="preserve">' + esc(x) + '</t></is></c>' : '<c' + a + '/>'; }).join('') + '</row>'; }
    // 한글은 두 칸으로 세어 열 너비를 맞춘다
    function wide(v) { return Math.max.apply(null, String(v || '').split('\n').map(function (t) { return t.length + (t.match(/[^\x00-\xff]/g) || []).length; })); }
    var area = 'A1:' + col(heads.length - 1) + (list.length + 1), fix = heads.indexOf('성명') + 1, cell = (fix ? col(fix) : 'A') + '2';
    var sheet = X + '<worksheet xmlns="' + M + '"><sheetViews><sheetView workbookViewId="0"><pane' + (fix ? ' xSplit="' + fix + '"' : '') + ' ySplit="1" topLeftCell="' + cell + '" activePane="' + (fix ? 'bottomRight' : 'bottomLeft') + '" state="frozen"/></sheetView></sheetViews><cols>'
      + heads.map(function (h, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(48, Math.max(wide(h) + 5, list.reduce(function (m, r) { return Math.max(m, wide(r[i])); }, 0) + 2)) + '" customWidth="1"/>'; }).join('')
      + '</cols><sheetData>' + line(heads, 1, 1) + list.map(function (r, i) { return line(r, i + 2, 2); }).join('') + '</sheetData><autoFilter ref="' + area + '"/><ignoredErrors><ignoredError sqref="' + area + '" numberStoredAsText="1"/></ignoredErrors></worksheet>';
    var side = '<left/><right/><top/><bottom style="thin"><color rgb="FFE4E0E5"/></bottom><diagonal/>';
    var styles = X + '<styleSheet xmlns="' + M + '"><fonts count="2"><font><sz val="10"/><color rgb="FF1E1A20"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font></fonts>'
      + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F4A5C"/><bgColor indexed="64"/></patternFill></fill></fills>'
      + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + side + '</border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    return zip([
      ['[Content_Types].xml', X + '<Types xmlns="' + P + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + [['workbook', 'sheet.main'], ['worksheets/sheet1', 'worksheet'], ['styles', 'styles']].map(function (x) { return '<Override PartName="/xl/' + x[0] + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.' + x[1] + '+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + O + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="' + M + '" xmlns:r="' + O + '"><sheets><sheet name="학생" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + O + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + O + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles], ['xl/worksheets/sheet1.xml', sheet]
    ]);
  }
  // 엑셀 파일은 XML을 묶은 zip이다. 외부 라이브러리 없이 압축하지 않고 묶는다
  function zip(files) {
    var enc = new TextEncoder(), out = [], dir = [], pos = 0, table = [], now = new Date();
    var date = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate(), time = now.getHours() << 11 | now.getMinutes() << 5;
    for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; table[i] = c >>> 0; }
    function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    // [바이트 수, 값] 목록을 작은 자리부터 적는다
    function bytes(list) { var a = []; list.forEach(function (x) { for (var i = 0; i < x[0]; i++) a.push(Math.floor(x[1] / Math.pow(256, i)) & 255); }); return new Uint8Array(a); }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), same = [[2, 20], [2, 0], [2, 0], [2, time], [2, date], [4, crc(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]];
      out.push(bytes([[4, 0x04034B50]].concat(same)), name, data);
      dir.push(bytes([[4, 0x02014B50], [2, 20]].concat(same, [[2, 0], [2, 0], [2, 0], [4, 0], [4, pos]])), name);
      pos += 30 + name.length + data.length;
    });
    var size = dir.reduce(function (a, x) { return a + x.length; }, 0);
    return new Blob(out.concat(dir, bytes([[4, 0x06054B50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, pos], [2, 0]])), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ===== 학생 한 명 ===== */
  function link(kind, v) { return v ? el('a', { href: kind + v.replace(/\s/g, '') }, v) : ''; }
  function part(title, rows) {
    return [el('h3', {}, title), el('dl', {}, rows.reduce(function (a, r) { return a.concat(el('dt', {}, [icon(r[0].replace(/^학생 (?=연락처|이메일)/, '')), r[0]]), el('dd', {}, r[1] || '-')); }, []))];
  }
  function info(s, inCard) {
    var known = ['학생번호', '분야', '전공', '성명', '성별', '생년월일', '학교급', '학교명', '학년', '지역', '학생 연락처', '학생 이메일',
      '보호자 성명', '관계', '보호자 연락처', '보호자 이메일', '주소', '_q'];
    programs.forEach(function (p) { known.push(p.name, p.name + ' 상세'); });
    var rest = Object.keys(s).filter(function (k) { return known.indexOf(k) < 0 && s[k]; });
    return [el('div', { class: 'info' }, [el('div', { class: 'hd' }, [el('h2', { class: 'name' }, s['성명']), s['학생번호'] ? el('button', { type: 'button', class: 'mod', 'aria-label': s['성명'] + ' 정보 수정', on: function () { edit(s, inCard); } }, [icon('수정'), '수정']) : '']), el('p', { class: 'lead fd' }, [icon(s['분야']), s['분야'] + ' · ' + s['전공']]),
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
    form = null;
    $('cardBody').replaceChildren.apply($('cardBody'), info(s, true));
    if (!$('card').open) $('card').showModal(); $('card').scrollTop = 0;
  }

  /* ===== 고치기 — 바뀐 항목만 관문에 보내고, 시트에 들어간 값을 받아 화면을 바꾼다 ===== */
  var form = null;   // 열려 있는 수정 창 { dirty(), busy }
  var LONG = /상세$|^지원 작품|^확인 사항$|^메모$|^주소$/;
  function control(h, v) {
    var n, opts = h === '분야' ? FIELDS : programs.some(function (p) { return p.name === h; }) ? [''].concat(STATUS) : h === '성별' ? ['', '남', '여'] : null;
    if (opts) {
      if (opts.indexOf(v) < 0) opts = opts.concat(v);
      n = el('select', {}, opts.map(function (o) { return el('option', { value: o }, o || '해당 없음'); }));
      if (h === '성별') n.options[0].textContent = '-';
    } else if (LONG.test(h) || /\n/.test(v)) n = el('textarea', { rows: '2' });
    else n = el('input', { type: h === '생년월일' && (!v || /^\d{4}-\d\d-\d\d$/.test(v)) ? 'date' : /연락처$/.test(h) ? 'tel' : /이메일$/.test(h) ? 'email' : 'text', autocomplete: 'off', spellcheck: 'false', max: h === '생년월일' ? '2099-12-31' : null });
    n.setAttribute('maxlength', '2000'); n.value = v;
    return n;
  }
  function edit(s, inCard) {
    var items = [], used = ['학생번호', '_q'], me = form = { dirty: function () { return changed().length > 0; }, busy: false };
    function changed() { return items.filter(function (x) { return x.n.value.trim() !== x.init.trim(); }); }
    function sect(title, hs) {
      hs = hs.filter(function (h) { return h in s && used.indexOf(h) < 0; }); if (!hs.length) return [];
      return [el('h3', {}, title)].concat(hs.map(function (h) {
        var n = control(h, s[h]); used.push(h); items.push({ h: h, n: n, base: s[h], init: n.value });
        return el('label', {}, [el('span', {}, h), n]);
      }));
    }
    var err = el('p', { class: 'err', role: 'alert' }), ok = el('button', { type: 'submit', class: 'go' }, '저장'), no = el('button', { type: 'button', class: 'no', on: function () { if (leave()) back(); } }, '취소');
    var body = sect('인적 사항', ['성명', '분야', '전공', '성별', '생년월일', '학교급', '학교명', '학년', '지역', '학생 연락처', '학생 이메일', '주소'])
      .concat(sect('보호자', ['보호자 성명', '관계', '보호자 연락처', '보호자 이메일']),
        sect('프로그램 참여', programs.reduce(function (a, p) { return a.concat(p.name, p.name + ' 상세'); }, [])), sect('참고', Object.keys(s)));
    var f = el('form', { class: 'ed', novalidate: '', autocomplete: 'off' }, [el('h2', { class: 'name' }, s['성명'] + ' 정보 수정'), el('p', { class: 'lead' }, '학생번호 ' + s['학생번호'])].concat(body, el('div', { class: 'act' }, [err, no, ok])));
    function paint() {
      items.forEach(function (x) { x.n.classList.toggle('ch', x.n.value.trim() !== x.init.trim()); });
      var c = changed().length; ok.disabled = me.busy || !c; ok.textContent = me.busy ? '저장하는 중입니다' : c ? c + '개 항목 저장' : '저장';
    }
    function back() { form = null; if (inCard) card(s); else $('card').close(); }
    f.addEventListener('input', function () { err.textContent = ''; paint(); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); });   // 글자를 확정하다가 저장되지 않게
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var list = changed(); if (me.busy || !list.length) return;
      var bad = list.filter(function (x) { return !x.n.checkValidity() || x.n.value.trim().charAt(0) === '=' || (x.h === '성명' && !x.n.value.trim()); })[0];
      if (bad) { err.textContent = bad.h + ' 항목을 다시 확인해 주십시오.'; bad.n.focus(); return; }
      var before = {}, after = {}; list.forEach(function (x) { before[x.h] = x.base; after[x.h] = x.n.value.trim(); });
      me.busy = true; no.disabled = true; items.forEach(function (x) { x.n.disabled = true; }); err.textContent = ''; paint();
      var d = null, fail = null;
      try { d = await call({ action: 'save', token: tok(), id: s['학생번호'], before: before, after: after }); } catch (x) { fail = x; }
      me.busy = false; no.disabled = false; items.forEach(function (x) { x.n.disabled = false; });
      if (d) {
        if (!tok()) return;   // 그 사이 로그아웃했으면 화면에 되살리지 않는다
        setTok(d.token, keeps()); arm(); applied(d.student); if (form !== me) return;
        s = all.filter(function (x) { return x['학생번호'] === s['학생번호']; })[0];
        var msg = s['성명'] + ' 학생의 정보를 시트에 저장했습니다.';
        back(); toast(msg); warm();
        return;
      }
      if (fail.message === 'CONFLICT') {
        // 고치지 않은 칸은 시트의 지금 값으로 맞추고, 고친 칸은 적은 내용을 그대로 둔다
        var now = fail.data.student;
        err.textContent = '그 사이 시트에서 바뀐 항목이 있어 저장하지 않았습니다. ' + fail.data.fields.map(function (h) { return h + '의 지금 값은 「' + (now[h] || '빈칸') + '」'; }).join(', ') + '입니다. 적은 내용으로 바꾸려면 다시 저장해 주십시오.';
        items.forEach(function (x) {
          var mine = x.n.value, keep = list.indexOf(x) >= 0; x.base = now[x.h] || '';
          if (x.n.tagName === 'SELECT' && ![].some.call(x.n.options, function (o) { return o.value === x.base; })) x.n.append(el('option', { value: x.base }, x.base));
          x.n.value = x.base; x.init = x.n.value; if (keep) x.n.value = mine;
        });
        applied(now); s = all.filter(function (x) { return x['학생번호'] === s['학생번호']; })[0] || s;
      } else if (fail.message === 'TOKEN') err.textContent = '접속 시간이 지나 저장하지 못했습니다. 적은 내용을 따로 옮겨 둔 뒤 다시 로그인해 주십시오.';
      else if (fail.message === 'NET') err.textContent = '연결이 끊겨 저장됐는지 확인하지 못했습니다. 다시 저장을 눌러 주십시오. 두 번 저장되지는 않습니다.';
      else err.textContent = (MSG[fail.message] || MSG.SERVER_ERROR) + (fail.data && fail.data.field ? ' (' + fail.data.field + ')' : '');
      paint();
    });
    $('toast').hidden = true;   // 앞선 저장 알림이 저장 단추를 가리지 않게
    paint(); $('cardBody').replaceChildren(f);
    if (!$('card').open) $('card').showModal(); $('card').scrollTop = 0; items[0].n.focus();
  }
  // 저장된 학생 한 명만 명단에서 바꾸고, 보던 학생을 다시 고른다
  function applied(n) {
    saves++;
    ready({ programs: programs, students: all.map(function (x) { return x['학생번호'] === n['학생번호'] ? n : x; }) });
    conds = conditions(); draw();
    rows.forEach(function (x, i) { if (x.s === n) move(i); });
  }
  var toastTimer;
  function toast(msg) {
    var t = $('toast'); ($('card').open ? $('card') : document.body).append(t);   // 열린 창보다 위에 보이게
    t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
  }
  // 저장하지 않은 내용이 있으면 닫기 전에 묻는다
  // 운영 Hub 안에 띄웠을 때는 브라우저가 확인 창을 막을 수 있어, 한 번 더 누르면 닫는 방식으로 묻는다
  var framed = window.top !== window, askedAt = 0;
  function sure() {
    if (!framed) return confirm('저장하지 않은 내용이 있습니다. 저장하지 않고 닫으시겠습니까?');
    if (Date.now() - askedAt < 3500) { askedAt = 0; return true; }
    askedAt = Date.now(); toast('저장하지 않은 내용이 있습니다. 한 번 더 누르면 저장하지 않고 닫습니다.'); return false;
  }
  function leave() { return !form || (!form.busy && (!form.dirty() || sure())); }
  function shut() { if (leave()) { form = null; $('card').close(); } }
  $('card').addEventListener('click', function (e) { if (e.target === $('card') && !form) $('card').close(); });
  $('card').addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
  $('card').addEventListener('close', function () { form = null; });
  window.addEventListener('beforeunload', function (e) { if (form && (form.busy || form.dirty())) e.preventDefault(); });

  $('cardClose').addEventListener('click', shut);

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
  // 로고: 검색어 · 조건 · 보기 방식을 모두 처음으로
  $('home').addEventListener('click', function () { st = init(); refresh(); });
  $('vList').addEventListener('click', function () { st.view = 'list'; draw(); });
  $('vTable').addEventListener('click', function () { st.view = 'table'; draw(); });
  $('full').addEventListener('change', draw);
  $('down').addEventListener('click', download);

  // 다른 탭에서 로그아웃하면 이 탭도 함께 닫는다
  window.addEventListener('storage', function (e) { if (e.key === KEY && !e.newValue && !tok()) showLogin(); });

  // 운영 Hub에서 로그아웃하면 ?out=1로 열린다. 이 기기의 로그인 표시만 지운다
  if (/[?&]out=1/.test(location.search)) dropTok();
  if (tok()) load(); else showLogin();
})();
