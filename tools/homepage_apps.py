# RM Company 홈페이지(rm_home.html)에 앱 소개 칸을 게임 포털처럼 바꾸고 앱 17개와 검색용 정보를 넣음.
# 원본이 예상한 파일일 때만 바꾸고, 바꾸기 전 파일은 backup_apps4_1230 에 남김.
import hashlib, os, shutil
DIR = os.path.expanduser('~/relaxing-sound-app')
F = os.path.join(DIR, 'rm_home.html')
OLD = 'c56cf59a3653991c9e86f25bec2c4bb7c5a84f960639cc3c24365d53cde2cb11'
NEW = '47e675fd4aa358a7c38445ecf548e3748bd0f6b0ab212c68172610ca24dd1a34'
# (시작 줄, 끝 줄, 새 내용)
EDITS = [
(5, 7, r'''<title>알엠 컴퍼니 RM COMPANY | 게임, AI 내신 학원, 온라인 책방</title>
<meta name="description" content="알엠 컴퍼니가 만든 게임과 앱을 바로 열어 보세요. RPG 꿈지기, AI 내신 학원 쪽집게, 온라인 달빛 책방, 실제 시세 모의투자, 힐링 사운드까지.">
<link rel="canonical" href="https://34-70-253-157.sslip.io/about">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:url" content="https://34-70-253-157.sslip.io/about">
<meta property="og:locale" content="ko_KR">
<script type="application/ld+json">{"@context": "https://schema.org", "@graph": [{"@type": "Organization", "name": "알엠 컴퍼니", "alternateName": ["RM COMPANY", "알엠컴퍼니"], "url": "https://34-70-253-157.sslip.io/about", "logo": "https://ruymonpel.github.io/relaxing-mind-tower/app/icon-512.png", "sameAs": ["https://blog.naver.com/ideeis", "https://www.instagram.com/jjokjipge.official/", "https://www.instagram.com/relaxingyoursound/", "https://www.instagram.com/melo.on.rainyday/"]}, {"@type": "WebSite", "name": "알엠 컴퍼니", "url": "https://34-70-253-157.sslip.io/about", "inLanguage": "ko"}, {"@type": "ItemList", "name": "알엠 컴퍼니의 앱", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "꿈지기"}, {"@type": "ListItem", "position": 2, "name": "달밤 수호대"}, {"@type": "ListItem", "position": 3, "name": "도사와 박사의 주식방"}, {"@type": "ListItem", "position": 4, "name": "부르주아 되기"}, {"@type": "ListItem", "position": 5, "name": "쪽집게"}, {"@type": "ListItem", "position": 6, "name": "달빛 책방"}, {"@type": "ListItem", "position": 7, "name": "행성 모으기"}, {"@type": "ListItem", "position": 8, "name": "같이 먹자"}, {"@type": "ListItem", "position": 9, "name": "사탐과탐"}, {"@type": "ListItem", "position": 10, "name": "냉장고 한 끼"}, {"@type": "ListItem", "position": 11, "name": "쇼츠 드라마 스튜디오"}, {"@type": "ListItem", "position": 12, "name": "싼길"}, {"@type": "ListItem", "position": 13, "name": "별씨앗 학교"}, {"@type": "ListItem", "position": 14, "name": "주제 자판기"}, {"@type": "ListItem", "position": 15, "name": "달빛 활공"}, {"@type": "ListItem", "position": 16, "name": "교대잠"}, {"@type": "ListItem", "position": 17, "name": "크리에이터 관제탑"}]}]}</script>
'''),
(9, 10, r'''<meta property="og:image" content="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@a5f418e0b28bafae43ff99f1f469fa3c882e7810/app/portal/rpg.webp">
'''),
(76, 80, r''''''),
(103, 103, r'''.pt{scroll-margin-top:62px;--c:#c9b4ff;--x:0;--y:0;position:relative;padding:0;overflow:hidden;background:#0b0a1e;color:#fff;word-break:keep-all;isolation:isolate}
.pt *{min-width:0}.pt-bg{position:absolute;inset:-14px;z-index:-2;transform:translate(calc(var(--x)*-22px),calc(var(--y)*-14px));transition:transform .5s ease-out}
.pt-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.05);transition:opacity .7s,transform 7s ease-out}.pt-bg img.on{opacity:1;transform:none}
.pt::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(9,7,26,.86) 0,rgba(9,7,26,.62) 34%,rgba(9,7,26,0) 62%),linear-gradient(0deg,rgba(9,7,26,.92) 0,rgba(9,7,26,.55) 24%,rgba(9,7,26,0) 46%),linear-gradient(180deg,rgba(9,7,26,.6),rgba(9,7,26,0) 22%)}
.pt-fx{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.pt-in{max-width:1320px;margin:0 auto;padding:30px 28px 30px;min-height:min(820px,calc(100vh - 62px));display:flex;flex-direction:column}
.pt-top{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.pt-top h2{margin:0;font-size:20px;font-weight:700;text-shadow:0 1px 8px #0008}
.pt-tabs{display:flex;gap:4px;background:rgba(9,7,26,.55);border-radius:999px;padding:4px}.pt button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
.pt-tabs button{border-radius:999px;padding:9px 18px;min-height:44px;font-size:15px;font-weight:700}.pt-tabs button[aria-pressed=true]{background:#fff;color:#17132e}
.pt-copy{margin:auto 0;padding:40px 0;max-width:620px}.pt-copy h3{margin:0;font-size:clamp(54px,8.4vw,116px);line-height:1.06;font-weight:700;color:var(--c);text-shadow:0 4px 34px rgba(0,0,0,.55);transition:color .5s}.pt-copy h3.long{font-size:clamp(42px,6vw,80px)}
.pt-copy p{margin:18px 0 26px;font-size:clamp(16px,1.6vw,20px);max-width:27em;line-height:1.65;text-shadow:0 1px 10px #000a}
.pt-go{display:flex;flex-wrap:wrap;align-items:center;gap:12px 14px}.pt-play,.pt .pt-dice{display:inline-flex;align-items:center;min-height:56px;border-radius:16px;font-weight:800;font-size:18px;text-decoration:none}
.pt-play{background:var(--c);color:#17132e;padding:0 30px;box-shadow:0 10px 34px -6px var(--c);transition:transform .15s,background .5s}.pt-play:hover{transform:translateY(-2px)}.pt-play:active{transform:scale(.97)}
.pt .pt-dice{padding:0 22px;background:rgba(255,255,255,.16);backdrop-filter:blur(8px)}.pt .pt-dice:hover{background:rgba(255,255,255,.28)}.pt-go span{font-size:15px;opacity:.9;text-shadow:0 1px 8px #000}
.pt :focus-visible{outline:3px solid #fff;outline-offset:3px}
.pt-rail{display:flex;gap:10px;align-items:flex-end;position:relative;overflow-x:auto;padding:6px 4px;scrollbar-width:none}.pt-rail::-webkit-scrollbar{display:none}
.pt .pt-t{flex:1 0 128px;position:relative;height:132px;border-radius:16px;overflow:hidden;padding:0;text-align:left;box-shadow:0 8px 22px #0007;transition:flex-basis .45s cubic-bezier(.2,.8,.2,1),flex-grow .45s cubic-bezier(.2,.8,.2,1),height .45s cubic-bezier(.2,.8,.2,1),box-shadow .3s}.pt-t[hidden]{display:none}
.pt-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.78);transition:filter .3s}.pt-t::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(9,7,26,.9),rgba(9,7,26,0) 62%)}
.pt-t b{position:absolute;z-index:1;left:11px;right:8px;bottom:10px;font-size:14px;line-height:1.3}.pt-t:hover img{filter:none}
.pt .pt-t[aria-current=true]{flex:2.1 0 236px;height:158px;box-shadow:0 0 0 3px var(--c),0 12px 34px #000a}.pt-t[aria-current=true] img{filter:none}.pt-t[aria-current=true] b{font-size:17px}
.pt-copy.in>*{animation:ptin .5s both}.pt-copy.in p{animation-delay:.06s}.pt-copy.in .pt-go{animation-delay:.12s}@keyframes ptin{from{opacity:0;transform:translateX(-26px)}}
@media (max-width:900px){.pt-in{padding:20px 0 22px;min-height:min(780px,calc(100svh - 62px))}.pt-top,.pt-copy{padding-left:20px;padding-right:20px}.pt-copy{margin:auto 0 0;padding-top:200px;padding-bottom:22px}.pt-copy p{margin:12px 0 18px}
.pt::before{background:linear-gradient(0deg,#09071a 0,#09071a 27%,rgba(9,7,26,.8) 43%,rgba(9,7,26,0) 74%),linear-gradient(180deg,rgba(9,7,26,.66),rgba(9,7,26,0) 24%)}.pt-bg{bottom:26%}
.pt-rail{overflow-x:auto;padding:4px 20px 6px;scrollbar-width:none}.pt-rail::-webkit-scrollbar{display:none}.pt .pt-t{flex:0 0 118px;height:116px}  .pt .pt-t[aria-current=true]{flex:0 0 176px;height:128px}.pt-tabs button{padding:9px 11px}}
@media (prefers-reduced-motion:reduce){.pt *,.pt-bg{transition:none!important;animation:none!important}}
'''),
(108, 109, r'''  <nav aria-label="주요 메뉴"><a href="#apps">앱</a><a href="#biz">사업 소개</a><a href="#ai">AI 오피스</a><a href="#contact">문의</a></nav>
'''),
(117, 118, r'''    <div class="btns"><a class="btn pri" href="#apps">앱 열어 보기 ↓</a><a class="btn" href="#biz">사업 둘러보기</a><a class="btn" href="#contact">협업 · 제휴 문의</a></div>
'''),
(130, 130, r'''
<section id="apps" class="pt" aria-label="알엠 컴퍼니의 앱"><div class="pt-bg" aria-hidden="true"><img alt=""><img alt=""></div><canvas class="pt-fx" aria-hidden="true"></canvas>
  <div class="pt-in">
    <div class="pt-top"><h2>어디로 떠나 볼까요?</h2><div class="pt-tabs" role="group" aria-label="종류 고르기"><button data-c="" aria-pressed="true">전체</button><button data-c="게임" aria-pressed="false">게임</button><button data-c="배움" aria-pressed="false">배움</button><button data-c="생활" aria-pressed="false">생활</button><button data-c="만들기" aria-pressed="false">만들기</button></div></div>
    <div class="pt-copy" aria-live="polite"><h3></h3><p></p><div class="pt-go"><a class="pt-play" target="_blank" rel="noopener"></a><button class="pt-dice">골라 줘</button><span></span></div></div>
    <div class="pt-rail"></div>
    <noscript><p><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/rpg/">꿈지기</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/night/">달밤 수호대</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/stock/">도사와 박사의 주식방</a> · <a href="https://jjokjipge.vercel.app/games/bourgeois/index.html">부르주아 되기</a> · <a href="https://jjokjipge.vercel.app/">쪽집게</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/book/">달빛 책방</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/merge/">행성 모으기</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/bap/">같이 먹자</a> · <a href="https://jjokjipge.vercel.app/tamgu">사탐과탐</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/cook/">냉장고 한 끼</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/studio/">쇼츠 드라마 스튜디오</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/way/">싼길</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/kids/">별씨앗 학교</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/topic/">주제 자판기</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/game/">달빛 활공</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/sleep/">교대잠</a> · <a href="https://ruymonpel.github.io/relaxing-mind-tower/app/tower/">크리에이터 관제탑</a></p></noscript>
  </div>
</section>
<script>
/* 앱 포털: 아래 목록에 한 줄을 더하면 새 앱이 생김 */
(()=>{
const IMG='https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@a5f418e0b28bafae43ff99f1f469fa3c882e7810/app/portal/',J='https://jjokjipge.vercel.app/',G='https://ruymonpel.github.io/relaxing-mind-tower/app/';
// 이름, 그림, 종류, 주소, 설명, 버튼, 덧붙임, 강조색, 글꼴, 움직이는 효과, 휴대폰에서 보일 위치(%)
const A=[
['꿈지기','rpg','게임',G+'rpg/','달이 지지 않는 마을. 이웃의 악몽 속으로 들어가 잠을 되찾아 주는 RPG.','모험 시작하기','무료 · 10대부터','#c9b4ff','Song Myung','star',69],
['달밤 수호대','night','게임',G+'night/','몰려드는 악몽을 새벽까지 10분 막아 내세요. 움직이기만 하면 공격은 저절로 나가요.','밤으로 나가기','무료','#9fe6ff','Black Han Sans','star',71],
['도사와 박사의 주식방','stock','게임',G+'stock/','진짜 있었던 시세로 돌아가 천만 원으로 하루씩 사고파는 모의투자.','그날로 돌아가기','무료 · 연습용','#ffcf7a','Song Myung','coin',74],
['부르주아 되기','bourgeois','게임',J+'games/bourgeois/index.html','재벌 3세냐, 신입사원이냐. 슈퍼카와 펜트하우스, 전용기를 모으는 인생 시뮬레이션.','인생 시작하기','무료','#ffc14d','Black Han Sans','coin',84],
['쪽집게','jjok','배움',J,'우리 학교 시험범위만 콕 집어 가르치는 AI 내신 학원. 교문이 열려 있어요.','등교하기','7일 무료 · 중1~고3','#ffd38a','Jua','leaf',50],
['달빛 책방','book','생활',G+'book/','밤에 여는 온라인 책방. 서가를 거닐다 책을 꺼내 읽고, 내 글도 책으로 엮어요.','책방 문 열기','지금은 모두 무료','#ffd98f','Song Myung','dust',62],
['행성 모으기','merge','게임',G+'merge/','같은 행성끼리 부딪쳐 더 큰 행성으로. 끝까지 키우면 해가 태어나요.','우주 열기','무료','#ffd58a','Do Hyeon','star',72],
['같이 먹자','bap','생활',G+'bap/','내 메뉴에 맞는 먹방을 틀고 밥친구와 같이 먹어요. 친구도 부를 수 있어요.','식탁에 앉기','무료','#ffc94d','Gaegu','dust',70],
['사탐과탐','tamgu','배움',J+'tamgu','사회·과학 탐구를 지필부터 수행, 면접까지 AI 선생님과 한 번에.','탐구 시작하기','사회·과학 탐구 내신','#9fe3c8','Hahmlet','leaf',50],
['냉장고 한 끼','cook','생활',G+'cook/','집에 있는 재료를 고르면 지금 만들 수 있는 요리를 순서까지 알려 줘요.','냉장고 열기','무료','#b9f3e4','Jua','leaf',70],
['쇼츠 드라마 스튜디오','studio','만들기',G+'studio/','이야기를 적으면 8초 컷 셋으로. 프롬프트와 자막, 썸네일까지 이어 만들어요.','첫 화 만들기','무료로 시작','#ff9fb6','Nanum Myeongjo','dust',68],
['싼길','way','생활',G+'way/','매달 돌려받는 교통비와, 멀리 갈 때 가장 싼 방법을 한눈에 비교해요.','싼 길 찾기','무료','#9ff0c4','Do Hyeon','dust',80],
['별씨앗 학교','kids','배움',G+'kids/','한글, 수, 구구단, 영어, 시계. 놀이 한 판에 별 하나가 자라요.','아이와 열어 보기','무료 · 유치원~초4','#ffe14d','Jua','bubble',70],
['주제 자판기','topic','만들기',G+'topic/','낱말 하나를 넣으면 블로그와 유튜브 주제가 툭. 제목과 첫 문장까지 나와요.','주제 뽑기','무료','#ffd21f','Black Han Sans','bubble',77],
['달빛 활공','game','게임',G+'game/','손가락 하나로 밤 능선을 나는 종이학. 하늘은 매일 새로 열려요.','지금 날기','무료','#ffe9a8','Nanum Pen Script','star',72],
['교대잠','sleep','생활',G+'sleep/','근무표를 넣으면 오늘 언제 자고, 커피를 언제까지 마실지 알려 줘요.','오늘 잘 시간 보기','무료로 시작','#ffc79a','Gowun Batang','star',68],
['크리에이터 관제탑','tower','만들기',G+'tower/','유튜브, 블로그, 인스타그램의 목표와 수익을 한 화면에서 지휘해요.','내 채널 넣기','무료로 시작','#b9a6ff','Do Hyeon','dust',52]];
const R=document.getElementById('apps'),$=q=>R.querySelector(q),im=R.querySelectorAll('.pt-bg img'),rail=$('.pt-rail'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 제목에 쓰는 글자만 받아서 글꼴을 가볍게
const ff={};A.forEach(a=>ff[a[8]]=(ff[a[8]]||'')+a[0]);for(const f in ff){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+(/Batang|Myeongjo|Hahmlet|Gaegu/.test(f)?':wght@700':'')+'&display=swap&text='+encodeURIComponent([...new Set(ff[f])].join(''));document.head.append(l);}
let cur=-1,front=0,cat='',auto=!still,seen=false,spin=0;
rail.innerHTML=A.map((a,i)=>`<button class="pt-t" data-i="${i}" style="--c:${a[7]}"><img src="${IMG+a[1]}-s.webp" alt="" style="object-position:${a[10]}% 40%"><b>${a[0]}</b></button>`).join('');
const T=[...rail.children],list=()=>A.map((_,i)=>i).filter(i=>!cat||A[i][2]===cat);
function go(i,quiet){if(i===cur)return;cur=i;const a=A[i],n=im[front^=1],o=im[front^1];n.style.objectPosition=a[10]+'% 40%';n.src=IMG+a[1]+'.webp';const show=()=>{if(cur!==i)return;n.classList.add('on');o.classList.remove('on');};n.decode?n.decode().then(show,show):show();
 R.style.setProperty('--c',a[7]);T.forEach((t,k)=>t.setAttribute('aria-current',k===i));
 const h=$('h3');h.textContent=a[0];h.style.fontFamily=`'${a[8]}',Pretendard,sans-serif`;h.classList.toggle('long',a[0].length>7);$('.pt-copy p').textContent=a[4];const p=$('.pt-play');p.textContent=a[5];p.href=a[3];$('.pt-go span').textContent=a[6];
 if(!quiet&&!still){const c=$('.pt-copy');c.classList.remove('in');void c.offsetWidth;c.classList.add('in');}
 const t=T[i];rail.scrollTo({left:t.offsetLeft-rail.clientWidth/2+t.offsetWidth/2,behavior:still?'auto':'smooth'});kind=a[9];}
const next=d=>{const l=list();go(l[(l.indexOf(cur)+d+l.length)%l.length]);},stop=()=>{auto=false;};
rail.onclick=e=>{const t=e.target.closest('.pt-t');if(t&&!spin){stop();+t.dataset.i===cur?$('.pt-play').click():go(+t.dataset.i);}};
rail.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&!spin){e.preventDefault();stop();next(d);T[cur].focus({preventScroll:true});}};
$('.pt-tabs').onclick=e=>{const b=e.target.closest('button');if(!b||spin)return;stop();cat=b.dataset.c;R.querySelectorAll('.pt-tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));T.forEach((t,i)=>t.hidden=!!cat&&A[i][2]!==cat);if(cat&&A[cur][2]!==cat)go(list()[0]);};
$('.pt-dice').onclick=()=>{if(spin)return;stop();const l=list();if(still){next(1+Math.floor(Math.random()*(l.length-1)));return;}spin=l.length+2+Math.floor(Math.random()*l.length);if(spin%l.length===0)spin++;const f=()=>{next(1);if(--spin>0)setTimeout(f,60+900/(spin+2));};f();};
let x0=null;R.addEventListener('touchstart',e=>{x0=e.target.closest('.pt-rail')?null:[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});R.addEventListener('touchend',e=>{if(!x0||spin)return;const dx=e.changedTouches[0].clientX-x0[0],dy=e.changedTouches[0].clientY-x0[1];if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6){stop();next(dx<0?1:-1);}},{passive:true});
R.addEventListener('focusin',stop);setInterval(()=>{if(auto&&seen&&!document.hidden&&!R.matches(':hover'))next(1);},6500);
if(!still)R.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=R.getBoundingClientRect();R.style.setProperty('--x',((e.clientX-b.left)/b.width-.5).toFixed(3));R.style.setProperty('--y',((e.clientY-b.top)/b.height-.5).toFixed(3));});
// 떠다니는 별, 동전, 잎, 비눗방울
let kind='star';const cv=$('canvas'),g=cv.getContext('2d'),P=Array.from({length:46},()=>({x:Math.random(),y:Math.random(),s:.4+Math.random(),p:Math.random()*6.3}));let W,H,last=0;
const size=()=>{W=R.clientWidth;H=R.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);};
function tick(ts){if(!seen||document.hidden)return void(run=false);const dt=Math.min(.05,(ts-last)/1000);last=ts;g.clearRect(0,0,W,H);const n=W<700?24:46;
 for(let i=0;i<n;i++){const p=P[i],k=p.s,v={star:-.006,coin:.09,leaf:.045,dust:-.012,bubble:-.05}[kind];p.p+=dt*(1+k);p.y+=v*k*dt;p.x+=Math.sin(p.p)*.006*dt*(kind==='leaf'?9:2);if(p.y>1.05)p.y=-.05;if(p.y<-.05)p.y=1.05;const x=p.x*W,y=p.y*H;g.save();g.translate(x,y);
  if(kind==='star'){g.globalAlpha=.25+.6*Math.abs(Math.sin(p.p));g.fillStyle='#fff6d8';const r=1+k*2.4;g.beginPath();g.moveTo(0,-r*2.4);g.quadraticCurveTo(0,0,r*2.4,0);g.quadraticCurveTo(0,0,0,r*2.4);g.quadraticCurveTo(0,0,-r*2.4,0);g.quadraticCurveTo(0,0,0,-r*2.4);g.fill();}
  else if(kind==='coin'){const c=Math.cos(p.p*2),r=4+k*6;g.scale(Math.max(.12,Math.abs(c)),1);g.fillStyle=c>0?'#ffd75e':'#d99a1f';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#fff3b8';g.lineWidth=1.4;g.beginPath();g.arc(0,0,r*.66,0,7);g.stroke();}
  else if(kind==='leaf'){g.rotate(p.p);g.globalAlpha=.85;g.fillStyle=i%3?'#a9cf6a':'#f0c25a';const r=4+k*5;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.9,r,0);g.quadraticCurveTo(0,r*.9,-r,0);g.fill();}
  else if(kind==='bubble'){const r=6+k*13;g.strokeStyle='#ffffffcc';g.lineWidth=1.6;g.fillStyle='#ffffff22';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(-r*.4,-r*.42,r*.2,r*.12,-.7,0,7);g.fill();}
  else{g.globalAlpha=.12+.22*Math.abs(Math.sin(p.p));g.fillStyle='#ffe6cf';g.beginPath();g.arc(0,0,2+k*5,0,7);g.fill();}
  g.restore();}
 requestAnimationFrame(tick);}
let run=false;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!run&&!still){run=true;last=performance.now();requestAnimationFrame(tick);}},{threshold:.15}).observe(R);
size();new ResizeObserver(size).observe(R);go(0,true);rail.scrollLeft=0;
})();
</script>
'''),
(169, 215, r''''''),
]
sha = lambda b: hashlib.sha256(b).hexdigest()
raw = open(F, 'rb').read()
if sha(raw) == NEW:
    print('이미 바뀌어 있습니다')
elif sha(raw) != OLD:
    print('실패: 홈페이지 파일이 예상과 달라 바꾸지 않았습니다')
else:
    lines = raw.decode('utf-8').splitlines(True)
    for a, b, text in reversed(EDITS):
        lines[a:b] = [text]
    out = ''.join(lines).encode('utf-8')
    if sha(out) != NEW:
        print('실패: 결과가 예상과 달라 바꾸지 않았습니다')
    else:
        bak = os.path.join(DIR, 'backup_apps4_1230')
        os.makedirs(bak, exist_ok=True)
        shutil.copy2(F, os.path.join(bak, 'rm_home.html'))
        with open(F + '.tmp', 'wb') as w:
            w.write(out)
        os.replace(F + '.tmp', F)
        print('완료')
