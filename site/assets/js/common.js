/* ============================================================
   2026 K예술영재 프로젝트 — common.js
   헤더 / 전체메뉴 / 푸터 공통 템플릿 + 공통 인터랙션
   ▣ 메뉴를 바꾸려면 아래 SITEMAP 하나만 수정하면
     헤더·전체메뉴·푸터가 모두 함께 바뀝니다.
   ============================================================ */
var SITE = {
  name : "K예술영재 프로젝트",   /* 연도는 뺌 — 해마다 그대로 쓰게 (2026-11-30 사용자, WBS 23) */
  brand: "K예술영재 프로젝트",       /* 머리 로고 그림의 대체 글자 · 푸터 첫 줄 (로고 위 작은 2026은 2026-10-28 차장님 피드백으로 뺌) */
  host : "문화체육관광부",           /* 주최 (WBS 9.8) */
  org  : "한국예술영재교육연구원",   /* 주관 */
  mail : "kgifted2026@naver.com",
  /* SNS(머리 오른쪽 · 1100px 이하는 전체메뉴 안, WBS 9.9) — url을 넣으면 새 탭 링크가 된다. 비어 있으면 아이콘만 보이고 눌러도 이동하지 않는다.
     주소는 2026-10-14 차장님 전달. 2026-11-12 사용자 「kartsgifted → kartsproject로 바뀐 계정 확인」 — 인스타그램 · 스레드는 @kartsproject로 바뀜
     (옛 kartgifted · kartsgifted는 없는 계정). 유튜브 · 틱톡은 아직 @kartsgifted(@kartsproject는 없는 계정, 2026-11-12 확인) */
  sns  : [
    { id:"youtube",   name:"유튜브",     url:"https://www.youtube.com/@kartsgifted" },
    { id:"instagram", name:"인스타그램", url:"https://www.instagram.com/kartsproject/" },
    { id:"threads",   name:"스레드",     url:"https://www.threads.com/@kartsproject" },
    { id:"tiktok",    name:"틱톡",       url:"https://www.tiktok.com/@kartsgifted" }
  ]
};

/* SNS 아이콘 (24×24, 흰색은 CSS의 currentColor) */
var SNS_ICON = {
  youtube:'<path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>',
  instagram:'<rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17.4" cy="6.6" r="1.25" fill="currentColor"/>',
  threads:'<path fill="currentColor" d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/>',
  tiktok:'<path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>'
};

/* 한 페이지 사이트 (2026-12-01 사용자 · WBS 25) — 메뉴는 메인(main.html)의 영역 앵커로 바로 내려간다.
   메인에서는 home.js가 스크롤 위치에 맞춰 지금 영역의 메뉴(li.on)를 표시한다. sec: 그 메뉴가 가리키는 메인 영역 id(머리 메뉴 li의 data-nav).
   소식 목록(공지사항 · 언론홍보 · 갤러리)과 글 상세는 게시글이 쌓이므로 소식 페이지(news.html)에 그대로 둔다.
   예전 하위 페이지(about · recruit · programs · mentoring · camp.html)는 지우지 않고 남겨 두었다 — 메뉴에서는 연결하지 않음 */
var SITEMAP = [
  { id:"about", sec:"about", en:"ABOUT", ko:"사업소개", href:"main.html#about", pages:["about"], sub:[
      {t:"프로젝트 소개", h:"main.html#intro"},
      {t:"추진목표",     h:"main.html#goal"},
      {t:"추진방법",     h:"main.html#method"},
      {t:"추진체계",     h:"main.html#system"}
  ]},
  /* 해마다 새 연도는 메인 「모집 및 선발」의 연도 선택 상자에 더한다 */
  { id:"recruit", sec:"recruit", en:"RECRUIT", ko:"모집 및 선발", href:"main.html#recruit", pages:["recruit"], sub:[
      {t:"선발개요 · 모집요강", h:"main.html#recruit"}
  ]},
  { id:"programs", sec:"programs", en:"PROGRAMS", ko:"프로그램", href:"main.html#programs", pages:["programs","mentoring","camp"], sub:[
      {t:"분야별 워크숍", h:"main.html#workshop"},
      {t:"심화 멘토링",   h:"main.html#mentoring"},
      {t:"겨울캠프",     h:"main.html#camp"}
  ]},
  { id:"news", sec:"news", en:"NEWS", ko:"소식", href:"main.html#news", pages:["news"], sub:[
      {t:"공지사항",   h:"news.html#notice"},
      {t:"언론홍보",   h:"news.html#press"},
      {t:"갤러리",     h:"news.html#gallery"}
  ]}
];

