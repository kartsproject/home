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
  { id:"about", sec:"about", en:"ABOUT", ko:"사업소개", href:"./#about", pages:["about"], sub:[
      {t:"프로젝트 소개", h:"./#intro"},
      {t:"추진목표",     h:"./#goal"},
      {t:"추진방법",     h:"./#method"},
      {t:"추진체계",     h:"./#system"}
  ]},
  /* 해마다 새 연도는 메인 「모집 및 선발」의 연도 선택 상자에 더한다 */
  { id:"recruit", sec:"recruit", en:"RECRUIT", ko:"모집 및 선발", href:"./#recruit", pages:["recruit"], sub:[
      {t:"선발개요 · 모집요강", h:"./#recruit"}
  ]},
  { id:"programs", sec:"programs", en:"PROGRAMS", ko:"프로그램", href:"./#programs", pages:["programs","mentoring","camp"], sub:[
      {t:"분야별 워크숍", h:"./#workshop"},
      {t:"심화 멘토링",   h:"./#mentoring"},
      {t:"겨울캠프",     h:"./#camp"}
  ]},
  { id:"news", sec:"news", en:"NEWS", ko:"소식", href:"./#news", pages:["news"], sub:[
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

  /* 머리 (WBS 11.3 시안 1) — 모든 페이지 늘 흰 띠: 왼쪽 로고(첫 화면으로, 2026-12-29 WBS 30.1),
     오른쪽 메뉴 4개 │ SNS 4개(2026-10-23 사용자 결정 A안). 1100px 이하는 SNS를 전체메뉴 안으로, 768px 이하는 이름 + 오른쪽 ☰만 (common.css) */
  var header =
  '<div class="inner hd-in">'+
    '<button class="ham" type="button" aria-label="전체메뉴">'+
      '<span class="ham-i" aria-hidden="true"><span></span><span></span><span></span></span><span class="ham-t" aria-hidden="true">MENU</span>'+
    '</button>'+
    '<a href="./" class="logo" aria-label="'+SITE.name+' 처음으로">'+
      /* 로고 — 벡터(SVG)를 그대로 넣어 어떤 화면에서도 또렷하게, 색은 글자색(currentColor)을 따른다: 흰 띠 위 진한 색 · 표지 위 흰색.
         예전에는 그림 파일 + 흰색으로 바꾸는 필터를 썼다 (2026-12-02 사용자, WBS 25.16). 원본은 assets/img/logo-main.svg
         2026-12-29 신규 로고(최종 포스터의 「2026 K예술영재 프로젝트」 벡터)로 바꿈 — 「프로젝트」까지 로고 그림 안에 있다 (WBS 30) */
      '<svg class="nm" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 425.82 100" width="153.3" height="36" fill="currentColor" role="img" aria-label="'+SITE.name+'" focusable="false"><path fill-rule="evenodd" d="M287.49 72.52L281.21 72.52L281.21 10.96L287.49 10.96L287.49 0L249.38 0L249.38 10.96L255.66 10.96L255.66 72.52L249.38 72.52L249.38 83.49L287.49 83.49L287.49 72.52M270.24 72.52L270.24 10.96L266.62 10.96L266.62 72.52Z"/><path fill-rule="evenodd" d="M315.4 85.13L304.44 85.13L304.44 89.04L293.62 89.04L249.38 89.04L249.38 100L290.87 100L328.97 100L328.97 89.04L315.4 89.04L315.4 85.13Z"/><path fill-rule="evenodd" d="M387.72 100L387.72 89.04L425.82 89.04L425.82 100Z"/><path fill-rule="evenodd" d="M331.65 71.94L373.5 71.94L373.5 100L384.46 100L384.46 71.94L384.46 60.98L331.65 60.98L331.65 71.94Z"/><path fill-rule="evenodd" d="M425.82 10.96L425.82 0L387.72 0L387.72 9.14L387.72 10.96L387.72 37L387.72 47.97L387.72 72.52L387.72 75.83L387.72 83.49L425.82 83.49L425.82 72.52L398.68 72.52L398.68 47.97L421.81 47.97L421.81 37L398.68 37L398.68 10.96L425.82 10.96Z"/><path fill-rule="evenodd" d="M360.37 58.84L371.33 58.84L371.33 0L360.37 0L360.37 26.31L357.71 26.31L357.71 37.28L360.37 37.28L360.37 58.84Z"/><path fill-rule="evenodd" d="M384.46 58.84L384.46 0L373.5 0L373.5 58.84Z"/><path fill-rule="evenodd" d="M321.11 50.48L321.11 50.48L328.74 36.26L322.68 36.26L309.19 36.26L328.55 0L290.87 0L290.87 10.96L310.27 10.96L290.9 47.23L310.41 47.23C304.68 57.91 295.3 75.41 295.3 75.41L290.97 83.49L328.97 83.49L328.97 72.52L309.29 72.52L321.11 50.48Z"/><path fill-rule="evenodd" d="M342.62 20.14C342.62 19.41 343.21 18.81 343.94 18.81C344.67 18.81 345.27 19.41 345.27 20.14L345.27 58.84L356.23 58.84L356.23 20.14C356.23 16.49 354.64 13.22 352.11 10.96L356.23 10.96L356.23 0L331.65 0L331.65 10.96L335.77 10.96C333.25 13.22 331.65 16.49 331.65 20.14L331.65 58.84L342.62 58.84L342.62 20.14Z"/><path fill-rule="evenodd" d="M0 15.64L0 98.25L10.75 98.25L10.75 56.95L10.75 15.64L0 15.64Z"/><path fill-rule="evenodd" d="M22.77 56.92L41.66 15.64L29.65 15.64L10.75 56.96L16.5 56.96L35.38 98.25L47.38 98.25L28.48 56.92L22.77 56.92Z"/><path fill-rule="evenodd" d="M15.84 0C12.61 0 10.6 2.6 10.6 6.78C10.6 10.96 12.61 13.55 15.84 13.55C19.08 13.55 21.09 10.96 21.09 6.78C21.09 2.6 19.08 0 15.84 0ZM17.88 6.78C17.88 9.22 17.12 10.68 15.84 10.68C14.57 10.68 13.8 9.22 13.8 6.78C13.8 4.29 14.55 2.87 15.84 2.87C17.14 2.87 17.88 4.29 17.88 6.78Z"/><path fill-rule="evenodd" d="M6.81 8.97C9.11 6.72 9.84 5.54 9.84 4.13C9.84 1.66 7.87 0 4.94 0C2.08 0 0 1.89 0 4.5L0 4.72L3.32 4.72L3.32 4.5C3.32 3.71 3.82 2.85 4.94 2.85C5.99 2.85 6.52 3.29 6.52 4.17C6.52 4.72 6.3 5.45 4.64 7.07L0.27 11.34L0.27 13.24L10.1 13.24L10.1 10.45L5.31 10.45L6.81 8.97Z"/><path fill-rule="evenodd" d="M37.34 4.5L40.28 0.34L36.43 0.34L32.98 5.53C32.24 6.64 31.75 7.65 31.75 8.96C31.75 11.61 33.93 13.53 36.94 13.53C39.91 13.53 42.14 11.56 42.14 8.94C42.14 6.44 40.08 4.54 37.34 4.5ZM38.85 8.97C38.85 10.01 38.07 10.74 36.94 10.74C35.82 10.74 35.04 10.01 35.04 8.97C35.04 7.93 35.82 7.2 36.94 7.2C38.07 7.2 38.85 7.93 38.85 8.97Z"/><path fill-rule="evenodd" d="M28.25 8.97C30.55 6.72 31.28 5.54 31.28 4.13C31.28 1.66 29.31 0 26.38 0C23.52 0 21.44 1.89 21.44 4.5L21.44 4.72L24.76 4.72L24.76 4.5C24.76 3.71 25.26 2.85 26.38 2.85C27.43 2.85 27.96 3.29 27.96 4.17C27.96 4.72 27.74 5.45 26.08 7.07L21.71 11.34L21.71 13.24L31.54 13.24L31.54 10.45L26.75 10.45L28.25 8.97Z"/><path fill-rule="evenodd" d="M76.57 0.02L76.57 35.08L74.16 35.08L74.16 46.02L76.57 46.02L76.57 48.9L74.16 48.9L74.16 59.84L76.57 59.84L76.57 100L87.5 100L87.5 0.02L76.57 0.02Z"/><path fill-rule="evenodd" d="M89.66 100L89.66 0.02L100.6 0.02L100.6 100Z"/><path fill-rule="evenodd" d="M228.23 0.02L228.23 40.5L226.08 40.5L226.08 0.02L215.14 0.02L215.14 100L226.08 100L226.08 51.44L228.23 51.44L228.23 100L239.17 100L239.17 0.02L228.23 0.02Z"/><path fill-rule="evenodd" d="M61.52 87.69C61.52 88.42 60.92 89.01 60.19 89.01C59.47 89.01 58.87 88.42 58.87 87.69L58.87 12.26C58.87 11.53 59.47 10.94 60.19 10.94C60.92 10.94 61.52 11.53 61.52 12.26L61.52 87.69ZM60.19 0C53.44 0 47.94 5.5 47.94 12.26L47.94 87.69C47.94 94.45 53.44 99.95 60.19 99.95C66.95 99.95 72.45 94.45 72.45 87.69L72.45 12.26C72.45 5.5 66.95 0 60.19 0Z"/><path fill-rule="evenodd" d="M174.72 82.23C174.72 85.95 171.7 88.98 167.98 88.98C164.26 88.98 161.23 85.95 161.23 82.23L161.23 65.61C161.23 61.89 164.26 58.86 167.98 58.86C171.7 58.86 174.72 61.89 174.72 65.61L174.72 82.23ZM174.72 12.65L172.87 12.65L172.87 23.58L174.72 23.58L174.72 26.47L172.87 26.47L172.87 37.41L174.72 37.41L174.72 49.26C172.64 48.4 170.36 47.92 167.98 47.92C158.23 47.92 150.29 55.86 150.29 65.61L150.29 82.23C150.29 91.99 158.23 99.92 167.98 99.92C177.73 99.92 185.66 91.99 185.66 82.23L185.66 75.33L185.66 0.02L174.72 0.02L174.72 12.65Z"/><path fill-rule="evenodd" d="M188.86 11.04L192.97 11.04C190.45 13.29 188.86 16.56 188.86 20.19L188.86 34.13L188.86 90.38L188.86 100L199.79 100L199.79 90.38L199.79 34.13L199.79 20.19C199.79 19.46 200.39 18.87 201.12 18.87C201.84 18.87 202.44 19.46 202.44 20.19L202.44 34.13L202.44 90.38L202.44 100L213.37 100L213.37 90.38L213.37 34.13L213.37 20.19C213.37 16.56 211.78 13.29 209.27 11.04L213.37 11.04L213.37 0.11L188.86 0.11L188.86 11.04Z"/><path fill-rule="evenodd" d="M115.53 19.27C115.53 14.68 119.26 10.94 123.86 10.94C128.45 10.94 132.19 14.68 132.19 19.27L132.19 33.59L143.11 33.59L143.11 19.27C143.11 8.66 134.47 0.02 123.86 0.02C113.24 0.02 104.61 8.66 104.61 19.27L104.61 33.59L115.53 33.59L115.53 19.27Z"/><path fill-rule="evenodd" d="M159.05 0.11L158.74 0.11C151.98 0.11 146.48 5.61 146.48 12.37L146.48 33.59L157.42 33.59L157.42 12.37C157.42 11.64 158.01 11.04 158.74 11.04L159.05 11.04C159.77 11.04 160.37 11.64 160.37 12.37L160.37 33.59L160.37 35.01C160.37 35.74 159.78 36.33 159.05 36.33C159.05 36.33 159.05 36.33 159.05 36.33L158.89 36.33L158.89 36.33L158.72 36.33L146.55 36.33L104.61 36.33L104.61 47.27L118.39 47.27L118.39 50.01L104.82 50.01L104.82 60.95L120.29 60.95L104.61 80.46L120.21 80.46L104.65 99.97L142.83 99.97L142.83 89.03L127.36 89.03L142.92 69.52L127.43 69.52L143.11 50.01L129.33 50.01L129.33 47.27L158.67 47.27C158.69 47.27 158.71 47.27 158.74 47.27L159.05 47.27C165.36 47.27 170.57 42.47 171.23 36.33C171.28 35.9 171.31 35.46 171.31 35.01L171.31 33.59L171.31 12.37C171.31 5.61 165.81 0.11 159.05 0.11Z"/></svg>'+   /* 「술영재」 아래 「프로젝트」 (2026-12-02 사용자, WBS 25.59) */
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
  /* 메뉴마다 따로 (2026-12-17 사용자, WBS 25.79) — 마우스를 올린(또는 Tab으로 들어간) 메뉴의 목록만 그 글자 바로 밑에 보인다(li.act).
     예전에는 네 목록이 한꺼번에 펼쳐져 「선발개요 · 모집요강」처럼 긴 항목이 옆 목록과 겹쳤다. 판 높이 = 지금 목록 높이 */
  var act=null;
  function setAct(li){
    if(!li || li===act) return;
    if(act) act.classList.remove('act');
    act=li; li.classList.add('act'); panelHeight();
  }
  function panelHeight(){
    var u=act && act.querySelector('.gnb-list');
    hdEl.style.setProperty('--gnb-panel-h',(u?u.offsetHeight:0)+'px');
  }
  gnbItems.forEach(function(li){ li.addEventListener('mouseenter',function(){ setAct(li); }); });
  function setNav(open){
    clearTimeout(leaveT);
    if(open) panelHeight();   /* 웹글꼴이 늦게 들어와 목록 높이가 바뀌어도 열 때마다 맞춘다 */
    hdEl.classList.toggle('nav-open', open && pc.matches && !document.body.classList.contains('menu-open'));   /* 전체메뉴(☰) 연 동안은 펼치지 않음 */
  }
  function enter(){ clearTimeout(leaveT); if(!shut) setNav(true); }
  function leave(){ clearTimeout(leaveT); leaveT=setTimeout(function(){ shut=false; setNav(false); },120); }   /* 글자와 판 사이를 지나는 동안 끊기지 않게 */
  [nav,panel].forEach(function(el){ el.addEventListener('mouseenter',enter); el.addEventListener('mouseleave',leave); });
  var quiet=false;   /* Esc로 닫으며 포커스를 메뉴 글자로 옮길 때는 다시 열지 않음 */
  nav.addEventListener('focusin',function(e){ setAct(e.target.closest('#gnb > li')); if(quiet){ quiet=false; return; } shut=false; setNav(true); });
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
  /* 전체메뉴는 ☰가 있는 휴대폰 폭에서만 — 화면을 돌려 넓어지면 닫는다 (WBS 30.1) */
  window.addEventListener('resize',function(){ if(window.innerWidth>768) document.body.classList.remove('menu-open'); });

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
