// 탐색 모드: 한 번에 질문 하나만 묻고 답할 때마다 남은 이름을 좁힌다. 주소에 ?f=1 이 있을 때만 머리에 '탐색' 단추가 생긴다
// 순서: 쓰는 곳 → 성격 → 무엇(트리 1단 또는 큰 묶음) → 그중(트리 2단 또는 분류) → (트리면 3단) → 움직임 → 모습
// app.js 다음에 읽는다. attr.js(ATTR) · facet.js(FACET) 는 없으면 없는 대로 동작
(function(){
const FV=new URLSearchParams(location.search).get("f");
if(!FV)return;

// ── 데이터 ──
const toSet=v=>new Set((Array.isArray(v)?v:typeof v==="string"?v.split(","):[]).map(s=>String(s).trim()).filter(Boolean));
const has=(set,t)=>set.has(t.c+":"+t.k)||(t.key===t.k&&set.has(t.k));
let FC={};
try{if(typeof FACET!=="undefined"&&FACET)FC=FACET}catch(e){}
const AXO=id=>(AX.find(a=>a.id===id)||{o:[]}).o;
const SUPOF={};SUP.forEach(([id,,cs])=>cs.forEach(c=>SUPOF[c]=id));
// 트리 2단 하나에 든 항목이 모두 한 분류면 그 분류의 '모습으로 고르기'(FACET)를 쓴다
const nodeCat={};if(TREE)TREE.all.filter(o=>o.lv===2).forEach(o=>{const cs=new Set(D.filter(t=>t.t2===o.id).map(t=>t.c));nodeCat[o.id]=cs.size===1?[...cs][0]:null});
const fcCat=()=>TREE?(A.cat?nodeCat[A.cat]:null):A.cat;
const fcOk=c=>!!(c&&FC[c]&&Array.isArray(FC[c].o)&&FC[c].o.length&&FC[c].t);
const fsets={};
const fset=(c,v)=>{const k=c+"|"+v;if(!fsets[k])fsets[k]=toSet(FC[c].t[v]);return fsets[k]};

const L_SUP={parts:["화면에 놓는 부품"],screen:["화면 전체 구성"],svc:["서비스별 기능","검색 · 채팅 · 쇼핑 …"],act:["움직임"],style:["생김새 · 글꼴"],know:["설계 개념 · 용어"]};
const ORDER={parts:["ct","in","nv","ov","ds","ld","dt","ic"],screen:["ly","pg","sc"],svc:["sr","sh","ai","cm","md","mp","gm","dv"],act:["tr","mo","ge","fb"],style:["co","st","sy","ty","tf","fn","ta","tp"],know:["ps","dp","rs","dl","mt","ax","tl"]};
const L_CAT={ct:"누르는 것",in:"입력하는 것",nv:"이동하는 것",ov:"위에 뜨는 것",ds:"내용을 보여 주는 것",ld:"기다리는 동안 나오는 것",dt:"수치를 그림으로",ic:"아이콘",
  ly:"배치 · 격자",pg:"페이지 한 구역",sc:"화면 한 장 통째로",
  sr:"검색 · 필터",sh:"소셜 · 공유",ai:"채팅 · AI",cm:"쇼핑",md:"영상 · 음악 재생",mp:"지도",gm:"게임",dv:"기기 시스템 화면",
  tr:"화면 전체가 바뀜",mo:"일부만 움직임",ge:"손가락 동작",fb:"결과를 알려 줌",
  co:"색",st:"전체 분위기",sy:"디자인 시스템",ty:"글자 꾸밈",tf:"글꼴 종류",fn:"유명 글꼴",ta:"글자 부위 이름",tp:"글 배치",
  ps:"사람 심리 · 법칙",dp:"속이는 설계",rs:"사용자 조사",dl:"설계 문서",mt:"지표",ax:"접근성",tl:"디자인 도구"};

// ── 질문 상태: A[s] = undefined(아직) · null(건너뜀) · 값 ──
const STEPS=["med","kind","sup","cat","leaf","mv","fc"];
const A={};STEPS.forEach(s=>A[s]=undefined);
let at=null;   // 지금 보는 질문(null 이면 다음 안 답한 질문, "done" 이면 결과)
const avail=s=>s==="med"||s==="kind"||s==="sup"||s==="mv"||(s==="cat"&&!!A.sup)||(s==="leaf"&&!!TREE&&!!A.cat)||(s==="fc"&&fcOk(fcCat()));
function opts(s){
  if(s==="med")return AXO("use").map(([v,n])=>[v,n]);
  if(s==="kind")return AXO("kind").map(([v,n,sub])=>[v,n,sub]);
  if(s==="mv")return AXO("mv").map(([v,n])=>[v,n]);
  if(s==="sup")return TREE?TREE.top.map(o=>[o.id,o.n]):SUP.map(([id,name])=>[id,(L_SUP[id]||[name])[0],(L_SUP[id]||[])[1]]);
  if(s==="cat"){if(!A.sup)return[];if(TREE){const o=TREE.byId[A.sup];return o?o.kids.map(k=>[k.id,k.n]):[]}const cs=(SUP.find(x=>x[0]===A.sup)||[,,[]])[2],o=(ORDER[A.sup]||[]).filter(c=>cs.includes(c));cs.forEach(c=>{if(!o.includes(c))o.push(c)});return o.map(c=>[c,L_CAT[c]||CATS[c]])}
  if(s==="leaf"){const o=TREE&&A.cat&&TREE.byId[A.cat];return o?o.kids.map(k=>[k.id,k.n]):[]}
  if(s==="fc"){const c=fcCat();return fcOk(c)?FC[c].o.map(([v,n])=>[v,n]):[]}
  return[];
}
const qtext=s=>s==="med"?"어디에 쓸 거예요?":s==="kind"?"어떤 거예요?":s==="sup"?"무엇을 찾아요?":s==="cat"?"그중 어떤 거예요?":s==="leaf"?"조금 더 좁히면?":s==="mv"?"움직이는 거예요?":(fcOk(fcCat())&&FC[fcCat()].q)||"모습으로 고르기";
const skipText=s=>s==="med"||s==="mv"?"상관없음":"모르겠어요, 건너뛰기";
function test(s,v,t){
  if(s==="med")return t.at.use.includes(v);
  if(s==="kind")return t.at.kind===v;
  if(s==="mv")return t.at.mv===v;
  if(s==="sup")return TREE?t.t1===v:SUPOF[t.c]===v;
  if(s==="cat")return TREE?t.t2===v:t.c===v;
  if(s==="leaf")return t.tn===v;
  if(s==="fc"){const c=fcCat();return fcOk(c)&&FC[c].t[v]!==undefined&&has(fset(c,v),t)}
  return true;
}
const pass=(s,t)=>A[s]==null||!avail(s)||test(s,A[s],t);
const pre=s=>{const ss=STEPS.slice(0,STEPS.indexOf(s));return D.filter(t=>ss.every(x=>pass(x,t)))};
const results=()=>D.filter(t=>STEPS.every(s=>pass(s,t)));
const current=()=>STEPS.find(s=>avail(s)&&A[s]===undefined)||null;
const label=s=>{const v=A[s];if(v===null)return skipText(s)==="상관없음"?"상관없음":"건너뜀";const o=opts(s).find(x=>x[0]===v);return o?o[1]:""};
// 앞 답을 바꾸면 뒤 답은 아직 맞을 때만 남긴다
function answer(s,v){
  A[s]=v;
  for(const x of STEPS.slice(STEPS.indexOf(s)+1)){
    if(A[x]===undefined)continue;
    if(!avail(x)){A[x]=undefined;continue}
    if(A[x]===null)continue;
    if(!opts(x).some(o=>o[0]===A[x])||!pre(x).some(t=>test(x,A[x],t)))A[x]=undefined;
  }
}
// 보기 하나 = [값, 이름, 덧말, 남은 개수, 대표 항목]
function choices(s){const base=pre(s);return opts(s).map(([v,n,sub])=>{const m=base.filter(t=>test(s,v,t));return[v,n,sub,m.length,m[0]]})}

// ── 화면: 질문 하나 ──
const btnAttr=(s,v)=>`data-fnq="${s}" data-fnv="${v===null?"":esc(v)}"`;
const empty=`<p class="empty">조건에 맞는 이름이 없어요. 앞 답을 바꿔 보세요.</p>`;
const BACK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 5l-7 7 7 7"/></svg>';
function view(R){
  let s=at;
  if(s!=="done"&&!(s&&avail(s)))s=current()||"done";
  const ss=STEPS.filter(avail);
  const i=s==="done"?ss.length:ss.indexOf(s),back=i>0?ss[i-1]:null;
  const top=`<div class="fa-top"><button class="mback" data-fnact="go" data-fnstep="${back||""}" ${back?"":"disabled"} style="margin:0${back?"":";visibility:hidden"}">${BACK}이전</button>
    <div class="fa-dots" aria-label="질문 ${Math.min(i+1,ss.length)} / ${ss.length}">${ss.map(x=>{const done=A[x]!==undefined;return `<button data-fnact="go" data-fnstep="${x}" class="${done?"done":""}" ${x===s?'aria-current="step"':""} ${done||x===s?"":"disabled"} aria-label="${esc(qtext(x))}"></button>`}).join("")}<small>${Math.min(i+1,ss.length)} / ${ss.length}</small></div>
    <span class="sp"></span><button class="btn ghost" data-fnact="reset">처음부터</button></div>`;
  if(s==="done"){
    const more=current();
    const sum=ss.filter(x=>A[x]!==undefined).map(x=>`<button class="chip" data-fnact="go" data-fnstep="${x}" aria-pressed="${A[x]!==null}" title="${esc(qtext(x))}">${esc(label(x))}</button>`).join("");
    return `<div class="fa">${top}<h2 class="fz-q">찾은 이름 ${R.length}개</h2><div class="fa-sum">${sum}${more?`<button class="chip" data-fnact="go" data-fnstep="${more}">더 좁히기</button>`:""}</div></div>${R.length?shelfOf(R):empty}`;
  }
  const pic=s!=="med"&&s!=="mv";
  const tiles=choices(s).map(([v,n,sub,cnt,rep])=>`<button class="ctile${pic?" pic":""}" ${btnAttr(s,v)} aria-pressed="${A[s]===v}" ${cnt?"":"disabled"}>${pic&&rep?`<span class="cpic">${rep.pic}</span>`:""}<b>${esc(n)}</b>${sub?`<small class="fz-sub">${esc(sub)}</small><br>`:""}<small>${cnt}개</small></button>`).join("");
  const n=isM()?4:6;
  return `<div class="fa">${top}<h2 class="fz-q">${esc(qtext(s))}</h2><div class="fa-opts">${tiles}</div>
    <button class="chip" ${btnAttr(s,null)} aria-pressed="${A[s]===null}">${skipText(s)}<span>${pre(s).length}</span></button>
    <div class="fa-now"><b>지금 ${R.length}개</b><span class="sp"></span><button class="chip" data-fnact="go" data-fnstep="done">${R.length}개 다 보기</button></div>
    ${R.length?`<section class="catsec"><div class="grid">${R.slice(0,n).map(card).join("")}</div></section>`:empty}</div>`;
}

// ── app.js render() 고리: 탐색 화면이면 여기서 그리고 true ──
window.dogam.view=function(){
  const on=S.mtab==="ask";
  document.body.classList.toggle("fnd",on);
  const fb=$("#fnBtn");if(fb)fb.setAttribute("aria-pressed",String(on));
  if(!on)return false;
  S.only=false;S.mcat=null;
  try{ioSec&&ioSec.disconnect()}catch(e){}
  try{hideTip()}catch(e){}
  $$(".grp button").forEach(b=>b.setAttribute("aria-pressed","false"));
  if(isM()){
    document.body.dataset.m="ask";
    if(S.q){S.q="";$("#q").value=""}
    $("#mtab").innerHTML=Object.keys(MT).map(k=>`<button data-mtab="${k}" aria-pressed="${S.mtab===k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${MT[k][1]}</svg>${MT[k][0]}${k==="fav"&&S.fav.length?`<i>${S.fav.length}</i>`:""}</button>`).join("");
  }else $("#aisle").innerHTML="";
  $("#meta").textContent="";$("#meta").hidden=true;
  $("#out").innerHTML=view(results());
  fitThc($("#out"));
  return true;
};

// ── 들어가는 곳: 데스크톱은 머리의 '탐색' 단추, 모바일은 아래 탭 ──
{const f=MT.find,v=MT.fav;delete MT.find;delete MT.fav;
 MT.ask=["탐색",'<path d="M9.2 9a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.6"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/><circle cx="12" cy="12" r="9"/>'];
 MT.find=f;MT.fav=v;}
$(".search").insertAdjacentHTML("afterend",`<button class="chip" id="fnBtn" data-fnact="enter" aria-pressed="false">탐색</button>`);
// 다른 보기(묶음 버튼 · 검색 · 트리)로 가면 탐색을 끈다. app.js 처리보다 먼저 돌도록 capture
document.addEventListener("click",e=>{if(S.mtab==="ask"&&!isM()&&e.target.closest(".grp [data-g]"))S.mtab="cat"},true);
$("#q").addEventListener("input",()=>{if(S.mtab==="ask"&&!isM())S.mtab="cat"},true);

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-fnq],[data-fnact]");if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.fnq){
    const s=d.fnq,v=d.fnv===""?null:d.fnv;
    answer(s,v);
    at=STEPS.slice(STEPS.indexOf(s)+1).find(x=>avail(x)&&A[x]===undefined)||"done";
    render();window.scrollTo(0,0);return;
  }
  const a=d.fnact;
  if(a==="enter"){S.mtab=S.mtab==="ask"?"cat":"ask";render();window.scrollTo(0,0);return}
  if(a==="reset"){STEPS.forEach(s=>A[s]=undefined);at=null;render();window.scrollTo(0,0);return}
  if(a==="go"){at=d.fnstep||null;render();window.scrollTo(0,0);return}
});

