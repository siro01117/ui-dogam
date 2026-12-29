// UI 이름 도감 — 어떤 모양이 어떤 이름인지. 그림 + 이름 + 즐겨찾기 (data.js · thumbs.js · anim.js 다음에 읽는다)
const ETC=["co","st","sy","ty","tf","fn","ta","tp","ps","dp","rs","dl","mt","ax","tl"];
// 상위 묶음: 사이드바와 본문에서 구분선으로만 나눈다. 분류 순서도 이 순서를 따른다
const SUP=[["parts","컴포넌트",["ct","in","nv","ov","ds","ld","dt","ic"]],["screen","화면 구성",["ly","pg","sc"]],["svc","서비스별",["sr","sh","ai","cm","md","mp","gm","dv"]],["act","인터랙션",["fb","mo","tr","ge"]],["style","스타일 · 폰트",["co","st","sy","ty","tf","fn","ta","tp"]],["know","UX",["ps","dp","rs","dl","mt","ax","tl"]]];
{const used=SUP.flatMap(s=>s[2]);Object.keys(CATS).forEach(c=>{if(!used.includes(c))SUP[SUP.length-1][2].push(c)})}
const GRP={all:"전체",ui:"UI",etc:"기타"};
const AL=typeof ALIAS!=="undefined"?ALIAS:{};
const ANIM_=typeof ANIM!=="undefined"?ANIM:{};
const look=(o,t)=>o[t.c+":"+t.k]!==undefined?o[t.c+":"+t.k]:o[t.k];
const CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const cho=s=>[...s].map(ch=>{const c=ch.charCodeAt(0)-0xAC00;return c>=0&&c<11172?CHO[Math.floor(c/588)]:ch}).join("");
const seen=new Set();
const D=RAW.trim().split("\n").map((l,i)=>{const[k,e,c,d,p]=l.split("|");const key=seen.has(k)?c+":"+k:k;seen.add(k);
  const t={id:"t"+i,key,k,e,c,d,p,g:ETC.includes(c)?"etc":"ui",ch:cho(k).replace(/\s/g,"")};t.anim=look(ANIM_,t);return t});
const byKey={};D.forEach(t=>byKey[t.key]=t);
// 모바일 · 웹 표시: pl = m(모바일) · w(웹) · b(공용), pd = 모바일과 웹에서 다른 점
{const P=typeof PLAT!=="undefined"?PLAT:{m:[],w:[],diff:{}},M=new Set(P.m),W=new Set(P.w),has=(set,t)=>set.has(t.c+":"+t.k)||(t.key===t.k&&set.has(t.k));
 D.forEach(t=>{t.pl=has(M,t)?"m":has(W,t)?"w":"b";t.pd=t.key===t.k?P.diff[t.k]||"":""});}
const PLN={m:"모바일",w:"웹"};
// 속성 축(attr.js): 쓰는 곳 · 성격 · 움직임. 탐색 모드(finder.js)에서 한 번에 하나씩 묻는 데 쓴다
const AX=typeof ATTR!=="undefined"?ATTR.axes:[];
D.forEach(t=>t.at=typeof ATTR!=="undefined"?ATTR.of(t):{use:[],kind:"",mv:""});
// 분류 트리(taxo_b.js, 화면에서 하는 일 기준 — 11/25 시안 B 로 확정): 큰 묶음 > 분류 > 세부 묶음. 파일이 없으면 옛 화면(SUP · CATS)
const TREE=(()=>{
  const src=typeof TAXO_B!=="undefined"?TAXO_B:null;
  if(!src)return null;
  const byCK={};D.forEach(t=>byCK[t.c+":"+t.k]=t);
  const all=[],byId={};
  const mk=(n,lv,id,par)=>{const o={id,n:n.n,lv,par,kids:[]};all.push(o);byId[id]=o;
    if(n.c)o.kids=n.c.map((x,i)=>mk(x,lv+1,id+"."+i,o));
    else String(n.t||"").split(",").map(s=>s.trim()).filter(Boolean).forEach((s,j)=>{const t=byKey[s]||byCK[s];if(t&&!t.tn){const p=id.split(".");t.tn=id;t.to=j;t.t1=p[0];t.t2=p[0]+"."+p[1]}});
    return o};
  const top=src.map((n,i)=>mk(n,1,String(i),null));
  return {top,all,byId,leaves:all.filter(o=>o.lv===3)};
})();
const inNode=(t,id)=>!id||t.tn===id||(t.tn&&t.tn.startsWith(id+"."));
// 이름을 정하는 기준 한 줄: nk = p(자리 · 역할로 갈림) · v(모습이 여러 가지) · c(개념 · 작동 방식), nt = 한 줄
{const N=typeof NOTE!=="undefined"?NOTE:{};D.forEach(t=>{const n=N[t.c+":"+t.k]||(t.key===t.k?N[t.k]:null);if(n){t.nk=n[0];t.nt=n[1]}});}
const NKN={p:"자리 · 역할이 기준",v:"모습은 여러 가지",c:"모양이 아닌 개념"};

const S={grp:"all",q:"",theme:"light",fav:[],only:false,zoom:1,plat:"all",speed:1,mtab:"cat",mcat:null,tn:""};
const SPEEDS=[0.5,1,2], BASE=2;   // 그림 움직임 배속(1× = 원래 속도의 2배)
const ZOOM=[140,180,240,320,420];   // 카드 최소 폭(px): 작게 → 크게
const store={get(k){try{return localStorage.getItem("dogam-"+k)}catch(e){return null}},set(k,v){try{localStorage.setItem("dogam-"+k,v)}catch(e){}},del(k){try{localStorage.removeItem("dogam-"+k)}catch(e){}}};
const save=(k,v)=>{store.set(k,v);window.dogam.onChange&&window.dogam.onChange(k,v)};
// 밝기는 사이트 전체가 한 키(ezwork.theme — 포털 · EZ.WORK · 공부와 같이, 2026-12-07). 전에 도감에만 적어 둔 값(dogam-theme)은 사이트 키가 없을 때만 읽는다
const TKEY="ezwork.theme",themeOk=v=>v==="light"||v==="dark";
function themeGet(){let v=null;try{v=localStorage.getItem(TKEY)}catch(e){}return themeOk(v)?v:store.get("theme")}
function themeSet(v){try{localStorage.setItem(TKEY,v)}catch(e){}save("theme",v)}
addEventListener("storage",e=>{if(e.key===TKEY&&themeOk(e.newValue)&&e.newValue!==S.theme){S.theme=e.newValue;applyTheme()}});
function applySaved(o){
  if(o.theme==="light"||o.theme==="dark")S.theme=o.theme;
  if(o.plat==="m"||o.plat==="w"||o.plat==="all")S.plat=o.plat;
  if(o.speed!==undefined&&o.speed!==null&&SPEEDS.includes(+o.speed))S.speed=+o.speed;
  if(o.zoom!==undefined&&o.zoom!==null&&ZOOM[+o.zoom])S.zoom=+o.zoom;
}
window.dogam={onChange:null,apply(o){applySaved(o);render()}};
applySaved({theme:themeGet(),zoom:store.get("zoom"),plat:store.get("plat"),speed:store.get("speed")});

