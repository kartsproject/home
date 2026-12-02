/* ============================================================
   2026 K예술영재 프로젝트 — home.js
   한 페이지 메인(main.html, WBS 25) 전용
     · 지금 보는 영역 표시 — 머리 메뉴(li.on) · 오른쪽 영역 점(.op-dots)
     · 모집 및 선발 연도 선택 상자
     · 홍보영상(유튜브) — VIDEO_ID가 비어 있으면 「영상 준비 중」
     · 소식 카드(공지사항 · 언론홍보 최신 글) — 운영진이 쓴 글은 textContent로만 넣는다 (CLAUDE.md 보안 5)
     · 함께하는 기관 로고 흐름
   ============================================================ */
(function(){
  /* 홍보영상 — 유튜브 영상 주소의 v= 뒤 11글자(예: https://www.youtube.com/watch?v=AbCdEfGhIjK → 'AbCdEfGhIjK').
     비어 있으면 「영상 준비 중」과 유튜브 채널 링크를 보인다 (2026-12-02 사용자 — https://youtu.be/nxjei3R0tZk) */
  var VIDEO_ID = 'nxjei3R0tZk';

  var hd = document.getElementById('header');
  function hdH(){ return hd ? hd.offsetHeight : 72; }
  function el(tag, cls, text){
    var e = document.createElement(tag);
    if(cls) e.className = cls;
    if(text != null) e.textContent = text;
    return e;
  }

  /* ---------- 지금 영역 표시 ---------- */
  // 영역 id → 메뉴(data-nav). 소개 · 영상은 사업소개 메뉴
  var AREAS = [
    { id:'intro', nav:'about', label:'소개' },
    { id:'about', nav:'about', label:'사업소개' },
    { id:'recruit', nav:'recruit', label:'모집 및 선발' },
    { id:'programs', nav:'programs', label:'프로그램' },
    { id:'news', nav:'news', label:'소식' }
  ].filter(function(a){ return document.getElementById(a.id); });

  var dots = el('nav', 'op-dots');
  dots.setAttribute('aria-label', '영역 바로가기');
  var dotLinks = AREAS.map(function(a){
    var l = el('a'); l.href = '#' + a.id;
    l.appendChild(el('span', 'op-dot-t', a.label));
    dots.appendChild(l);
    return l;
  });
  document.body.appendChild(dots);

  var navItems = [].slice.call(document.querySelectorAll('#gnb > li[data-nav]'));
  var hero = document.getElementById('hero'), video = document.getElementById('video');
  function spy(){
    var y = window.scrollY + hdH() + window.innerHeight * 0.3, cur = -1;
    AREAS.forEach(function(a, i){ var e = document.getElementById(a.id); if(e && e.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
    // 맨 아래(바닥 근처)면 마지막 영역
    if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && AREAS.length) cur = AREAS.length - 1;
    var nav = cur > -1 ? AREAS[cur].nav : '';
    navItems.forEach(function(li){ li.classList.toggle('on', li.getAttribute('data-nav') === nav); });
    dotLinks.forEach(function(l, i){ if(i === cur) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    // 점은 표지 위에서 숨기고, 어두운 영상 띠 위에서는 흰색
    var heroOut = !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.5;
    dots.classList.toggle('on', heroOut);
    var mid = window.innerHeight / 2, vr = video && video.getBoundingClientRect();
    dots.classList.toggle('dark', !!(vr && vr.top < mid && vr.bottom > mid));
  }
  window.addEventListener('scroll', spy, { passive:true });
  window.addEventListener('resize', spy);
  spy();

  // 전체메뉴(☰) 안의 같은 페이지 앵커를 누르면 메뉴를 닫는다
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('#allmenu a[href*="#"]');
    if(a && a.pathname === location.pathname) document.body.classList.remove('menu-open');
  });

  // 앵커로 들어왔을 때 — 사진 · 목록이 늦게 들어와 위치가 밀리면 한 번 더 맞춘다(그 사이 사용자가 스크롤하지 않았을 때만)
  var moved = false;
  ['wheel', 'touchstart', 'keydown'].forEach(function(t){ window.addEventListener(t, function(){ moved = true; }, { passive:true, once:true }); });
  function reHash(){
    var id = decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id);
    if(t && !moved) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - hdH());
  }
  window.addEventListener('load', function(){ setTimeout(reHash, 60); });

  /* ---------- 모집 및 선발 연도 ---------- */
  var sel = document.getElementById('op-year');
  if(sel){
    var show = function(){
      var y = sel.value;
      [].forEach.call(document.querySelectorAll('[data-year]'), function(p){ p.hidden = p.getAttribute('data-year') !== y; });
      [].forEach.call(document.querySelectorAll('[data-year-for]'), function(p){ p.hidden = p.getAttribute('data-year-for') !== y; });
      if(window.__rvObserve) window.__rvObserve(document.getElementById('recruit'));
    };
    sel.addEventListener('change', show);
    show();
  }

  /* ---------- 홍보영상 ---------- */
  var player = document.querySelector('.op-player');
  if(player){
    if(/^[A-Za-z0-9_-]{11}$/.test(VIDEO_ID)){
      var b = el('button', 'op-play');
      b.type = 'button';
      b.setAttribute('aria-label', '홍보영상 재생');
      b.style.backgroundImage = 'url("https://i.ytimg.com/vi/' + VIDEO_ID + '/maxresdefault.jpg")';
      b.appendChild(el('span', 'op-play-i'));
      var YT = 'https://www.youtube-nocookie.com/embed/' + VIDEO_ID;
      var frame = null;
      /* 배경처럼 도는 영상 — 소리 끔 · 반복 · 유튜브 조작 막대 없음. 영역보다 크게 깔고 가운데를 보여 줘
         시작할 때 뜨는 유튜브 제목 줄 · 로고가 잘려 보이지 않게 한다 (2026-12-02 사용자, WBS 25.3) */
      function mount(auto){
        if(frame) return;
        frame = document.createElement('iframe');
        frame.src = YT + (auto
          ? '?autoplay=1&mute=1&loop=1&playlist=' + VIDEO_ID + '&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&enablejsapi=1&vq=hd1080'
          : '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&vq=hd1080');
        frame.title = 'K예술영재 프로젝트 홍보영상';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.setAttribute('allowfullscreen', '');
        if(auto){
          frame.className = 'op-vbg';
          frame.setAttribute('tabindex', '-1');
          frame.setAttribute('aria-hidden', 'true');
        }
        frame.addEventListener('load', function(){ hq(frame); });
        player.textContent = '';
        player.appendChild(frame);
        player.appendChild(big);
      }
      /* 가장 높은 화질로 — 유튜브는 플레이어 크기와 회선 속도로 화질을 고르므로, 배경 영상은 실제보다 두 배 크게 그려 줄여 보이고(CSS)
         불러온 뒤 최고 화질(1080p)을 요청한다. 회선이 느리면 유튜브가 낮출 수 있다 (2026-12-02 사용자, WBS 25.20) */
      function hq(fr){
        [0, 1500, 4000].forEach(function(t){
          setTimeout(function(){
            try{
              fr.contentWindow.postMessage(JSON.stringify({event:'command', func:'setPlaybackQualityRange', args:['hd1080','highres']}), '*');
              fr.contentWindow.postMessage(JSON.stringify({event:'command', func:'setPlaybackQuality', args:['hd1080']}), '*');
            }catch(e){}
          }, t);
        });
      }
      function cmd(fn){
        if(frame && frame.contentWindow){
          try{ frame.contentWindow.postMessage(JSON.stringify({event:'command', func:fn, args:''}), '*'); }catch(e){}
        }
      }

      /* 크게 보기 — 소리 켜진 전체 화면 플레이어. 전체 화면을 지원하지 않는 기기는 화면을 덮는 창으로 */
      var big = el('button', 'op-vbig', '크게 보기');
      big.type = 'button';
      big.setAttribute('aria-label', '홍보영상 크게 보기(전체 화면)');
      var full = null, inView = false;
      function closeFull(){
        if(!full) return;
        var f = full; full = null;
        document.removeEventListener('keydown', onKey);
        document.removeEventListener('fullscreenchange', onFs);
        if(document.fullscreenElement === f && document.exitFullscreen){ try{ document.exitFullscreen(); }catch(e){} }
        f.remove();
        document.documentElement.style.overflow = '';
        if(inView) cmd('playVideo');
        big.focus({preventScroll: true});
      }
      function onKey(e){ if(e.key === 'Escape') closeFull(); }
      function onFs(){ if(full && document.fullscreenElement !== full) closeFull(); }
      big.addEventListener('click', function(){
        if(full) return;
        cmd('pauseVideo');
        full = el('div', 'op-vfull');
        full.setAttribute('role', 'dialog');
        full.setAttribute('aria-modal', 'true');
        full.setAttribute('aria-label', 'K예술영재 프로젝트 홍보영상');
        var f = document.createElement('iframe');
        f.src = YT + '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&vq=hd1080';
        f.addEventListener('load', function(){ hq(f); });
        f.title = 'K예술영재 프로젝트 홍보영상';
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.setAttribute('allowfullscreen', '');
        var x = el('button', 'op-vfull-x', '닫기');
        x.type = 'button';
        x.setAttribute('aria-label', '크게 보기 닫기');
        x.addEventListener('click', closeFull);
        full.appendChild(f);
        full.appendChild(x);
        document.body.appendChild(full);
        document.documentElement.style.overflow = 'hidden';
        document.addEventListener('keydown', onKey);
        if(full.requestFullscreen){
          full.requestFullscreen().then(function(){ document.addEventListener('fullscreenchange', onFs); }).catch(function(){});
        }
        x.focus({preventScroll: true});
      });

      b.addEventListener('click', function(){ mount(false); });
      player.appendChild(b);
      player.appendChild(big);
      /* 영역이 화면에 들어오면 자동 재생, 벗어나면 멈춤. 움직임 줄이기 설정이면 단추로만 */
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(es){
          es.forEach(function(e){
            inView = e.isIntersecting;
            if(full) return;
            if(inView){ if(frame) cmd('playVideo'); else if(!reduceMotion) mount(true); }
            else cmd('pauseVideo');
          });
        }, {threshold: .35}).observe(player);
      }
    }else{
      var w = el('div', 'op-play-wait');
      w.appendChild(el('span', 'op-play-i'));
      w.appendChild(el('p', null, '홍보영상 준비 중입니다'));
      var yt = (window.SITE && SITE.sns || []).filter(function(s){ return s.id === 'youtube' && s.url; })[0];
      if(yt){
        var a = el('a', 'op-yt', '유튜브 채널 바로가기');
        a.href = yt.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        w.appendChild(a);
      }
      player.appendChild(w);
    }
  }

  /* ---------- 소식 카드 ---------- */
  var box = document.querySelector('.op-news[data-board="cards"]');
  if(box && window.Board){
    var track = el('div', 'op-track'), arrows = el('div', 'op-arrows');
    box.appendChild(track);
    var prev = el('button', 'op-arr prev'), next = el('button', 'op-arr next');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', '이전 소식'); next.setAttribute('aria-label', '다음 소식');
    arrows.appendChild(prev); arrows.appendChild(next);
    box.appendChild(arrows);
    var plain = function(p){ return Board.renderBody(p.body).textContent.replace(/\s+/g, ' ').trim(); };
    var date = function(d){ return String(d || '').replace(/-/g, '.'); };
    var card = function(x){
      var p = x.p, href = null, ext = false;
      if(x.kind === '공지' && Board.hasContent(p)) href = 'news.html#notice/' + encodeURIComponent(p.id);
      if(x.kind === '언론홍보' && /^https?:\/\//i.test(p.url || '')){ href = p.url; ext = true; }
      var c = el(href ? 'a' : 'div', 'op-card' + (href ? '' : ' empty'));
      if(href){ c.href = href; if(ext){ c.target = '_blank'; c.rel = 'noopener noreferrer'; } }
      var top = el('p', 'op-card-k');
      top.appendChild(el('span', 'op-chip' + (x.kind === '공지' ? '' : ' press'), x.kind === '공지' ? '공지사항' : '언론홍보'));
      if(x.kind === '공지' && p.category) top.appendChild(el('span', 'op-cat', p.category));
      if(x.kind !== '공지' && p.source) top.appendChild(el('span', 'op-cat', p.source));
      c.appendChild(top);
      c.appendChild(el('h3', 'op-card-t', p.title || ''));
      var sum = x.kind === '공지' ? plain(p) : '';
      if(sum) c.appendChild(el('p', 'op-card-s', sum));
      var ft = el('p', 'op-card-f');
      ft.appendChild(el('time', null, date(p.date)));
      if(href) ft.appendChild(el('span', 'op-card-go', ext ? '기사 보기 ↗' : '자세히 →'));
      c.appendChild(ft);
      return c;
    };
    var sync = function(){
      var over = track.scrollWidth - track.clientWidth > 4;
      arrows.hidden = !over;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    var step = function(){ var f = track.firstElementChild; return f ? f.offsetWidth + 24 : 300; };
    prev.addEventListener('click', function(){ track.scrollBy({ left:-step(), behavior:'smooth' }); });
    next.addEventListener('click', function(){ track.scrollBy({ left:step(), behavior:'smooth' }); });
    track.addEventListener('scroll', function(){ window.requestAnimationFrame(sync); }, { passive:true });
    window.addEventListener('resize', sync);
    Board.load().then(function(d){
      if(!d){ track.appendChild(el('p', 'op-news-msg', Board.MSG.fail)); return sync(); }
      var tag = function(list, kind){ return (list || []).map(function(p, i){ return { p:p, kind:kind, i:i }; }); };
      var list = tag(d.notices, '공지').concat(tag(d.press, '언론홍보')).sort(function(a, b){
        var x = String(a.p.date || ''), y = String(b.p.date || '');
        return x !== y ? (x < y ? 1 : -1) : a.kind !== b.kind ? (a.kind === '공지' ? -1 : 1) : a.i - b.i;
      });
      if(!list.length) track.appendChild(el('p', 'op-news-msg', '등록된 소식이 없습니다.'));
      list.slice(0, 8).forEach(function(x){ track.appendChild(card(x)); });
      sync();
    }, function(){ track.appendChild(el('p', 'op-news-msg', Board.MSG.fail)); sync(); });
  }

  /* ---------- 심화 멘토링 · 겨울캠프 카드 — 사진 자리에 올린 사진이 없으면 갤러리의 그 과정 앨범 사진으로 채운다 ----------
     (photos.js가 자리를 맞춘 뒤 — 같은 Board.load의 다음 차례). 페이지 직접 편집에서 사진을 올리면 그 사진이 먼저다 */
  if(window.Board) Board.load().then(function(d){
    if(!d || !Array.isArray(d.gallery)) return;
    ['mentoring', 'camp'].forEach(function(course){
      var pool = [];
      d.gallery.forEach(function(g){ if(g.course === course) (g.photos || []).forEach(function(p){ if(p && p.fileId) pool.push(p); }); });
      if(!pool.length) return;
      var slots = [].filter.call(document.querySelectorAll('#' + course + ' .op-ph[data-photo]'), function(e){ return !e.querySelector('img') || e.classList.contains('ph-none'); });
      slots.forEach(function(e, i){
        var p = pool[Math.floor((i + 0.5) * pool.length / slots.length)] || pool[i % pool.length], img = document.createElement('img');
        img.alt = ''; img.loading = 'lazy'; img.src = Board.photoUrl(p.fileId, 900);
        e.textContent = ''; e.classList.add('op-fb'); e.appendChild(img);
      });
    });
  });

  /* ---------- 함께하는 기관 로고 흐름 — 같은 줄을 한 벌 더 붙여 끊김 없이 돈다. 움직임 줄이기 설정이면 멈춘 채 가운데 ---------- */
  var marq = document.querySelector('.op-marq-t');
  function fillMarq(){   // 로고 그림을 받은 뒤 폭을 잰다
  if(marq){
    // 로고가 적어 한 줄이 화면보다 짧으면 같은 로고를 되풀이해 채운다(넓은 화면에서도 빈칸 없이)
    var base = [].slice.call(marq.children), guard = 0;
    while(marq.scrollWidth < Math.max(window.innerWidth, 1600) * 1.05 && guard++ < 6){
      base.forEach(function(li){ var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('img').alt = ''; marq.appendChild(c); });
    }
    var copy = marq.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    [].forEach.call(copy.querySelectorAll('img'), function(i){ i.alt = ''; });
    marq.parentNode.appendChild(copy);
  }
  }
  if(document.readyState === 'complete') fillMarq(); else window.addEventListener('load', fillMarq);
})();

