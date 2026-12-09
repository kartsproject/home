/* 메인 페이지 전용 — 표지 슬라이드(분야 넘김 목록) / 한 번 스크롤 / 소식(공지 · 언론홍보를 섞은 최신 4개) */

/* 표지 — 분야마다 한 장씩 음악 → 무용 → 전통예술 → 미술 순서로 넘어간다 (docs/decisions.md 2절, 분야 순서는 2026-10-21 피드백 WBS 9.10).
   관리자 페이지에서 올린 사진(data/posts.json의 hero)이 있으면 그 사진, 없으면 기본 사진(main.css --img-hero-*),
   둘 다 없는 칸은 건너뛴다. 기본 사진이 올린 사진으로 바뀌며 깜박이지 않도록 #hero.wait 동안은 사진을 숨겨 두고
   목록을 받은 뒤(첫 장이 올린 사진이면 그 사진까지 받은 뒤, 최대 2초) 서서히 보인다.
   동영상을 올린 칸(data/posts.json의 heroVideo, 2안)은 그 칸 사진(첫 장면)을 대기 사진으로 깔고 영상을 소리 없이 튼다 —
   영상은 영상 전용 저장소(MEDIA_BASE)에 있다. 드라이브 영상은 다른 사이트에서 재생되지 않음(2026-10-16 시험).
   넘김 단추는 왼쪽 아래 분야 목록 하나다(시안 1, WBS 11.4 — 번호 + 이름, 지금 분야만 크게). 목록은 실제로 있는 칸만, 칸 순서대로.
   머리는 표지가 보이는 동안 투명하고, 지금 칸 사진의 밝기를 재서 진한 글자가 잘 안 보이는 자리만 흰색으로 바꾼다
   (아래 「머리 글자색」, 2026-11-09 사용자 · WBS 20.1 — 2안 8.13 data-tone과 비슷하지만 ☰ · 이름 · 메뉴를 자리마다 따로 잰다) */
