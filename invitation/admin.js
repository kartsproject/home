/* ============================================================
   GALA 모바일 초청장 편집 (2026-12-28 사용자, WBS 29)
   왼쪽에서 고치면 오른쪽 미리보기(./?preview=1)의 Invite.apply로 바로 보여 주고, [저장]하면 관문 savePage(page:'invitation')로 보낸다.
   ▣ 저장 권한은 관문이 요청마다 토큰으로 확인한다. 토큰은 sessionStorage(관리자 페이지와 같은 칸), 기기ID만 localStorage.
   ▣ 쓴 글은 textContent · value로만 다룬다. 내용 모양은 apps-script/Invitation.js
   ============================================================ */
(function(){
'use strict';
const GATEWAY=window.HP_GATEWAY,PAGE='invitation',K={token:'hp_admin_token',exp:'hp_admin_exp',device:'hp_admin_device'};
const $=s=>document.querySelector(s),HTTPS=/^https:\/\/[^\s"'<>]+$/;
function el(tag,at,...kids){const e=document.createElement(tag);for(const k in at||{}){const v=at[k];if(v==null||v===false)continue;
  if(k==='text')e.textContent=v;else if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v)}
  e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e}

/* ---------- 편집 항목 ---------- k 문구 · s 모양 · r 표 · o 주소 등. drag: 끌어서 옮기는 글자(표지 · 약도) */
const MAPN='줄을 바꾸면 둘째 줄이 작은 글씨가 됩니다.';
const TABS=[
 ['표지',[
  '커튼 위 글자',
  {k:'name',s:'cname',n:'프로젝트 이름',drag:1,note:'왼쪽 속지와 버건디 화면의 이름도 함께 바뀝니다.'},
  {k:'gala',s:'cgala',n:'큰 제목',drag:1,note:'왼쪽 속지와 버건디 화면도 함께 바뀝니다.'},
  {k:'sub',s:'csub',n:'부제',drag:1,note:'왼쪽 속지와 버건디 화면도 함께 바뀝니다.'},
  {k:'vip',s:'cvip',n:'VIP 문구',drag:1},{k:'hint',s:'chint',n:'스크롤 안내',drag:1},
  '커튼 사이로 보이는 글자',
  {k:'tag',s:'ctag',n:'영문 문구',drag:1,note:'초대 글 아래의 같은 문구도 함께 바뀝니다.'},
  {k:'four',s:'cfour',n:'전공명',drag:1,note:'한 줄에 하나씩 씁니다. 초대 글 아래도 함께 바뀝니다.'},
  '펼쳤을 때 왼쪽 속지',
  {s:'lock',n:'속지 제목 묶음',drag:1,note:'여는 효과가 「표지 넘기기」일 때만 보입니다.'},{k:'date',n:'날짜',note:'버건디 화면의 날짜도 함께 바뀝니다.',at:'lock'}]],
 ['초대 글',[{k:'gh',s:'gh',n:'제목'},{k:'body',s:'body',n:'본문',note:'빈 줄을 넣으면 문단이 나뉩니다.'},
  '아래쪽 문구의 모양',{s:'gtag',n:'영문 문구'},{s:'gfour',n:'전공명'}]],
 ['행사정보',[{k:'ih',s:'ih',n:'제목'},{k:'et',s:'et',n:'행사명'},
  '첫째 행사',{s:'ev1',n:'첫째 행사 전체',box:1},{k:'e1h',s:'e1h',n:'행사 이름'},{k:'e1d',s:'e1d',n:'큰 날짜'},{k:'e1s',n:'날짜 옆 작은 글자',at:'e1d'},{r:'r1',s:'r1',n:'일시 · 장소'},
  '둘째 행사',{s:'ev2',n:'둘째 행사 전체',box:1},{k:'e2h',s:'e2h',n:'행사 이름'},{k:'e2d',s:'e2d',n:'큰 날짜'},{k:'e2s',n:'날짜 옆 작은 글자',at:'e2d'},{r:'r2',s:'r2',n:'일시 · 장소'},
  '주최 · 주관',{r:'r3',s:'r3',n:'주최 · 주관'}]],
 ['버건디 화면',[{s:'glock',n:'제목 묶음',note:'문구는 「표지」에서 고칩니다.'},{s:'gdate',n:'날짜',note:'문구는 「표지」의 날짜에서 고칩니다.'},
  '참석 회신',{o:'rsvp',n:'참석 회신 페이지 주소',note:'주소를 넣으면 회신 안내와 버튼이 나타납니다. 비우면 숨겨집니다.',ph:'https://'},
  {k:'rh',s:'rh',n:'회신 제목'},{k:'rp',s:'rp',n:'회신 안내'},{k:'rbtn',n:'버튼 글자'},
  {o:'tel',n:'문의 전화번호',note:'번호를 넣으면 나타납니다.',ph:'062-000-0000'},{k:'ask',n:'전화번호 앞 글자'}]],
 ['아티스트',[{k:'ah',s:'ah',n:'제목'},{k:'al',s:'al',n:'소개 문구'},
  '첫째 아티스트',{s:'a1',n:'첫째 아티스트 전체',box:1},{k:'a1n',s:'a1n',n:'이름',drag:1,note:'사진 위에 놓입니다. 휴대폰은 세로, PC는 가로로 보입니다.'},{k:'a1e',s:'a1e',n:'영문 분야',drag:1},{k:'a1r',s:'a1r',n:'소개 제목'},{k:'a1b',s:'a1b',n:'약력',note:'한 줄에 하나씩 씁니다.'},
  '둘째 아티스트',{s:'a2',n:'둘째 아티스트 전체',box:1},{k:'a2n',s:'a2n',n:'이름',drag:1,note:'사진 위에 놓입니다. 휴대폰은 세로, PC는 가로로 보입니다.'},{k:'a2e',s:'a2e',n:'영문 분야',drag:1},{k:'a2r',s:'a2r',n:'소개 제목'},{k:'a2b',s:'a2b',n:'약력',note:'한 줄에 하나씩 씁니다.'},
  '셋째 아티스트',{s:'a3',n:'셋째 아티스트 전체',box:1},{k:'a3n',s:'a3n',n:'이름',drag:1,note:'사진 위에 놓입니다. 휴대폰은 세로, PC는 가로로 보입니다.'},{k:'a3e',s:'a3e',n:'영문 분야',drag:1},{k:'a3r',s:'a3r',n:'소개 제목'},{k:'a3b',s:'a3b',n:'약력',note:'한 줄에 하나씩 씁니다.'}]],
 ['오시는 길',[{k:'dir',s:'dir',n:'제목 위 영문'},{k:'wh',s:'wh',n:'제목'},{k:'addr',s:'addr',n:'주소'},
  '약도 위 이름표',{k:'m1',s:'m1',n:'이름표 1 (전시 장소)',drag:1,note:MAPN},{k:'m2',s:'m2',n:'이름표 2',drag:1},{k:'m3',s:'m3',n:'이름표 3',drag:1},{k:'m4',s:'m4',n:'이름표 4',drag:1},{k:'m5',s:'m5',n:'이름표 5',drag:1},{k:'m6',s:'m6',n:'이름표 6 (공연 장소)',drag:1,note:MAPN},
  '지도 버튼',{k:'l1',n:'왼쪽 버튼 글자'},{o:'l1u',n:'왼쪽 버튼 주소'},{k:'l2',n:'오른쪽 버튼 글자'},{o:'l2u',n:'오른쪽 버튼 주소'},
  '교통',{k:'th',s:'th',n:'대중교통 제목'},{r:'r4',s:'r4',n:'대중교통 안내'},{k:'ph',s:'ph',n:'주차 제목'},{k:'pk',s:'pk',n:'주차 안내'},
  '맨 아래',{s:'logo',n:'기관 로고',box:2},{k:'again',s:'again',n:'맨 위로 가기 글자'}]],
 ['전체 배치',null]
];
const FX=[['page','표지 넘기기','인쇄 초청장처럼 표지가 넘어가 펼쳐집니다.'],['pull','손으로 커튼 걷기','장갑 낀 손이 커튼을 왼쪽으로 당겨 걷습니다.']];
const SECN={info:'행사정보',gala:'버건디 화면',art:'아티스트 소개',way:'오시는 길'};
const FIELDS=TABS.flatMap(([,l],i)=>(l||[]).filter(f=>typeof f==='object').map(f=>Object.assign(f,{tab:i,id:f.s||f.k||f.r||f.o})));
const byStyle={};FIELDS.forEach(f=>{if(f.s)byStyle[f.s]=f});

/* ---------- 상태 ---------- */
let C={},base='{}',DEF=null,tab=0,sel=null,past=[],next=[],stamp='',stampAt=0,inv=null,doc=null,ready=false;
const copy=o=>JSON.parse(JSON.stringify(o));
// 처음 값과 같은 것 · 빈 것은 뺀 저장용 내용. 열쇠 순서를 맞춰 같은 내용이면 같은 글이 되게 한다
function tidy(c){const o={};
  for(const g of['t','s','r','o']){const x={};for(const k of Object.keys(c[g]||{}).sort()){let v=c[g][k];
      if(g==='s'){const y={};for(const n of['z','x','y','m','a','c','h'])if(v[n]&&!(n==='z'&&v[n]===100))y[n]=v[n];if(!Object.keys(y).length)continue;v=y}
      else if(JSON.stringify(v)===JSON.stringify(DEF[g][k]))continue;x[k]=v}
    if(Object.keys(x).length)o[g]=x}
  if(c.ord&&c.ord.join()!==DEF.ord.join())o.ord=c.ord;if(c.hid&&c.hid.length)o.hid=[...c.hid].sort();return o}
const now=()=>JSON.stringify(tidy(C)),dirty=()=>ready&&now()!==base;
function change(key,fn){   // 같은 칸을 이어서 고치면 되돌리기 한 번으로 묶는다
  const t=Date.now();if(key!==stamp||t-stampAt>1200){past.push(copy(C));if(past.length>100)past.shift()}stamp=key;stampAt=t;next=[];
  fn();show()}
function show(){inv&&inv.apply(C);const d=dirty();$('#save').disabled=!d||!!$('.bad');$('#undo').disabled=!past.length;$('#redo').disabled=!next.length;
  $('#state').textContent=!ready?'':d?'저장하지 않은 고침이 있습니다':'모두 저장됨';$('#state').className=d?'warn':''}
function step(from,to){if(!from.length)return;to.push(copy(C));C=from.pop();stamp='';draw();show()}
$('#undo').onclick=()=>step(past,next);$('#redo').onclick=()=>step(next,past);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
  if(k==='z'){e.preventDefault();e.shiftKey?step(next,past):step(past,next)}else if(k==='y'){e.preventDefault();step(next,past)}else if(k==='s'){e.preventDefault();save()}});
addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});
const val=(g,k)=>(C[g]&&C[g][k]!==undefined?C[g][k]:DEF[g][k]);
const put=(g,k,v)=>{(C[g]=C[g]||{})[k]=v};
const sty=id=>(C.s&&C.s[id])||{};
const setSty=(id,n,v)=>{const s=Object.assign({},sty(id));if(v)s[n]=v;else delete s[n];put('s',id,s)};

/* ---------- 왼쪽 목록 ---------- */
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+2+'px'};
function area(v,label,on){const t=el('textarea',{rows:1,'aria-label':label,maxlength:'2500',oninput(){grow(t);on(t.value)}});t.value=v;return t}
function draw(){
  $('#tabs').replaceChildren(...TABS.map(([n],i)=>el('button',{type:'button',role:'tab','aria-selected':String(i===tab),text:n,onclick(){tab=i;sel=null;draw();$('#list').scrollTop=0;look()}})));
  const top=$('#list').scrollTop,L=TABS[tab][1];
  $('#list').replaceChildren(...(L?L.map(f=>typeof f==='string'?el('h2',{text:f}):field(f)):layout()));
  document.querySelectorAll('#list textarea').forEach(grow);$('#list').scrollTop=top;mark();
}
function field(f){
  const s=f.s?sty(f.s):{},on=sel===f.id;
  const box=el('div',{class:'f'+(on?' on':''),'data-id':f.id,onfocusin(){pick(f,true)},onclick(e){if(!e.target.closest('button'))pick(f,true)}});
  const changed=f.k&&C.t&&f.k in C.t&&C.t[f.k]!==DEF.t[f.k]||f.r&&C.r&&f.r in C.r||f.s&&C.s&&Object.keys(sty(f.s)).length||f.o&&C.o&&f.o in C.o&&C.o[f.o]!==DEF.o[f.o];
  box.append(el('div',{class:'top'},el('label',{class:'nm',text:f.n}),el('i'),
    changed&&el('button',{type:'button',text:'처음으로',title:'이 항목을 처음 문구와 모양으로',onclick(){change('reset'+f.id,()=>{for(const[g,k]of[['t',f.k],['s',f.s],['r',f.r],['o',f.o]])if(k&&C[g])delete C[g][k]});draw();show()}}),
    f.s&&el('button',{type:'button',text:s.h?'보이기':'숨기기',onclick(){change('h'+f.id,()=>setSty(f.s,'h',s.h?0:1));draw()}})));
  if(f.note)box.append(el('p',{class:'note',text:f.note}));
  if(s.h){box.append(el('p',{class:'note',text:'지금은 초청장에서 보이지 않습니다.'}))}
  if(f.k)box.append(area(val('t',f.k),f.n,v=>change('t'+f.k,()=>put('t',f.k,v))));
  if(f.o){const er=el('p',{class:'err'}),i=el('input',{type:'text','aria-label':f.n,placeholder:f.ph||'',spellcheck:'false',oninput(){
      const v=i.value.trim(),ok=f.o==='tel'?/^[0-9+\-() ]{0,30}$/.test(v):(f.o==='rsvp'&&!v)||HTTPS.test(v);
      i.classList.toggle('bad',!ok);er.textContent=ok?'':f.o==='tel'?'숫자와 - 만 넣어 주세요.':'https:// 로 시작하는 주소를 넣어 주세요.';
      ok?change('o'+f.o,()=>put('o',f.o,v)):show()}});i.value=val('o',f.o);box.append(i,er)}
  if(f.r)box.append(rows(f));
  if(f.s&&on&&!s.h&&f.box!==1)box.append(shape(f));
  return box}