const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const norm=s=>s.toLowerCase().replace(/\s/g,"");
const isFav=k=>S.fav.includes(k);
// 즐겨찾기는 계정에 둔다(docs/회원.md 11장). 로그인했으면 서버 목록, 안 했으면 ☆ 를 누를 때 로그인으로 보낸다.
// 세션은 포털(supabase-js)이 이 기기에 둔 것을 읽는다(같은 출처). 자리(키)는 서버가 알려 준 하나만 본다 — 옛 프로젝트의 sb-*-auth-token 은 건드리지 않는다.
// 만료됐으면 /api/dogam/session 으로 바꿔 같은 자리에 다시 적는다. 바꾸기를 거절당하면(죽은 세션) supabase-js 처럼 그 자리를 지운다 —
// 로그인 화면이 죽은 세션을 보고 도감으로 되돌려 보내 돌고 도는 일이 없게. 그래서 'out' 이면 늘 기기에 세션이 없다
const LOGIN="/login?next=/dogam";
const acct={st:"wait",p:null,name:null,admin:false};   // st: wait(확인 중) · in · out(로그인 안 함) · no(쓸 수 없는 계정) · err(못 읽음)
let SKEY=null;
async function sbKey(){
  if(SKEY)return SKEY;
  const r=await fetch("/api/dogam/session");if(!r.ok)throw new Error("key");
  const j=await r.json();if(!j||typeof j.storageKey!=="string"||!/^sb-[\w-]+-auth-token$/.test(j.storageKey))throw new Error("key");
  return SKEY=j.storageKey;
}
const readSess=k=>{try{const s=JSON.parse(localStorage.getItem(k));return s&&typeof s.access_token==="string"?s:null}catch(e){return null}};
// 세션을 지운다 — 그 사이 다른 탭이 바꿔 적었으면(still 이 아니면) 그대로 둔다. 포털 탭에는 supabase-js 와 같은 방송으로 알린다
function dropSess(k,still){
  const now=readSess(k);if(!now||(still&&!still(now)))return;
  try{localStorage.removeItem(k)}catch(e){}
  try{const bc=new BroadcastChannel(k);bc.postMessage({event:"SIGNED_OUT",session:null});bc.close()}catch(e){}
}
async function sessToken(force){
  const k=await sbKey(),s=readSess(k);if(!s)return null;
  if(!force&&(s.expires_at||0)*1000>Date.now()+60000)return s.access_token;
  const r=await fetch("/api/dogam/session",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({refresh_token:s.refresh_token})});
  // 그 사이 다른 탭(포털)이 바꿔 적었으면 그것을 쓴다 — 우리 것은 버린다
  const now=readSess(k);if(!now)return null;if(now.refresh_token!==s.refresh_token)return now.access_token;
  if(r.status===401){dropSess(k,x=>x.refresh_token===s.refresh_token);return null}
  if(!r.ok)throw new Error("session");
  const n=await r.json();try{localStorage.setItem(k,JSON.stringify(n))}catch(e){}
  return n.access_token;
}
async function favApi(body){
  for(let i=0;i<2;i++){
    const t=await sessToken(i>0);if(!t)return {status:401,body:null};
    const r=await fetch("/api/dogam/favs",body?{method:"POST",headers:{authorization:"Bearer "+t,"content-type":"application/json"},body:JSON.stringify(body)}:{headers:{authorization:"Bearer "+t},cache:"no-store"});
    if(r.status===401&&i===0)continue;   // 토큰이 막 끝났으면 한 번 바꿔 다시
    // 막 바꾼 토큰까지 거절당하면 그 세션은 죽었다 — 지우고 로그인 안 함으로
    if(r.status===401)dropSess(SKEY,x=>x.access_token===t);
    let j=null;try{j=await r.json()}catch(e){}
    return {status:r.status,body:j};
  }
}
function paintFavs(){
  if(S.only&&$("#dlg").hidden){render();return}
  if(S.only)favDirty=true;   // 크게 보는 중이면 목록은 닫을 때 다시 그린다
  if(isM()){const b=$('#mtab [data-mtab="fav"]');if(b){const i=b.querySelector("i");if(i)i.remove();if(S.fav.length)b.insertAdjacentHTML("beforeend",`<i>${S.fav.length}</i>`)}}
  $$("[data-fav]").forEach(b=>{const on=isFav(b.dataset.fav);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.querySelector("svg").setAttribute("fill",on?"currentColor":"none")});
  $$(".card[data-key]").forEach(el=>el.classList.toggle("on",isFav(el.dataset.key)));
  renderFbar();
}
function setAcct(st){acct.st=st;document.body.classList.toggle("guest",st!=="in"&&st!=="wait");renderAcct()}
// 로그인 안 함으로: 즐겨찾기를 비우고 '즐겨찾기만 보기'에서 나온다
function signedOut(){
  acct.name=null;acct.admin=false;const had=S.fav.length||S.only||(isM()&&S.mtab==="fav");
  S.fav=[];S.only=false;if(S.mtab==="fav")S.mtab="cat";setAcct("out");
  if(had)render();else paintFavs();
}
function loadAcct(){
  acct.p=(async()=>{
    let r;try{r=await favApi()}catch(e){r={status:0}}
    if(r.body&&"name" in r.body)acct.name=typeof r.body.name==="string"?r.body.name:null;
    acct.admin=!!(r.body&&r.body.admin===true);
    if(r.status===401){signedOut();return}
    if(r.status!==200||!r.body||!Array.isArray(r.body.keys)){setAcct(r.status===403?"no":"err");paintFavs();return}
    let keys=r.body.keys;
    // 로그인 전 이 기기에 저장하던 옛 즐겨찾기 — 첫 로그인 때 한 번 계정으로 합치고 지운다
    let old=[];try{const a=JSON.parse(store.get("fav"));if(Array.isArray(a))old=a.filter(k=>byKey[k]&&!keys.includes(k))}catch(e){}
    if(old.length){try{const m=await favApi({add:old.slice(0,2000)});if(m.status===200&&m.body){keys=m.body.keys;store.del("fav")}}catch(e){}}
    else if(store.get("fav")!==null)store.del("fav");
    S.fav=keys.filter(k=>byKey[k]);setAcct("in");paintFavs();touchDay();pingStart();
  })();
  return acct.p;
}
// 사용량(docs/회원.md 12장): 로그인한 사람이 도감을 쓴 날을 하루 한 번 센다. 오늘(서울) · 계정을 이 기기에 기억한다. 실패해도 조용히
function touchDay(){
  let d;try{d=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}catch(e){return}
  const s=SKEY&&readSess(SKEY),mark=d+":"+(s&&s.user&&s.user.id);if(store.get("touch")===mark)return;
  sessToken(false).then(t=>t&&fetch("/api/dogam/touch",{method:"POST",headers:{authorization:"Bearer "+t}})).then(r=>{if(r&&r.ok)store.set("touch",mark)}).catch(()=>{});
}
// 머문 시간(0069): 로그인을 확인한 뒤 화면이 보이는 동안 60초마다 /api/dogam/ping?page=<지금 경로>(0072 — 회원 창의 '접속 중 · 도감'). 숨으면 멈추고 다시 보이면 곧바로 이어서. 로그인 상태가 아니면 건너뛴다. 실패해도 조용히
let pingT=null,pingOn=false;
function pingNow(){if(acct.st!=="in")return;sessToken(false).then(t=>t&&fetch("/api/dogam/ping?page="+encodeURIComponent(location.pathname.slice(0,300)),{method:"POST",headers:{authorization:"Bearer "+t}})).catch(()=>{})}
function pingSync(){
  if(document.visibilityState==="visible"){if(pingT===null){pingNow();pingT=setInterval(pingNow,60000)}}
  else if(pingT!==null){clearInterval(pingT);pingT=null}
}
function pingStart(){if(pingOn)return;pingOn=true;document.addEventListener("visibilitychange",pingSync);pingSync()}
// 다른 탭(포털 · 다른 도감)에서 로그인 · 로그아웃 · 계정 바꾸기 — 그 자리가 바뀌면 따라간다(토큰만 바뀐 것은 그대로)
addEventListener("storage",e=>{
  if(!SKEY||(e.key!==null&&e.key!==SKEY))return;
  const s=readSess(SKEY),uid=v=>{try{return JSON.parse(v).user.id}catch(x){return null}};
  if(!s){if(acct.st!=="out")signedOut();return}
  if(e.key===null||acct.st==="out"||uid(e.oldValue)!==(s.user&&s.user.id)){setAcct("wait");loadAcct()}
});
// 머리 왼쪽의 계정 자리 — 포털 머리(app/_portal/Account.tsx)와 같다: 로그인 전 '로그인' 링크, 로그인하면 이름 단추 + 작은 메뉴(내 정보 · 로그아웃).
// 확인 중에는 '로그인' 링크를 그려 두되 잠깐 숨긴다 — 로그인한 사람에게 '로그인' 이 번쩍이지 않게.
// 메뉴: 바깥 누르기 · Esc · Tab 으로 닫힘, ↑↓ · Home · End 로 줄을 옮긴다. 닫으면 단추로 초점이 돌아간다
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
// 폰 폭에서는 글자 대신 이 아이콘만 보인다(로고가 잘리지 않게 — 밝기 단추와 같은 36px 단추)
const PERSON='<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
function renderAcct(){
  const el=$("#acct");if(!el)return;
  const signed=acct.st==="in"||acct.st==="no"||(acct.st==="err"&&SKEY&&readSess(SKEY));
  if(!signed){el.innerHTML=`<a class="alink${acct.st==="wait"?" waiting":""}" href="${LOGIN}" aria-label="로그인">${PERSON}<span>로그인</span></a>`;return}
  const open=!!el.querySelector(".amenu:not([hidden])");
  el.innerHTML=`<button type="button" class="abtn" aria-haspopup="menu" aria-expanded="${open}" aria-label="${esc(acct.name||"내 계정")}">${PERSON}<span>${esc(acct.name||"내 계정")}</span>${CHEV}</button><div class="amenu" role="menu"${open?"":" hidden"}><a role="menuitem" href="/me">내 정보</a>${acct.admin?'<a role="menuitem" href="/admin">회원 관리</a>':""}<button role="menuitem" type="button" data-out="1">로그아웃</button></div>`;
}
function acctMenu(open,focus){
  const el=$("#acct"),b=el.querySelector(".abtn"),m=el.querySelector(".amenu");if(!b||!m)return;
  m.hidden=!open;b.setAttribute("aria-expanded",open);
  if(open){const f=m.querySelector("[role=menuitem]");f&&f.focus()}else if(focus)b.focus();
}
async function logout(btn){
  btn.disabled=true;
  try{
    const k=await sbKey();let t=null;
    try{t=await sessToken(false)}catch(e){const s=readSess(k);t=s&&s.access_token}
    // supabase-js 의 signOut() 처럼: 서버에 알리고(실패해도) 이 기기의 세션은 지운다
    if(t)await fetch("/api/dogam/session",{method:"DELETE",headers:{authorization:"Bearer "+t}}).catch(()=>{});
    dropSess(k);
  }catch(e){}
  signedOut();
}
{const el=$("#acct");
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
   if(b.classList.contains("abtn"))acctMenu(b.getAttribute("aria-expanded")!=="true");
   else if(b.dataset.out)logout(b)});
 el.addEventListener("keydown",e=>{
   if(e.target.classList.contains("abtn")){if(e.key==="ArrowDown"&&e.target.getAttribute("aria-expanded")!=="true"){e.preventDefault();acctMenu(true)}return}
   const m=e.target.closest(".amenu");if(!m)return;
   const items=[...m.querySelectorAll("[role=menuitem]")],at=items.indexOf(document.activeElement),go=i=>{const x=items[(i+items.length)%items.length];x&&x.focus()};
   if(e.key==="Escape"){e.preventDefault();acctMenu(false,true)}
   else if(e.key==="Tab")acctMenu(false);
   else if(e.key==="ArrowDown"){e.preventDefault();go(at+1)}
   else if(e.key==="ArrowUp"){e.preventDefault();go(at-1)}
   else if(e.key==="Home"){e.preventDefault();go(0)}
   else if(e.key==="End"){e.preventDefault();go(-1)}});
 document.addEventListener("pointerdown",e=>{if(!el.contains(e.target))acctMenu(false)});}