/* ---------- 헤더 / 전체메뉴 / 푸터 렌더 ---------- */
(function(){
  var cur = document.body.dataset.page || "";

  var gnb = SITEMAP.map(function(m){
    var on = m.id===cur || (m.pages && m.pages.indexOf(cur)>=0);
    return '<li class="'+(on?'on':'')+'" data-nav="'+m.sec+'"><a href="'+m.href+'">'+m.ko+'</a></li>';
  }).join('');

  /* SNS 아이콘 줄 — 머리(.hd-sns) · 전체메뉴(.am-sns) · 푸터(.ft-sns)에 같은 모양으로 */
  function snsLinks(cls){
    return '<div class="'+cls+'">'+SITE.sns.map(function(s){
      var svg = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">'+SNS_ICON[s.id]+'</svg>';
      return s.url
        ? '<a href="'+s.url+'" target="_blank" rel="noopener noreferrer" aria-label="'+s.name+' (새 창)" title="'+s.name+'">'+svg+'</a>'
        : '<a aria-label="'+s.name+' (준비 중)" title="'+s.name+'">'+svg+'</a>';
    }).join('')+'</div>';
  }

  /* 머리 (WBS 11.3 시안 1) — 모든 페이지 늘 흰 띠: 왼쪽 「☰ MENU」(전체메뉴), 가운데 이름(작은 2026 + 굵은 이름, 첫 화면으로),
     오른쪽 메뉴 4개 │ SNS 4개(2026-10-23 사용자 결정 A안). 1100px 이하는 SNS를 전체메뉴 안으로, 768px 이하는 이름 + 오른쪽 ☰만 (common.css) */
  var header =
  '<div class="inner hd-in">'+
    '<button class="ham" type="button" aria-label="전체메뉴">'+
      '<span class="ham-i" aria-hidden="true"><span></span><span></span><span></span></span><span class="ham-t" aria-hidden="true">MENU</span>'+
    '</button>'+
    '<a href="main.html" class="logo" aria-label="'+SITE.name+' 처음으로">'+
      /* 로고 — 벡터(SVG)를 그대로 넣어 어떤 화면에서도 또렷하게, 색은 글자색(currentColor)을 따른다: 흰 띠 위 진한 색 · 표지 위 흰색.
         예전에는 그림 파일 + 흰색으로 바꾸는 필터를 썼다 (2026-12-02 사용자, WBS 25.16). 원본은 assets/img/logo-main.svg */
      '<svg class="nm" xmlns="http://www.w3.org/2000/svg" viewBox="6.69 0.14 449.45 140.44" width="128.01" height="40" fill="currentColor" role="img" aria-label="'+SITE.brand+'" focusable="false"><g><g><path d="M137.22,56.88c0-19.34,3.95-34.24,16.91-34.24s15.98,14.9,15.98,34.24-3.87,35.35-15.98,35.35S137.22,76.22,137.22,56.88ZM158.67,56.96c0-11.24-1.09-29.98-4.54-29.98-3.62,0-4.55,18.74-4.55,29.98s.93,30.84,4.55,30.84S158.67,68.29,158.67,56.96ZM173.81,36.09h-2.44v13.55h2.44l1.26-4.69h5.39v17.72h-5.39l-1.26-4.6h-2.44v13.55h2.44l1.26-4.69h5.39v20.27h-3.7v4.18h15.9l.17-68.15h-16.07v4.18h3.7v13.28h-5.39L173.81,36.09ZM212.68,91.38v-4.18h-3.53l.16-59.79h3.54v-4.18h-15.99v68.15H212.68Z"/><path d="M267.53,46.57v-3.75h4.46l-31.55-15.84v15.84h4.29v3.75h-23.89v-3.75h5.3v-16.69h-3.53v-3.75h33.31v3.75h-3.53l38.87,20.44H267.53ZM263.58,61.65h4.37v4.17h-23.13v-4.17h4.54v-5.71h-21.96l-6.56,4.35v-8.1h72.6v8.1l-6.56-4.35h-23.3V61.65ZM293.44,82.09l-3.87,10.14h-68.64v-3.75h4.54v-7.49h-4.63v-3.75h53.17v-5.2h-46.61l-6.56,1.79v-5.54h72.01v3.75h-4.54v8.95h-48.54v7.49C247.68,88.4,284.78,89.42,293.44,82.09Z"/><path d="M301.52,41.97c0-10.73,6.9-19.25,20.11-19.25s20.36,8.52,20.36,19.25-6.82,20.11-20.36,20.11S301.52,53.13,301.52,41.97ZM303.79,80.39c0-7.67,12.62-13.46,36.09-13.46,21.12,0,34.66,5.79,34.66,13.46s-13.46,13.71-34.66,13.71C316.33,94.1,303.79,88.06,303.79,80.39ZM329.12,41.97c0-9.2-2.11-16.01-7.49-16.01s-7.07,6.81-7.07,16.01,2.02,17.04,7.07,17.04C326.93,59.01,329.12,51.6,329.12,41.97ZM360.07,80.39c0-5.79-8.58-9.03-20.19-9.03s-20.52,3.24-20.52,9.03c0,5.45,8.49,9.28,20.52,9.28S360.07,85.84,360.07,80.39ZM349.31,52.96l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06v-11.41h-7.06l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06l-.08-5.62h-4.38v-4.18h22.46v4.18h-4.54v31.09h4.54v4.17h-22.29v-4.17h4.38l-.09-5.54H349.31Z"/><path d="M406.18,91.46v-3.74h2.1l-8.83-60.66-.26,60.66h3.71v3.74h-20.53v-3.74h5.05l.25-60.74h-3.53v-3.75h29.1v3.75h-9l9.51,64.48H406.18ZM434.61,23.32h-16.32v4.17h2.86v61.67h-2.86v2.47h16.32l.09-39.86h4.12v39.86h16.15v-2.47h-2.69V27.49h2.86v-4.17h-16.32v24.19h-4.12L434.61,23.32Z"/></g><path d="M48.39,1.14h91.71q-7.81,1.41-13.66,4.94t-11.57,9.11-14.15,14.2-9.96,10.45-1.53,3.96q0,1.7,1.95,4.17,1.95,2.47,17.56,21.69,15.61,19.21,28.99,34.61,13.38,15.4,24.6,23.59,11.22,8.19,21.81,8.2,8.78,0,13.73-5.53,4.95-5.53,4.95-13.33,0-3.68-1.53-6.02-1.54-2.34-3.21-4.61,0-1.98,1.6-2.76,1.6-.78,3.14-.78,4.04,0,6.06,3.67,2.02,3.67,2.02,9.17,0,9.46-7.04,16.59-7.03,7.12-18.46,7.12-14.36,0-30.18-11.07-15.82-11.09-32.12-28.23-16.31-17.15-46.14-50.88v33.59q0,8.33,3.49,11.57,3.48,3.25,8.5,5.37h-47.53q10.03-2.26,13.73-6.64,3.69-4.37,3.69-10.3V15.95q0-5.92-3.83-8.6-3.84-2.68-8.99-2.69-15.05,0-23.21,7.13-8.15,7.13-8.15,21.81,0,13.97,6.2,24.2,6.2,10.23,20.56,14.61-17.84,0-25.79-9.88-7.94-9.88-7.94-25.27,0-16.51,11.99-26.32Q31.66,1.14,48.39,1.14ZM76.96,15.95v28.37q7.39-7.34,19.72-19.33,12.34-12,14.5-14.4,2.16-2.4,2.16-3.67,0-2.12-2.86-2.75-2.86-.64-8.01-.64h-4.18q-10.6,0-15.96,2.19Q76.96,7.91,76.96,15.95Z"/></g><g><g><g><path d="M137.22,56.88c0-19.34,3.95-34.24,16.91-34.24s15.98,14.9,15.98,34.24-3.87,35.35-15.98,35.35S137.22,76.22,137.22,56.88ZM158.67,56.96c0-11.24-1.09-29.98-4.54-29.98-3.62,0-4.55,18.74-4.55,29.98s.93,30.84,4.55,30.84S158.67,68.29,158.67,56.96ZM173.81,36.09h-2.44v13.55h2.44l1.26-4.69h5.39v17.72h-5.39l-1.26-4.6h-2.44v13.55h2.44l1.26-4.69h5.39v20.27h-3.7v4.18h15.9l.17-68.15h-16.07v4.18h3.7v13.28h-5.39L173.81,36.09ZM212.68,91.38v-4.18h-3.53l.16-59.79h3.54v-4.18h-15.99v68.15H212.68Z"/><path d="M267.53,46.57v-3.75h4.46l-31.55-15.84v15.84h4.29v3.75h-23.89v-3.75h5.3v-16.69h-3.53v-3.75h33.31v3.75h-3.53l38.87,20.44H267.53ZM263.58,61.65h4.37v4.17h-23.13v-4.17h4.54v-5.71h-21.96l-6.56,4.35v-8.1h72.6v8.1l-6.56-4.35h-23.3V61.65ZM293.44,82.09l-3.87,10.14h-68.64v-3.75h4.54v-7.49h-4.63v-3.75h53.17v-5.2h-46.61l-6.56,1.79v-5.54h72.01v3.75h-4.54v8.95h-48.54v7.49C247.68,88.4,284.78,89.42,293.44,82.09Z"/><path d="M301.52,41.97c0-10.73,6.9-19.25,20.11-19.25s20.36,8.52,20.36,19.25-6.82,20.11-20.36,20.11S301.52,53.13,301.52,41.97ZM303.79,80.39c0-7.67,12.62-13.46,36.09-13.46,21.12,0,34.66,5.79,34.66,13.46s-13.46,13.71-34.66,13.71C316.33,94.1,303.79,88.06,303.79,80.39ZM329.12,41.97c0-9.2-2.11-16.01-7.49-16.01s-7.07,6.81-7.07,16.01,2.02,17.04,7.07,17.04C326.93,59.01,329.12,51.6,329.12,41.97ZM360.07,80.39c0-5.79-8.58-9.03-20.19-9.03s-20.52,3.24-20.52,9.03c0,5.45,8.49,9.28,20.52,9.28S360.07,85.84,360.07,80.39ZM349.31,52.96l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06v-11.41h-7.06l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06l-.08-5.62h-4.38v-4.18h22.46v4.18h-4.54v31.09h4.54v4.17h-22.29v-4.17h4.38l-.09-5.54H349.31Z"/><path d="M406.18,91.46v-3.74h2.1l-8.83-60.66-.26,60.66h3.71v3.74h-20.53v-3.74h5.05l.25-60.74h-3.53v-3.75h29.1v3.75h-9l9.51,64.48H406.18ZM434.61,23.32h-16.32v4.17h2.86v61.67h-2.86v2.47h16.32l.09-39.86h4.12v39.86h16.15v-2.47h-2.69V27.49h2.86v-4.17h-16.32v24.19h-4.12L434.61,23.32Z"/></g><g><path d="M137.22,56.88c0-19.34,3.95-34.24,16.91-34.24s15.98,14.9,15.98,34.24-3.87,35.35-15.98,35.35S137.22,76.22,137.22,56.88ZM158.67,56.96c0-11.24-1.09-29.98-4.54-29.98-3.62,0-4.55,18.74-4.55,29.98s.93,30.84,4.55,30.84S158.67,68.29,158.67,56.96ZM173.81,36.09h-2.44v13.55h2.44l1.26-4.69h5.39v17.72h-5.39l-1.26-4.6h-2.44v13.55h2.44l1.26-4.69h5.39v20.27h-3.7v4.18h15.9l.17-68.15h-16.07v4.18h3.7v13.28h-5.39L173.81,36.09ZM212.68,91.38v-4.18h-3.53l.16-59.79h3.54v-4.18h-15.99v68.15H212.68Z"/><path d="M267.53,46.57v-3.75h4.46l-31.55-15.84v15.84h4.29v3.75h-23.89v-3.75h5.3v-16.69h-3.53v-3.75h33.31v3.75h-3.53l38.87,20.44H267.53ZM263.58,61.65h4.37v4.17h-23.13v-4.17h4.54v-5.71h-21.96l-6.56,4.35v-8.1h72.6v8.1l-6.56-4.35h-23.3V61.65ZM293.44,82.09l-3.87,10.14h-68.64v-3.75h4.54v-7.49h-4.63v-3.75h53.17v-5.2h-46.61l-6.56,1.79v-5.54h72.01v3.75h-4.54v8.95h-48.54v7.49C247.68,88.4,284.78,89.42,293.44,82.09Z"/><path d="M301.52,41.97c0-10.73,6.9-19.25,20.11-19.25s20.36,8.52,20.36,19.25-6.82,20.11-20.36,20.11S301.52,53.13,301.52,41.97ZM303.79,80.39c0-7.67,12.62-13.46,36.09-13.46,21.12,0,34.66,5.79,34.66,13.46s-13.46,13.71-34.66,13.71C316.33,94.1,303.79,88.06,303.79,80.39ZM329.12,41.97c0-9.2-2.11-16.01-7.49-16.01s-7.07,6.81-7.07,16.01,2.02,17.04,7.07,17.04C326.93,59.01,329.12,51.6,329.12,41.97ZM360.07,80.39c0-5.79-8.58-9.03-20.19-9.03s-20.52,3.24-20.52,9.03c0,5.45,8.49,9.28,20.52,9.28S360.07,85.84,360.07,80.39ZM349.31,52.96l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06v-11.41h-7.06l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06l-.08-5.62h-4.38v-4.18h22.46v4.18h-4.54v31.09h4.54v4.17h-22.29v-4.17h4.38l-.09-5.54H349.31Z"/><path d="M406.18,91.46v-3.74h2.1l-8.83-60.66-.26,60.66h3.71v3.74h-20.53v-3.74h5.05l.25-60.74h-3.53v-3.75h29.1v3.75h-9l9.51,64.48H406.18ZM434.61,23.32h-16.32v4.17h2.86v61.67h-2.86v2.47h16.32l.09-39.86h4.12v39.86h16.15v-2.47h-2.69V27.49h2.86v-4.17h-16.32v24.19h-4.12L434.61,23.32Z"/></g><g><path d="M137.22,56.88c0-19.34,3.95-34.24,16.91-34.24s15.98,14.9,15.98,34.24-3.87,35.35-15.98,35.35S137.22,76.22,137.22,56.88ZM158.67,56.96c0-11.24-1.09-29.98-4.54-29.98-3.62,0-4.55,18.74-4.55,29.98s.93,30.84,4.55,30.84S158.67,68.29,158.67,56.96ZM173.81,36.09h-2.44v13.55h2.44l1.26-4.69h5.39v17.72h-5.39l-1.26-4.6h-2.44v13.55h2.44l1.26-4.69h5.39v20.27h-3.7v4.18h15.9l.17-68.15h-16.07v4.18h3.7v13.28h-5.39L173.81,36.09ZM212.68,91.38v-4.18h-3.53l.16-59.79h3.54v-4.18h-15.99v68.15H212.68Z"/><path d="M267.53,46.57v-3.75h4.46l-31.55-15.84v15.84h4.29v3.75h-23.89v-3.75h5.3v-16.69h-3.53v-3.75h33.31v3.75h-3.53l38.87,20.44H267.53ZM263.58,61.65h4.37v4.17h-23.13v-4.17h4.54v-5.71h-21.96l-6.56,4.35v-8.1h72.6v8.1l-6.56-4.35h-23.3V61.65ZM293.44,82.09l-3.87,10.14h-68.64v-3.75h4.54v-7.49h-4.63v-3.75h53.17v-5.2h-46.61l-6.56,1.79v-5.54h72.01v3.75h-4.54v8.95h-48.54v7.49C247.68,88.4,284.78,89.42,293.44,82.09Z"/><path d="M301.52,41.97c0-10.73,6.9-19.25,20.11-19.25s20.36,8.52,20.36,19.25-6.82,20.11-20.36,20.11S301.52,53.13,301.52,41.97ZM303.79,80.39c0-7.67,12.62-13.46,36.09-13.46,21.12,0,34.66,5.79,34.66,13.46s-13.46,13.71-34.66,13.71C316.33,94.1,303.79,88.06,303.79,80.39ZM329.12,41.97c0-9.2-2.11-16.01-7.49-16.01s-7.07,6.81-7.07,16.01,2.02,17.04,7.07,17.04C326.93,59.01,329.12,51.6,329.12,41.97ZM360.07,80.39c0-5.79-8.58-9.03-20.19-9.03s-20.52,3.24-20.52,9.03c0,5.45,8.49,9.28,20.52,9.28S360.07,85.84,360.07,80.39ZM349.31,52.96l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06v-11.41h-7.06l-1.27,3.83h-2.44v-11.84h2.44l1.27,3.75h7.06l-.08-5.62h-4.38v-4.18h22.46v4.18h-4.54v31.09h4.54v4.17h-22.29v-4.17h4.38l-.09-5.54H349.31Z"/><path d="M406.18,91.46v-3.74h2.1l-8.83-60.66-.26,60.66h3.71v3.74h-20.53v-3.74h5.05l.25-60.74h-3.53v-3.75h29.1v3.75h-9l9.51,64.48H406.18ZM434.61,23.32h-16.32v4.17h2.86v61.67h-2.86v2.47h16.32l.09-39.86h4.12v39.86h16.15v-2.47h-2.69V27.49h2.86v-4.17h-16.32v24.19h-4.12L434.61,23.32Z"/></g></g><path d="M48.39,1.14h91.71q-7.81,1.41-13.66,4.94t-11.57,9.11-14.15,14.2-9.96,10.45-1.53,3.96q0,1.7,1.95,4.17,1.95,2.47,17.56,21.69,15.61,19.21,28.99,34.61,13.38,15.4,24.6,23.59,11.22,8.19,21.81,8.2,8.78,0,13.73-5.53,4.95-5.53,4.95-13.33,0-3.68-1.53-6.02-1.54-2.34-3.21-4.61,0-1.98,1.6-2.76,1.6-.78,3.14-.78,4.04,0,6.06,3.67,2.02,3.67,2.02,9.17,0,9.46-7.04,16.59-7.03,7.12-18.46,7.12-14.36,0-30.18-11.07-15.82-11.09-32.12-28.23-16.31-17.15-46.14-50.88v33.59q0,8.33,3.49,11.57,3.48,3.25,8.5,5.37h-47.53q10.03-2.26,13.73-6.64,3.69-4.37,3.69-10.3V15.95q0-5.92-3.83-8.6-3.84-2.68-8.99-2.69-15.05,0-23.21,7.13-8.15,7.13-8.15,21.81,0,13.97,6.2,24.2,6.2,10.23,20.56,14.61-17.84,0-25.79-9.88-7.94-9.88-7.94-25.27,0-16.51,11.99-26.32Q31.66,1.14,48.39,1.14ZM76.96,15.95v28.37q7.39-7.34,19.72-19.33,12.34-12,14.5-14.4,2.16-2.4,2.16-3.67,0-2.12-2.86-2.75-2.86-.64-8.01-.64h-4.18q-10.6,0-15.96,2.19Q76.96,7.91,76.96,15.95Z"/></g><text class="nm-sub" x="455" y="134" text-anchor="end" font-size="36" font-weight="600" aria-hidden="true">프로젝트</text></svg>'+   /* 「술영재」 아래 「프로젝트」 (2026-12-02 사용자, WBS 25.59) */
    '</a>'+
    '<div class="hd-r"><nav><ul id="gnb">'+gnb+'</ul></nav>'+snsLinks('hd-sns')+'</div>'+
  '</div>';

  /* 전체메뉴 — 메뉴 이름만(영문 이름표는 같은 말이라 뺌, 시안 1) */
  var cols = SITEMAP.map(function(m){
    return '<div class="col"><h3>'+m.ko+'</h3><ul>'+
      m.sub.map(function(s){return '<li><a href="'+s.h+'">'+s.t+'</a></li>'}).join('')+
    '</ul></div>';
  }).join('');
  var allmenu = '<div class="inner"><div class="cols">'+cols+'</div>'+snsLinks('am-sns')+'</div>';

  /* 푸터 (WBS 11.3 시안 1) — 검정 띠: 왼쪽 이름 · 기관 로고 두 개(2026-11-04), 오른쪽 문의 · 운영 · SNS 아이콘 */
  var footer =
  /* 2026-12-07 사용자(WBS 25.67): 기관 로고 · SNS(머리에 있음)는 빼고 이름 · 문의 · 운영을 한 줄로 */
  '<div class="inner ft-in">'+
    '<p class="ft-line"><b class="ft-name">'+SITE.brand+'</b>'+
      '<span><em>문의</em><a href="mailto:'+SITE.mail+'" data-site="mail">'+SITE.mail+'</a></span>'+
      '<span><em>운영</em>'+SITE.org+'</span></p>'+
    /* 아래 「© 연도 K예술영재 프로젝트」 줄은 2026-12-02 사용자 요청으로 뺌(WBS 25.15) */
  '</div>';

  function fill(id,html,tag,cls){
    var el=document.getElementById(id);
    if(!el){el=document.createElement(tag||'div');el.id=id;if(cls)el.className=cls;document.body.appendChild(el)}
    el.innerHTML=html;
    return el;
  }
  fill('header',header,'header');
  fill('allmenu',allmenu);
  fill('footer',footer,'footer');

  /* ---------- 하위 목록 — 머리 메뉴 판(8.12) · 경로 표시 「프로그램 ▾」(8.9). 모두 SITEMAP의 sub로 만든다 ----------
     지금 페이지 항목은 aria-current. 같은 페이지의 탭 항목(about.html#system 등)은 지금 보는 탭을 따라간다(아래 탭 코드가 __navTab 호출) */
  function pageOf(h){ return h.split('#')[0].replace(/\.html$/,''); }
  function subList(m,cls){
    var ul=document.createElement('ul'); ul.className=cls;
    m.sub.forEach(function(s){
      var li=document.createElement('li'), a=document.createElement('a');
      a.href=s.h; a.textContent=s.t;
      if(s.h.indexOf('#')<0 && pageOf(s.h)===cur) a.setAttribute('aria-current','page');
      li.appendChild(a); ul.appendChild(li);
    });
    return ul;
  }
  window.__navTab=function(tab){
    document.querySelectorAll('.gnb-list a[href*="#"]').forEach(function(a){
      var h=a.getAttribute('href');
      if(pageOf(h)===cur && h.split('#')[1]===tab) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
  };

  /* ---------- 머리 메뉴 판 (WBS 8.12 → 11.3) — PC(1101px 이상)에서 메뉴 줄에 마우스를 올리거나 Tab으로 들어가면
     머리 아래 흰 판(전체 폭, common.css)이 내려오고, 메뉴마다 목록이 그 글자 밑에 놓인다. 메뉴 줄 · 판 밖으로 나가거나 Esc · 항목을 누르면 닫힌다 ---------- */
  var hdEl=document.getElementById('header'), nav=hdEl.querySelector('nav'),
      panel=document.createElement('div'), pc=window.matchMedia('(min-width:1101px)'),
      shut=false, leaveT=null;   /* shut: Esc · 항목 누름으로 닫은 뒤 마우스가 한 번 나갈 때까지 다시 열지 않음 */
  var gnbItems=document.querySelectorAll('#gnb > li');
  SITEMAP.forEach(function(m,i){ gnbItems[i].appendChild(subList(m,'gnb-list')); });
  panel.className='gnb-panel'; panel.setAttribute('aria-hidden','true');
  nav.appendChild(panel);   /* nav 안 — 마우스가 판 위에 있어도 메뉴 줄 안으로 친다 */
  function panelHeight(){   /* 판 높이 = 가장 긴 목록. 구분선 길이도 이 값을 쓴다 */
    var h=0; document.querySelectorAll('.gnb-list').forEach(function(u){ h=Math.max(h,u.offsetHeight); });
    hdEl.style.setProperty('--gnb-panel-h',h+'px');
    spreadLists();
  }
  /* 목록끼리 겹치지 않게 (2026-12-17 사용자, WBS 25.79) — 목록은 메뉴 글자 가운데 밑에 놓이는데 「선발개요 · 모집요강」처럼 긴 항목은
     옆 목록과 겹친다. 왼쪽부터 앞 목록 오른쪽 끝 + 간격보다 왼쪽이면 오른쪽으로 밀고, 민 만큼의 평균을 다시 빼서 전체를 가운데로 둔다 */
  function spreadLists(){
    var lists=[].slice.call(document.querySelectorAll('.gnb-list')), GAP=28;
    lists.forEach(function(u){ u.style.marginLeft=''; });
    var r=lists.map(function(u){ var b=u.getBoundingClientRect(); return {l:b.left,w:b.width}; }), dx=[], end=-Infinity;
    r.forEach(function(b,i){ var l=Math.max(b.l,end+GAP); dx[i]=l-b.l; end=l+b.w; });
    var mean=dx.reduce(function(a,b){return a+b},0)/(dx.length||1);
    lists.forEach(function(u,i){ var d=Math.round(dx[i]-mean); if(d) u.style.marginLeft=d+'px'; });
  }
  function setNav(open){
    clearTimeout(leaveT);
    if(open) panelHeight();   /* 웹글꼴이 늦게 들어와 목록 높이가 바뀌어도 열 때마다 맞춘다 */
    hdEl.classList.toggle('nav-open', open && pc.matches && !document.body.classList.contains('menu-open'));   /* 전체메뉴(☰) 연 동안은 펼치지 않음 */
  }
  function enter(){ clearTimeout(leaveT); if(!shut) setNav(true); }
  function leave(){ clearTimeout(leaveT); leaveT=setTimeout(function(){ shut=false; setNav(false); },120); }   /* 글자와 판 사이를 지나는 동안 끊기지 않게 */
  [nav,panel].forEach(function(el){ el.addEventListener('mouseenter',enter); el.addEventListener('mouseleave',leave); });
  var quiet=false;   /* Esc로 닫으며 포커스를 메뉴 글자로 옮길 때는 다시 열지 않음 */
  nav.addEventListener('focusin',function(){ if(quiet){ quiet=false; return; } shut=false; setNav(true); });
  nav.addEventListener('focusout',function(e){ if(!nav.contains(e.relatedTarget)) setNav(false); });
  nav.addEventListener('click',function(e){ if(e.target.closest('.gnb-list a')){ shut=true; setNav(false); } });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape' || !hdEl.classList.contains('nav-open')) return;
    shut=true; setNav(false);
    var f=document.activeElement, word=f && f.closest && f.closest('.gnb-list') && f.closest('#gnb > li').querySelector('a');
    if(word){ quiet=true; word.focus(); }   /* 숨는 목록 안에 있던 포커스를 그 메뉴 글자로 */
  });
  window.addEventListener('resize',panelHeight); panelHeight();
  /* 1100px 이하로 줄면 판을 닫는다. ☰ 전체메뉴는 PC에서도 쓴다 (WBS 9.9 — 8.12의 PC 숨김을 되돌림) */
  pc.addEventListener('change',function(e){ if(!e.matches) setNav(false); });

  document.querySelectorAll('#crumb [data-menu]').forEach(function(li){
    var m=SITEMAP.filter(function(x){return x.id===li.dataset.menu})[0];
    if(!m) return;
    var btn=document.createElement('button'), caret=document.createElement('span'), list=subList(m,'crumb-sub');
    btn.type='button'; btn.className='crumb-btn'; btn.textContent=m.ko;
    caret.className='crumb-caret'; caret.setAttribute('aria-hidden','true'); caret.textContent='▾';
    btn.appendChild(caret);
    list.id='crumb-sub-'+m.id; list.hidden=true;
    btn.setAttribute('aria-controls',list.id); btn.setAttribute('aria-expanded','false');
    li.textContent=''; li.className='crumb-menu';
    li.appendChild(btn); li.appendChild(list);
    function set(open){ list.hidden=!open; btn.setAttribute('aria-expanded',String(open)); }
    btn.addEventListener('click',function(){ set(list.hidden); });
    document.addEventListener('click',function(e){ if(!li.contains(e.target)) set(false); });   /* 바깥을 누르면 닫힘 */
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !list.hidden){ set(false); btn.focus(); } });
  });
  if(!document.querySelector('.top')){
    var b=document.createElement('button');b.className='top';b.type='button';
    b.setAttribute('aria-label','맨 위로');b.innerHTML='&#8593;';document.body.appendChild(b);
  }
  /* 맨 아래로 (2026-10-21 사용자 요청, 모든 페이지) — 맨 위로 단추 위에 같은 모양. 페이지가 짧거나 맨 아래 근처면 숨김 */
  if(!document.querySelector('.go-end')){
    var e2=document.createElement('button');e2.className='go-end';e2.type='button';
    e2.setAttribute('aria-label','맨 아래로');e2.innerHTML='&#8595;';document.body.appendChild(e2);
  }

  /* ---------- 인터랙션 ---------- */
  /* 시안 1: 머리는 늘 흰 띠 — 메인 표지 위 투명 머리(.solid 바꾸기)는 쓰지 않는다 */
  var topBtn=document.querySelector('.top'),
      endBtn=document.querySelector('.go-end'), hero=document.getElementById('hero');
  function onScroll(){
    var y=window.scrollY, max=document.documentElement.scrollHeight-window.innerHeight;
    topBtn.classList.toggle('on', y>600);
    endBtn.classList.toggle('on', max>600 && y<max-200 && !(hero && y<hero.offsetHeight-120));   /* 메인 표지 위에서는 숨김(오른쪽 아래 분야 탭과 겹침) */
  }
  window.addEventListener('scroll',onScroll,{passive:true}); window.addEventListener('resize',onScroll); window.addEventListener('load',onScroll); onScroll();
  topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  endBtn.addEventListener('click',function(){window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})});

  document.querySelector('.ham').addEventListener('click',function(){
    if(document.body.classList.toggle('menu-open')) setNav(false);   /* 펼친 메뉴 판은 닫고 전체메뉴를 연다 */
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') document.body.classList.remove('menu-open'); });

  /* reveal */
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
  },{threshold:.12});
  document.querySelectorAll('[data-rv]').forEach(function(el){io.observe(el)});
  window.__rvObserve=function(root){ (root||document).querySelectorAll('[data-rv]:not(.on)').forEach(function(el){io.observe(el)}); };
})();

