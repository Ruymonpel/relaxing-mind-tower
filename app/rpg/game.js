// 꿈지기 — 화면, 탐험, 전투 연출, 저장
'use strict';
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),dk=document.createElement('canvas'),dg=dk.getContext('2d');
const {Battle,heroStats,skills,need,addExp,DIFF}=BT,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wait=ms=>new Promise(r=>setTimeout(r,ms/(G.speed||1)));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let W,H,DPR,T0=0;function size(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;dk.width=W/3|0;dk.height=H/3|0;document.documentElement.style.setProperty('--ph',(W<620?262:226)+'px');}addEventListener('resize',size);size();
// ── 저장 ──
const KEY='rmp_rpg_v1',OK='rmp_rpg_opt';
const fresh=()=>({v:1,map:'town',x:900,y:1010,step:0,party:[{id:'haru',lv:1,wp:0,exp:0}],items:{milk:3,candy:1,bell:0},charms:[],dust:30,flags:{},known:{},letters:0,time:0,diff:1,best:0});
let G=fresh(),mode='title',dead={},OPT={auto:false,speed:1,vol:.6};try{Object.assign(OPT,JSON.parse(localStorage.getItem(OK)));}catch(e){}
Object.defineProperty(G,'speed',{get:()=>OPT.speed});
function loadG(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1&&MAP[s.map])return s;}catch(e){}return null;}
function setG(o){G=Object.assign(fresh(),o);Object.defineProperty(G,'speed',{get:()=>OPT.speed,enumerable:false});}
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));return true;}catch(e){tip('저장 공간이 부족합니다');return false;}}
const saveOpt=()=>{try{localStorage.setItem(OK,JSON.stringify(OPT));}catch(e){}};
const restAll=()=>G.party.forEach(h=>{const s=heroStats(h);h.hp=s.mhp;h.mp=s.mmp;});
// ── 소리 ──
let ac,ma,mu,song='',beat=0,nextT=0;
const SONG={town:{r:220,ch:[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,17]],bt:.42,w:'triangle'},sea:{r:174.6,ch:[[0,3,7,10],[8,12,15,19],[3,7,10,14],[5,8,12,15]],bt:.5,w:'sine'},clock:{r:196,ch:[[0,3,7,12],[5,8,12,15],[7,10,14,17],[0,3,7,14]],bt:.3,w:'triangle'},snow:{r:261.6,ch:[[0,4,7,14],[4,7,11,14],[5,9,12,16],[0,4,7,11]],bt:.55,w:'sine'},moon:{r:207.7,ch:[[0,4,7,11],[2,6,9,13],[-3,0,4,7],[5,9,12,16]],bt:.46,w:'sine'},battle:{r:220,ch:[[0,3,7,12],[-4,0,3,8],[-2,2,5,10],[0,3,7,10]],bt:.2,w:'triangle',drum:1},boss:{r:174.6,ch:[[0,3,7,12],[1,5,8,13],[-2,3,7,10],[-1,2,5,11]],bt:.18,w:'sawtooth',drum:1}};
function audio(){if(ac){ac.resume();return;}try{ac=new(window.AudioContext||webkitAudioContext)();}catch(e){return;}ma=ac.createGain();ma.gain.value=OPT.vol;ma.connect(ac.destination);mu=ac.createGain();mu.gain.value=.5;mu.connect(ma);const d=ac.createDelay(1),f=ac.createGain();d.delayTime.value=.33;f.gain.value=.32;d.connect(f);f.connect(d);d.connect(mu);mu.e=d;setInterval(tickSong,90);}
function note(f,t,l,v,w,out,echo){const o=ac.createOscillator(),q=ac.createGain();o.type=w;o.frequency.value=f;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.02);q.gain.exponentialRampToValueAtTime(.0004,t+l);o.connect(q);q.connect(out);if(echo)q.connect(mu.e);o.start(t);o.stop(t+l+.05);}
let nb;function hiss(t,l,v,hp){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const s=ac.createBufferSource(),q=ac.createGain(),f=ac.createBiquadFilter();s.buffer=nb;f.type='highpass';f.frequency.value=hp;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0004,t+l);s.connect(f);f.connect(q);q.connect(ma);s.start(t,Math.random()*.5,l+.05);}
function tickSong(){if(!song||document.hidden)return;const s=SONG[song];if(nextT<ac.currentTime)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.25){const b=beat%16,c=s.ch[Math.floor(beat/16)%4],P=n=>s.r*2**(n/12);if(b===0)c.slice(0,3).forEach(n=>note(P(n)/2,nextT,s.bt*17,.05,'sine',mu));if(b%4===0)note(P(c[0])/4*(b===8?1.5:1),nextT,s.bt*3.5,s.drum?.13:.07,'triangle',mu);const mel=[0,2,1,3,2,1,3,2][(beat*5+Math.floor(beat/16)*3)%8];if(s.drum||b%2===0||(beat*7)%5===0)note(P(c[mel]+(b>9?12:0)),nextT,s.bt*(s.drum?1.4:3.6),s.w==='sawtooth'?.022:.05,s.w,mu,!s.drum);if(s.drum){if(b%4===0)note(62,nextT,.16,.22,'sine',mu);if(b%4===2)hiss(nextT,.05,.05,5000);}if(song==='clock'&&b%2===0)hiss(nextT,.03,.03,7000);beat++;nextT+=s.bt;}}
const music=n=>{if(song!==n){song=n;beat=0;if(ac)nextT=ac.currentTime+.15;}};
const FX={ok:[[660,0]],hit:[[180,0],[110,.04]],weak:[[520,0],[780,.05]],perfect:[[880,0],[1318,.06]],broke:[[392,0],[523,.07],[784,.14],[1046,.21]],heal:[[523,0],[659,.08],[784,.16]],hurt:[[150,0],[95,.05]],win:[[523,0],[659,.13],[784,.26],[1046,.4],[784,.55],[1046,.68]],mem:[[440,0],[554,.18],[659,.36],[880,.54]],no:[[196,0]],lose:[[330,0],[277,.25],[220,.5]]};
function sfx(n){if(!ac)return;const t=ac.currentTime;FX[n].forEach(([f,d])=>note(f,t+d,.35,.13,n==='hurt'||n==='hit'?'sawtooth':'triangle',ma));if(n==='hit'||n==='hurt')hiss(t,.12,.16,900);}
// ── 대화 ──
let tt;function tip(t,ms=2600){$('tip').textContent=t;$('tip').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('tip').classList.remove('on'),ms);}
let adv=null;const talk=$('talk'),bust=$('bust'),bc=bust.getContext('2d');let bw=null;setInterval(()=>{if(!bw||bust.hidden)return;const q=T0%4.2<.14,t=T0*1.6;bc.clearRect(0,0,800,920);bc.save();bc.translate(400,920);bc.rotate(Math.sin(t*.4)*.006);bc.scale(2,2+Math.sin(t)*.008);bc.drawImage(portrait(bw,q),-200,-460,400,460);bc.restore();},50);talk.addEventListener('click',e=>{if(!e.target.closest('#opts'))adv&&adv();});
async function say(lines,opts){
  const pm=mode;if(mode!=='battle')mode='talk';joy=null;talk.hidden=false;$('act').hidden=true;let pick=null;
  for(let i=0;i<lines.length;i++){const[w,t]=lines[i],p=talk.querySelector('p');talk.classList.toggle('no',!w);talk.querySelector('b').textContent=WHO[w]||'';$('opts').innerHTML='';
    if(!FACE[w])bust.hidden=true;else{if(bw!==w||bust.hidden){bust.hidden=true;void bust.offsetWidth;bw=w;bust.hidden=false;bc.clearRect(0,0,800,920);bc.save();bc.scale(2,2);bc.drawImage(portrait(w),0,0,400,460);bc.restore();}bust.style.bottom=innerHeight-talk.getBoundingClientRect().top-6+'px';}
    let n=0,full=false;const last=i===lines.length-1&&opts;
    await new Promise(r=>{const iv=setInterval(()=>{n+=2;p.textContent=t.slice(0,n);if(n>=t.length)done();},24);function done(){clearInterval(iv);p.textContent=t;full=true;if(last)r();}adv=()=>{if(!full)done();else if(!last)r();};});}
  adv=null;if(opts){pick=await new Promise(r=>{opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{sfx('ok');r(i);};$('opts').append(b);});bust.style.bottom=innerHeight-talk.getBoundingClientRect().top-6+'px';$('opts').firstChild.focus({preventScroll:true});});$('opts').innerHTML='';}
  talk.hidden=bust.hidden=true;if(mode==='talk')mode=pm==='talk'?'map':pm;return pick;
}
const fade=async(on,t='')=>{$('fade').textContent=t;$('fade').classList.toggle('on',on);await wait(on?480:300);};
let ct;function title(t,sub='',ms=2100){$('card').innerHTML=`${t}<small>${sub}</small>`;$('card').classList.add('on');clearTimeout(ct);ct=setTimeout(()=>$('card').classList.remove('on'),ms);}
// ── 지도 ──
const pats={};let M,P={x:0,y:0,dir:1,mv:0},trail=[],joy=null,keys={},near=null,ents=[],cam={x:0,y:0},parts=[];
function build(id){
  const m=MAP[id],r=rng(id.length*991+7),L=[];M={id,...m,segs:[],blobs:[],det:[],props:[],gates:[]};
  m.n_.forEach(([x,y,R],i)=>{const p=new Path2D(),k=26,ph=r()*9;for(let j=0;j<=k;j++){const a=j/k*TAU,q=R+16+Math.sin(a*3+ph)*7+Math.sin(a*5+ph*2)*5;p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.93);}p.closePath();M.blobs.push(p);});
  m.e.forEach(([a,b,w,gt])=>{const A=m.n_[a],B=m.n_[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),k=(r()-.5)*l*.26,pts=[];for(let i=0;i<=14;i++){const t=i/14,s=Math.sin(t*Math.PI)*k;pts.push([A[0]+dx*t-dy/l*s,A[1]+dy*t+dx/l*s]);}const p=new Path2D();pts.forEach(q=>p.lineTo(...q));M.segs.push({pts,w,p});if(gt){const f=(A[2]+(l-A[2]-B[2])*.45)/l,q=pts[Math.round(f*14)],q2=pts[Math.round(f*14)+1]||B;M.gates.push({k:gt,x:q[0],y:q[1],a:Math.atan2(q2[1]-q[1],q2[0]-q[0]),w});}});
  for(let i=0;i<m.n_.length*34;i++){const n=m.n_[i%m.n_.length],a=r()*TAU,d=Math.sqrt(r())*n[2];M.det.push([n[0]+Math.cos(a)*d,n[1]+Math.sin(a)*d*.92,r(),r()*6]);}
  const pool=PROPS[m.pal];m.n_.forEach(([x,y,R],i)=>{for(let j=0;j<(R>250?17:Math.round(R/17));j++){const a=Math.PI*(1.02+r()*.96)+(r()<.24?Math.PI*(r()<.5?-.14:.14):0),px=x+Math.cos(a)*(R+2),py=y+Math.sin(a)*(R*.93-2);if(M.segs.some(s=>s.pts.some(q=>Math.hypot(q[0]-px,q[1]-py)<s.w+34)))continue;M.props.push({k:pool[Math.floor(r()*pool.length)],x:px,y:py,s:.8+r()*.45,r:Math.floor(r()*8)});}});
  if(id==='town'){M.props=M.props.filter(p=>![[430,560],[1370,560],[900,250],[520,1050],[1290,1050],[690,640],[1110,640]].some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<100));[[430,570,0],[1370,570,1],[900,255,2],[500,1062,3],[1300,1062,0],[690,640,1],[1110,640,3]].forEach(([x,y,r])=>M.props.push({k:'house',x,y,s:1.25,r}));[[770,930],[1030,930],[900,1200],[620,730],[1180,730]].forEach(([x,y])=>M.props.push({k:'lamp',x,y,s:1,r:1}));M.props.push({k:'well',x:900,y:1430,s:1.1,r:0});}
  placeEnts();P.path=null;trail=[];cam.x=P.x;cam.y=P.y;music(m.music);
}
function placeEnts(){
  ents=[];const id=M.id,add=o=>ents.push(o);
  if(id==='town'){
    const s=G.step;add({t:'npc',w:'elder',x:985,y:745});add({t:'npc',w:'shop',x:1290,y:1105});
    add({t:'npc',w:'hae',x:1370,y:625,sleep:s>0});add({t:'npc',w:'geu',x:430,y:625,sleep:s>1});add({t:'npc',w:'sol',x:500,y:1115,sleep:s>2});if(s>3)add({t:'npc',w:'gran',x:900,y:325});add({t:'save',x:820,y:800});if(s>3)add({t:'well',x:900,y:1455});return;}
  PUT[id].forEach((p,i)=>{const[t,n,dx,dy,...a]=p,[x,y]=M.n_[n],k=id+i;if(G.flags[k]||dead[k])return;const o={t,k,x:x+dx,y:y+dy,a};if(t==='foe')Object.assign(o,{foes:a[0],hx:o.x,hy:o.y,ph:i});if(t==='boss')o.foes=[a[0]];if(t==='seq')o.lit=!!G.flags[id+'puz'];if(t==='letter'||t==='chest'||t==='mem'||t==='join')o.once=1;add(o);});
}
const mems=()=>PUT[M.id].filter((p,i)=>p[0]==='mem'&&G.flags[M.id+i]).length,memAll=()=>PUT[M.id].filter(p=>p[0]==='mem').length;
const gateOpen=q=>q.k==='puz'?!!G.flags[M.id+'puz']:mems()>=memAll();
function walk(x,y){
  if(M.gates.some(q=>!gateOpen(q)&&Math.hypot(q.x-x,q.y-y)<q.w+16))return false;
  if(M.props.some(p=>p.k==='house'?Math.abs(p.x-x)<72&&y<p.y+8&&y>p.y-52:p.k==='well'&&Math.hypot(p.x-x,(p.y-8-y)*1.7)<46))return false;
  if(M.n_.some(n=>Math.hypot(n[0]-x,(n[1]-y)*1.06)<n[2]))return true;
  return M.segs.some(s=>{for(let i=1;i<s.pts.length;i++){const[a,b]=s.pts[i-1],[c,d]=s.pts[i],l=(c-a)**2+(d-b)**2,t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/l,0,1);if(Math.hypot(a+(c-a)*t-x,b+(d-b)*t-y)<s.w-4)return true;}return false;});
}
const LAB={npc:'말 걸기',save:'쉬어 가기',chest:'열어 보기',mem:'기억 보기',letter:'편지 읽기',sign:'읽어 보기',seq:'만져 보기',boss:'다가가기',join:'말 걸기',well:'들여다보기'};
function update(dt){
  if(mode!=='map')return;G.time+=dt;
  let vx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),vy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
  if(joy){vx=(joy.x-joy.ox)/46;vy=(joy.y-joy.oy)/46;if(Math.hypot(vx,vy)<.2)vx=vy=0;}
  const l=Math.hypot(vx,vy);if(l>1){vx/=l;vy/=l;}P.mv=l>0;
  if(l){const sp=235*dt;if(Math.abs(vx)>.1)P.dir=vx>0?1:-1;P.up=vy<-.6&&Math.abs(vx)<.5;const nx=P.x+vx*sp,ny=P.y+vy*sp*.92;
    if(walk(nx,ny)){P.x=nx;P.y=ny;}else if(walk(nx,P.y))P.x=nx;else if(walk(P.x,ny))P.y=ny;else for(const s of[1,-1]){const a=P.x-vy*s*sp*.8,b=P.y+vx*s*sp*.8;if(walk(a,b)){P.x=a;P.y=b;break;}}
    const q=trail[0];if(!q||Math.hypot(q[0]-P.x,q[1]-P.y)>5){trail.unshift([P.x,P.y,P.dir,P.up]);trail.length>40&&trail.pop();}}
  G.x=P.x;G.y=P.y;near=null;let nd=74;
  for(const e of ents){const d=Math.hypot(e.x-P.x,e.y-P.y);
    if(e.t==='foe'){const chase=d<190&&!e.calm,a=chase?Math.atan2(P.y-e.y,P.x-e.x):Math.atan2(e.hy+Math.sin(T0*.7+e.ph)*34-e.y,e.hx+Math.cos(T0*.5+e.ph)*44-e.x),v=(chase?112:36)*dt,ex=e.x+Math.cos(a)*v,ey=e.y+Math.sin(a)*v;if(walk(ex,ey)){e.x=ex;e.y=ey;}if(e.calm){e.calm-=dt;if(e.calm<=0)e.calm=0;}if(d<36&&!e.calm){encounter(e);return;}continue;}
    if(d<nd&&!(e.t==='seq'&&e.lit)){nd=d;near=e;}}
  $('act').hidden=!near;if(near)$('act').textContent=LAB[near.t];
}
function goal(){let a,b;if(M.id==='town'){a='고요 마을';b=['마을 동쪽의 해송에게 말 걸기','마을 서쪽의 그믐에게 말 걸기','남서쪽의 솔이에게 말 걸기','둥이 할아범에게 말 걸기','남쪽 우물에서 끝없는 꿈 보기'][G.step];}else{a=M.n;const n=mems(),m=memAll();b=n<m?`기억 조각 찾기 ${n} / ${m}`:'열린 길 끝의 악몽 달래기';}$('goal').innerHTML=`<b>${a}</b>${b}`;}
function target(){if(M.id==='town'){const w=['hae','geu','sol','elder'][G.step];return ents.find(e=>w?e.w===w:e.t==='well');}const n=ents.filter(e=>e.t==='mem');return n.length?n.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]:ents.find(e=>e.t==='boss');}
async function enter(id,at){await fade(true,MAP[id].n);dead=id==='town'?{}:dead;G.map=id;[P.x,P.y]=at||MAP[id].start;G.x=P.x;G.y=P.y;if(id==='town')restAll();build(id);mode='map';goal();save();await wait(500);title(MAP[id].n);await fade(false);}
function got(e){if(e.once)G.flags[e.k]=1;ents=ents.filter(x=>x!==e);}
async function interact(e){
  if(!e||mode!=='map')return;sfx('ok');
  if(e.t==='save'){restAll();save();ents.length;burst(e.x,e.y-30,'#ffd98a',16);sfx('heal');tip('등불 곁에서 쉬었습니다. 체력이 모두 차고 저장됐습니다');return;}
  if(e.t==='chest'){const[a,n]=e.a;got(e);sfx('mem');if(a[0]==='#'){const c=a.slice(1);G.charms.push(c);tip(`장신구 「${CHARM[c].n}」: ${CHARM[c].d}. 메뉴에서 걸 수 있습니다`,4200);}else{G.items[a]+=n;tip(`${ITEM[a].n} ${n}개를 얻었습니다`);}save();return;}
  if(e.t==='mem'){got(e);sfx('mem');burst(e.x,e.y-30,'#cfe4ff',26);await say([['',MEM[M.id][e.a[0]]]]);goal();save();const n=mems(),m=memAll();tip(n<m?`기억 조각 ${n} / ${m}. 보스에게 건넬 수 있습니다`:'기억이 모두 모여 길이 열렸습니다');return;}
  if(e.t==='letter'){got(e);G.letters++;sfx('mem');await say([['',LETTER[e.a[0]]]]);save();return;}
  if(e.t==='sign')return void await say([['',CLUE[M.id].t]]);
  if(e.t==='seq'){const o=CLUE[M.id].o;M.sq=M.sq||[];if(e.a[0]===o[M.sq.length]){M.sq.push(e.a[0]);e.lit=true;sfx('perfect');if(M.sq.length===3){G.flags[M.id+'puz']=1;sfx('broke');tip('순서가 맞았습니다. 막혔던 길이 열렸습니다');save();}else tip(`${e.a[1]}에 빛이 들어왔습니다`);}else{M.sq=[];ents.forEach(x=>x.t==='seq'&&(x.lit=false));sfx('no');tip('빛이 모두 꺼졌습니다. 근처의 글을 읽어 보세요');}return;}
  if(e.t==='join'){const id=e.a[0];await say(T['join'+id]);const h={id,lv:Math.max(...G.party.map(x=>x.lv)),wp:0,exp:G.party[0].exp};const s=heroStats(h);h.hp=s.mhp;h.mp=s.mmp;G.party.push(h);got(e);sfx('win');save();return;}
  if(e.t==='boss'){const r=await say([['','커다란 악몽이 앞을 막고 있습니다. 준비됐나요?']],['맞선다','조금 더 준비한다']);if(r===0){await say(T['boss'+M.id]);await encounter(e);}return;}
  if(e.t==='well')return endless();
  if(e.t==='npc')return npc(e);
}
async function npc(e){
  const s=G.step,go=async(ask,id)=>{await say(T[ask]);if(await say([['',`${MAP[id].n}에 들어갈까요?`]],['꿈속으로 들어간다','조금 뒤에'])===0)await enter(id);};
  switch(e.w){
  case'shop':return shop();
  case'hae':return s===0?go('haeAsk','sea'):say([['','해송은 문을 열어 둔 채 깊이 잠들었습니다. 머리맡에 뱃삯이 놓여 있습니다.']]);
  case'geu':return s===1?go('geuAsk','clock'):say(s<1?[['geu','말 걸지 마라. 세다가 잊어버렸잖니.']]:[['','그믐은 식탁에 엎드려 잠들었습니다. 저녁밥이 반쯤 비어 있습니다.']]);
  case'sol':return s===2?go('solAsk','snow'):say(s<2?[['sol','나 안 졸려요. 진짜로.']]:[['','솔이는 크레파스를 쥔 채 잠들었습니다.']]);
  case'elder':return s===3?go('moonAsk','moon'):say([[['elder','해송은 동쪽 집에 있다. 등대 이야기는 조심히 꺼내렴.'],['elder','해송이 코를 골더구나! 다음은 서쪽 집 시계공 그믐이다.'],['elder','그믐도 잠들었구나. 남서쪽 집 솔이가 그림을 안 그린 지 오래됐어.'],0,['elder','밤이 이렇게 좋은 거였구나. 우물 안이 요즘 반짝이던데, 심심하면 들여다보렴.']][s]]);
  case'gran':return say([['gran',G.flags.endTrue?'달이 쉬는 밤이면 창가에 등불을 켜 두렴. 그날은 우리 차례니까.':'꿈지기는 혼자 하는 일이 아니더구나. 셋이라 다행이다.']]);}
}
// ── 전투 화면 ──
let B=null,V=null;
const fh=()=>H-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ph'));
function layout(){const F=fh(),s=clamp(Math.min(W/600,F/400),.62,1.75),n=B.foes.length;V.s=s;B.foes.forEach((f,i)=>{f.px=f.f.boss?W*.33:W*(n===1?.3:[.38,.17,.4][i]);f.py=f.f.boss?F*.86:F*(n===1?.72:n===2?[.6,.86][i]:[.52,.7,.91][i]);});B.heroes.forEach((h,i)=>{const n=B.heroes.length;h.px=W*(n===1?.76:[.72,.86,.68][i]);h.py=F*(n===1?.78:[.62,.76,.93][i]);});}
const pos=u=>[u.px+(u.ox||0),u.py+(u.oy||0)],mid=u=>{const[x,y]=pos(u);return[x,y-(u.side?(u.f.boss?95:38):34)*V.s];};
function burst(x,y,c,n,scr){if(calm)n/=3;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*190;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,l:.4+Math.random()*.6,c,scr});}}
function status(cur){$('st').innerHTML=B.heroes.map(h=>`<div class="st ${h===cur?'on':''} ${h.hp?'':'dead'}"><b>${h.n}</b><span>${h.hp}/${h.mhp}</span><div class="bar ${h.hp<h.mhp*.35?'lo':''}"><i style="width:${h.hp/h.mhp*100}%"></i></div><div class="bar m"><i style="width:${h.mp/h.mmp*100}%"></i></div>기력 ${h.mp}${h.b.def?' · 방어↑':''}${h.b.atk?' · 공격↑':''}</div>`).join('');}
const CASTS={lamp:'weak',dawn:'mem',meteor:'broke',skip:'weak',tide:'heal',bolt:'weak',rewind:'mem',gale:'weak',warm:'heal',ripple:'heal',wake:'mem',guard:'perfect',haste:'perfect',unite:'win',foe_hit:'hurt',foe_wail:'no',foe_drain:'no',foe_big:'broke'};
const hue={fire:'#ffb45c',water:'#62c6ee',wind:'#8fe3a6',star:'#e9ccff',dark:'#a987e6'};
const UI={
  async start(){status();FX2.clear();$('cmd').innerHTML='<div class="msg">악몽이 다가온다</div>';if(B.boss){V.intro=T0;V.cam={x:.33,y:.55,z:1.5};sfx('hurt');title(B.foes[0].n,'악몽의 주인',2300);await wait(2300);V.cam=null;V.intro=0;await wait(450);}else await wait(650);
    if(!G.flags.tut){G.flags.tut=1;await say([['','적의 약점 빛으로 공격하면 방패가 깎입니다. 방패가 0이 되면 적은 잠시 잠들고, 그동안 큰 피해를 줍니다.'],['','공격하거나 맞을 때 고리가 줄어듭니다. 안쪽 원에 겹치는 순간 화면을 누르세요. 어려우면 설정에서 자동으로 바꿀 수 있습니다.']]);}},
  async order(b,u){V.cur=u;V.ord=[u,...b.order(6)];status(u.side?null:u);
    if(b.boss&&!V.half&&b.foes[0].id==='luna'&&b.foes[0].hp<b.foes[0].mhp*.5){V.half=1;await say([['luna','…왜 물러서지 않니.'],['para','우리도 무서워. 그래도 셋이면 번갈아 무서워할 수 있거든.'],['','동료들의 빛이 다시 차오릅니다.']]);for(const h of b.live(0)){await b.heal(h,h.mhp*.35);h.mp=Math.min(h.mmp,h.mp+Math.round(h.mmp*.35));}}},
  async msg(t){$('say').textContent=t;clearTimeout(V.st);V.st=setTimeout(()=>$('say').textContent='',2300);if(V.cur.side)$('cmd').innerHTML=`<div class="msg">${t}</div>`;await wait(420);},
  choose:(b,u)=>choose(b,u),
  async cast(id,u,ts){if(!ts.length)return;u.act=.55;FX2.play(id,u,ts);sfx(CASTS[id]||'hit');await wait(FX2.lead(id));},
  async timing(kind,t,by){const u=by||t;u.lunge=1;setTimeout(()=>u.lunge=0,900/OPT.speed);
    if(OPT.auto){await wait(330);return'good';}
    return new Promise(r=>{V.ring={t,k:kind,at:performance.now(),dur:kind==='defend'?760:680};V.tap=()=>{const d=Math.abs(performance.now()-V.ring.at-V.ring.dur);end(d<80?'perfect':d<165?'good':'ok');};const end=x=>{clearTimeout(V.to);V.tap=null;V.ring=null;if(x!=='ok'){sfx('perfect');const[a,c]=mid(t);V.nums.push({x:a,y:c-46*V.s,t:x==='perfect'?'완벽!':'좋아!',c:'#fff1b8',l:.9,s:20});}r(x);};V.to=setTimeout(()=>end('ok'),V.ring.dur+190);});},
  async dmg(t,v,o={}){const[x,y]=mid(t);if(o.text)V.nums.push({x,y,t:o.text,c:'#ffe5a8',l:1,s:18});else if(o.heal){if(v)V.nums.push({x,y,t:'+'+v,c:'#a5f0b5',l:1.1,s:23});sfx('heal');burst(x,y,'#a5f0b5',9,1);}
    else{V.nums.push({x:x+(Math.random()-.5)*26,y,t:v,c:o.weak?'#ffe27a':t.side?'#fff':'#ff9d88',l:1.1,s:o.weak||o.perfect?32:25});if(o.weak)V.nums.push({x,y:y+24*V.s,t:'약점',c:'#ffe27a',l:.9,s:15});sfx(t.side?(o.weak?'weak':'hit'):'hurt');t.hurt=.28;V.shake=calm?0:t.side?(o.weak?7:4):8;if(!calm&&(o.weak||o.perfect)){V.stop=.07;V.punch=.05;}FX2.hit(x,y,o.el,o.weak||o.perfect);burst(x,y,hue[o.el]||'#fff',o.weak?22:12,1);}
    status(V.cur.side?null:V.cur);await wait(210);},
  async broke(t){const[x,y]=mid(t);FX2.shatter(x,y);sfx('broke');V.flash=.5;burst(x,y,'#fff1b8',40,1);V.nums.push({x,y:y-34*V.s,t:'스르르… 잠듦!',c:'#fff1b8',l:1.5,s:27});await wait(520);},
  async fall(t){if(t.side){const[x,y]=mid(t);burst(x,y,'#e9ccff',34,1);}t.fade=1;await wait(260);},
  async memory(i){sfx('mem');V.flash=.6;await say([['',MEM[M.id][i]],['','기억이 악몽의 가장자리를 녹입니다. 모두의 기력이 조금 돌아왔습니다.']]);}
};
function choose(b,u){return new Promise(res=>{
  const C=$('cmd'),btn=(h,f,o={})=>{const x=document.createElement('button');x.innerHTML=h;x.disabled=!!o.off;if(o.gold)x.className='gold';x.onclick=()=>{sfx('ok');f();};if(o.t){x.onmouseenter=x.onfocus=()=>V.sel=o.t;}C.append(x);return x;};
  const done=a=>{V.sel=null;V.pick=null;C.innerHTML='';res(a);};
  const el=e=>e?`<span style="color:${EL[e][1]}">${EL[e][0]}</span> `:'';
  function foes(a){C.innerHTML='';V.sel=b.live(1)[0];V.pick=t=>done({...a,to:t});b.live(1).forEach(t=>btn(`${t.n}<small>체력 ${Math.ceil(t.hp/t.mhp*100)}% · 방패 ${t.broken?'깨짐':t.sh}</small>`,()=>done({...a,to:t}),{t}));btn('뒤로',main);C.firstChild.focus({preventScroll:true});}
  function allies(a,f){C.innerHTML='';const l=b.heroes.filter(f);l.forEach(t=>btn(`${t.n}<small>체력 ${t.hp}/${t.mhp} · 기력 ${t.mp}</small>`,()=>done({...a,to:t}),{t}));if(!l.length)C.innerHTML='<div class="msg">지금은 쓸 사람이 없습니다</div>';btn('뒤로',main);}
  function main(){C.innerHTML='';V.sel=null;V.pick=t=>done({k:'attack',to:t});
    btn(`공격<small>${el(u.el)}기력 1 회복</small>`,()=>foes({k:'attack'}));btn('기술<small>기력을 써서 강하게</small>',sk);btn('도구<small>우유, 별사탕, 종</small>',items);
    btn('막기<small>피해 절반, 기력 회복</small>',()=>done({k:'guard'}));
    btn(`달맞이<small>${b.res>=100?'지금 쓸 수 있어요':'빛 '+Math.floor(b.res)+' / 100'}</small>`,()=>done({k:'unite'}),{off:b.res<100,gold:b.res>=100});
    if(b.boss)btn(`기억 건네기<small>남은 기억 ${b.mem.length}</small>`,()=>done({k:'memory',to:b.live(1)[0]}),{off:!b.mem.length||u.id!=='haru'});else btn('물러서기<small>전투에서 빠져나감</small>',()=>done({k:'flee'}));C.firstChild.focus({preventScroll:true});}
  function sk(){C.innerHTML='';skills(u.hero).forEach(id=>{const s=SK[id];btn(`${s.n} <small>${el(s.el)}기력 ${s.mp} · ${s.d}</small>`,()=>s.t==='one'?foes({k:'skill',id}):s.t==='ally'?allies({k:'skill',id},h=>h.hp>0):s.t==='dead'?allies({k:'skill',id},h=>!h.hp):done({k:'skill',id}),{off:u.mp<s.mp});});btn('뒤로',main);C.firstChild.focus({preventScroll:true});}
  function items(){C.innerHTML='';for(const id in ITEM)btn(`${ITEM[id].n} ×${G.items[id]}<small>${ITEM[id].d}</small>`,()=>allies({k:'item',id},h=>id==='bell'?!h.hp:h.hp>0),{off:!G.items[id]});btn('뒤로',main);}
  main();});}