let toastT=null;
function toast(m){let el=$("#dgToast");if(!el){el=document.createElement("div");el.id="dgToast";el.className="toast";el.setAttribute("role","status");document.body.appendChild(el)}
  el.textContent=m;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},2600)}
/** 로그인해야 하는 동작: 했으면 바로, 확인 중이면 끝난 뒤, 안 했으면 로그인으로 */
function needAcct(then){
  if(acct.st==="in")return then();
  if(acct.st==="wait"&&acct.p){acct.p.then(()=>needAcct(then));return}
  if(acct.st==="out"){location.href=LOGIN;return}   // 'out' 이면 기기에 세션이 없다 — 로그인 화면이 되돌려 보내지 않는다
  if(acct.st==="no"){toast("이 계정은 즐겨찾기를 쓸 수 없어요");return}
  toast("즐겨찾기를 불러오지 못했어요. 잠시 뒤 다시 해 보세요");setAcct("wait");loadAcct();
}
const favEmpty=()=>acct.st==="in"||acct.st==="wait"?"아직 즐겨찾기한 게 없어요. 카드의 ☆를 눌러 보세요.":"로그인하면 즐겨찾기를 쓸 수 있어요.";
const platOk=t=>S.plat==="all"||t.pl==="b"||t.pl===S.plat;
// 찾기: 이름 · 영어 · 검색어(생김새 말 · 별칭) · 뜻 · 분류에서 찾아 잘 맞는 순으로. 이름이 맞으면 맨 앞
D.forEach(t=>{const al=look(AL,t)||"";t.nk=norm(t.k);t.ne=norm(t.e);t.na=norm(al);t.ali=al.split(",").map(norm);t.nd=norm(t.d+CATS[t.c]);t.lat=(t.e+" , "+al).toLowerCase()});
// 낱말 하나가 어디에 맞는지: 이름 4 · 영어 3 · 검색어 2 · 뜻 1 · 없음 0. 영어 한두 글자는 낱말째로만 맞춘다(ai 가 thumbnail 에 걸리지 않게)
function wscore(t,w){
  if(/^[a-z0-9]{1,2}$/.test(w))return new RegExp("(^|[^a-z0-9])"+w+"([^a-z0-9]|$)").test(t.lat)?3:0;
  return t.nk.includes(w)?4:t.ne.includes(w)?3:t.na.includes(w)?2:t.nd.includes(w)?1:0;
}
function rank(t,n,ws){
  let sc=0;
  if(t.nk===n||t.ne===n)sc+=100;else if(t.nk.startsWith(n))sc+=70;
  const p=wscore(t,n);if(p)sc+=50+p*10;
  if(t.ali.includes(n))sc+=15;else if(t.ali.some(x=>x.startsWith(n)))sc+=8;
  let hit=0;for(const w of ws){const x=wscore(t,w);if(x){hit++;sc+=x*(w.length>1?2:.5)}}
  if(!p&&hit<ws.length){if(ws.length<2||hit<Math.ceil(ws.length/2))return 0;sc=hit*2+sc/10}
  else if(!p)sc+=20;
  return sc;
}
// 트리 시안: scope() = 트리 위치 × (검색 · 모바일/웹 · 즐겨찾기). scopeWide() 는 트리 위치만 뺀 것(트리 개수용)
// 트리에서 어느 단을 골라도 그 최상위 묶음 전체를 띄우고 고른 자리로 스크롤한다(11/25 사용자)
const topOf=id=>id?id.split(".")[0]:"";
const openOf=id=>id&&id.split(".").length>=2?id.split(".").slice(0,2).join("."):"";
const scope=()=>{const r=scopeWide();return TREE&&S.tn&&!isM()?r.filter(t=>inNode(t,topOf(S.tn))):r};
const scopeWide=()=>qfilter(D.filter(t=>platOk(t)&&(S.q||S.only||S.grp==="all"||t.g===S.grp)&&(!S.only||isFav(t.key))));
function qfilter(base){
  if(!S.q)return base;
  const n=norm(S.q);
  if(/^[ㄱ-ㅎ]+$/.test(n))return base.filter(t=>t.ch.includes(n));
  const ws=S.q.toLowerCase().split(/[\s,]+/).filter(Boolean);
  let r=base.map(t=>[rank(t,n,ws),t]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]);
  // 통째로 · 낱말 모두 맞는 게 있으면 절반만 맞는 것은 뺀다
  if(r.length&&r[0][0]>=20){const cut=Math.max(20,r[0][0]*.35);r=r.filter(x=>x[0]>=cut)}
  return r.map(x=>x[1]);
}