(function(){
  var hero=document.getElementById('hero');
  if(!hero) return;
  var SLOTS=['music','dance','trad','art'], NAMES={ dance:'무용', music:'음악', art:'미술', trad:'전통예술' },
      MEDIA_BASE='https://kartsproject.github.io/home-media/',   /* admin.js의 MEDIA_BASE와 맞출 것 */
      PHOTO_MS=6000, VIDEO_MIN=6, VIDEO_MAX=20, VIDEO_WAIT=3000,   /* 사진 칸 6초, 영상 칸은 영상 길이(6~20초), 3초 안에 시작 못 하면 사진처럼 */
      tabsBox=hero.querySelector('.h-tabs'), anchor=hero.querySelector('.hero-in'),
      slides=[], tabs=[], tabKeys=[], idx=0, timer, shown=false;
  /* 분야마다 더 보여 줄 사진 (2026-12-02 사용자 「표지 사진을 약 3배로, 더 다양하게」, WBS 25.53) — 관리자에서 올린 분야 사진 뒤에 붙는
     고정 사진(site/assets/img/hero/). 분야를 번갈아 넘기고(음악 → 무용 → 전통예술 → 미술 → 음악 …), 사진은 차례가 가까워질 때 부른다.
     페이지 직접 편집 화면(?edit=1)에서는 빼서 관리자 사진 칸만 남긴다 */
  var MORE={ music:['assets/img/hero/music-2.jpg?v=2'], dance:['assets/img/hero/dance-2.jpg','assets/img/hero/dance-3.jpg'],
             trad:['assets/img/hero/trad-2.jpg?v=2','assets/img/hero/trad-3.jpg?v=2'], art:['assets/img/hero/art-3.jpg'] }   /* 25.54 — 단체 사진 · 위에서 본 드로잉은 사용자 요청으로 빼고, 한예종 공연장 사진(music-hall) 추가 */,
      LEAD='assets/img/hero/music-hall.jpg',   /* 첫 사진 — 한예종 공연장 (2026-12-02 사용자 「표지 첫 사진을 공연장 사진으로」, WBS 25.58) */
      editing=/[?&]edit=1(&|$)/.test(location.search);
  /* 표지 배경 영상 (2026-12-09 사용자 「홍보영상에서 분야별로 예쁘고 학생 얼굴이 드러나지 않는 장면으로」, WBS 25.75) —
     분야마다 약 8초(얼굴 없는 장면 3개, 느리게 + 겹쳐 넘김). 영상을 틀 수 있는 기기면 분야 칸 4개를 이 영상으로 돌리고
     (관리자에서 올린 영상이 있으면 그 영상이 먼저), 틀 수 없는 기기 · 편집 화면은 예전처럼 사진 */
  var CLIP_V='?v=25.76', CLIP=function(k){ return 'assets/video/hero-'+k+'.mp4'+CLIP_V; },
      CLIP_POSTER=function(k){ return new URL('assets/video/hero-'+k+'.jpg'+CLIP_V,location.href).href; };

  var attached=false;   /* data/posts.json photoMode 'attached' — 기본 사진 없이 올린 사진만 (2026-11-04, 관문 ImportPhotos.js) */
  function hasDefault(k){
    if(attached) return false;
    return getComputedStyle(document.documentElement).getPropertyValue('--img-hero-'+k).indexOf('url(')>-1;
  }
  function photoWidth(){ return window.innerWidth*(window.devicePixelRatio||1)>1600 ? 2400 : 1600; }

  /* 영상을 틀어도 되는 기기인가 — '움직임 줄이기', 데이터 절약, 느린 연결(2G · 3G)이면 대기 사진만 (2026-10-16 사용자 결정).
     아이폰 Safari는 연결 정보를 주지 않아 늘 튼다 */
  function canVideo(){
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
    var c=navigator.connection;
    return !(c && (c.saveData || /2g|3g/.test(c.effectiveType||'')));
  }

  function build(custom,videos){
    var list=SLOTS.filter(function(k){ return custom[k] || hasDefault(k); }), useVideo=canVideo();
    if(!list.length) list=['music'];   /* 사진이 하나도 없으면 음악 칸의 바탕색만 */
    [].slice.call(hero.querySelectorAll('.slide')).forEach(function(s){ s.parentNode.removeChild(s); });
    tabsBox.textContent='';
    var clips=useVideo && !editing;
    if(clips) list=SLOTS.slice();   /* 영상은 네 분야 모두 있다 */
    var keys=list.slice();
    tabKeys=list.slice();
    if(!editing && !clips){   /* 분야를 번갈아: 1번째 사진들 → 2번째 → 3번째 */
      for(var r=0;r<2;r++) list.forEach(function(k){ if(MORE[k] && MORE[k][r]) keys.push(k+'|'+MORE[k][r]); });
      keys.unshift('music|'+LEAD);
    }
    slides=keys.map(function(key,i){
      var k=key.split('|')[0], extra=key.split('|')[1];
      if(extra){
        var e=document.createElement('div');
        e.className='slide s-'+k+' more'+(i===0?' on':''); e._lazy=extra;
        hero.insertBefore(e,anchor);
        return e;
      }
      var s=document.createElement('div');
      s.className='slide s-'+k+(i===0?' on':'');
      /* 파일ID는 관문이 만든 영숫자라 따옴표가 들어갈 일이 없고, photoUrl이 한 번 더 인코딩한다 */
      if(custom[k]){ s.style.setProperty('--img-hero-'+k,'url("'+Board.photoUrl(custom[k].fileId,photoWidth())+'")'); s._photo=custom[k]; }
      else if(attached) s.style.setProperty('--img-hero-'+k,'none');   /* 사진이 하나도 없을 때의 바탕색 칸 */
      if(custom[k] && videos[k] && videos[k].src && useVideo){ s._video=videos[k]; s.classList.add('vd'); }
      else if(clips){ s._video={src:CLIP(k),local:true}; s._photo=null; s.classList.add('vd','cl');
        s.style.setProperty('--img-hero-'+k,'url("'+CLIP_POSTER(k)+'")'); }   /* 대기 사진 = 영상 첫 장면 */   /* 영상은 차례가 가까워지면 부른다(prep) */
      else if(custom[k] && custom[k].fg) addDepth(s,custom[k]);
      hero.insertBefore(s,anchor);   /* .slide가 #hero의 첫 div들이어야 main.css의 nth-of-type(확대 · 축소 번갈아)이 맞는다 */
      return s;
    });
    slides.forEach(place);
    /* 분야 목록 — 작은 번호(01~, 꾸밈이라 읽지 않음) + 이름. 누르면 그 칸으로 넘어가고 자동 넘김은 그 칸부터 이어진다.
       지금 칸은 aria-current, 칸이 하나면 숨긴다 */
    tabs=tabKeys.map(function(k,i){
      var b=document.createElement('button'), no=document.createElement('small');
      b.type='button';
      no.textContent=(i<9?'0':'')+(i+1); no.setAttribute('aria-hidden','true');
      b.appendChild(no); b.appendChild(document.createTextNode(NAMES[k]));
      b.addEventListener('click',function(){ go(first(k)); play(); });
      tabsBox.appendChild(b);
      return b;
    });
    tabsBox.hidden=tabKeys.length<2;
    idx=0; arm(slides[0]); arm(slides[1]);
    markTab();
    tone();
    return list[0];
  }
  /* 2.5D 입체 효과 (관리자 페이지에서 켠 칸) — 누끼(인물만 오려 낸 PNG)를 사진 위에 겹쳐 배경보다 더 키운다(main.css .pz).
     누끼를 받지 못하면 그 칸은 보통의 확대 · 축소로 돌아간다 */
  function addDepth(s,ph){
    var fg=document.createElement('div'), url=Board.photoUrl(ph.fg.fileId,photoWidth()), img=new Image();
    fg.className='fg'; fg.style.backgroundImage='url("'+url+'")';
    s.appendChild(fg); s.classList.add('pz'); s._depth=ph;
    img.onerror=function(){ s.removeChild(fg); s.classList.remove('pz'); s._depth=null; };
    img.src=url;
  }
  /* 두 층이 인물 영역의 가운데(depth, 사진의 %)를 중심으로 커져야 커진 인물이 원래 윤곽을 덮는다.
     사진은 background-size:cover라 화면 크기 · 휴대폰 62% 중심에 따라 위치가 달라지므로 화면 좌표로 바꿔 둔다 */
  function place(s){
    var d=s._depth; if(!d || !d.w || !d.h || !d.depth) return;
    var W=hero.clientWidth, H=hero.clientHeight, sc=Math.max(W/d.w,H/d.h), dw=d.w*sc, dh=d.h*sc;
    var px=parseFloat(getComputedStyle(s.querySelector('.fg')).backgroundPositionX)/100;
    if(isNaN(px)) px=.5;
    s.style.setProperty('--org',((W-dw)*px+dw*d.depth.x/100).toFixed(1)+'px '+((H-dh)/2+dh*d.depth.y/100).toFixed(1)+'px');
  }
  window.addEventListener('resize',function(){ slides.forEach(place); });

  /* ---------- 머리 글자색 (2026-11-09 사용자 · WBS 20.1) ----------
     표지가 머리 뒤에 보이는 동안 #header.on-hero(투명 띠, common.css). 지금 칸 사진을 화면에 깔린 대로(cover · 가로 위치 · 표지 덧칠 반영)
     작은 캔버스에 그려 ☰ · 이름 · 메뉴(+ SNS) 자리 밝기를 따로 잰다. 진한 글자(--ink)보다 흰 글자가 더 잘 보이는 자리
     (평균 상대 휘도 0.22 미만), 또는 어두운 부분이 30% 넘게 섞인 자리가 하나라도 있으면 모두 흰색(.tw-*) — 8.17 때 「한쪽만 어두운 자리에서 검정 글자가 묻힌」 일을 막는다.
     사진이 없는 칸 · 아직 못 받은 사진 · 잴 수 없는 사진(드라이브 lh3는 CORS 허용)은 어두운 바탕이라 모두 흰색. 동영상 칸은 대기 사진으로, 2.5D는 배경으로 잰다 */
  var hdEl=document.getElementById('header'), toneCache={}, TONE_PARTS={ ham:'.ham', logo:'.logo .nm', nav:'#gnb, .hd-sns' };
  function toneSet(white){
    if(!hdEl) return;
    /* ☰ · 이름 · 메뉴는 늘 같은 색 (2026-11-09 사용자 — 「상단 메뉴 색이 서로 다르게 보임」). 한 자리라도 진한 글자가 묻히면 모두 흰색 + 그늘 —
       흰 글자는 그늘 · 그림자로 밝은 자리에서도 읽히지만, 진한 글자는 어두운 자리에서 사라지기 때문. 숨은 자리(휴대폰 메뉴)는 재지 않음 */
    var any=!white || Object.keys(TONE_PARTS).some(function(k){ return white[k]===true; });
    Object.keys(TONE_PARTS).forEach(function(k){ hdEl.classList.toggle('tw-'+k,any); });
    hdEl.classList.toggle('has-white',any);
  }
  function toneImage(id,cb){
    var o=toneCache[id];
    if(o){ if(o.img) cb(o.img); else if(o.wait) o.wait.push(cb); return; }
    o=toneCache[id]={ wait:[cb] };
    var img=new Image(); img.crossOrigin='anonymous';
    img.onload=function(){ o.img=img; var w=o.wait; o.wait=null; w.forEach(function(f){ f(img); }); };
    img.onerror=function(){ o.wait=null; };
    img.src=Board.photoUrl(id,800);
  }
  function lin(c){ c/=255; return c<=.04045 ? c/12.92 : Math.pow((c+.055)/1.055,2.4); }
  function measure(s,img){
    var W=hero.clientWidth, H=hero.clientHeight, hh=hdEl.offsetHeight;
    if(!W || !H || !hh) return null;
    var SC=Math.min(1,480/W), cw=Math.max(1,Math.round(W*SC)), ch=Math.max(1,Math.round(hh*SC));
    var iw=img.naturalWidth, ih=img.naturalHeight, sc=Math.max(W/iw,H/ih), dw=iw*sc, dh=ih*sc;
    var px=parseFloat(getComputedStyle(s,'::before').backgroundPositionX); px=isNaN(px) ? .5 : px/100;
    var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch;
    var cx=cv.getContext('2d'), data;
    cx.drawImage(img,(W-dw)*px*SC,(H-dh)/2*SC,dw*SC,dh*SC);
    try{ data=cx.getImageData(0,0,cw,ch).data; }catch(e){ return null; }   /* 잴 수 없는 사진(CORS) */
    var hr=hdEl.getBoundingClientRect(), out={};
    Object.keys(TONE_PARTS).forEach(function(k){
      var box=null;
      hdEl.querySelectorAll(TONE_PARTS[k]).forEach(function(el){
        var r=el.getBoundingClientRect(); if(!r.width || !r.height) return;
        box=box ? { l:Math.min(box.l,r.left), r:Math.max(box.r,r.right), t:Math.min(box.t,r.top), b:Math.max(box.b,r.bottom) } : { l:r.left, r:r.right, t:r.top, b:r.bottom };
      });
      if(!box) return;   /* 휴대폰처럼 숨은 자리 */
      var x0=Math.max(0,Math.floor((box.l-8)*SC)), x1=Math.min(cw,Math.ceil((box.r+8)*SC)),
          y0=Math.max(0,Math.floor((box.t-hr.top-6)*SC)), y1=Math.min(ch,Math.ceil((box.b-hr.top+6)*SC)), n=0, sum=0, dark=0;
      for(var y=y0;y<y1;y++) for(var x=x0;x<x1;x++){
        var i=(y*cw+x)*4, X=x/SC, Y=y/SC,
            aL=X<W*.45 ? .45*(1-X/(W*.45)) : 0, aT=Y<H*.3 ? .25*(1-Y/(H*.3)) : 0, keep=(1-aL)*(1-aT),   /* 표지 덧칠(.slide::after) */
            L=keep*(.2126*lin(data[i])+.7152*lin(data[i+1])+.0722*lin(data[i+2]));
        sum+=L; n++; if(L<.12) dark++;
      }
      if(n) out[k]=(sum/n<.22 || dark/n>.3);
    });
    return out;
  }
  function tone(){
    var s=slides[idx], ph=s && s._photo;
    if(!ph || !hdEl){ toneSet(null); return; }
    toneImage(ph.fileId,function(img){ if(slides[idx]===s) toneSet(measure(s,img)); });
    if(!toneCache[ph.fileId].img) toneSet(null);   /* 사진을 받는 동안은 흰색 */
  }
  /* 표지가 머리 뒤에 보이는 동안만 투명 띠 */
  function overHero(){ if(hdEl) hdEl.classList.toggle('on-hero', window.scrollY < hero.offsetHeight-hdEl.offsetHeight-1); }
  var toneT=null;
  window.addEventListener('scroll',overHero,{passive:true});
  window.addEventListener('resize',function(){ overHero(); clearTimeout(toneT); toneT=setTimeout(tone,200); });
  overHero(); toneSet(null);

  /* 영상 칸의 <video>를 만든다(지금 칸과 다음 칸만 — 전송량 절약). 재생이 시작되면 대기 사진 위로 서서히 보이고,
     불러오지 못하면 영상을 빼고 사진 칸처럼 넘어간다 */
  function prep(s){
    if(!s || !s._video || s._v) return;
    var v=document.createElement('video');
    v.className='vid'; v.muted=true; v.playsInline=true; v.preload='auto';
    v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('aria-hidden','true');
    v.addEventListener('playing',function(){ v.classList.add('on'); });
    v.addEventListener('error',function(){ if(v.parentNode) s.removeChild(v); s._v=null; s._video=null; });
    if(s._video.local) v.classList.add('clip');
    v.src=s._video.local || /^blob:/.test(s._video.src) ? s._video.src : MEDIA_BASE+s._video.src;   /* blob: = 편집 화면이 방금 올린 영상 미리보기(editor.js) */
    s.appendChild(v); s._v=v;
  }

  function fieldOf(s){ var m=s && s.className.match(/\bs-(\w+)/); return m ? m[1] : null; }
  function first(k){ for(var i=0;i<slides.length;i++) if(fieldOf(slides[i])===k) return i; return 0; }
  /* 더 보여 줄 사진은 지금 칸 · 다음 칸이 될 때 부른다 (처음에 열두 장을 한꺼번에 받지 않게) */
  function arm(s){ if(s && s._lazy){ s.style.setProperty('--img-hero-'+fieldOf(s),'url("'+new URL(s._lazy,location.href).href+'")'); s._lazy=null; } }   /* 주소는 페이지 기준으로 — CSS 변수 안의 상대 주소는 CSS 파일 기준으로 풀림 */
  function markTab(){
    var k=fieldOf(slides[idx]);
    tabs.forEach(function(b,i){
      var on=tabKeys[i]===k;
      b.classList.toggle('on',on);
      if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current');
    });
  }
  function go(n){ if(!slides.length) return; idx=(n+slides.length)%slides.length;
    slides.forEach(function(s,i){s.classList.toggle('on',i===idx)});
    markTab(); tone(); }
  function next(){ go(idx+1); play(); }
  /* 지금 칸에 맞춰 다음으로 넘어갈 때를 정한다. 사진 칸 6초, 영상 칸은 처음부터 다시 틀고 영상 길이만큼(6~20초,
     6초보다 짧으면 반복). 영상이 3초 안에 시작하지 못하면 사진 칸처럼 모두 6초 */
  function play(){
    clearTimeout(timer);
    var s=slides[idx], single=slides.length<2;
    if(!s) return;
    slides.forEach(function(o){ if(o!==s && o._v) o._v.pause(); });
    arm(s); if(!single) arm(slides[(idx+1)%slides.length]);
    prep(s); if(!single) prep(slides[(idx+1)%slides.length]);
    var v=s._v;
    if(!v){ if(!single) timer=setTimeout(next,PHOTO_MS); return; }
    v.loop=single;
    try{ v.currentTime=0; }catch(e){}
    var pr=v.play(); if(pr && pr.catch) pr.catch(function(){});
    if(single) return;
    var onPlaying=function(){
      v.removeEventListener('playing',onPlaying);
      if(slides[idx]!==s || s._v!==v) return;
      var d=isFinite(v.duration) ? v.duration : VIDEO_MIN;
      if(d<VIDEO_MIN) v.loop=true;
      clearTimeout(timer); timer=setTimeout(next,Math.min(VIDEO_MAX,Math.max(VIDEO_MIN,d))*1000);
    };
    v.addEventListener('playing',onPlaying);
    timer=setTimeout(function(){ v.removeEventListener('playing',onPlaying); timer=setTimeout(next,PHOTO_MS-VIDEO_WAIT); },VIDEO_WAIT);
  }

  /* 사진을 보이고 움직임을 켠다 (바로 켜면 첫 장은 움직임이 끝난 모습으로 시작함) */
  function show(){
    if(shown) return; shown=true;
    hero.classList.remove('wait');
    requestAnimationFrame(function(){requestAnimationFrame(function(){hero.classList.add('ready')})});
    play();
  }
  var started=false;
  function start(custom,videos){
    if(started) return; started=true;
    var first=build(custom||{},videos||{});
    if(!editing){   /* 첫 장(표지 영상의 첫 장면, 아니면 공연장 사진)을 받은 뒤 보인다 */
      var im=new Image(); im.onload=im.onerror=show; im.src=slides[0] && slides[0]._video && slides[0]._video.local ? CLIP_POSTER(fieldOf(slides[0])) : LEAD; setTimeout(show,2000); return;
    }
    if(!custom || !custom[first]) return show();
    var urls=[custom[first].fileId].concat(custom[first].fg ? [custom[first].fg.fileId] : []), left=urls.length;
    urls.forEach(function(id){   /* 첫 장은 누끼까지 받은 뒤 보인다 (인물이 나중에 튀어나오지 않게) */
      var img=new Image(); img.onload=img.onerror=function(){ if(--left===0) show(); }; img.src=Board.photoUrl(id,photoWidth());
    });
    setTimeout(show,2000);
  }
  /* 페이지 직접 편집(editor.js, WBS 18)이 표지 사진을 바꾼 뒤 슬라이드를 다시 만들고, 지금 보이는 분야를 알 때 쓴다 */
  window.__hero={
    rebuild:function(custom,videos){ started=true; clearTimeout(timer); build(custom||{},videos||{}); show(); play(); },
    current:function(){ var s=slides[idx], m=s && s.className.match(/\bs-(\w+)/); return m ? m[1] : null; },
    show:function(k){ var i=-1; slides.forEach(function(s,n){ if(i<0 && s.classList.contains('s-'+k) && !s.classList.contains('more')) i=n; }); if(i>-1){ go(i); play(); } return i>-1; },
    names:NAMES, slots:SLOTS
  };
  if(window.Board) Board.load().then(function(d){ attached=!!(d&&d.photoMode==='attached'); start(d&&d.hero,d&&d.heroVideo); });
  else start(null);
  setTimeout(function(){ start(null); },3000);   /* 목록이 너무 늦으면 기본 사진으로 (이미 시작했으면 무시) */
})();