async function fight(foes,o={}){
  mode='battle';joy=null;near=null;$('act').hidden=$('hud').hidden=true;V={nums:[],shake:0,s:1,ord:[],flash:1};
  const memories=o.boss?PUT[M.id].map((p,i)=>p[0]==='mem'&&G.flags[M.id+i]?p[4]:null).filter(x=>x!=null):[];
  B=new Battle({party:G.party,foes,items:G.items,known:G.known,diff:G.diff,scale:o.scale||1,ui:UI,memories});layout();music(B.boss?'boss':'battle');$('bat').hidden=false;$('cmd').innerHTML='';
  const it={...G.items},r=await B.run();$('say').textContent='';$('cmd').innerHTML='';
  if(r==='win'){B.commit(1);const w=B.reward();w.dust=Math.round(w.dust*(o.scale?1.3:1));G.dust+=w.dust;sfx('win');music('');const ups=G.party.map(h=>{const l=h.lv,s=addExp(h,w.exp);return h.lv>l?`${HERO[h.id].n} 레벨 ${h.lv}${s.length?', 새 기술 「'+s.map(k=>SK[k].n).join('」 「')+'」':''}`:'';}).filter(Boolean);status();
    await say([['',`악몽이 잠들었습니다. 경험 ${w.exp}, 꿈가루 ${w.dust}를 얻었습니다.`],...ups.map(t=>['',t])]);}
  else if(r==='flee')B.commit(0);
  else{sfx('lose');music('');Object.assign(G.items,it);await say([['','꿈에서 튕겨 나왔습니다. 하지만 등불은 꺼지지 않았습니다.'],['haru','괜찮아. 숨 한 번 고르고 다시 가자.']]);restAll();}
  return r;
}
async function encounter(e){
  mode='wait';sfx('hurt');await fade(true);const p=fight(e.foes,{boss:e.t==='boss'});await fade(false);const r=await p;await fade(true);$('bat').hidden=true;$('hud').hidden=false;B=null;
  if(r==='win'){if(e.t==='boss'){await fade(false);return cleared(e);}dead[e.k]=1;ents=ents.filter(x=>x!==e);}else if(r==='flee')e.calm=5;else{const s=ents.filter(x=>x.t==='save').sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(s){P.x=s.x+34;P.y=s.y+24;}trail=[];e.x=e.hx??e.x;e.y=e.hy??e.y;e.calm=3;}
  cam.x=P.x;cam.y=P.y;music(M.music);mode='map';save();await fade(false);
}
async function cleared(e){
  const id=M.id;got(e);
  if(id==='moon'){music('moon');const op=['“이제 주무세요. 밤은 저희가 볼게요.”','“그럼 같이 깨어 있을게요.”'];if(G.letters>=3)op.push('“달님은, 누가 재워 줘요?”');const r=await say([['luna','…졌구나. 아니, 이상하게 편안하구나.'],['gran','하루야, 이제 네가 말해 주렴.']],op),k=['endSleep','endStay','endTrue'][r];await say(T[k]);G.flags[k]=1;G.step=4;await ending(k);return enter('town',[900,420]);}
  await say(T['win'+id]);G.step++;tip('꿈이 고요해졌습니다. 마을로 돌아갑니다');dead={};await enter('town',{sea:[1370,690],clock:[430,690],snow:[540,1180]}[id]);
}
async function ending(k){const m=Math.max(1,Math.round(G.time/60)),n={endSleep:'달이 잠든 밤',endStay:'함께 깨어 있는 밤',endTrue:'달의 자장가'}[k];sfx('win');await modal(`<h2>${n}</h2><p>꿈지기 하루의 첫 번째 이야기가 끝났습니다.</p><div class="it"><span>탐험한 시간</span><b>${m}분</b></div><div class="it"><span>하루의 레벨</span><b>${G.party[0].lv}</b></div><div class="it"><span>찾은 할머니의 편지</span><b>${G.letters} / 3</b></div><p style="margin:14px 0">${k==='endTrue'?'세 편지를 모두 읽은 사람만 볼 수 있는 결말입니다.':G.letters<3?'할머니의 편지를 모두 찾으면 다른 질문을 할 수 있습니다.':'다른 대답을 고르면 다른 결말이 이어집니다.'} 마을 우물에 「끝없는 꿈」이 열렸습니다.</p><button class="gold" data-x>마을로 돌아가기</button>`);}
async function endless(){
  if(await say([['',`우물 안에 끝없는 꿈이 비칩니다. 내려갈수록 악몽이 강해집니다. 최고 기록은 ${G.best}층입니다.`]],['내려간다','그만둔다'])!==0)return;restAll();let f=0;const pool=['paper','hare','wolf','shade','eye','knight'],bs=['whale','tower','white','luna'],bk=[7,2.4,1.6,1];
  for(;;){f++;await fade(true,`끝없는 꿈 ${f}층`);await wait(500);const boss=f%5===0,q=(f/5-1)%4,p=boss?fight([bs[q]],{scale:bk[q]*(.8+f*.05)}):fight(Array.from({length:f<3?2:3},()=>pool[Math.floor(Math.random()*6)]),{scale:.95+f*.06});await fade(false);const r=await p;if(r!=='win'){f--;break;}if(f>G.best)G.best=f;G.party.forEach(h=>{const s=heroStats(h);h.hp=Math.min(s.mhp,h.hp+Math.round(s.mhp*.35));h.mp=Math.min(s.mmp,h.mp+Math.round(s.mmp*.3));});save();if(await say([['',`${f}층의 악몽을 달랬습니다.`]],['더 내려간다','마을로 돌아간다'])!==0)break;}
  await fade(true);$('bat').hidden=true;$('hud').hidden=false;B=null;restAll();music('town');mode='map';save();await fade(false);tip(`${f}층까지 다녀왔습니다. 최고 ${G.best}층`);
}
// ── 창 ──
let mres;function modal(html,wire){return new Promise(r=>{const pm=mode;mode='modal';joy=null;mres=()=>{$('modal').hidden=true;mode=pm;mres=null;r();};const draw=h=>{$('box').innerHTML=h;$('box').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>mres());wire&&wire(draw);};$('modal').hidden=false;draw(html);const f=$('box').querySelector('button');f&&f.focus({preventScroll:true});});}
const it=(a,b,c)=>`<div class="it"><span>${a}<small>${b}</small></span>${c}</div>`;
async function shop(){await say([['shop','꿈가루 있으면 뭐든 드려요. 외상은 안 돼요. 저도 잠이 모자라서.']]);
  const h=()=>`<h2>포포의 가게</h2><p>가진 꿈가루 ${G.dust}</p><h3>도구</h3>${Object.keys(ITEM).map(k=>it(`${ITEM[k].n} (${G.items[k]}개)`,ITEM[k].d,`<button data-i="${k}" ${G.dust<ITEM[k].c?'disabled':''}>${ITEM[k].c}</button>`)).join('')}<h3>손에 든 것 손질</h3>${G.party.map((p,i)=>{const w=(p.wp||0)+1,c=WCOST[w];return it(`${HERO[p.id].n}의 ${{haru:'등불',para:'소라',teo:'활'}[p.id]}`,`지금은 ${WEAPON[p.wp||0]}${c?`, 다음은 ${WEAPON[w]} (공격과 마음 +12%)`:''}`,c?`<button data-w="${i}" ${G.dust<c||w>G.step+1?'disabled':''}>${w>G.step+1?'아직 준비 중':c}</button>`:'<span>끝까지 손질함</span>');}).join('')}<h3>장신구</h3>${['ink','ember'].map(k=>it(CHARM[k].n,CHARM[k].d,G.charms.includes(k)?'<span>가지고 있음</span>':`<button data-c="${k}" ${G.dust<CHARM[k].c?'disabled':''}>${CHARM[k].c}</button>`)).join('')}<p style="margin-top:16px"><button class="gold" data-x>나가기</button></p>`;
  await modal(h(),d=>{const q=(s,f)=>$('box').querySelectorAll(`[data-${s}]`).forEach(b=>b.onclick=()=>{f(b.dataset[s]);sfx('ok');save();d(h());});q('i',k=>{G.dust-=ITEM[k].c;G.items[k]++;});q('w',i=>{const p=G.party[i];p.wp=(p.wp||0)+1;G.dust-=WCOST[p.wp];});q('c',k=>{G.dust-=CHARM[k].c;G.charms.push(k);});});}
