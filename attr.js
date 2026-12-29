// 찾기 단계용 속성 축. 분류 트리(taxo_*.js)와 따로, 모든 항목이 축마다 값을 하나 이상 갖는다
// data.js · platform.js · medium.js 다음, app.js 앞에서 읽는다. 이름이 겹치면 "분류키:이름" (예: ge:탭)
// · 쓰는 곳(use): 따로 적지 않고 platform.js(모바일 · 웹) · medium.js(발표 · 영상) 에서 계산한다
// · 성격(kind): 분류마다 기본값 + 예외 목록
// · 움직임(mv): 모션 · 전환 · 제스처 분류 전체 + 아래 목록 = 움직이는 것, 나머지 = 정지
const ATTR=(function(){
const sp=s=>new Set(String(s||"").split(",").map(x=>x.trim()).filter(Boolean));
const axes=[
  {id:"use",n:"쓰는 곳",q:"어디에 쓸 거예요?",multi:true,o:[["app","앱"],["web","웹"],["doc","발표 · 문서"],["vid","영상"]]},
  {id:"kind",n:"성격",q:"어떤 거예요?",o:[["part","부품","모양이 정해진 것: 버튼 · 카드 · 아이콘"],["comp","화면 구성","화면 · 페이지 · 배치"],["feat","기능","모양보다 하는 일: 공유 · 필터 · 자동 저장"],["motion","움직임 · 조작","모션 · 전환 · 손짓"],["style","스타일 값","색 · 글꼴 · 간격 · 분위기"],["know","지식 · 용어","심리 · 조사 · 설계 문서"]]},
  {id:"mv",n:"움직임",q:"움직이는 거예요?",o:[["y","움직임"],["n","정지"]]}
];
const KDEF={ct:"part",in:"part",nv:"part",ov:"part",ds:"part",ld:"part",dt:"part",ic:"part",ly:"comp",pg:"comp",sc:"comp",sr:"part",sh:"feat",ai:"part",cm:"part",md:"part",mp:"part",gm:"part",dv:"part",fb:"part",mo:"motion",tr:"motion",ge:"motion",co:"style",st:"style",sy:"know",ty:"style",tf:"style",fn:"style",ta:"know",tp:"style",ps:"know",dp:"know",rs:"know",dl:"know",mt:"know",ax:"know",tl:"know"};
const KEX={
part:sp("공유 시트,링크 미리보기 카드,팔로우 버튼,구독 버튼,공유용 카드,협업자 아바타 스택,공동 편집 커서,코멘트 핀,조회수,답글 스레드,로고"),
comp:sp("다단계 폼,검색 결과 그룹,고급 검색,스토리 뷰어,세로 풀스크린 피드,글쓰기 화면,댓글 화면,팔로워 목록,차단 목록,신고 화면,채팅방,메시지함,음성 모드,결제 화면,장바구니 화면,리뷰 작성,주문 완료,주문 내역,배송 조회,결제 수단 관리,구독 관리,쿠폰함,위시리스트,상품 목록,상품 상세,영수증,포인트 · 리워드,플레이어 화면,지도 화면,길안내 화면,HUD,어버브 더 폴드,세이프 에어리어,오버플로"),
feat:sp("자동완성,자동 채움,조건부 필드,무한 스크롤,말줄임,숫자 줄임,낙관적 업데이트,지연 로딩,필터,정렬,저장한 검색,음성 검색,이미지 검색,검색 연산자,다시 생성,수정 후 다시 보내기,대화 분기,프롬프트 템플릿,배속,자동 연속 재생,햅틱,실행 취소,다중 선택 모드,실시간 유효성 체크"),
style:sp("거터,마진,패딩,여백,종횡비,레이어,컨테이너,콘텐츠 폭,브레이크포인트,컬럼,엘리베이션,코너 반경,타입 스케일,8pt 그리드,스페이싱 스케일,드롭 섀도,이너 섀도,스트로크,스쿼클,디자인 토큰,라인 아이콘,솔리드 아이콘,듀오톤 아이콘"),
know:sp("반응형,적응형,모바일 퍼스트,Z 패턴,F 패턴,시각적 위계,색상환,보색 · 유사색,색조 · 채도 · 명도,FOUT,FOIT,웹폰트,폴백 폰트,서브셋,힌팅,안티앨리어싱,pt와 px,em과 rem,가독성 · 판독성,폰트 라이선스,OTF · TTF · WOFF2,오픈타입 기능,가변 축,이탤릭과 오블리크,가짜 볼드,아이콘 폰트")
};
const MVCAT=new Set(["mo","tr","ge"]);
const MV=sp("스피너,시머,불확정 진행 바,버퍼링,동기화 중,인라인 로딩,풀 페이지 로더,단계별 로딩 문구,블러 업 로딩,생각 중 표시,스트리밍 답변,입력 중 표시,음성 모드,카운트다운,캐러셀,녹음 중 표시,라이브 표시,키네틱,핫스팟,오로라 배경,스피드 다이얼,자동 연속 재생,다이내믹 아일랜드,라이브,데미지 숫자,쿨다운,음성 입력,로딩 화면,햅틱,로딩 오버레이,스크롤 진행 바,마키");
const has=(set,t)=>set.has(t.c+":"+t.k)||(t.key===t.k&&set.has(t.k));
const MC=typeof MEDCAT!=="undefined"?MEDCAT:{p:[],v:[]},MD=typeof MED!=="undefined"?MED:{};
const MP=sp(MD.p),MVV=sp(MD.v),MX=sp(MD.x),CP=new Set(MC.p||[]),CV=new Set(MC.v||[]);
function use(t){const r=[],x=has(MX,t);if(!x&&t.pl!=="w")r.push("app");if(!x&&t.pl!=="m")r.push("web");if(CP.has(t.c)||has(MP,t))r.push("doc");if(CV.has(t.c)||has(MVV,t))r.push("vid");return r}
function kind(t){for(const k in KEX)if(has(KEX[k],t))return k;return KDEF[t.c]||"know"}
const mv=t=>MVCAT.has(t.c)||has(MV,t)?"y":"n";
// 목록에 적은 이름이 실제로 있는지(검사용): data.js 의 RAW 로 확인
function bad(){if(typeof RAW==="undefined")return[];const ks=new Set();const cnt={};RAW.trim().split("\n").forEach(l=>{const[k,,c]=l.split("|");ks.add(k);ks.add(c+":"+k)});
  const out=[];[...Object.values(KEX),MV].forEach(s=>s.forEach(n=>{if(!ks.has(n))out.push(n)}));return out}
return {axes,of:t=>({use:use(t),kind:kind(t),mv:mv(t)}),bad};
})();
const attrOf=ATTR.of;