const FAVI='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.2l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.5l-5.3 2.9 1.2-5.9-4.5-4.1 6-.7z"/></svg>';
const MOVE='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
const REPLAY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';
// 카드마다 붙는 별은 모양을 한 번만 정의해 두고 가리킨다(카드 1,400장 × 별 SVG 가 목록 HTML 의 40% 였다)
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="dg-fav" d="M12 3.2l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.5l-5.3 2.9 1.2-5.9-4.5-4.1 6-.7z"/></defs></svg>`);
const FAVU='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><use href="#dg-fav"/></svg>';
const favBtn=t=>`<button class="fav${isFav(t.key)?" on":""}" data-fav="${esc(t.key)}" aria-pressed="${isFav(t.key)}" aria-label="${esc(t.k)} 즐겨찾기" title="즐겨찾기">${FAVU.replace("<svg",`<svg fill="${isFav(t.key)?"currentColor":"none"}"`)}</button>`;
// 그림: 새 B2 그림(TH2)이 있으면 그것, 없으면 옛 움직이는 그림 · 옛 그림. 한 번 만들어 둔다
const HAS_B2=typeof thumb2==="function";
// 같은 id 가 여러 그림에 있으면 문서의 첫 정의를 쓴다 → 늘 보이는 정의 하나를 맨 앞에 둔다(숨겨진 카드 때문에 바탕이 사라지지 않게)
if(HAS_B2)document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${B2DEFS}</defs></svg>`);
// 그림마다 들어 있던 같은 바탕 정의(B2DEFS)는 위 한 벌이 대신한다(어차피 문서의 첫 정의를 쓴다) → 그림 1,400개 × 정의 노드가 빠진다
const B2D=HAS_B2?"<defs>"+B2DEFS+"</defs>":null;
D.forEach(t=>{
  const b2=HAS_B2?thumb2(t,esc(t.k)):null;
  if(b2){t.pic=b2.replace(B2D,"");t.anim=b2.includes("b2a-")}
  else if(t.anim){t.pic=`<svg class="th" viewBox="0 0 160 100" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(t.k)} 예시"><defs><filter id="blur"><feGaussianBlur stdDeviation="2.2"/></filter></defs>${t.anim}</svg>`;t.anim=true}
  else t.pic=thumbHTML(t);
});
const picHTML=t=>t.pic;
const byId={};D.forEach(t=>byId[t.id]=t);
const picBox=t=>t.pic?`<i class="th lz" data-lz="${t.id}" aria-hidden="true"></i>`:"";
// 카드 그림은 같은 16:10 빈 틀(.th)로 먼저 두고, 화면 가까이 오면 진짜 그림으로 바꾼다(fitThc 가 붙인다)
const card=t=>`<article class="card${isFav(t.key)?" on":""}" id="${t.id}" data-key="${esc(t.key)}" tabindex="0" role="button" aria-label="${esc(t.k)} 크게 보기">
  <div class="pic${t.anim?" anim":""}">${picBox(t)}${t.anim?`<span class="pb mv" aria-hidden="true">${MOVE}</span>`:""}${t.pl!=="b"?`<span class="plb">${PLN[t.pl]}</span>`:""}</div>
  <div class="body"><div class="head"><div class="name">${esc(t.k)}<span class="en">${esc(t.e)}</span></div>${favBtn(t)}</div></div></article>`;