function rows(f){const R=copy(val('r',f.r)),w=el('div');
  const set=(key,again)=>{change(key,()=>put('r',f.r,copy(R)));if(again)draw()};
  R.forEach((p,i)=>w.append(el('div',{class:'row'},area(p[0],'항목',v=>{p[0]=v;set('r'+f.r+i+'a')}),area(p[1],'내용',v=>{p[1]=v;set('r'+f.r+i+'b')}),
    el('div',{},el('button',{type:'button',text:'↑','aria-label':'위로',disabled:!i,onclick(){R.splice(i-1,0,R.splice(i,1)[0]);set('mv',1)}}),el('button',{type:'button',text:'삭제',onclick(){R.splice(i,1);set('rm'+i,1)}})))));
  if(R.length<12)w.append(el('button',{type:'button',text:'+ 줄 추가',style:'margin-top:8px',onclick(){R.push(['항목','내용']);set('new'+R.length,1)}}));return w}
function shape(f){const g=el('div',{class:'st'});
  const slide=(n,label,min,max,def,unit,stepv)=>{const v=sty(f.s)[n]??def,out=el('output',{text:v+unit}),i=el('input',{type:'range',min:String(min),max:String(max),step:String(stepv||1),'aria-label':f.n+' '+label,'data-n':n,oninput(){out.textContent=i.value+unit;change(n+f.id,()=>setSty(f.s,n,+i.value===def?0:+i.value))}});
    i.value=v;g.append(el('div',{class:'c'},label,out,i))};
  const seg=(n,label,opts)=>g.append(el('div',{class:'c'},label,el('span'),el('div',{class:'seg'},opts.map(([v,t])=>el('button',{type:'button',text:t,class:(sty(f.s)[n]||'')===v?'on':'','aria-pressed':String((sty(f.s)[n]||'')===v),onclick(){change(n+f.id,()=>setSty(f.s,n,v));draw()}})))));
  slide('z','크기',50,200,100,'%',5);
  if(f.drag){slide('x','가로 위치',-100,100,0,'',.5);slide('y','세로 위치',-200,200,0,'',.5)}else slide('m','위 여백 더하기',0,200,0,'px',2);
  if(!f.box){if(!f.drag)seg('a','정렬',[['','기본'],['left','왼쪽'],['center','가운데'],['right','오른쪽']]);
    seg('c','글자 색',[['','기본'],['wine','버건디'],['gold','금색'],['ink','먹색'],['white','흰색']])}
  return g}