/* ---------- 분야별 모집 요강 — 위 분야 단추(음악 · 무용 · 전통예술 · 미술)로 한 장씩 크게, 누르지 않으면 차례로 돈다 (2026-12-02 사용자, WBS 25.15)
   페이지 직접 편집(?edit=1)에서는 예전 넘김 띠 그대로 ---------- */
(function(){
  if(/[?&]edit=1(&|$)/.test(location.search)) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('#recruit .rc-cards'), function(track, ti){
    var box = track.closest('.rc-box') || track.parentNode;
    var cards = [].slice.call(track.querySelectorAll('.rc-card'));
    if(cards.length < 2) return;
    box.classList.add('rc-tabbed');
    var tabs = document.createElement('div');
    tabs.className = 'rc-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', '분야 고르기');
    var btns = cards.map(function(card, i){
      var h = card.querySelector('h3'), b = document.createElement('button');
      b.type = 'button';
      b.className = 'rc-tab';
      b.setAttribute('role', 'tab');
      b.id = 'rc-tab-' + ti + '-' + i;
      b.textContent = h ? h.textContent.replace(/\s+/g, ' ').trim() : String(i + 1);
      card.id = card.id || ('rc-card-' + ti + '-' + i);
      card.setAttribute('role', 'tabpanel');
      card.setAttribute('aria-labelledby', b.id);
      b.setAttribute('aria-controls', card.id);
      tabs.appendChild(b);
      return b;
    });
    box.insertBefore(tabs, box.firstChild);
    var cur = -1, timer = null, held = false, inView = false;
    function show(i){
      cur = (i + cards.length) % cards.length;
      cards.forEach(function(c, k){ c.classList.toggle('is-on', k === cur); c.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
      btns.forEach(function(b, k){ b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur ? 'true' : 'false'); b.tabIndex = k === cur ? 0 : -1; });
      tabs.style.setProperty('--t', String(cur));
    }
    function stop(){ if(timer){ clearInterval(timer); timer = null; } tabs.classList.remove('run'); }
    function run(){
      stop();
      if(held || still || !inView || document.hidden) return;
      tabs.classList.add('run');
      timer = setInterval(function(){ show(cur + 1); restartBar(); }, 5000);
      restartBar();
    }
    function restartBar(){ tabs.classList.remove('tick'); void tabs.offsetWidth; tabs.classList.add('tick'); }
    btns.forEach(function(b, i){
      b.addEventListener('click', function(){ held = true; stop(); show(i); });
      b.addEventListener('keydown', function(e){
        if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
          e.preventDefault(); held = true; stop();
          show(cur + (e.key === 'ArrowRight' ? 1 : -1)); btns[cur].focus();
        }
      });
    });
    /* 마우스를 올리거나 글자를 읽는 동안은 멈춤 */
    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', run);
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ inView = e.isIntersecting; if(inView) run(); else stop(); }); }, { threshold: .4 }).observe(box);
    }else{ inView = true; }
    document.addEventListener('visibilitychange', function(){ if(document.hidden) stop(); else run(); });
    show(0);
    run();
  });
})();