// 지금 목록에 있는 분류만 상위 묶음별로
function groups(list){
  return SUP.map(([id,name,cs])=>{const on=cs.filter(c=>list.some(t=>t.c===c));
    return {id,name,cs:on,n:list.filter(t=>on.includes(t.c)).length}}).filter(g=>g.cs.length);
}
const flat=list=>`<section class="catsec"><div class="grid">${list.map(card).join("")}</div></section>`;
function renderShelf(list,gs){
  return gs.map(g=>`<div class="supsec">`+(g.cs.map(c=>{const ts=list.filter(t=>t.c===c);
    return `<section class="catsec" id="C-${c}"><h2>${CATS[c]}<span>${ts.length}</span></h2><div class="grid">${ts.map(card).join("")}</div></section>`}).join(""))+`</div>`).join("");
}
// 트리 시안의 진열: 분류마다 머리줄(큰 묶음 › 분류), 세부 묶음마다 한 구역. 순서는 트리 순서
function treeShelf(list){
  const by={};list.forEach(t=>{if(t.tn)(by[t.tn]=by[t.tn]||[]).push(t)});
  // 구역 안 카드 순서 = taxo_b.js 에 적힌 순서(기본형 → 변형)
  Object.values(by).forEach(a=>a.sort((x,y)=>x.to-y.to));
  let h="";
  TREE.top.forEach(g=>g.kids.forEach(c=>{const ls=c.kids.filter(l=>by[l.id]);if(!ls.length)return;
    h+=`<div class="supsec">`+ls.map(l=>`<section class="catsec" id="L-${l.id}"><h2>${esc(l.n)}<span>${by[l.id].length}</span></h2><div class="grid">${by[l.id].map(card).join("")}</div></section>`).join("")+`</div>`}));
  return h;
}
const shelfOf=list=>TREE?treeShelf(list):renderShelf(list,groups(list));
// 사이드바 트리: 늘 펼친 목록. 1단은 머리글, 2단은 들여쓴 항목(왼쪽 세로 가이드 선), 3단은 지금 고른 2단 아래에만 한 단 더 들여 보인다
// (3단까지 다 펴면 160줄이 넘어 사이드바가 너무 길다. 3단은 오른쪽 격자의 구역 제목으로도 나온다)
// 사이드바는 한국어 이름만(괄호 속 영어 병기는 뺀다 — 11/25 사용자)
const koName=s=>s.replace(/\s*\([A-Za-z][^)]*\)/g,"");
function treeHTML(list){
  const n={};list.forEach(t=>{if(!t.tn)return;const p=t.tn.split(".");n[p[0]]=(n[p[0]]||0)+1;n[p[0]+"."+p[1]]=(n[p[0]+"."+p[1]]||0)+1;n[t.tn]=(n[t.tn]||0)+1});
  const open2=openOf(S.tn);
  const cur=spyId||S.tn;const btn=o=>{const c=n[o.id]||0,sel=cur===o.id;return `<button class="tn lv${o.lv}${sel?" sel":""}" data-tn="${o.id}" data-spy="${o.id}" ${sel?'aria-current="true"':""} tabindex="-1" ${c?"":'data-zero="1"'}><em>${esc(koName(o.n))}</em><span>${c}</span></button>`};
  const sub=o=>`<li>${btn(o)}${o.lv===2?`<div class="fold${o.id===open2?" open":""}" data-fold="${o.id}"${o.id===open2?"":" inert"}><ul class="tl">${o.kids.map(sub).join("")}</ul></div>`:""}</li>`;
  return `<button class="tn lv0${cur?"":" sel"}" data-tn="" ${cur?"":'aria-current="true"'} tabindex="-1"><em>전체</em><span>${list.length}</span></button><ul class="tree">${TREE.top.map(g=>`<li>${btn(g)}<ul class="tl">${g.kids.map(sub).join("")}</ul></li>`).join("")}</ul>`;
}
const isDark=()=>{const t=S.theme||document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
function applyTheme(){
  if(S.theme)document.documentElement.dataset.theme=S.theme;
  const dark=isDark(),b=$("#theme");
  b.setAttribute("aria-label",dark?"밝은 화면으로":"어두운 화면으로");b.title=b.getAttribute("aria-label");
  b.innerHTML=dark?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>';
}
const platSeg=()=>`<div class="seg plat" role="group" aria-label="모바일 · 웹">${[["all","전체"],["m","모바일"],["w","웹"]].map(([k,n])=>`<button data-plat="${k}" aria-pressed="${S.plat===k}">${n}</button>`).join("")}</div>`;
const speedSeg=()=>`<div class="seg spd" role="group" aria-label="움직임 속도" title="움직이는 그림 속도">${SPEEDS.map(v=>`<button data-spd="${v}" aria-pressed="${S.speed===v}" aria-label="${v}배">${v}</button>`).join("")}</div>`;
// 그림 안 애니메이션에만 배속을 건다(마우스를 올릴 때마다 새로 시작하므로 시작할 때마다 다시 건다)
const inPic=a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest(".pic,.bigpic")};
const speedSoon=()=>{applySpeed();setTimeout(applySpeed,0)};
function applySpeed(){try{document.getAnimations().forEach(a=>{const r=S.speed*BASE;if(a.playbackRate!==r&&inPic(a))a.playbackRate=r})}catch(e){}}
["pointerover","focusin"].forEach(ev=>document.addEventListener(ev,speedSoon,true));
document.addEventListener("animationstart",applySpeed,true);
function renderFbar(){
  $("#fbar").innerHTML=`<button class="chip only" data-only="1" aria-pressed="${S.only}" aria-label="즐겨찾기만 보기" title="즐겨찾기만 보기">${FAVI.replace("<svg",`<svg width="14" height="14" fill="${S.only?"currentColor":"none"}"`)}</button>${platSeg()}${speedSeg()}<span class="sp"></span><div class="zoom" role="group" aria-label="카드 크기"><button data-z="-1" ${S.zoom?"":"disabled"} aria-label="작게" title="작게 ( - )"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 12h12"/></svg></button><span>${S.zoom+1}/${ZOOM.length}</span><button data-z="1" ${S.zoom<ZOOM.length-1?"":"disabled"} aria-label="크게" title="크게 ( + )"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 12h12M12 6v12"/></svg></button></div>`;
  document.documentElement.style.setProperty("--cw",ZOOM[S.zoom]+"px");
}
// 좁은 화면(모바일): 아래 탭 바 = 분류 / 찾기 / 즐겨찾기. 분류 탭은 분류 목록 → 그 분류 카드
const MQ=matchMedia("(max-width:760px)");
const isM=()=>MQ.matches;
const MT={cat:["카테고리",'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'],find:["검색",'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'],fav:["즐겨찾기",'<path d="M12 3.2l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.5l-5.3 2.9 1.2-5.9-4.5-4.1 6-.7z"/>']};
document.body.insertAdjacentHTML("beforeend",`<nav class="mtab" id="mtab" aria-label="보기"></nav>`);
function renderMobile(){
  document.body.dataset.m=S.mtab;
  $("#mplat").innerHTML=platSeg();
  $("#mtab").innerHTML=Object.keys(MT).map(k=>`<button data-mtab="${k}" aria-pressed="${S.mtab===k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${MT[k][1]}</svg>${MT[k][0]}${k==="fav"&&S.fav.length?`<i>${S.fav.length}</i>`:""}</button>`).join("");
  const g0=S.grp;S.grp="all";S.only=S.mtab==="fav";if(S.mtab!=="find"&&S.q){S.q="";$("#q").value=""}
  let html="",m="";
  if(TREE&&S.mtab==="cat"){
    // 트리 시안: 큰 묶음 → 분류 → 세부 묶음 → 카드. 한 단씩 들어가고 뒤로가기로 한 단씩 나온다
    const node=S.mcat&&TREE.byId[S.mcat]||null,ts=D.filter(t=>platOk(t)&&inNode(t,node&&node.id));
    const back=node?`<button class="mback" data-mcat=""><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>${esc(node.par?node.par.n:"카테고리")}</button>`:"";
    if(node&&node.lv===3)html=back+`<section class="catsec" id="L-${node.id}"><h2>${esc(node.n)}<span>${ts.length}</span></h2><div class="grid">${ts.slice().sort((x,y)=>x.to-y.to).map(card).join("")}</div></section>`;
    else{const kids=node?node.kids:TREE.top;
      html=back+(node?`<div class="suphead">${esc(node.n)}<span>${ts.length}</span></div>`:"")+`<div class="ctiles">${kids.map(o=>{const s=ts.filter(t=>inNode(t,o.id));if(!s.length)return"";
        return `<button class="ctile" data-mcat="${o.id}"><span class="cpic">${s[0].pic}</span><b>${esc(o.n)}</b><small>${s.length}</small></button>`}).join("")}</div>`}
  }else if(S.mtab==="cat"&&!S.mcat){
    html=SUP.map(([id,name,cs])=>`<div class="supsec"><div class="suphead">${name}</div><div class="ctiles">${cs.map(c=>{const ts=D.filter(t=>t.c===c&&platOk(t));if(!ts.length)return"";
      return `<button class="ctile" data-mcat="${c}"><span class="cpic">${ts[0].pic}</span><b>${CATS[c]}</b><small>${ts.length}</small></button>`}).join("")}</div></div>`).join("");
  }else if(S.mtab==="cat"){
    const ts=D.filter(t=>t.c===S.mcat&&platOk(t));
    html=`<button class="mback" data-mcat=""><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>카테고리</button><section class="catsec" id="C-${S.mcat}"><h2>${CATS[S.mcat]}<span>${ts.length}</span></h2><div class="grid">${ts.map(card).join("")}</div></section>`;
  }else{
    const list=scope();
    if(S.q)m=`“${S.q}” ${list.length}개`;
    html=list.length?(S.q?flat(list):shelfOf(list)):`<p class="empty">${S.only?favEmpty():"찾는 이름이 없어요. 생김새나 영어, 초성으로도 찾아보세요."}</p>`;
  }
  $("#meta").textContent=m;$("#meta").hidden=!m;
  $("#out").innerHTML=html;
  fitThc($("#out"));S.grp=g0;
}
try{MQ.addEventListener("change",()=>{if(!isM()){delete document.body.dataset.m;S.only=false}render()})}catch(e){}
function render(){
  applyTheme();
  $$(".grp button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===S.grp&&!S.q&&!S.only));
  $$(".grp button span").forEach(s=>s.textContent=D.filter(t=>s.parentNode.dataset.g==="all"||t.g===s.parentNode.dataset.g).length);
  renderFbar();
  if(window.dogam.view&&window.dogam.view())return;   // 질문으로 찾기(finder.js) 화면이면 거기서 그린다
  if(isM()){renderMobile();return}
  if(TREE){renderTree();return}
  const list=scope();
  const gs=S.q?[]:groups(list);
  $("#aisle").innerHTML=`<h3>${S.q?"검색 결과 "+list.length:S.only?"즐겨찾기":GRP[S.grp]}</h3>`+gs.map(g=>`<div class="sup">${g.name}</div>`+(g.cs.map(c=>`<button data-jump="C-${c}">${CATS[c]}<span>${list.filter(t=>t.c===c).length}</span></button>`).join(""))).join("");
  const m=S.q?`“${S.q}” ${list.length}개`:"";
  $("#meta").textContent=m;$("#meta").hidden=!m;
  $("#out").innerHTML=list.length?(S.q?flat(list):renderShelf(list,gs)):`<p class="empty">${S.only?favEmpty():"찾는 이름이 없어요. 생김새나 영어, 초성으로도 찾아보세요."}</p>`;
  observe();fitThc($("#out"));
}
// 트리 시안 데스크톱: 왼쪽 트리에서 고른 묶음만 오른쪽 격자에. 머리 · 걸러 보기는 t 없을 때와 같다
if(TREE)document.body.classList.add("tv");
function renderTree(){
  const wide=scopeWide(),list=S.tn?wide.filter(t=>inNode(t,topOf(S.tn))):wide;
  const fk=document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#aisle .tn");const fid=fk?fk.dataset.tn:null;
  const a=$("#aisle");a.innerHTML=treeHTML(wide);
  const f=a.querySelector(`.tn[data-tn="${fid!==null?fid:S.tn}"]`)||a.querySelector(".tn.sel")||a.querySelector(".tn");if(f)f.tabIndex=0;
  if(fid!==null&&f)f.focus({preventScroll:true});
  {const s=a.querySelector(".tn.sel");if(s){const r=s.getBoundingClientRect(),ar=a.getBoundingClientRect();if(r.top<ar.top||r.bottom>ar.bottom)a.scrollTop+=r.top-ar.top-ar.height/3}}
  const m=S.q?`“${S.q}” ${list.length}개`:"";
  $("#meta").textContent=m;$("#meta").hidden=!m;
  $("#out").innerHTML=list.length?(S.q?flat(list):treeShelf(list)):`<p class="empty">${S.only&&!S.fav.length?favEmpty():"찾는 이름이 없어요. 왼쪽에서 '전체'를 누르거나 다른 말로 찾아보세요."}</p>`;
  observe();fitThc($("#out"));
}
// 트리 고르기: 줄을 누르면 그 묶음만(위 단은 아래 전체)
// spyId: 스크롤로 지금 보이는 구역(최하위 분류). 고른 줄 대신 이것을 활성으로 보인다(11/25 사용자)
let spyLock=0;var spyId="";
function setOpen(id2){$$("#aisle .fold").forEach(f=>{const on=f.dataset.fold===id2;if(f.classList.contains("open")!==on){f.classList.toggle("open",on);f.toggleAttribute("inert",!on)}})}
function setSel(id){$$("#aisle .tn").forEach(b=>{const on=b.dataset.tn===id;b.classList.toggle("sel",on);if(on)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})}
// 고른 자리로: 같은 최상위 묶음이면 다시 그리지 않고 부드럽게 스크롤, 다른 묶음이면 새로 그리고 바로 그 자리로
function pickNode(id){
  const same=!S.q&&topOf(id)===topOf(S.tn)&&!!document.querySelector("#out .catsec");
  S.tn=id;spyId="";
  if(same){setSel(id);setOpen(openOf(id))}else render();
  let y=0;
  if(id.includes(".")){const s=document.querySelector(`#out .catsec[id="L-${id}"],#out .catsec[id^="L-${id}."]`);if(s)y=s.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh"))||70)-18}
  const t=++spyLock,done=()=>{if(spyLock===t){spyLock=0;const f=document.querySelector('#out .catsec[id^="L-"]');setOpen(openOf(id)||(f?openOf(f.id.slice(2)):""))}};
  window.scrollTo({top:Math.max(0,y),behavior:same?"smooth":"auto"});
  if(same&&"onscrollend" in window)addEventListener("scrollend",done,{once:true});
  setTimeout(done,same?1200:60);
}
if(TREE)$("#aisle").addEventListener("keydown",e=>{
  const b=e.target.closest(".tn");if(!b)return;
  const rows=[...$$("#aisle .tn")].filter(r=>!r.closest("[inert]")),i=rows.indexOf(b);
  const go=el=>{if(!el)return;rows.forEach(r=>r.tabIndex=-1);el.tabIndex=0;el.focus()};
  if(e.key==="ArrowDown"){e.preventDefault();go(rows[i+1])}
  else if(e.key==="ArrowUp"){e.preventDefault();go(rows[i-1])}
  else if(e.key==="Home"){e.preventDefault();go(rows[0])}
  else if(e.key==="End"){e.preventDefault();go(rows[rows.length-1])}
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();pickNode(b.dataset.tn)}
});

// 스타일 견본(HTML)은 270px 폭 기준으로 만들어져 있어 그림 폭에 맞춰 통째로 키운다
const roThc="ResizeObserver" in window?new ResizeObserver(es=>es.forEach(e=>e.target.style.setProperty("--z",(e.contentRect.width/270).toFixed(3)))):null;
const fitThc0=root=>{if(roThc)root.querySelectorAll(".thc").forEach(el=>roThc.observe(el))};
const putPic=el=>{const t=byId[el.dataset.lz],p=el.parentNode;if(!t||!p)return;el.outerHTML=t.pic;fitThc0(p)};
// 카드 그림은 화면 가까이(위아래 900px) 오면 붙인다. 지켜보는 것은 카드 12장 묶음의 처음 · 끝 카드뿐
// (카드 1,400장을 다 지켜보면 스크롤 프레임마다 교차 계산이 수백 ms 든다. 모바일은 화면 밖 카드를 content-visibility 로 건너뛰므로 안쪽 틀 말고 카드를 본다)
// 화면 안에 든 것은 바로, 미리 붙이는 화면 밖 것은 한 프레임에 6ms 씩 나눠 붙인다
const picQ=[];let pumpOn=false;
function pump(){const t0=performance.now();while(picQ.length&&performance.now()-t0<6)putPic(picQ.shift());if(picQ.length)requestAnimationFrame(pump);else pumpOn=false}
const lzChunk=new Map();
const ioPic="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const ch=lzChunk.get(e.target);if(!ch||ch.done)return;ch.done=true;
  ch.cards.forEach(c=>{lzChunk.delete(c);ioPic.unobserve(c)});
  ch.lz.forEach(el=>{const r=(el.closest(".card")||el).getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)putPic(el);else picQ.push(el)});
  if(picQ.length&&!pumpOn){pumpOn=true;requestAnimationFrame(pump)}}),{rootMargin:"900px 0px"}):null;