/* 섹션 단위 스크롤 — 마우스 · 터치패드를 쓰는 창에서 한 번 굴리면 다음 단위(아래 UNITS)의 머리(흰 띠 아래)로 넘어간다
   (2026-12-02 사용자, WBS 25.4 · 25.10).
   화면보다 긴 칸은 칸 안에서 일반 스크롤로 내용을 다 본 뒤 다음 칸으로 넘어간다(예전 「칸마다 넘기면 내용 확인이 불편」 피드백 반영).
   휴대폰 · 태블릿 터치, 움직임 줄이기 설정, 전체메뉴 · 크게 보기가 열려 있을 때는 일반 스크롤.
   예전(2026-10-21 ~ 12-01)에는 표지 ↔ 본문만 한 번에 넘겼다 */
(function(){
  /* 넘기는 단위 — 내용 높이를 재서 한 번에 대체로 한 화면이 보이게 나눔 (2026-12-02 사용자, WBS 25.10).
     [선택자, 몇 번째(보이는 것 중)]. 01 · 02 · 03 · 04 영역 머리는 늘 한 단위의 시작이다 */
  var UNITS=[   /* 한 화면씩 — 표지 · 소개+영상 · 01 추진목표+추진방법 · 추진체계 · 02 모집 및 선발 · 03 워크숍 · 멘토링+캠프 · 04 소식 (WBS 25.13) */
    ['#hero'],['#intro'],['.op-scr',0],['.op-scr',1],['#recruit'],['.op-scr',2],['.op-scr',3],['#news']
  ];
  /* 브라우저가 예전 main.html(.op-scr 묶음이 없는 것)을 기억한 채 이 파일만 새로 받으면 01 · 03을 건너뛰었다(2026-12-02) —
     묶음이 없으면 같은 자리의 블록으로 대신한다 */
  var FALLBACK={'.op-scr0':'#about','.op-scr1':'#system','.op-scr2':'#programs','.op-scr3':'#mentoring'};
  function pick(u){
    var list=[].slice.call(document.querySelectorAll(u[0])).filter(function(e){ return e.offsetHeight>0; });
    var e=list[u[1]||0]||null;
    if(!e && FALLBACK[u[0]+(u[1]||0)]) e=document.querySelector(FALLBACK[u[0]+(u[1]||0)]);
    return e;
  }
  var hd=document.getElementById('header');
  if(!document.getElementById('hero')) return;

  var mouse=window.matchMedia('(pointer:fine)'),
      still=window.matchMedia('(prefers-reduced-motion:reduce)'),
      root=document.documentElement,
      busy=false, waitQuiet=false, lastWheel=0, EDGE=6;

  function on(){ return mouse.matches && !still.matches && !document.body.classList.contains('menu-open') && !document.querySelector('.op-vfull') && root.style.overflow!=='hidden'; }
  function hdH(){ return hd ? hd.offsetHeight : 0; }

  /* 칸 목록: 문서 기준 시작(머리 높이만큼 위) · 끝 */
  function units(){
    var y=window.scrollY, h=hdH(), out=[];
    UNITS.forEach(function(u,i){
      var e=pick(u);
      if(!e) return;
      var r=e.getBoundingClientRect();
      out.push({top: i===0 ? 0 : Math.max(0,Math.round(r.top+y-h)), end: Math.round(r.bottom+y)});
    });
    out.sort(function(a,b){ return a.top-b.top; });
    for(var i=0;i<out.length-1;i++) out[i].end=Math.min(out[i].end,out[i+1].top+h);
    return out;
  }

  /* 이동할 위치를 정해 움직이면 true, 일반 스크롤에 맡기면 false */
  function step(dir){
    var list=units(); if(list.length<2) return false;
    var y=window.scrollY, vh=window.innerHeight, i=0, k;
    for(k=0;k<list.length;k++) if(list[k].top<=y+EDGE) i=k;
    var cur=list[i];
    if(dir>0){
      var rest=cur.end-(y+vh);
      if(rest>140){                                        /* 화면보다 조금 긴 단위 — 남은 부분을 한 번에 보여 줌, 아주 길면 일반 스크롤(남은 게 여백 정도면 바로 다음 단위로) */
        if(rest<vh*.8){ animate(cur.end-vh); return true; }
        return false;
      }
      if(!list[i+1]) return false;                        /* 마지막 칸 뒤(기관 로고 · 바닥)는 일반 스크롤 */
      animate(list[i+1].top); return true;
    }
    if(y>cur.top+EDGE){                                    /* 칸 중간 — 머리 가까이면 머리로, 아니면 일반 스크롤 */
      if(y-cur.top>vh*.9) return false;
      animate(cur.top); return true;
    }
    var prev=list[i-1]; if(!prev) return false;
    var ph=prev.end-prev.top;
    animate(ph>vh+EDGE ? Math.max(prev.top,cur.top-vh+hdH()) : prev.top);   /* 긴 이전 칸은 마지막 화면으로 */
    return true;
  }

  function animate(to){
    to=Math.max(0,Math.min(to,root.scrollHeight-window.innerHeight));
    var from=window.scrollY, d=to-from, t0=null, dur=750;
    if(Math.abs(d)<2) return;
    busy=true; root.style.scrollBehavior='auto';
    requestAnimationFrame(function f(t){
      if(t0===null) t0=t;
      var p=Math.min(1,(t-t0)/dur), e=p<.5 ? 4*p*p*p : 1-Math.pow(-2*p+2,3)/2;
      window.scrollTo(0,from+d*e);
      if(p<1) return requestAnimationFrame(f);
      root.style.scrollBehavior=''; busy=false; waitQuiet=true;
    });
  }

  window.addEventListener('wheel',function(e){
    if(!on() || e.ctrlKey || Math.abs(e.deltaY)<=Math.abs(e.deltaX)) return;
    var now=Date.now(), gap=now-lastWheel; lastWheel=now;
    if(busy){ e.preventDefault(); return; }
    /* 이동 직후 트랙패드 관성으로 이어지는 휠은 무시하고, 한 번 멈춘 뒤의 휠부터 받는다 */
    if(waitQuiet){
      if(gap<200){ e.preventDefault(); return; }
      waitQuiet=false;
    }
    if(step(e.deltaY>0?1:-1)) e.preventDefault();
  },{passive:false});

  var KEYS={PageDown:1,PageUp:-1,ArrowDown:1,ArrowUp:-1};
  window.addEventListener('keydown',function(e){
    var dir=e.key===' ' ? (e.shiftKey?-1:1) : KEYS[e.key];
    if(!dir || !on() || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.target.closest && e.target.closest('input,textarea,select,button,[contenteditable]')) return;
    if(busy){ e.preventDefault(); return; }
    if(step(dir)) e.preventDefault();
  });
})();