const optHtml=()=>`<h3>설정</h3>${it('난이도','언제든 바꿀 수 있습니다',`<select data-o="diff" aria-label="난이도">${DIFF.map((d,i)=>`<option value="${i}" ${G.diff===i?'selected':''}>${d.n}</option>`).join('')}</select>`)}${it('박자 맞추기','자동이면 늘 “좋아”로 처리합니다',`<select data-o="auto" aria-label="박자 맞추기"><option value="0">직접 누르기</option><option value="1" ${OPT.auto?'selected':''}>자동</option></select>`)}${it('전투 속도','',`<select data-o="speed" aria-label="전투 속도">${[1,1.5,2].map(v=>`<option ${OPT.speed===v?'selected':''} value="${v}">${v}배</option>`).join('')}</select>`)}${it('소리','',`<select data-o="vol" aria-label="소리">${[['0','끔'],['.3','작게'],['.6','보통'],['1','크게']].map(([v,n])=>`<option value="${v}" ${OPT.vol==v?'selected':''}>${n}</option>`).join('')}</select>`)}`;
const wireOpt=()=>$('box').querySelectorAll('[data-o]').forEach(s=>s.onchange=()=>{const k=s.dataset.o,v=+s.value;if(k==='diff'){G.diff=v;if(started)save();}else{OPT[k]=k==='auto'?!!v:v;saveOpt();if(ma)ma.gain.value=OPT.vol;}});
let started=false;
async function menu(){if(mode!=='map')return;let act=null;
  const h=()=>`<h2>${MAP[G.map].n}</h2><p>꿈가루 ${G.dust} · 할머니의 편지 ${G.letters} / 3</p><h3>동료</h3>${G.party.map((p,i)=>{const s=heroStats(p);return it(`${HERO[p.id].n} 레벨 ${p.lv} · ${HERO[p.id].job}`,`체력 ${p.hp}/${s.mhp} · 기력 ${p.mp}/${s.mmp} · 공격 ${Math.round(s.atk)} · 마음 ${Math.round(s.mag)} · 방어 ${Math.round(s.def)} · 속도 ${Math.round(s.spd)}<br>다음 레벨까지 ${p.lv>=30?'최고':need(p.lv)-p.exp}<br>기술: ${skills(p).map(k=>SK[k].n).join(', ')}`,`<select data-ch="${i}" aria-label="${HERO[p.id].n} 장신구"><option value="">장신구 없음</option>${G.charms.map(c=>`<option value="${c}" ${p.charm===c?'selected':''}>${CHARM[c].n}</option>`).join('')}</select>`);}).join('')}<h3>도구</h3>${['milk','candy'].map(k=>it(`${ITEM[k].n} (${G.items[k]}개)`,ITEM[k].d,`<button data-u="${k}" ${G.items[k]?'':'disabled'}>쓰기</button>`)).join('')}${optHtml()}<div class="row" style="margin-top:16px"><button class="gold" data-x>계속하기</button><button data-s>저장</button>${M.id!=='town'?'<button data-t>마을로 돌아가기</button>':''}<button data-q>처음 화면</button></div>`;
  await modal(h(),d=>{wireOpt();const b=$('box');b.querySelectorAll('[data-ch]').forEach(s=>s.onchange=()=>{G.party.forEach(p=>{if(p.charm===s.value)p.charm='';});const p=G.party[s.dataset.ch];p.charm=s.value;const q=heroStats(p);p.hp=Math.min(p.hp,q.mhp);save();d(h());});b.querySelectorAll('[data-u]').forEach(x=>x.onclick=()=>{const k=x.dataset.u,f=k==='milk'?['hp','mhp']:['mp','mmp'],p=[...G.party].sort((a,c)=>a[f[0]]/heroStats(a)[f[1]]-c[f[0]]/heroStats(c)[f[1]])[0],s=heroStats(p);if(p[f[0]]>=s[f[1]])return tip('모두 가득 차 있습니다');G.items[k]--;p[f[0]]=Math.min(s[f[1]],p[f[0]]+Math.round(s[f[1]]*.6));sfx('heal');tip(`${HERO[p.id].n}에게 썼습니다`);d(h());});b.querySelector('[data-s]').onclick=()=>{if(save())tip('저장했습니다');};b.querySelector('[data-q]').onclick=()=>{act='q';mres();};const t=b.querySelector('[data-t]');if(t)t.onclick=()=>{act='t';mres();};});
  if(act==='t')await enter('town');if(act==='q'){save();location.reload();}}