function fitThc(root){
  if(root.id==="out"&&ioPic){ioPic.disconnect();lzChunk.clear();picQ.length=0}   // 목록을 새로 그리면 옛 틀은 버린다
  const lz=[...root.querySelectorAll(".lz")];
  if(!ioPic)lz.forEach(putPic);
  else for(let i=0;i<lz.length;){const g=lz[i].closest(".grid");let j=i;while(j<lz.length&&j-i<12&&lz[j].closest(".grid")===g)j++;
    const part=lz.slice(i,j),cards=[...new Set([part[0],part[part.length-1]].map(el=>el.closest(".card")||el))],ch={lz:part,cards,done:false};
    cards.forEach(c=>{lzChunk.set(c,ch);ioPic.observe(c)});i=j}
  fitThc0(root);
}
// 별 하나: 화면을 먼저 바꾸고(낙관적) 계정에 저장한다. 실패하면 되돌리고 짧게 알린다. 저장은 차례대로 하나씩
let favQ=Promise.resolve();
function toggleFav(k){needAcct(()=>{const on=!isFav(k);setFav(k,on);
  favQ=favQ.then(()=>favApi({key:k,on})).then(r=>{if(r.status===200)return;
    setFav(k,!on);if(r.status===401)signedOut();
    toast(r.body&&r.body.code==="EZ_LIMIT"?r.body.message:r.status===401?"로그인이 풀렸어요. 다시 로그인해 주세요":"저장하지 못했어요. 다시 해 보세요")},
  ()=>{setFav(k,!on);toast("저장하지 못했어요. 다시 해 보세요")})})}
