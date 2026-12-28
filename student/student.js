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
  function badge(v) { var i = STATUS.indexOf(v); return v ? el('span', { class: 'st s' + (i + 1) }, v) : ''; }
  function cell(s, h) {
    if (h === '성명') return el('td', {}, el('button', { type: 'button', class: 'nm', on: function () { card(s); } }, s[h]));
    if (programs.some(function (p) { return p.name === h; })) return el('td', {}, badge(s[h]));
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
        return on || n ? el('button', { type: 'button', 'aria-pressed': String(on), on: function () { toggle(c); } }, [c.v, el('b', {}, String(n))]) : '';
      }).filter(Boolean);
      return kids.length ? el('div', { role: 'group', 'aria-label': name }, [el('span', {}, name)].concat(kids)) : '';
    }
    if (!all.length) return [];
    var prog = cs.some(function (c) { return c.k === '프로그램' || c.k === '참여 상태'; });
    var home = $('app').classList.contains('home');
    return [group('분야', '분야', FIELDS, '분야'), group('프로그램', '프로그램', programs.map(function (p) { return p.name; })),
      prog ? group('참여 상태', '참여 상태', STATUS, '참여 상태') : '',
      home ? el('div', {}, el('button', { type: 'button', on: function () { toggle(ALL); } }, ['전체 보기', el('b', {}, String(all.length))])) : ''].filter(Boolean);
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
      return el('button', { type: 'button', 'aria-label': c.k + ' ' + c.v + ' 조건 빼기', on: function () { st.chips = without(st.chips, c); refresh(); } }, c.v);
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
    tips.forEach(function (t) { row({ c: t.c, n: t.n }, [el('strong', {}, t.c.v), el('span', {}, t.c.k), el('i', {}, t.n + '명')]); });
    if (list.length) nodes.push(el('h2', { role: 'presentation' }, '학생'));
    list.forEach(function (s) {
      row({ s: s }, [el('strong', {}, mark(s['성명'], p.words)), el('span', {}, [s['분야'], s['전공'], s['학교명']].filter(Boolean).join(' · ')), el('i', {}, s['학년'] ? s['학년'] + '학년' : '')]);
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
    return [el('h3', {}, title), el('dl', {}, rows.reduce(function (a, r) { return a.concat(el('dt', {}, r[0]), el('dd', {}, r[1] || '-')); }, []))];
  }
  function info(s) {
    var known = ['학생번호', '분야', '전공', '성명', '성별', '생년월일', '학교급', '학교명', '학년', '지역', '학생 연락처', '학생 이메일',
      '보호자 성명', '관계', '보호자 연락처', '보호자 이메일', '주소', '_q'];
    programs.forEach(function (p) { known.push(p.name, p.name + ' 상세'); });
    var rest = Object.keys(s).filter(function (k) { return known.indexOf(k) < 0 && s[k]; });
    return [el('div', { class: 'info' }, [el('h2', { class: 'name' }, s['성명']), el('p', { class: 'lead' }, s['분야'] + ' · ' + s['전공']),
      el('ul', { class: 'progs' }, programs.filter(function (p) { return s[p.name]; }).map(function (p) { return el('li', {}, [p.name + ' ', badge(s[p.name])]); }))].concat(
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