function layout(){
  const ord=inv.order(C.ord),hid=C.hid||[],len=val('o','len');
  const out=el('output',{text:len>=280?'느리게':len<=160?'빠르게':'보통'}),i=el('input',{type:'range',min:'120',max:'400',step:'10','aria-label':'커튼이 열리는 길이',oninput(){out.textContent=+i.value>=280?'느리게':+i.value<=160?'빠르게':'보통';change('len',()=>put('o','len',+i.value))}});i.value=len;
  return[el('h2',{text:'구역 순서'}),el('p',{class:'note',text:'표지와 초대 글은 늘 맨 앞에 있습니다.'}),
    ...ord.map((id,n)=>{const mv=d=>()=>{ord.splice(n+d,0,ord.splice(n,1)[0]);change('ord'+Date.now(),()=>{C.ord=ord});draw()},off=hid.includes(id);
      return el('div',{class:'sec'+(off?' off':'')},el('b',{text:SECN[id]}),el('button',{type:'button',text:'위로',disabled:!n,onclick:mv(-1)}),el('button',{type:'button',text:'아래로',disabled:n===ord.length-1,onclick:mv(1)}),
        el('button',{type:'button',text:off?'보이기':'숨기기',onclick(){change('hid'+Date.now(),()=>{C.hid=off?hid.filter(x=>x!==id):hid.concat(id)});draw()}}))}),
    el('h2',{text:'커튼이 열리는 효과'}),
    el('div',{class:'fx',role:'radiogroup','aria-label':'커튼이 열리는 효과'},FX.map(([v,t,d])=>el('button',{type:'button',role:'radio','aria-checked':String(val('o','fx')===v),onclick(){if(val('o','fx')!==v){change('fx'+Date.now(),()=>put('o','fx',v));draw()}inv.play()}},el('b',{text:t}),el('span',{text:d})))),
    el('p',{class:'note',text:'고르면 미리보기에서 바로 움직임을 보여 줍니다. 저장해야 초청장에 반영됩니다.'}),
    el('h2',{text:'커튼이 열리는 속도'}),el('p',{class:'note',text:'오른쪽일수록 더 많이 내려야 커튼이 다 열립니다.'}),el('div',{class:'st'},el('div',{class:'c'},'스크롤 길이',out,i)),
    el('h2',{text:'모두 처음으로'}),el('p',{class:'note',text:'문구 · 모양 · 순서를 모두 처음 디자인으로 되돌립니다. 저장하기 전에는 초청장이 바뀌지 않습니다.'}),
    el('button',{type:'button',text:'모두 처음으로',style:'margin-top:10px',onclick(){change('all'+Date.now(),()=>{C={}});draw()}})]}