function setFav(k,on){
  const i=S.fav.indexOf(k);if(on&&i<0)S.fav.push(k);else if(!on&&i>=0)S.fav.splice(i,1);else return;
  if(S.only&&$("#dlg").hidden){render();return}
  if(S.only)favDirty=true;   // 크게 보는 중이면 목록은 닫을 때 다시 그린다
  if(isM()){const b=$('#mtab [data-mtab="fav"]');if(b){const i=b.querySelector("i");if(i)i.remove();if(S.fav.length)b.insertAdjacentHTML("beforeend",`<i>${S.fav.length}</i>`)}}
  $$(`[data-fav="${CSS.escape(k)}"]`).forEach(b=>{const on=isFav(k);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.querySelector("svg").setAttribute("fill",on?"currentColor":"none")});
  $$(`.card[data-key="${CSS.escape(k)}"]`).forEach(el=>el.classList.toggle("on",isFav(k)));
  renderFbar();
}
// 카드 크기: 보던 카드가 화면에서 같은 자리에 남도록 바꾼 뒤 다시 맞춘다
function setZoom(z){
  if(!ZOOM[z]||z===S.zoom)return;
  const anchor=[...$$(".card")].find(c=>c.getBoundingClientRect().bottom>90);
  const y0=anchor?anchor.getBoundingClientRect().top:0;
  S.zoom=z;save("zoom",String(z));renderFbar();
  if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-y0);
}
// 크게 보기 창: 카드를 누르면 그림을 크게. ← → 로 지금 보이는 목록 안에서 옆 카드로
document.body.insertAdjacentHTML("beforeend",`<div class="dlg view" id="dlg" role="dialog" aria-modal="true" aria-label="크게 보기" hidden><button class="nav prev" data-step="-1" aria-label="이전"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg></button><div class="dlgbox" tabindex="-1"><button class="x" id="dlgX" aria-label="닫기"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div id="dlgBody"></div></div><button class="nav next" data-step="1" aria-label="다음"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 5l7 7-7 7"/></svg></button></div>`);
let viewKey=null,lastFocus=null,favDirty=false;
// 크게 보기에서 손가락으로: 좌우로 밀면 옆 카드, 맨 위에서 아래로 밀면 닫기
{let x0=0,y0=0,top0=0;const dlg=$("#dlg");
 dlg.addEventListener("touchstart",e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;top0=$(".dlgbox").scrollTop},{passive:true});
 dlg.addEventListener("touchend",e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
   if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)stepView(dx<0?1:-1);
   else if(dy>110&&dy>Math.abs(dx)*1.5&&top0<=0)closeView()},{passive:true});}