// ── 스타일: 기존 토큰 · 칩 · 타일 · 진열대 버튼 모양을 그대로 쓴다 ──
const css=`/* finder */
.mtab{grid-template-columns:repeat(4,1fr)}
#fnBtn{flex:0 0 auto;padding:8px 14px}
body.fnd #fbar .seg.plat,body.fnd #fbar .chip.only{display:none}
body.fnd #mplat{display:none!important}
@media (min-width:761px){
  body.fnd .shell{grid-template-columns:minmax(0,1fr)}
  body.fnd .aisle{display:none}
}
@media (max-width:760px){#fnBtn{display:none}}
.chip[disabled],.ctile[disabled]{color:var(--faint);border-color:var(--line);cursor:default}
.chip[disabled] span{opacity:1}
.fz-q{font-size:24px;font-weight:700;letter-spacing:-.02em;margin:0 0 18px}
.fz-sub{color:var(--dim);font-size:12px;font-weight:400}
.chip[aria-pressed="true"] .fz-sub{color:inherit}
.fa{max-width:860px;margin:0 auto}
.fa-top{display:flex;align-items:center;gap:14px;margin:0 0 22px}
.fa-top .sp{flex:1}
.fa-dots{display:flex;gap:7px;align-items:center}
.fa-dots button{width:9px;height:9px;border-radius:50%;border:0;padding:0;background:var(--line);cursor:pointer}
.fa-dots button.done{background:var(--dim)}
.fa-dots button[aria-current="step"]{background:var(--fg)}
.fa-dots button[disabled]{cursor:default}
.fa-dots small{margin-left:6px;color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}
.fa-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px 10px;margin-bottom:16px}
.fa-opts .ctile{padding:14px 14px 12px}
.fa-opts .ctile.pic{padding:6px 6px 10px}
.fa-opts .ctile b{margin:0 0 2px}
.fa-opts .ctile.pic b{margin:9px 6px 1px}
.fa-opts .ctile small{margin:0}
.fa-opts .ctile.pic small{margin:0 6px}
.ctile:not([disabled]):hover{border-color:color-mix(in srgb,var(--fg) 25%,var(--line))}
.ctile[aria-pressed="true"]{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.ctile[disabled] .cpic{opacity:.35}
.fa-now{display:flex;align-items:center;gap:10px;margin:30px 0 16px;padding-top:18px;border-top:1px solid var(--line)}
.fa-now .sp{flex:1}
.fa-sum{display:flex;flex-wrap:wrap;gap:6px;margin:-6px 0 30px}
@media (max-width:760px){
  .fz-q{font-size:20px}
  .fa-opts{grid-template-columns:1fr 1fr}
}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
render();
})();