/* ---------- 미리보기 ---------- */
const frame=$('#view');let size=[390,780];
function fit(){const st=$('#stage').getBoundingClientRect(),extra=innerWidth>900?110:56,k=Math.min(1,(st.height-extra)/size[1],(st.width-28)/size[0]);
  frame.style.width=size[0]+'px';frame.style.height=size[1]+'px';frame.style.transform=`scale(${k})`;$('#phone').style.width=size[0]*k+'px';$('#phone').style.height=size[1]*k+'px'}
addEventListener('resize',fit);
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size.split(',').map(Number);document.querySelectorAll('[data-size]').forEach(x=>x.classList.toggle('on',x===b));fit();setTimeout(()=>look(FIELDS.find(f=>f.id===sel)),350)});
const target=id=>[...doc.querySelectorAll(`[data-s="${id}"],[data-k="${id}"]`)].find(e=>!e.closest('#slot')&&!(e.dataset.k===id&&e.closest('#intro')&&!e.dataset.s));
function mark(){if(!doc)return;doc.querySelectorAll('[data-sel]').forEach(e=>e.removeAttribute('data-sel'));const f=FIELDS.find(x=>x.id===sel);if(!f)return;const e=target(f.s||f.at||f.k||f.r);if(e)e.setAttribute('data-sel','')}
function pick(f,scroll){if(sel===f.id)return;sel=f.id;
  // 입력 중인 칸의 커서를 잃지 않게, 다시 그리지 않고 고른 칸의 모양 조절만 붙인다
  document.querySelectorAll('.f').forEach(b=>{const on=b.dataset.id===sel;b.classList.toggle('on',on);if(!on)b.querySelector(':scope>.st')?.remove();
    else if(f.s&&!sty(f.s).h&&f.box!==1&&!b.querySelector(':scope>.st'))b.append(shape(f))});
  mark();if(scroll)look(f)}