/* 마지막 화면 높이 맞춤 — 기관 띠 + 바닥 높이를 --tail로 넘겨 소식 영역이 나머지를 채우게 (WBS 25.15) */
(function(){
  var orgs = document.querySelector('.op-orgs'), ft = document.getElementById('footer');
  function set(){ var t = (orgs ? orgs.offsetHeight : 0) + (ft ? ft.offsetHeight : 0); document.body.style.setProperty('--tail', t + 'px'); }
  set();
  window.addEventListener('resize', set);
  window.addEventListener('load', set);
  setTimeout(set, 800);
})();

/* 모집 요강 켜진 분야를 #recruit에 알림(data-f) — WBS 25.16 (큰 윤곽 번호 움직임은 25.17에서 뺌) */
(function(){
  var rec = document.getElementById('recruit');
  if(rec){
    var F = { '음악':'music', '무용':'dance', '전통예술':'trad', '미술':'art' };
    var obs = new MutationObserver(function(){
      var on = rec.querySelector('.op-year:not([hidden]) .rc-tab.on');
      if(on) rec.setAttribute('data-f', F[on.textContent.trim()] || 'music');
    });
    obs.observe(rec, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
})();

/* 페이지 전체에 이어지는 배경(.op-bg) — 화면 뒤에 하나 깔고(WBS 25.18), 마우스 · 스크롤에 따라 층마다 다르게 은은히 움직임(25.21, 시안 5처럼).
   스크롤 진행(0~1)은 --sp로 넘겨 색이 이어서 바뀌고, 움직임은 목표값을 천천히 따라가게(부드럽게) 한다 */
(function(){
  if(/[?&]edit=1(&|$)/.test(location.search)) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bg = document.createElement('div');
  bg.className = 'op-bg';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<i class="b b1"></i><i class="b b2"></i><i class="b b3"></i>' +
    '<svg viewBox="0 0 1600 900" preserveAspectRatio="none">' +
    '<path d="M-50 620 C 220 520, 420 760, 700 640 S 1180 420, 1650 560"/>' +
    '<path d="M-50 300 C 260 220, 520 420, 820 330 S 1300 180, 1650 300"/>' +
    '<path d="M-50 760 C 300 700, 560 860, 900 780 S 1350 640, 1650 720"/>' +
    '<path d="M-50 150 C 280 260, 600 60, 900 160 S 1380 300, 1650 170"/>' +
    '</svg><i class="glow"></i>';
  document.body.insertBefore(bg, document.body.firstChild);
  var q = function(s){ return bg.querySelector(s); };
  var b1 = q('.b1'), b2 = q('.b2'), b3 = q('.b3'), svg = q('svg'), glow = q('.glow');
  var tx = 0, ty = 0, cx = 0, cy = 0, gx = innerWidth / 2, gy = innerHeight / 2, ggx = gx, ggy = gy, sy = 0, csy = 0, raf = 0;
  function sp(){
    var max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  }
  function frame(){
    raf = 0;
    cx += (tx - cx) * .06; cy += (ty - cy) * .06;          // 마우스 쪽으로 천천히
    ggx += (gx - ggx) * .08; ggy += (gy - ggy) * .08;
    csy += (sy - csy) * .08;                               // 스크롤도 부드럽게
    var p = sp(); bg.style.setProperty('--sp', p.toFixed(4));
    var s = csy;                                            // 스크롤 위치(px)
    b1.style.transform = 'translate3d(' + (cx * 60) + 'px,' + (cy * 40 - s * .04) + 'px,0)';
    b2.style.transform = 'translate3d(' + (cx * -80) + 'px,' + (cy * -50 + s * .03) + 'px,0)';
    b3.style.transform = 'translate3d(' + (cx * 40) + 'px,' + (cy * 30 - s * .02) + 'px,0)';
    svg.style.transform = 'translate3d(' + (cx * -24 - p * 120) + 'px,' + (cy * -16 + Math.sin(s / 900) * 30) + 'px,0)';
    glow.style.transform = 'translate3d(' + ggx + 'px,' + ggy + 'px,0)';
    if(Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001 || Math.abs(gx - ggx) > .5 || Math.abs(gy - ggy) > .5 || Math.abs(sy - csy) > .5) raf = requestAnimationFrame(frame);
  }
  function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
  if(!still){
    window.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1;
      gx = e.clientX; gy = e.clientY; bg.classList.add('on'); kick();
    }, { passive: true });
    document.addEventListener('mouseleave', function(){ bg.classList.remove('on'); });
  }
  window.addEventListener('scroll', function(){ sy = scrollY; kick(); }, { passive: true });
  window.addEventListener('resize', kick);
  sy = csy = scrollY; kick();
})();