// ── 그리기 ──
function sky(p,F=H){const q=g.createLinearGradient(0,0,0,F);q.addColorStop(0,p.bg[0]);q.addColorStop(1,p.bg[1]);g.fillStyle=q;g.fillRect(0,0,W,F);}
function drift(id,ox,oy,F=H,n=46){for(let i=0;i<n;i++){const r=rng(i*31+3),a=r(),b=r(),c=r(),sp=8+c*20;let x=((a*W*1.3-ox*(.1+c*.2)+(id==='snow'?Math.sin(T0+i)*14:T0*sp*.4))%(W*1.1)+W*1.1)%(W*1.1),y=((b*F*1.2-oy*(.1+c*.2)+T0*(id==='snow'?sp*2:id==='sea'?-sp:id==='clock'?sp:-sp*.3))%(F*1.1)+F*1.1)%(F*1.1);if(id==='clock'){g.save();g.translate(x,y);g.rotate(T0*(c-.5)*2+i);el(g,0,0,6*c+3,2.6,['#cf9a4299','#a8702f99','#e3bd6c88'][i%3]);g.restore();}else if(id==='sea'){g.strokeStyle='#a9dcee55';g.lineWidth=1.3;g.beginPath();g.arc(x,y,2+c*6,0,TAU);g.stroke();}else el(g,x,y,1+c*2.2,1+c*2.2,id==='snow'?'#ffffffcc':'#fff4cc'+(Math.sin(T0*2+i)>0?'aa':'55'));}}
function drawMap(){
  if(window.GL3)return GL3.map();
  const p=PAL[M.pal],Z=clamp(Math.min(W/470,H/520),.78,1.55);cam.x=lerp(cam.x,P.x,.12);cam.y=lerp(cam.y,P.y-26,.12);sky(p);far(M.id,p,cam.x,cam.y);drift(M.id,cam.x,cam.y);
  g.save();g.translate(W/2,H/2);g.scale(Z,Z);g.translate(-cam.x,-cam.y);g.lineCap=g.lineJoin='round';const vis=(x,y,m=130)=>Math.abs(x-cam.x)<W/2/Z+m&&Math.abs(y-cam.y)<H/2/Z+m;
  const pat=k=>pats[k]=pats[k]||g.createPattern(tex(k),'repeat'),land=(c,ex,dy)=>{g.save();g.translate(0,dy);g.fillStyle=g.strokeStyle=c;for(const s of M.segs){g.lineWidth=s.w*2+18+ex*2;g.stroke(s.p);}for(const b of M.blobs){g.fill(b);if(ex>0){g.lineWidth=ex*2;g.stroke(b);}}g.restore();};
  for(let i=5;i>0;i--)land(mix(p.side,p.top,.36-i*.062),3,i*9);g.globalAlpha=.5;land(pat('rock'),3,26);g.globalAlpha=1;land(mix(p.top,'#fff3dc',.16),0,1.5);land(p.top,0,4);
  g.fillStyle=g.strokeStyle=p.top2;for(const s of M.segs){g.lineWidth=s.w*2-14;g.stroke(s.p);}g.save();for(const n of M.n_)el(g,n[0],n[1]-4,n[2]-6,(n[2]-6)*.92,p.top2);g.restore();
  {g.globalAlpha=.5;land(pat(M.pal==='snow'?'down':M.pal==='clock'?'wood':'rock'),-1,2);g.globalAlpha=1;}
  g.strokeStyle=p.path;g.globalAlpha=.5;for(const s of M.segs){g.lineWidth=s.w*.75;g.stroke(s.p);}g.globalAlpha=1;
  if(M.id==='town'){el(g,900,850,150,112,'#8a857677');el(g,900,850,104,77,'#9a948577');}
  for(const[x,y,a,r]of M.det)if(vis(x,y,20)){g.strokeStyle=p.det;g.globalAlpha=.55;g.lineWidth=2;if(M.pal==='town'){ln(g,p.det,2,x-3,y,x-5,y-7);ln(g,p.det,2,x,y,x,y-9);ln(g,p.det,2,x+3,y,x+5,y-7);if(a>.82){g.globalAlpha=1;el(g,x,y-10,3,3,['#f1c0cf','#f6e3a1','#c7d3f7'][r|0%3]||'#f1c0cf');}}else if(M.pal==='clock'){g.beginPath();g.arc(x,y,4+a*7,r,r+3.6);g.stroke();}else if(M.pal==='sea'){g.beginPath();g.arc(x,y,5+a*8,3.5,5.9);g.stroke();}else if(M.pal==='snow')ln(g,p.det,2,x-6-a*9,y,x+6+a*9,y+1);else el(g,x,y,1.5+a*2,1.5+a*2,p.det);g.globalAlpha=1;}
  for(const q of M.gates)if(!gateOpen(q)&&vis(q.x,q.y)){g.save();g.translate(q.x,q.y);g.rotate(q.a+Math.PI/2);for(let i=-3;i<4;i++){const x=i*q.w/3.2;ln(g,'#2c1f4c',12,x,8,x+Math.sin(T0*1.4+i)*6,-26);ln(g,'#7d5fc0',5,x,6,x+Math.sin(T0*1.4+i)*6,-24);}g.restore();glow(g,q.x,q.y-12,80,'#a987e6',.6);}
  const L=[];M.props.forEach(o=>vis(o.x,o.y,190)&&L.push([o.y,()=>prop(g,o.k,o.x,o.y,o.s*(o.k==='house'?1.22:o.k==='tree'||o.k==='pine'||o.k==='ctree'?1.35:1.12),T0,o.r)]));
  for(const e of ents)if(vis(e.x,e.y))L.push([e.y,()=>drawEnt(e)]);
  G.party.slice(1).forEach((h,i)=>{const q=trail[Math.min(trail.length-1,(i+1)*8)]||[P.x-20*(i+1),P.y,1];L.push([q[1]-.5,()=>person(g,q[0],q[1],1,h.id,T0+i,{move:P.mv,dir:q[2],up:q[3]})]);});L.push([P.y,()=>person(g,P.x,P.y,1,'haru',T0,{move:P.mv,dir:P.dir,up:P.up})]);
  L.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());drawParts(0);
  g.restore();fog(M.id,cam.x*Z,cam.y*Z);
  // 어둠과 불빛
  const k=dk.width/W;dg.globalCompositeOperation='source-over';dg.clearRect(0,0,dk.width,dk.height);dg.fillStyle=`rgba(${p.dark},${p.da})`;dg.fillRect(0,0,dk.width,dk.height);dg.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const X=((x-cam.x)*Z+W/2)*k,Y=((y-cam.y)*Z+H/2)*k,R=r*Z*k;if(X<-R||Y<-R||X>dk.width+R||Y>dk.height+R)return;const q=dg.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.5,`rgba(0,0,0,${a*.6})`);q.addColorStop(1,'rgba(0,0,0,0)');dg.fillStyle=q;dg.fillRect(X-R,Y-R,R*2,R*2);};
  hole(P.x,P.y-30,250+Math.sin(T0*6)*4,1);M.props.forEach(o=>{if(o.k==='lamp')hole(o.x,o.y-46,170,.9);if(o.k==='house')hole(o.x,o.y-30,130,.7);if(o.k==='crys')hole(o.x,o.y-30,90,.5);});ents.forEach(e=>{if(e.t==='save')hole(e.x,e.y-20,180,.95);if(e.t==='mem'||e.t==='letter'||e.lit)hole(e.x,e.y-20,120,.85);if(e.t==='boss')hole(e.x,e.y-70,260,.7);});
  g.drawImage(dk,0,0,W,H);glow(g,(P.x-cam.x)*Z+W/2,(P.y-cam.y-30)*Z+H/2,210*Z,p.glow,.2);
  // 목적지 방향
  const t=mode==='map'&&target();if(t){const x=(t.x-cam.x)*Z+W/2,y=(t.y-cam.y-40)*Z+H/2;if(x<30||y<90||x>W-30||y>H-40){const a=Math.atan2(y-H/2,x-W/2),q=Math.min((W/2-34)/Math.abs(Math.cos(a)),(H/2-94)/Math.abs(Math.sin(a)));g.save();g.translate(W/2+Math.cos(a)*q,H/2+Math.sin(a)*q);g.rotate(a);pg(g,'#ffcf7e',13,0,-8,-9,-3,0,-8,9);g.restore();}}
  if(joy){el(g,joy.ox,joy.oy,54,54,'#ffffff18');el(g,clamp(joy.x,joy.ox-46,joy.ox+46),clamp(joy.y,joy.oy-46,joy.oy+46),24,24,'#ffffff44');}
}
const g0=g;function drawEnt(e,g=g0){const{x,y}=e,b=Math.sin(T0*2.4+x)*4;
  if(e.t==='npc'){if(e.sleep){if(!window.NP)el(g,x,y+2,40,12,'#6d5a86');(window.NP||person)(g,x,y,1,e.w,T0,{sleep:1,close:1,noshadow:1});g.fillStyle='#fff6d8';g.font='700 15px serif';for(let i=0;i<3;i++){const q=(T0*.5+i/3)%1;g.globalAlpha=1-q;g.fillText('z',x+20+q*18,y-26-q*34);}g.globalAlpha=1;}else{(window.NP||person)(g,x,y,1,e.w,T0+x,{dir:P.x>x?1:-1});if(target()===e){glow(g,x,y-88+b,20,'#ffcf7e');pg(g,'#ffcf7e',x-6,y-94+b,x+6,y-94+b,x,y-84+b);}}}
  if(e.t==='foe'){e.foes.forEach((f,i)=>foeArt(g,f,x+(i?(i===1?-30:30):0),y-(i?14:0)+(i?0:4),i?.62:.92,T0));}
  if(e.t==='boss')foeArt(g,e.foes[0],x,y,1,T0);
  if(e.t==='join')(window.NP||person)(g,x,y,1,e.a[0],T0,{dir:1});
  if(e.t==='save'){el(g,x,y,17,6,'#0005');ln(g,'#7a5b43',7,x-13,y-1,x+13,y-7);ln(g,'#5e4534',7,x-13,y-7,x+13,y-1);const f=Math.sin(T0*9)*2;glow(g,x,y-20,78+f*2,'#ffb45c',.9);g.fillStyle='#ff9d4a';g.beginPath();g.moveTo(x-10,y-7);g.quadraticCurveTo(x-13,y-22,x+f,y-38);g.quadraticCurveTo(x+13,y-22,x+10,y-7);g.fill();el(g,x,y-13,5,8,'#ffe9a8');}
  if(e.t==='chest'){el(g,x,y,21,6,'#0005');g.fillStyle='#8a5a34';g.fillRect(x-18,y-19,36,18);g.fillStyle='#a87043';g.beginPath();g.moveTo(x-19,y-18);g.quadraticCurveTo(x,y-38,x+19,y-18);g.fill();g.fillStyle='#e8c066';g.fillRect(x-4,y-23,8,11);g.fillRect(x-19,y-20,38,3);}
  if(e.t==='mem'){glow(g,x,y-34+b,56,'#a9ccff');g.save();g.translate(x,y-34+b);g.rotate(Math.sin(T0)*.3);pg(g,'#e6f1ff',0,-20,13,-3,5,17,-8,13,-13,-5);pg(g,'#a9c8f5',0,-20,13,-3,2,0);pg(g,'#c8dcfa',2,0,5,17,-8,13);g.restore();el(g,x,y,10,4,'#0004');}
  if(e.t==='letter'){glow(g,x,y-28+b,44,'#ffe0a0');g.fillStyle='#fff6df';g.fillRect(x-14,y-38+b,28,19);ln(g,'#c98f5a',2,x-14,y-38+b,x,y-27+b,x+14,y-38+b);el(g,x,y-26+b,3.4,3.4,'#c9503f');}
  if(e.t==='sign'){ln(g,'#6d4f38',5,x,y,x,y-24);g.fillStyle='#a07a52';g.fillRect(x-23,y-44,46,25);for(let i=0;i<3;i++)ln(g,'#5c4330',2,x-15,y-38+i*6,x+13-i*5,y-38+i*6);}
  if(e.t==='seq'){el(g,x,y,18,7,'#0005');g.fillStyle='#5d6484';g.fillRect(x-13,y-30,26,30);el(g,x,y-30,16,6,'#8088aa');if(e.lit)glow(g,x,y-44,50,'#ffd98a');el(g,x,y-43,10,11,e.lit?'#ffe9a8':M.id==='snow'?['#d9646a','#e3bd55','#5b86cf'][e.a[0]]:'#3b415e');g.font='700 13px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000a';g.strokeText(e.a[1],x,y+20);g.fillStyle='#fff';g.fillText(e.a[1],x,y+20);g.textAlign='left';}
  if(e.t==='well')glow(g,x,y-60,60,'#c9b4ff',.5);
}
function drawParts(scr){for(const p of parts)if(!!p.scr===!!scr)glow(g,p.x,p.y,11*Math.min(1,p.l*2),p.c);}
function drawBattle(){
  const id=M.id==='town'?'moon':M.id,p=PAL[MAP[id].pal],F=fh(),s=V.s;layout();g.save();const cm=V.cam||{x:.5,y:.5,z:1};V.cz=lerp(V.cz||1,cm.z+(V.punch||0),V.punch?.5:.07);V.cx=lerp(V.cx??.5,cm.x,.07);V.cy=lerp(V.cy??.5,cm.y,.07);V.punch=(V.punch||0)*.8;if(V.punch<.004)V.punch=0;g.beginPath();g.rect(0,0,W,F);g.clip();g.translate(W/2,F/2);g.scale(V.cz,V.cz);g.translate(-V.cx*W,-V.cy*F);if(V.shake>0)g.translate(Math.sin(T0*80)*V.shake,Math.cos(T0*63)*V.shake*.5);
  if(window.GL3){g.save();g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);g.restore();GL3.battle(id,F);}else{sky(p,F);const r=rng(id.length*7+2);if(id!=='sea')glow(g,W*.62,F*.2,F*.5,id==='snow'?'#ffffff':'#ffe9b8',.5);
  for(let k=0;k<3;k++){g.globalAlpha=.3+k*.2;g.fillStyle=k<2?p.edge:p.side;const y0=F*(.42+k*.06);g.beginPath();g.moveTo(0,F);const a=r()*9;for(let x=0;x<=W+16;x+=16)g.lineTo(x,y0-Math.sin(x*.006*(k+1)+a+T0*.02*(k+1))*F*.05-Math.sin(x*.017+a)*F*.025);g.lineTo(W,F);g.fill();}g.globalAlpha=1;
  rays(id,p,F);
  const pl=PROPS[MAP[id].pal].filter(k=>k!=='lamp');for(let i=0;i<9;i++)prop(g,pl[Math.floor(r()*pl.length)],W*(i+.3+r()*.5)/9,F*(.47+r()*.05),s*(1.05+r()*.5),T0,i);haze(p,F);
  let q=g.createLinearGradient(0,F*.46,0,F);q.addColorStop(0,p.top);q.addColorStop(1,p.edge);g.fillStyle=q;g.beginPath();g.moveTo(0,F*.5);g.quadraticCurveTo(W/2,F*.44,W,F*.5);g.lineTo(W,F+20);g.lineTo(0,F+20);g.fill();for(let i=0;i<34;i++){const y=F*(.52+r()*.46);el(g,r()*W,y,(8+r()*26)*s,2.4*s,p.top2+'88');}
  g.save();g.beginPath();g.moveTo(0,F*.5);g.quadraticCurveTo(W/2,F*.44,W,F*.5);g.lineTo(W,F+20);g.lineTo(0,F+20);g.clip();g.translate(0,F*.46);g.scale(1.6,.62);g.globalAlpha=.55;g.fillStyle=pats.rock=pats.rock||g.createPattern(tex('rock'),'repeat');g.fillRect(0,0,W,F*1.3);g.globalAlpha=1;g.restore();q=g.createLinearGradient(0,0,0,F);q.addColorStop(0,`rgba(${p.dark},.3)`);q.addColorStop(.6,`rgba(${p.dark},.05)`);q.addColorStop(1,`rgba(${p.dark},.4)`);g.fillStyle=q;g.fillRect(-20,-20,W+40,F+40);}drift(id,0,0,F,26);
  for(const u of B.all){u.lx=lerp(u.lx||0,u.lunge?(u.side?1:-1)*(u.id==='haru'||u.side?W*.13:18*s):0,.16);if(u.act>0)u.act-=1/60;u.mv=Math.abs(u.lx-(u.px0||0))>1;u.px0=u.lx;u.ox=u.lx+(u.hurt>0?Math.sin(T0*70)*6:0);if(u.hurt>0)u.hurt-=1/60;u.al=u.hp>0?1:u.side?Math.max(0,(u.al??1)-.03):1;}
  for(const u of[...B.all].sort((a,b)=>a.py-b.py)){const[x,y]=pos(u);if(u.al<=0)continue;g.globalAlpha=u.al;
    if(V.cur===u&&u.hp>0){g.strokeStyle='#ffcf7e';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,30*s*(u.side&&u.f.boss?2:1),10*s,0,0,TAU);g.stroke();}
    if(u.side){const fs=s*(u.f.boss?clamp(F/330,.8,1.12):1.12);foeArt(g,u.id,x,y,fs,T0,{broken:u.broken,low:u.hp<u.mhp*.5});if(u.hurt>0)glow(g,...mid(u),60*s,'#ffffff',.7);if(u.charge)glow(g,...mid(u),120*s,'#ff7a7a',.55+Math.sin(T0*9)*.25);
      if(u.hp>0){const w=(u.f.boss?150:74)*clamp(s,.8,1.2),bx=x-w/2,by=y+11;g.fillStyle='#000a';g.fillRect(bx-1,by-1,w+2,8);g.fillStyle='#f0a06a';g.fillRect(bx,by,w*u.hp/u.mhp,6);g.font='700 13px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000c';const kn=B.known[u.id]||{},lab=`방패 ${u.broken?'깨짐':u.sh}`;const ic=u.weak.map(e=>kn[e]?EL[e][0]:'?').join(' ');g.strokeText(lab+' · 약점 '+ic,x,by+21);g.fillStyle=u.broken?'#ffe27a':'#fff';g.fillText(lab+' · 약점 '+ic,x,by+21);}
    }else if(!(window.GL3&&GL3.foot(u,x,y,s*1.42,{yaw:-1.05,move:u.mv&&u.hp>0,act:u.hp&&u.act>0?1:0,guard:u.hp&&u.guard?1:0,hurt:u.hp&&u.hurt>0?1:0,down:u.hp?0:1})))person(g,x,y,s*1.42,u.id,T0+u.px,{dir:-1,move:u.mv&&u.hp>0,pose:u.hp&&u.act>0?'act':u.guard?'guard':'',lean:u.hp?(u.hurt>0?-.14:0):-1.35,close:!u.hp});
    if(V.sel===u){const m=mid(u);pg(g,'#ffe27a',m[0]-10,m[1]-(u.side&&u.f.boss?84:58)*s,m[0]+10,m[1]-(u.side&&u.f.boss?84:58)*s,m[0],m[1]-(u.side&&u.f.boss?70:44)*s);}g.globalAlpha=1;}
  FX2.draw(g,s);drawParts(1);
  if(V.ring){const k=(performance.now()-V.ring.at)/V.ring.dur,[x,y]=mid(V.ring.t),R=(30+Math.max(-.25,1-k)*92)*s,on=Math.abs(k-1)<.11;g.lineWidth=5;g.strokeStyle='#fff8';g.beginPath();g.arc(x,y,30*s,0,TAU);g.stroke();g.strokeStyle=on?'#fff':V.ring.k==='defend'?'#8fc8ff':'#ffcf7e';g.lineWidth=on?8:5;g.beginPath();g.arc(x,y,Math.max(4,R),0,TAU);g.stroke();}
  g.textAlign='center';for(const n of V.nums){n.l-=1/60;n.y-=.7;g.globalAlpha=clamp(n.l*2.5,0,1);g.font=`800 ${n.s*clamp(s,.85,1.25)}px sans-serif`;g.lineWidth=5;g.strokeStyle='#1a1030';g.strokeText(n.t,n.x,n.y);g.fillStyle=n.c;g.fillText(n.t,n.x,n.y);}V.nums=V.nums.filter(n=>n.l>0);g.globalAlpha=1;g.restore();{const q=g.createRadialGradient(W/2,F*.5,Math.min(W,F)*.35,W/2,F*.5,Math.max(W,F)*.72);q.addColorStop(0,'rgba(5,3,18,0)');q.addColorStop(1,'rgba(5,3,18,.62)');g.fillStyle=q;g.fillRect(0,0,W,F);}if(V.intro){const k=clamp((T0-V.intro)*3,0,1);g.fillStyle='#04030c';g.fillRect(0,0,W,F*.11*k);g.fillRect(0,F-F*.11*k,W,F*.11*k);return;}
  // 차례
  const cs=W<620?20:23;V.ord.slice(0,7).forEach((u,i)=>{const x=20+cs+i*(cs*2+6),y=36;if(x>W-20)return;g.save();g.beginPath();g.arc(x,y,cs,0,TAU);g.fillStyle=u.side?'#4c2f5c':'#2f4f7c';g.fill();g.clip();if(u.side)foeArt(g,u.id,x,y+cs*(u.f.boss?.95:.9),(u.f.boss?.26:.5)*cs/20,1);else g.drawImage(faceIcon(u.id),x-cs,y-cs,cs*2,cs*2);g.restore();g.lineWidth=i?1.5:3;g.strokeStyle=i?'#fff6':'#ffcf7e';g.beginPath();g.arc(x,y,cs,0,TAU);g.stroke();});g.textAlign='left';
  if(V.flash>0){g.fillStyle=`rgba(255,248,220,${V.flash*.6})`;g.fillRect(0,0,W,F);V.flash-=.03;}V.shake*=.86;if(V.shake<.3)V.shake=0;
}
// 깊이감: 먼 풍경, 안개, 빛줄기
function far(id,p,ox,oy){for(let k=0;k<2;k++){const f=.05+k*.09,r=rng(k*17+id.length);for(let i=0;i<7;i++){const w=130+r()*210,x=((r()*W*1.8-ox*f)%(W+500)+W+500)%(W+500)-250,y=H*(.12+r()*.95)-(oy*f)%240,q=w*.2;g.globalAlpha=.32+k*.16;g.fillStyle=lg(g,0,y-q*.4,0,y+w*.55,mix(p.top,p.bg[1],.5),mix(p.side,p.bg[0],.4));g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.2,y-q,x,y-q*.7);g.quadraticCurveTo(x+w*.3,y-q,x+w/2,y);g.quadraticCurveTo(x+w*.24,y+q*1.2,x+w*.05,y+w*.5);g.quadraticCurveTo(x-w*.2,y+q*1.4,x-w/2,y);g.fill();}}g.globalAlpha=1;}
const FOG={town:'#8fa6d8',sea:'#3f8fa8',clock:'#c08a4a',snow:'#eef2fb',moon:'#b79cf0'};
function fog(id,ox,oy){for(let i=0;i<6;i++){const r=rng(i*13+5),w=W*(.5+r()*.5),x=((r()*W*1.6+T0*(7+r()*10)-ox*1.15)%(W+w*2)+W+w*2)%(W+w*2)-w,y=((r()*H*1.4-oy*1.1)%(H*1.3)+H*1.3)%(H*1.3)-H*.1;soft(g,x,y,w*.6,H*.13,FOG[id]||FOG.town,.13);}}
function rays(id,p,F){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const a=.05+Math.sin(T0*.35+i*1.7)*.025,x=W*(.36+i*.15);g.globalAlpha=Math.max(0,a);g.fillStyle=lg(g,0,0,0,F*.8,p.glow,p.glow+'00');g.beginPath();g.moveTo(x,-20);g.lineTo(x+W*.05,-20);g.lineTo(x-W*.12+W*.1,F*.8);g.lineTo(x-W*.24,F*.8);g.fill();}g.restore();}
function haze(p,F){const c=FOG[M.pal]||'#8f86c8';for(let i=0;i<4;i++)soft(g,W*(.1+i*.28)+Math.sin(T0*.2+i)*40,F*.5,W*.3,F*.07,c,.3);}
function drawTitle(){if(window.GL3)return GL3.title();const p=PAL.town;sky({bg:['#0c1238','#544b8d']});drift('moon',T0*20,0);const s=Math.min(W,H)/560;foeArt(g,'luna',W*(W>700?.7:.5),H*.52,s*1.25,T0);for(let k=0;k<3;k++){g.fillStyle=['#39407a','#283064','#151c44'][k];g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,H*(.66+k*.09)-Math.sin(x*.005+k*2)*30-Math.sin(x*.013+k)*12);g.lineTo(W,H);g.fill();}const y=x=>H*.84-Math.sin(x*.005+4)*30-Math.sin(x*.013+2)*12,b=W>700?W*.64:W*.56;[['haru',0],['para',-62*s],['teo',62*s]].forEach(([i,d])=>person(g,b+d,y(b+d)+5-(W>700?0:H*.16),s*1.75,i,T0+d,{dir:1}));}
let last=0;function frame(ts){let dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(V&&V.stop>0){V.stop-=dt;dt=0;}T0+=dt;FX2.step(dt);for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;}parts=parts.filter(p=>p.l>0);g.setTransform(DPR,0,0,DPR,0,0);try{update(dt);if(B&&V)drawBattle();else if(M)drawMap();else drawTitle();}catch(e){console.error(e);}requestAnimationFrame(frame);}
// ── 입력 ──
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(document.activeElement!==document.body)document.activeElement.blur();if(V&&V.tap)return V.tap();if(mode==='battle'&&V&&V.pick){const t=B.live(1).find(u=>{const m=mid(u),r=(u.f.boss?100:46)*V.s;return Math.hypot(m[0]-e.clientX,m[1]-e.clientY)<r;});if(t&&V.sel===t)V.pick(t);else if(t)V.sel=t;return;}if(mode==='map'){joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};}});
addEventListener('pointermove',e=>{if(joy&&joy.id===e.pointerId){joy.x=e.clientX;joy.y=e.clientY;}});const up=e=>{if(joy&&joy.id===e.pointerId)joy=null;};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('bat').addEventListener('pointerdown',()=>{if(V&&V.tap)V.tap();});
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(V&&V.tap&&(k===' '||k==='Enter')){e.preventDefault();if(!e.repeat)V.tap();return;}if(adv&&(k===' '||k==='Enter')){e.preventDefault();if(!e.repeat)adv();return;}if(k==='Escape'){if(mres&&started)mres();else menu();return;}if(mode==='map'){keys[k]=1;if(k.startsWith('Arrow'))e.preventDefault();if((k===' '||k==='Enter')&&!e.repeat&&document.activeElement!==$('mbtn')){e.preventDefault();interact(near);}}});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=0;});addEventListener('blur',()=>{keys={};joy=null;});document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});
$('act').onclick=()=>{$('act').blur();interact(near);};$('mbtn').onclick=()=>{$('mbtn').blur();menu();};
async function begin(s){audio();started=true;await fade(true);$('title').hidden=true;setG(s||{});if(!s)restAll();[P.x,P.y]=[G.x,G.y];build(G.map);if(!walk(P.x,P.y))[P.x,P.y]=MAP[G.map].start;cam.x=P.x;cam.y=P.y;$('hud').hidden=false;mode=s?'map':'wait';goal();if(s)title(MAP[G.map].n);await fade(false);if(!s){mode='map';await say(T.intro);tip('화면을 끌거나 방향키로 움직입니다',4000);save();}}
$('cont').onclick=()=>begin(loadG());$('new').onclick=async()=>{audio();const s=loadG();if(s&&!$('new').dataset.ok){$('new').dataset.ok=1;$('new').textContent='저장을 지우고 새로 시작';return;}let d=null;await modal(`<h2>어떤 밤을 보낼까요?</h2>${it('이야기','전투는 가볍게, 이야기를 중심으로','<button data-d="0">고르기</button>')}${it('보통','약점과 박자를 익히며 나아가기','<button class="gold" data-d="1">고르기</button>')}${it('도전','한 번의 실수도 아픈 밤','<button data-d="2">고르기</button>')}<p style="margin-top:14px"><button data-x>뒤로</button></p>`,()=>$('box').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d=+b.dataset.d;mres();}));if(d!=null){try{localStorage.removeItem(KEY);}catch(e){}G.diff=d;await begin(null);G.diff=d;save();}};
$('opt').onclick=()=>modal(`<h2>설정</h2>${optHtml().replace('<h3>설정</h3>','')}<p style="margin-top:14px"><button class="gold" data-x>닫기</button></p>`,wireOpt);
{const s=loadG();if(s){$('cont').hidden=false;G.diff=s.diff;}}
requestAnimationFrame(frame);