function look(f){if(!doc)return;const w=frame.contentWindow,go=y=>w.scrollTo({top:y,behavior:'smooth'}),n=inv.len();
  if(!f){if(tab===0)return go(0);if(tab===1)return go(n);const id={2:'info',3:'gala',4:'art',5:'way'}[tab],e=id&&doc.querySelector(`[data-sec="${id}"]`);if(e&&!e.hidden)go(e.getBoundingClientRect().top+w.scrollY-40);return}
  const id=f.s||f.at||f.k||f.r;if(id==='lock')return go(n*.55);
  const e=target(id==='rsvp'||id===undefined?'glock':id);if(!e)return;if(e.closest('#intro'))return go(0);
  const r=e.getBoundingClientRect();if(!r.height)return;if(r.top<20||r.bottom>w.innerHeight-20||w.scrollY<n)go(Math.max(n,r.top+w.scrollY-w.innerHeight*.35))}
function wire(){
  const w=frame.contentWindow;doc=w.document;
  doc.head.append(Object.assign(doc.createElement('style'),{textContent:'[data-sel]{outline:2px dashed #2f8cff!important;outline-offset:3px}[data-s],[data-k]{cursor:pointer}[data-grab]{cursor:grabbing!important}'}));
  const hit=e=>{const closed=w.scrollY<inv.len()*.3;for(const x of doc.elementsFromPoint(e.clientX,e.clientY)){if(closed&&x.closest('#slot'))continue;
      const s=x.closest('[data-s]'),k=x.closest('[data-k]');const f=s&&byStyle[s.dataset.s]||k&&FIELDS.find(y=>y.k===k.dataset.k);
      if(f){const own=k&&FIELDS.find(y=>y.k===k.dataset.k&&y.at);return{f:own&&own.at===(s&&s.dataset.s)&&own.k!=='date'?own:f,e:s||k}}}return null};
  let d=null;
  doc.addEventListener('pointerdown',e=>{const h=hit(e);if(!h||e.button)return;d={f:h.f,e:h.e,x:e.clientX,y:e.clientY,s:Object.assign({},h.f.s?sty(h.f.s):{}),moved:false,w:inv.unit(h.e),k:h.f.s==='lock'?doc.querySelector('#cam').getBoundingClientRect().width/doc.querySelector('#cam').offsetWidth:1,key:'drag'+Date.now()}},true);
  doc.addEventListener('pointermove',e=>{if(!d||!d.f.drag||e.pointerType==='touch'&&sel!==d.f.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<5)return;
    if(!d.moved){d.moved=true;open(d.f)}e.preventDefault();const c=(v,m)=>Math.max(-m,Math.min(m,Math.round(v*2)/2));
    change(d.key,()=>{setSty(d.f.s,'x',c((d.s.x||0)+dx/d.k/d.w*100,100));setSty(d.f.s,'y',c((d.s.y||0)+dy/d.k/d.w*100,200))});
    for(const n of['x','y']){const i=$(`.f.on input[data-n="${n}"]`);if(i){i.value=sty(d.f.s)[n]||0;i.parentNode.querySelector('output').textContent=i.value}}},true);
  // 고른 글자를 손가락으로 끌 때는 화면이 함께 움직이지 않게
  doc.addEventListener('touchmove',e=>{if(d&&d.f.drag&&sel===d.f.id)e.preventDefault()},{passive:false,capture:true});
  doc.addEventListener('pointerup',()=>{if(d&&!d.moved)open(d.f);else if(d)draw();d=null},true);doc.addEventListener('pointercancel',()=>{d=null},true);
  doc.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()},true);doc.addEventListener('dragstart',e=>e.preventDefault(),true);
  doc.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();dispatchEvent(new KeyboardEvent('keydown',{key:e.key,ctrlKey:true,shiftKey:e.shiftKey}))}},true)}