/* 유리 박스 반사광 — 마우스 자리를 박스 안 좌표(--gx · --gy)로 넘겨 줌 (WBS 25.25) */
(function(){
  var SEL = '.op-stairs > li,.op-org,.op-steps > li,.op-dl,#recruit .rc-card,.rc-tabs,.op-card';
  if (!window.matchMedia || !matchMedia('(hover:hover)').matches) return;
  var cur = null, raf = 0, lx = 0, ly = 0;
  function put(){
    raf = 0;
    if (!cur) return;
    var r = cur.getBoundingClientRect();
    cur.style.setProperty('--gx', (lx - r.left) + 'px');
    cur.style.setProperty('--gy', (ly - r.top) + 'px');
  }
  document.addEventListener('pointermove', function(e){
    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (cur && cur !== el){ cur.style.removeProperty('--gx'); cur.style.removeProperty('--gy'); }
    cur = el; lx = e.clientX; ly = e.clientY;
    if (cur && !raf) raf = requestAnimationFrame(put);
  }, {passive:true});
})();

/* 배경 선 — 마우스에 따라 휘고 출렁이며(WBS 25.28~25.30), 화면(섹션)마다 줄 배치가 바뀜(WBS 25.37) */
(function(){
  var bg = document.querySelector('.op-bg'); if (!bg) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var svg = bg.querySelector('svg'), paths = svg ? svg.querySelectorAll('path') : [];
  if (paths.length < 4) return;
  bg.classList.add('live');
  var W = 1600, M = 120, TAU = Math.PI * 2;
  /* 화면마다 줄 배치 [기준 높이, 출렁임, 물결 수] × 4줄 */
  var SETS = {
    intro:   [[600,34,2.2],[300,28,1.7],[760,24,2.8],[160,30,1.9]],
    goal:    [[700,26,1.4],[220,36,2.4],[830,30,1.8],[420,20,3.0]],
    method:  [[560,40,2.8],[140,22,1.3],[760,28,2.1],[340,34,1.6]],
    recruit: [[740,30,1.6],[380,26,2.6],[200,36,1.9],[600,22,2.3]],
    dark:    [[620,30,2.0],[280,26,1.8],[780,24,2.4],[150,28,2.1]],
    news:    [[640,24,1.9],[300,34,1.5],[820,28,2.5],[160,20,2.0]]
  };
  var SPD = [.00018, .00015, .00022, .00016], PH = [0, 1.7, 3.1, 4.6], K = [.62, .55, .5, .58];
  var scrs = document.querySelectorAll('.op-scr');
  var SECS = [['#hero','intro'],['#intro','intro'],[scrs[0],'goal'],[scrs[1],'method'],['#recruit','recruit'],[scrs[2],'dark'],[scrs[3],'dark'],['#news','news']]
    .map(function(x){ return [typeof x[0] === 'string' ? document.querySelector(x[0]) : x[0], x[1]]; }).filter(function(x){ return x[0]; });
  var cur = SETS.intro.map(function(r){ return r.slice(); }), P = [];
  function active(){
    var c = innerHeight * 0.5;
    for (var i = 0; i < SECS.length; i++){ var r = SECS[i][0].getBoundingClientRect(); if (r.top <= c && r.bottom > c) return SECS[i][1]; }
    return 'intro';
  }
  var lastX = 0, lastY = 0, energy = 0, on = false, smx = -9999, smy = -9999, raf = 0;
  window.addEventListener('pointermove', function(e){
    if (e.pointerType !== 'mouse') return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    energy = Math.min(1, energy + Math.sqrt(dx*dx + dy*dy) / 260);
    lastX = e.clientX; lastY = e.clientY; on = true;
  }, {passive:true});
  document.addEventListener('mouseleave', function(){ on = false; });
  function frame(t){
    raf = requestAnimationFrame(frame);
    if (on){
      var ctm = svg.getScreenCTM();
      if (ctm){ var q = svg.createSVGPoint(); q.x = lastX; q.y = lastY; q = q.matrixTransform(ctm.inverse());
        if (smx < -9000){ smx = q.x; smy = q.y; } smx += (q.x - smx) * .035; smy += (q.y - smy) * .035; }
    }
    energy *= .985;
    var set = SETS[active()] || SETS.intro;
    for (var i = 0; i < 4; i++) for (var k = 0; k < 3; k++) cur[i][k] += (set[i][k] - cur[i][k]) * .02;
    for (var li = 0; li < 4; li++){
      var l = cur[li], j, d;
      for (j = 0; j < M; j++){
        var x = -60 + (W + 120) * j / (M - 1);
        var y = l[0] + Math.sin(x / W * Math.PI * l[2] + t * SPD[li] * TAU + PH[li]) * l[1] * (1 + energy * 1.6)
              + Math.sin(x / W * Math.PI * l[2] * 2.3 - t * SPD[li] * 4 + PH[li]) * l[1] * .35;
        if (on){
          var gx = Math.exp(-((x - smx) * (x - smx)) / (2 * 300 * 300)), near = Math.max(0, 1 - Math.abs(smy - y) / 760);
          y += (smy - y) * K[li] * gx * near;
        }
        P[j] = [x, y];
      }
      d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
      for (j = 1; j < M - 1; j++) d += 'Q' + P[j][0].toFixed(1) + ' ' + P[j][1].toFixed(1) + ' ' + ((P[j][0] + P[j+1][0]) / 2).toFixed(1) + ' ' + ((P[j][1] + P[j+1][1]) / 2).toFixed(1);
      d += 'L' + P[M-1][0].toFixed(1) + ' ' + P[M-1][1].toFixed(1);
      paths[li].setAttribute('d', d);
    }
  }
  function start(){ if (!raf) raf = requestAnimationFrame(frame); }
  function stop(){ if (raf){ cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', function(){ document.hidden ? stop() : start(); });
  start();
})();

/* 화면마다 유리로 만든 분야 오브제 — 박스와 같은 유리 느낌(투명한 몸 · 밝은 테 · 반사광 · 그림자)으로, 빈 모퉁이에 떠서 천천히 흔들리고
   마우스 쪽으로 살짝 기울어짐 (2026-12-02 사용자, WBS 25.39)
   추진목표 → 음표, 추진방법 → 무용수, 모집 및 선발 → 장구, 소식 → 팔레트 · 붓. 등장은 「박스 등장」과 같은 .fx-in. PC 폭에서만(CSS)
   t: 유리관(굵은 선, w=굵기) · f: 유리판(채운 모양). 좌표는 100×100 칸 */
(function(){
  if (/[?&]edit=1(&|$)/.test(location.search)) return;
  var OBJ = {
    music: [ {t:'M38 75 L38 24', w:9}, {t:'M78 67 L78 16', w:9}, {t:'M38 22 L78 14', w:12},
             {f:'M17 81 C 13 73 23 65 33 67 C 43 69 45 78 37 83 C 30 87 20 87 17 81 Z'}, {f:'M57 73 C 53 65 63 57 73 59 C 83 61 85 70 77 75 C 70 79 60 79 57 73 Z'} ],
    dance: [ {t:'M50 56 Q 53 74 55 93', w:10}, {t:'M50 56 Q 34 51 14 44', w:10}, {t:'M60 31 L50 56', w:12},
             {t:'M59 34 Q 70 25 84 17', w:8}, {t:'M57 36 Q 46 33 32 37', w:8}, {f:'M66 8 a9 9 0 1 0 0.01 0 Z'} ],
    trad:  [ {f:'M20 31 C 34 35 44 44 50 46 C 56 44 66 35 80 31 L 80 69 C 66 65 56 56 50 54 C 44 56 34 65 20 69 Z'},
             {f:'M8 50 C 8 34 12 26 17 26 C 22 26 26 34 26 50 C 26 66 22 74 17 74 C 12 74 8 66 8 50 Z'},
             {f:'M74 50 C 74 34 78 26 83 26 C 88 26 92 34 92 50 C 92 66 88 74 83 74 C 78 74 74 66 74 50 Z'}, {t:'M66 14 L95 4', w:5} ],
    art:   [ {f:'M22 70 C 8 52 20 26 48 24 C 74 22 88 36 86 52 C 84 64 70 62 66 70 C 62 78 70 86 56 88 C 40 90 28 80 22 70 Z M58 72 a5 5 0 1 0 0.01 0 Z', ev:1},
             {f:'M30 44 a5 5 0 1 0 0.01 0 Z'}, {f:'M47 36 a5 5 0 1 0 0.01 0 Z'}, {f:'M27 60 a5 5 0 1 0 0.01 0 Z'},
             {t:'M64 58 L93 12', w:6}, {f:'M58 68 C 58 62 62 56 66 54 L 70 58 C 68 62 64 68 58 68 Z'} ]
  };
  var UNITS = [['.op-scr', 0, 'music'], ['.op-scr', 1, 'dance'], ['#recruit', 0, 'trad'], ['#news', 0, 'art']];
  var n = 0;
  UNITS.forEach(function(u){
    var el = document.querySelectorAll(u[0])[u[1]], parts = OBJ[u[2]]; if (!el || !parts) return;
    var id = 'og' + (n++);
    var h = '<div class="op-obj op-obj-' + u[2] + '" aria-hidden="true"><svg viewBox="-10 -10 120 120">' +
      '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".92"/><stop offset=".45" stop-color="#fff" stop-opacity=".38"/>' +
        '<stop offset=".8" stop-color="#F2C230" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>' +
      '<filter id="' + id + 's" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#3c3220" flood-opacity=".18"/></filter></defs>' +
      '<g class="ob-g" filter="url(#' + id + 's)">';
    parts.forEach(function(p){
      if (p.t){
        h += '<path class="ob-edge" d="' + p.t + '" stroke-width="' + (p.w + 2) + '"/>' +
             '<path class="ob-body" d="' + p.t + '" stroke="url(#' + id + 'b)" stroke-width="' + p.w + '"/>' +
             '<path class="ob-hi" d="' + p.t + '" stroke-width="' + Math.max(1.6, p.w * .24).toFixed(1) + '" transform="translate(' + (-p.w * .18).toFixed(1) + ' ' + (-p.w * .2).toFixed(1) + ')"/>';
      } else {
        h += '<path class="ob-fill" d="' + p.f + '" fill="url(#' + id + 'b)"' + (p.ev ? ' fill-rule="evenodd"' : '') + '/>' +
             '<path class="ob-rim" d="' + p.f + '"/>' +
             '<path class="ob-rim2" d="' + p.f + '" transform="translate(-1 -1.2)"/>';
      }
    });
    h += '</g></svg></div>';
    el.insertAdjacentHTML('afterbegin', h);
  });
  if (!n) return;
  /* 마우스 쪽으로 살짝 기울기 */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, root = document.documentElement;
  function step(){
    raf = 0; cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    root.style.setProperty('--obx', cx.toFixed(3)); root.style.setProperty('--oby', cy.toFixed(3));
    if (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) raf = requestAnimationFrame(step);
  }
  window.addEventListener('pointermove', function(e){
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
    if (!raf) raf = requestAnimationFrame(step);
  }, {passive:true});
})();

/* 화면이 바뀔 때 박스 등장 — 시안 5처럼 흐림에서 또렷해지며 살짝 기울어진 채 떠오름, 차례로(2026-12-02 사용자, WBS 25.38)
   화면(한 번 스크롤 단위)에 들어올 때마다 다시 재생. PC 폭(1025px 이상)에서만, 편집 화면 · 움직임 줄이기 설정이면 끔 */
(function(){
  if (/[?&]edit=1(&|$)/.test(location.search)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  var units = [].slice.call(document.querySelectorAll('#intro, .op-scr, #recruit, #news'));
  if (!units.length) return;
  var SEL = '.op-hd, .op-goal-ld, .op-stairs > li, .op-org, .op-fields > li, .op-steps > li, .op-dl, .rc-tabs, .rc-tabbed .rc-card, .op-news .op-card, .op-field, .op-intro-v, .op-video';
  function wide(){ return innerWidth >= 1025; }
  units.forEach(function(u){
    u.classList.add('fx-u');
    [].slice.call(u.querySelectorAll(SEL)).forEach(function(el, i){ el.classList.add('fx-it'); el.style.setProperty('--fi', Math.min(i, 12)); });
  });
  document.documentElement.classList.toggle('fx', wide());
  window.addEventListener('resize', function(){ document.documentElement.classList.toggle('fx', wide()); });
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (e.intersectionRatio >= .45) e.target.classList.add('fx-in');
      else if (e.intersectionRatio < .06) e.target.classList.remove('fx-in');
    });
  }, {threshold:[0, .06, .45, .7]});
  units.forEach(function(u){ io.observe(u); });
})();