/* ---------- 서브페이지 탭 ---------- */
(function(){
  var tabs=document.getElementById('tabs');
  if(!tabs) return;
  var btns=tabs.querySelectorAll('button'),
      panels=document.querySelectorAll('.panel');

  function open(id,push){
    btns.forEach(function(b){b.classList.toggle('on',b.dataset.tab===id)});
    panels.forEach(function(p){p.classList.toggle('on',p.id===id)});
    var c=document.querySelector('#crumb ol > li:last-child'),   /* ol > : 「프로그램 ▾」 목록 안의 li는 빼고 */
        b=tabs.querySelector('[data-tab="'+id+'"]');
    if(c&&b) c.textContent=b.textContent;
    if(window.__navTab) window.__navTab(id);   /* 머리 메뉴 판의 지금 탭 표시 */
    if(push) history.replaceState(null,'','#'+id);
    if(window.__rvObserve) window.__rvObserve(document.getElementById(id));
  }
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      open(b.dataset.tab,true);
      var y=document.getElementById('tabs').offsetTop;
      if(window.scrollY>y) window.scrollTo({top:y,behavior:'smooth'});
    });
  });
  /* 해시의 / 앞부분이 탭 이름 (#notice/N-0003 → 공지사항 탭 안의 글 상세, news.js) */
  function tabOf(){
    var h=location.hash.replace('#','').split('/')[0];
    return h && document.getElementById(h) ? h : '';
  }
  var hash=tabOf();
  open(hash || btns[0].dataset.tab,false);
  if(hash){ /* 해시로 들어와도 서브비주얼부터 보이도록 위치 보정 */
    window.scrollTo(0, Math.max(0, tabs.offsetTop - 1));
  }
  window.addEventListener('hashchange',function(){
    var h=tabOf();
    if(h) open(h,false);
  });
})();