function open(f){if(tab!==f.tab||sel!==f.id){tab=f.tab;sel=f.id;draw()}const b=$(`.f[data-id="${f.id}"]`);b&&b.scrollIntoView({block:'nearest'})}

/* ---------- 관문 (관리자 페이지와 같은 방식) ---------- */
const ERR={AUTH_INVALID:'접근코드가 맞지 않습니다.',AUTH_EXPIRED:'사용기한이 지난 접근코드입니다.',AUTH_LOCKED:'로그인 실패가 많아 잠겼습니다. 10분 뒤 다시 시도해 주세요.',INVALID_INPUT:'저장할 수 없는 내용이 있습니다. 글이 너무 길지 않은지 확인해 주세요.',BUSY:'다른 저장이 진행 중입니다. 잠시 뒤 다시 눌러 주세요.',NETWORK:'인터넷 연결을 확인해 주세요.',TIMEOUT:'응답이 너무 늦습니다. 잠시 뒤 다시 시도해 주세요.',SERVER_ERROR:'처리 중 오류가 났습니다. 잠시 뒤 다시 시도해 주세요.'};
const msg=e=>ERR[e&&e.code]||ERR.SERVER_ERROR;
const store=(s,k,v)=>{try{if(v===undefined)return s().getItem(k);s().setItem(k,v)}catch(e){return null}};
const SS=()=>sessionStorage,LS=()=>localStorage;
const rnd=()=>Date.now()+'-'+Math.random().toString(16).slice(2);
function device(){let d=store(LS,K.device);if(!d){d=crypto.randomUUID?crypto.randomUUID():rnd();store(LS,K.device,d)}return d}
let token=store(SS,K.token),exp=+store(SS,K.exp)||0,wait=[],active=Date.now();
function session(d){token=d.token;exp=d.expiresAt;store(SS,K.token,token);store(SS,K.exp,String(exp))}
async function call(body,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||60000);let r;
  try{r=await fetch(GATEWAY,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),signal:c.signal})}
  catch(e){throw{code:e.name==='AbortError'?'TIMEOUT':'NETWORK'}}finally{clearTimeout(t)}
  let j;try{j=await r.json()}catch(e){throw{code:'SERVER_ERROR'}}if(!j.ok)throw{code:j.error||'SERVER_ERROR'};return j.data}