function openView(k){
  const t=byKey[k];if(!t)return;
  const first=$("#dlg").hidden;
  if(first){lastFocus=document.activeElement;try{history.pushState({v:1},"")}catch(e){}}
  viewKey=k;
  $("#dlgBody").innerHTML=`<div class="bigpic${t.anim?" anim":""}">${picHTML(t)}${t.anim?`<button class="pb rp" data-replay="1" title="다시 재생" aria-label="다시 재생">${REPLAY}</button>`:""}</div>${t.anim?`<div class="bigspd">${speedSeg()}</div>`:""}<div class="bighead"><div class="name">${esc(t.k)}<span class="en">${esc(t.e)}</span></div>${favBtn(t)}</div>${t.d?`<p class="bigdesc">${esc(t.d)}</p>`:""}${t.nt?`<p class="bignote"><b>${NKN[t.nk]}</b>${esc(t.nt)}</p>`:""}${t.g==="ui"?`<p class="bigplat"><b>${t.pl==="b"?"모바일 · 웹 공용":PLN[t.pl]+"에서 주로 써요"}</b>${t.pd?esc(t.pd):""}</p>`:""}`;
  fitThc($("#dlgBody"));
  $("#dlg").hidden=false;document.body.style.overflow="hidden";speedSoon();
  if(first){$(".dlgbox").scrollTop=0;$(".dlgbox").focus()}
}
function closeView(fromPop){
  if($("#dlg").hidden)return;
  $("#dlg").hidden=true;$("#dlgBody").innerHTML="";document.body.style.overflow="";viewKey=null;
  if(favDirty){favDirty=false;render()}
  if(lastFocus&&document.contains(lastFocus)&&lastFocus.focus)lastFocus.focus();
  if(!fromPop){try{if(history.state&&history.state.v)history.back()}catch(e){}}
}
// 폰 뒤로가기: 크게 보기 닫기 → 분류 안에서 분류 목록으로
addEventListener("popstate",()=>{
  if(!$("#dlg").hidden){closeView(true);return}
  if(TREE&&isM()){const c=history.state&&history.state.c||null;if(S.mcat!==c){S.mcat=c;render();scrollTo(0,0)}return}   // 트리는 한 단씩 나온다
  if(isM()&&S.mcat&&!(history.state&&history.state.c)){S.mcat=null;render();scrollTo(0,0)}
});
function stepView(d){const ks=[...$$("#out .card")].map(c=>c.dataset.key);const i=ks.indexOf(viewKey);if(i<0||!ks.length)return;openView(ks[(i+d+ks.length)%ks.length])}
document.addEventListener("click",e=>{
  if(e.target.closest("button"))return;
  if(e.target.id==="dlg"){closeView();return}
  const c=e.target.closest("#out .card");if(c)openView(c.dataset.key);
});
// 마우스를 올리면 뜨는 설명 말풍선 (카드 아래쪽에 붙고, 화면 밖으로 안 나가게)
document.body.insertAdjacentHTML("beforeend",`<div class="tip" id="tip" role="tooltip" hidden></div>`);
let tipT=null,tipFor=null;
function showTip(c){
  const t=byKey[c.dataset.key];if(!t||!t.d)return;
  const el=$("#tip");el.innerHTML=`<b>${esc(t.k)}</b>${esc(t.d)}`;el.hidden=false;el.classList.remove("in");
  const r=c.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
  let x=r.left+r.width/2-w/2;x=Math.max(12,Math.min(x,innerWidth-w-12));
  let y=r.bottom+8;const up=y+h>innerHeight-12;if(up)y=r.top-h-8;
  el.style.left=x+"px";el.style.top=y+"px";el.dataset.up=up?"1":"";
  el.style.setProperty("--ax",(r.left+r.width/2-x)+"px");
  requestAnimationFrame(()=>el.classList.add("in"));
}
function hideTip(){clearTimeout(tipT);tipFor=null;const el=$("#tip");el.classList.remove("in");el.hidden=true}
let hoverKey=null;
document.addEventListener("mouseover",e=>{
  const c=e.target.closest("#out .card[data-key]");hoverKey=c?c.dataset.key:null;
  if(c===tipFor)return;hideTip();
  if(c){tipFor=c;tipT=setTimeout(()=>showTip(c),450)}
});
document.addEventListener("scroll",hideTip,{passive:true});
document.addEventListener("mousedown",hideTip);
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&document.activeElement.matches("#out .card")){e.preventDefault();openView(document.activeElement.dataset.key)}});
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.fav){toggleFav(d.fav);return}
  if(TREE&&"tn" in d){pickNode(d.tn);return}
  if(d.mtab==="fav"&&acct.st!=="in"){needAcct(()=>{S.mtab="fav";S.mcat=null;render();window.scrollTo(0,0)});return}
  if(d.mtab){S.mtab=d.mtab;S.mcat=null;render();window.scrollTo(0,0);if(d.mtab==="find")$("#q").focus();return}
  if("mcat" in d){
    if(d.mcat){S.mcat=d.mcat;try{history.pushState({c:d.mcat},"")}catch(e){}}
    // 뒤로 갈 기록이 있으면 popstate 가 분류를 비우고 다시 그린다(여기서 먼저 비우면 popstate 가 할 일이 없다고 보고 안 그린다)
    else{try{if(history.state&&history.state.c){history.back();return}}catch(e){}S.mcat=null}
    render();window.scrollTo(0,0);return}
  if(d.step){stepView(+d.step);return}
  if(b.id==="dlgX"){closeView();return}
  if(d.plat){S.plat=d.plat;save("plat",S.plat);render();return}
  if(d.spd){S.speed=+d.spd;save("speed",S.speed);$$(".seg.spd button").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.spd===S.speed)));applySpeed();return}
  if(d.z){setZoom(S.zoom+(+d.z));return}
  if(d.only&&!S.only&&acct.st!=="in"){needAcct(()=>{S.only=true;render();window.scrollTo({top:0})});return}
  if(d.only){S.only=!S.only;render();window.scrollTo({top:0});return}
  if(d.g){S.grp=d.g;S.q="";S.only=false;$("#q").value="";render();window.scrollTo({top:0});return}
  if(d.jump){const el=document.getElementById(d.jump);el&&el.scrollIntoView({behavior:"smooth",block:"start"});return}
  if(d.replay){const s=b.parentNode.querySelector("svg");s.replaceWith(s.cloneNode(true));speedSoon();return}
  if(b.id==="theme"){S.theme=isDark()?"light":"dark";themeSet(S.theme);applyTheme();return}
});
{let qt=null;$("#q").addEventListener("input",e=>{clearTimeout(qt);const v=e.target.value.trim();qt=setTimeout(()=>{S.q=v;render();scrollTo(0,0)},130)})}
document.addEventListener("keydown",e=>{
  if(!$("#dlg").hidden){
    if(e.key==="Escape")closeView();
    else if(e.key==="Tab"){const fs=[...$$("#dlg button")].filter(b=>b.offsetParent),i=fs.indexOf(document.activeElement);e.preventDefault();if(fs.length)fs[(i+(e.shiftKey?-1:1)+fs.length)%fs.length].focus()}
    else if(e.ctrlKey||e.metaKey||e.altKey)return;
    else if(e.key==="ArrowLeft")stepView(-1);else if(e.key==="ArrowRight")stepView(1);else if(e.key.toLowerCase()==="f"&&viewKey)toggleFav(viewKey);
    return;
  }
  if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==="/"){e.preventDefault();$("#q").focus();return}
  if(e.key.toLowerCase()==="f"&&hoverKey)toggleFav(hoverKey);
  if(e.key==="-")setZoom(S.zoom-1);
  if(e.key==="="||e.key==="+")setZoom(S.zoom+1);
});
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme)}catch(e){}
// 스크롤 위치에 맞춰 왼쪽 분류 표시
const hasIO="IntersectionObserver" in window;
const ioSec=hasIO?new IntersectionObserver(es=>{if(spyLock)return;es.forEach(en=>{if(en.isIntersecting){const id=en.target.id;if(TREE&&id.startsWith("L-")){spyId=id.slice(2);setOpen(openOf(spyId));setSel(spyId)}$$(".aisle button").forEach(x=>{const on=x.dataset.jump===id||(!!x.dataset.spy&&(id==="L-"+x.dataset.spy||id.startsWith("L-"+x.dataset.spy+".")));x.classList.toggle("on",on);if(on){const a=$("#aisle"),r=x.getBoundingClientRect(),ar=a.getBoundingClientRect();if(r.top<ar.top+30)a.scrollTop-=ar.top+30-r.top;else if(r.bottom>ar.bottom-10)a.scrollTop+=r.bottom-ar.bottom+10}})}})},{rootMargin:"-90px 0px -70% 0px"}):null;
function observe(){
  if(!hasIO)return;
  ioSec.disconnect();$$(".catsec").forEach(s=>ioSec.observe(s));
}
{const css=(typeof ANIM_CSS!=="undefined"?ANIM_CSS:"")+(typeof B2CSS!=="undefined"?B2CSS:"");if(css){const st=document.createElement("style");st.textContent=css;document.head.appendChild(st)}}
{const hd=$("header.top"),setH=()=>document.documentElement.style.setProperty("--hh",hd.offsetHeight+"px");setH();if("ResizeObserver" in window)new ResizeObserver(setH).observe(hd)}
render();
renderAcct();
loadAcct();