/* ---------- 줄바꿈 단위 (2026-11-04 사용자 요청) ----------
   되도록 줄이 바뀌지 않게, 바뀔 때는 어절 · 문장 · 내용 묶음 단위로.
   · 어절: body의 word-break:keep-all (common.css) — 낱말 가운데서 끊지 않는다
   · 묶음: 괄호 (…), 날짜(2026. 5. 18.(월)), 「…」는 안의 띄어쓰기를 붙임표 없는 공백(NBSP)으로 바꿔 한 줄에 둔다(15자까지)
   · 나열 기호: 「음악 · 무용」 「기악 — 피아노」 「1. 1. ~ 12. 31.」의 · — ~ 는 앞말에 붙여 줄 머리에 오지 않게
   · 문장: 문장이 둘 이상인 글은 문장마다 .ln-s(inline-block)로 감싸, 넘칠 때 문장 앞에서 먼저 줄이 바뀐다
   운영진이 쓴 글(공지 본문 · 목록 · 갤러리 등 board.js · news.js · program-photos.js가 넣는 것)은 건드리지 않는다.
   글자는 textContent · DOM으로만 다룬다(innerHTML 없음). */
(function(){
  var SEL = 'main p, main dd, main dt, main li > h3, main h2, main h3, main b, #sv .desc, #sv h1, footer p';
  var SENTENCE = 'P,DD';                                  // 문장 단위로 감쌀 칸
  var INLINE = /^(B|EM|STRONG|A|SMALL|I|U|SPAN|MARK|BR)$/;
  var SKIP = '[data-board],.post-body,.mn-nw-list,.pg-photos,.zv,.rc-guide,.nw-list,[data-photo]';
  var NB = ' ';

  function simple(el){
    if(el.closest(SKIP)) return false;
    return [].every.call(el.querySelectorAll('*'), function(c){ return INLINE.test(c.tagName) && !c.classList.contains('ln-s'); });
  }
  function glue(s){
    return s
      .replace(/ ([·—~→])(?= )/g, NB + '$1')                                       // 나열 기호 · 화살표는 앞말에
      // 짧은 꾸밈말은 뒷말에(「한 해」 「네 분야」 「약 25명」), 의존 명사 · 범위 말은 앞말에(「분야 간」 「6월 중」 「5분 내외」 「실기 동영상 등」)
      .replace(/(^|[\s(「])(한|두|세|네|각|첫|새|매|총|약|전체) (?=[가-힣0-9])/g, '$1$2' + NB)
      .replace(/([가-힣0-9]) (간|등|중|외|이내|내외|이상|이하|정도|무렵)(?=[\s.,)」]|$)/g, '$1' + NB + '$2')
      .replace(/\d{4}\. ?\d{1,2}\. ?\d{1,2}\.(\([월화수목금토일]\))?/g, function(m){ return m.replace(/ /g, NB); })   // 날짜
      .replace(/\([^()]{1,15}\)|「[^」]{1,15}」/g, function(m){ return m.replace(/ /g, NB); });                       // 괄호 · 낫표
  }
  // 문장 끝: 글자 · 닫는 괄호 뒤의 . ! ? 다음 띄어쓰기(숫자 뒤 마침표 = 날짜 · 번호는 빼고)
  var END = /([가-힣A-Za-z)」』’”"%])([.!?]) +(?=\S)/g;

  function sentences(el){
    var text = el.textContent;
    END.lastIndex = 0;
    if(!END.test(text)) return;
    var nodes = [].slice.call(el.childNodes), groups = [[]];
    nodes.forEach(function(n){
      if(n.nodeType === 3){
        var parts = n.data.split(/((?:[가-힣A-Za-z)」』’”"%])[.!?]) +(?=\S)/), cur = '';
        // split은 [앞, 끝두글자, 뒤, …] — 끝두글자를 앞 조각에 붙여 문장을 닫는다
        for(var i = 0; i < parts.length; i++){
          if(i % 2 === 1){ groups[groups.length - 1].push(document.createTextNode(cur + parts[i])); groups.push([]); cur = ''; }
          else cur = parts[i];
        }
        if(cur) groups[groups.length - 1].push(document.createTextNode(cur));
      }else if(n.nodeName === 'BR'){ groups[groups.length - 1].push(n); }
      else groups[groups.length - 1].push(n);
    });
    groups = groups.filter(function(g){ return g.length; });
    if(groups.length < 2) return;
    el.textContent = '';
    groups.forEach(function(g, i){
      if(i) el.appendChild(document.createTextNode(' '));
      var s = document.createElement('span'); s.className = 'ln-s';
      g.forEach(function(n){ s.appendChild(n); });
      el.appendChild(s);
    });
  }

  function one(el){
    if(!simple(el)) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), t;
    while((t = w.nextNode())) t.data = glue(t.data);
    if(SENTENCE.indexOf(el.tagName) > -1 && !el.querySelector('br')) sentences(el);
  }
  // root(요소)와 그 안을 다시 맞춘다 — 페이지 직접 편집(content.js)이 글을 바꾼 칸 · 다시 만든 목록에 부른다
  window.__lb = function(root){
    if(!root || root === document){ [].forEach.call(document.querySelectorAll(SEL), one); return; }
    if(root.matches && root.matches(SEL)) one(root);
    [].forEach.call(root.querySelectorAll(SEL), one);
  };
  window.__lb(document);
})();