async function api(action,extra,ms){const go=()=>call(Object.assign({action,token},extra),ms);
  if(!token||Date.now()>exp)await login();
  try{return await go()}catch(e){if(e.code!=='TOKEN_EXPIRED'&&e.code!=='TOKEN_INVALID')throw e;await login();return go()}}
function login(){return new Promise(ok=>{wait.push(ok);busy();$('#login').hidden=false;$('#code').value='';$('#loginErr').textContent='';$('#code').focus()})}
if(window.CodeField)CodeField.enhance($('#code'));
$('#login form').onsubmit=async e=>{e.preventDefault();const code=window.CodeField?CodeField.clean($('#code').value.trim()):$('#code').value.trim();
  if(!code){$('#loginErr').textContent='접근코드를 입력해 주세요.';return}$('#loginBtn').disabled=true;$('#loginBtn').textContent='확인하는 중…';
  try{session(await call({action:'auth',code,name:'운영자',deviceId:device(),requestId:rnd()},30000));$('#login').hidden=true;wait.splice(0).forEach(f=>f())}
  catch(x){$('#loginErr').textContent=msg(x)}$('#loginBtn').disabled=false;$('#loginBtn').textContent='로그인'};
for(const t of['input','click'])addEventListener(t,()=>{active=Date.now()},true);
setInterval(()=>{if(token&&Date.now()-active<9e5&&exp-Date.now()<18e5)call({action:'ping',token},30000).then(session,()=>{})},3e5);
function busy(m){$('#busy').hidden=!m;$('#busy p').textContent=m||''}
let tt;function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='on'+(bad?' err':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',bad?7000:4500)}

async function save(){if($('#save').disabled)return;const c=tidy(C),j=JSON.stringify(c);$('#save').disabled=true;busy('저장하고 초청장에 반영하는 중…\n10초 정도 걸립니다.');
  try{const d=await api('savePage',{page:PAGE,content:c},120000);base=j;
    toast(d.published?'저장했습니다. 보통 1~2분 뒤 초청장에 보입니다.':'저장했지만 초청장 반영에 실패했습니다. 홈페이지 관리자 페이지에서 [다시 반영]을 눌러 주세요.',!d.published)}
  catch(e){toast(msg(e),true)}busy();show()}
$('#save').onclick=save;
$('#verX').onclick=()=>{$('#verBox').hidden=true};
$('#vers').onclick=async()=>{busy('이전 버전을 불러오는 중…');try{const d=await api('pageVersions',{page:PAGE});
    $('#verList').replaceChildren(...(d.versions.length?d.versions.map(v=>el('div',{class:'ver'},el('span',{text:v.first?'편집하기 전 처음 모습':v.savedAt?v.savedAt.slice(0,16).replace('T',' ')+' 저장':'저장 시각 모름'}),
      el('button',{type:'button',text:'불러오기',onclick(){change('ver'+Date.now(),()=>{C=copy(v.content);delete C.l});$('#verBox').hidden=true;draw();toast('불러왔습니다. 확인한 뒤 [저장]을 눌러 주세요.')}}))):[el('p',{text:'아직 이전 버전이 없습니다. 처음 저장하면 생깁니다.'})]));$('#verBox').hidden=false}
  catch(e){toast(msg(e),true)}busy()};

/* ---------- 시작 ---------- */
frame.onload=async()=>{frame.onload=null;inv=frame.contentWindow.Invite;DEF=inv.DEF;wire();fit();
  try{busy('불러오는 중…');const d=await api('list',{});C=copy((d.pages||{})[PAGE]||{});delete C.l;ready=true;base=now();draw();show();
    const m=(d.pageMeta||{})[PAGE];if(m&&m.updatedAt)$('#state').textContent='마지막 저장 '+String(m.updatedAt).slice(0,16).replace('T',' ')}
  catch(e){toast(msg(e),true);$('#state').textContent='불러오지 못했습니다. 새로 고쳐 주세요.'}busy()};
fit();frame.src='./?preview=1';
})();