/* 메인 소식 — 공지사항 · 언론홍보를 섞어 날짜 최신순 4개 (4차 피드백 B안). 같은 날이면 공지 먼저, 그 안에서는 posts.json 순서.
   줄은 board.js의 목록 줄을 그대로 쓴다(본문·사진·첨부가 없는 공지는 누를 수 없음, 기사는 새 탭, 언론사는 제목 앞 — decisions.md 4절).
   앞에 「공지」 · 「언론홍보」 이름표를 붙이고 날짜는 MM.DD로 줄인다. 불러오지 못해도 나머지 화면은 그대로. */
(function(){
  var ul=document.querySelector('[data-board="latest"]');
  if(!ul || !window.Board) return;
  function msg(t){ var li=document.createElement('li'); li.className='bd-msg'; li.textContent=t; ul.appendChild(li); }
  function tag(list,kind){ return list.map(function(p,i){ return { p:p, kind:kind, i:i }; }); }
  Board.load().then(function(d){
    if(!d) return msg(Board.MSG.fail);
    var list=tag(d.notices,'공지').concat(tag(d.press,'언론홍보')).sort(function(a,b){
      var x=String(a.p.date||''), y=String(b.p.date||'');
      return x!==y ? (x<y ? 1 : -1) : a.kind!==b.kind ? (a.kind==='공지' ? -1 : 1) : a.i-b.i;
    });
    if(!list.length) return msg('등록된 소식이 없습니다.');
    list.slice(0,4).forEach(function(x){
      var li=x.kind==='공지' ? Board.noticeItem(x.p,'news.html#notice/'+encodeURIComponent(x.p.id),false) : Board.pressItem(x.p),
          a=li.firstChild, k=document.createElement('span'), dt=a.querySelector('.d');
      k.className='kind'; k.textContent=x.kind;
      a.insertBefore(k,a.firstChild);
      dt.textContent=String(x.p.date||'').slice(5).replace('-','.');
      ul.appendChild(li);
    });
  });
})();
