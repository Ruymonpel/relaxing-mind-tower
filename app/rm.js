// 판매용 앱 공통: 로그인 · 앱별 구독 결제 · AI 호출 · 기기 간 보관
(function(){
'use strict';
const BASE=new URL('./',document.currentScript.src).pathname;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=window.RM={me:null,online:false,sync:null,esc,base:BASE};
const listeners=[];
RM.onChange=f=>{listeners.push(f);if(RM.ready)f(RM.me);};
RM.user=()=>RM.me&&RM.me.user;
RM.app=(location.pathname.slice(BASE.length).split('/')[0])||'';
// 지금 열린 앱의 이용권 (앱마다 따로 구독)
RM.mine=()=>{const u=RM.user();return u&&u.apps[RM.app]||null;};
RM.isPro=()=>!!(RM.mine()&&RM.mine().pro);
RM.product=id=>RM.me&&RM.me.products.find(p=>p.id===id);
async function api(method,p,body){
  let r;try{r=await fetch('/api'+p,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});}
  catch(e){throw new Error('인터넷 연결을 확인해 주세요');}
  if(!/json/.test(r.headers.get('content-type')||''))throw Object.assign(new Error('회원 서버가 아직 연결되지 않았습니다'),{status:0});
  const d=await r.json();if(!r.ok)throw Object.assign(new Error(d.error||'오류가 났습니다'),{status:r.status});
  return d;
}
RM.api=api;
function set(me){RM.me=me;paint();listeners.forEach(f=>f(me));}
RM.refresh=async()=>{try{const me=await api('GET','/me');RM.online=true;RM.ready=true;set(me);}catch(e){RM.online=false;RM.ready=true;set(null);}};
RM.ai=async(parts,json)=>{
  if(!RM.online)throw new Error('지금은 체험 화면이라 AI를 쓸 수 없습니다');
  if(!RM.user()){RM.open();throw new Error('AI를 쓰려면 먼저 가입해 주세요 (무료)');}
  try{const d=await api('POST','/ai',{app:RM.app,parts,json:!!json});RM.mine().used++;paint();return d.text;}
  catch(e){if(e.status===402)RM.open('이번 달 횟수를 다 쓰셨어요. 구독하면 더 넉넉하게 쓸 수 있습니다.');throw e;}
};
RM.needPro=why=>{if(RM.isPro())return true;RM.open(why);return false;};

// ── 화면 ──
let box,note='',mode='signup';
const won=n=>Number(n).toLocaleString('ko-KR')+'원';
const day=t=>new Date(t).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'});
function paint(){
  document.querySelectorAll('[data-rm-account]').forEach(b=>{const u=RM.user(),x=RM.mine();b.textContent=!u?'로그인':!x?'내 계정':x.pro?'구독 중 · 내 계정':RM.app==='sleep'||RM.app==='book'?'내 계정':`무료 ${Math.max(0,x.quota-x.used)}회 남음`;b.onclick=()=>RM.open();});
  if(box&&box.open)render();
}
RM.open=(msg='')=>{
  note=msg;
  if(!box){box=document.createElement('dialog');box.className='rm-dlg';box.setAttribute('aria-label','내 계정');document.body.append(box);box.addEventListener('click',e=>{if(e.target===box)box.close();});box.addEventListener('submit',submit);box.addEventListener('click',click);}
  render();if(!box.open)box.showModal();
};
function render(){
  const m=RM.me,u=RM.user();let h=`<button class="rm-x" data-a="close" aria-label="닫기">✕</button>`+(note?`<p class="rm-note">${esc(note)}</p>`:'');
  const BEN={studio:['AI로 이야기와 컷 프롬프트 만들기 월 '+(m?m.proAi:300)+'회','폰과 컴퓨터에서 이어 쓰는 보관함'],tower:['AI 직원 초안 월 '+(m?m.proAi:300)+'회','유튜브 구독자·조회수 자동 불러오기','폰과 컴퓨터에서 이어 쓰는 보관함'],book:['책방의 모든 책 끝까지 읽기','대표 블로그 글로 엮은 책','폰과 컴퓨터에서 이어 읽는 책갈피'],sleep:['잠 소리 6가지 전체','수면 계획 달력으로 내보내기','폰과 컴퓨터에서 이어 쓰는 보관함']};
  const card=p=>{const x=u.apps[p.id],s=x.sub;
    if(!s)return `<div class="rm-card"><b>${esc(p.name)} 월 ${won(p.price)}</b><ul class="rm-list">${BEN[p.id].map(t=>`<li>${t}</li>`).join('')}</ul>`+(m.payReady?`<label class="rm-ck"><input id="rm-agree-${p.id}" type="checkbox"><span>지금 ${won(p.price)}이 결제되고, 해지 전까지 매달 같은 금액이 자동 결제되는 데 동의합니다</span></label><button class="rm-btn" data-a="buy" data-p="${p.id}">카드 등록하고 구독하기</button>${m.testMode?'<p class="rm-small">시험 모드: 실제 돈은 나가지 않습니다</p>':''}`:'<p class="rm-small">결제는 준비 중입니다</p>')+`</div>`;
    if(s.status==='pending')return `<div class="rm-card"><b>${esc(p.name)}</b><br>결제 결과를 확인하고 있습니다. 10분쯤 뒤 다시 열어 주세요. 다시 결제하지 않으셔도 됩니다.</div>`;
    return `<div class="rm-card"><b>${esc(p.name)} 구독 중</b><br>${s.status==='past_due'?'자동 결제가 실패해 하루 간격으로 다시 시도하고 있습니다. 카드를 확인해 주세요.':s.cancelAtEnd?`해지 예약됨. ${day(s.periodEnd)}까지 이용할 수 있습니다.`:`다음 결제일 ${day(s.periodEnd)} · ${won(s.price)}`}<br><span class="rm-small">${esc(s.card)}</span><br>${s.cancelAtEnd?`<button class="rm-btn sub" data-a="resume" data-p="${p.id}">해지 취소</button>`:`<button class="rm-btn sub" data-a="cancel" data-p="${p.id}">구독 해지</button>`}</div>`;};
  if(!RM.online)h+=`<h2>체험 화면입니다</h2><p>회원가입, AI, 결제는 정식 서버를 연결하면 열립니다. 지금은 기기에 저장되는 기능만 쓸 수 있습니다.</p>`;
  else if(!u)h+=`<h2>${mode==='signup'?'무료로 시작하기':'로그인'}</h2><form data-f="${mode}"><label>이메일<input name="email" type="email" autocomplete="email" required></label><label>비밀번호 (8자 이상)<input name="password" type="password" minlength="8" autocomplete="${mode==='signup'?'new-password':'current-password'}" required></label>${mode==='signup'?`<label class="rm-ck"><input name="agree" type="checkbox" required><span><a href="${BASE}terms.html" target="_blank">이용약관</a>과 <a href="${BASE}privacy.html" target="_blank">개인정보 처리방침</a>에 동의하며, 만 14세 이상입니다</span></label>`:''}<button class="rm-btn">${mode==='signup'?'가입하기':'로그인'}</button></form><button class="rm-link" data-a="swap">${mode==='signup'?'이미 계정이 있어요':'처음이에요, 가입할래요'}</button>`;
  else{
    const x=RM.mine(),list=x?m.products.filter(p=>p.id===RM.app):m.products;
    h+=`<h2>${x?(x.pro?'구독 중':'무료 이용 중'):'내 구독'}</h2><p>${esc(u.email)}${x&&RM.app!=='sleep'?`<br>이번 달 AI ${x.used} / ${x.quota}회`:''}${x?'':'<br>필요한 앱만 골라 따로 구독합니다.'}</p>`+list.map(card).join('');
    if(RM.sync)h+=`<div class="rm-card"><b>기기 간 이어 쓰기</b><p class="rm-small">이 기기의 내용을 보관함에 올리고, 다른 기기에서 내려받으세요.</p><div class="rm-row"><button class="rm-btn sub" data-a="up">보관함에 올리기</button><button class="rm-btn sub" data-a="down">내려받기</button></div></div>`;
    h+=`<div class="rm-row"><button class="rm-link" data-a="hist">결제 내역</button><button class="rm-link" data-a="logout">로그아웃</button><button class="rm-link" data-a="del">회원 탈퇴</button></div>`;
  }
  box.innerHTML=h+'<p class="rm-msg" role="status"></p>';
}
const say=t=>{const e=box.querySelector('.rm-msg');if(e)e.textContent=t;};
async function submit(e){
  e.preventDefault();const f=e.target,kind=f.dataset.f,b=f.querySelector('.rm-btn');b.disabled=true;
  try{
    if(kind==='del'){set(await api('POST','/delete-account',{password:f.password.value}));say('탈퇴했습니다');}
    else{note='';set(await api('POST','/'+kind,{email:f.email.value,password:f.password.value,agree:!!(f.agree&&f.agree.checked)}));}
  }catch(x){say(x.message);b.disabled=false;}
}
function loadToss(){return new Promise((ok,no)=>{if(window.TossPayments)return ok();const s=document.createElement('script');s.src='https://js.tosspayments.com/v2/standard';s.onload=ok;s.onerror=()=>no(new Error('결제창을 불러오지 못했습니다'));document.head.append(s);});}
async function click(e){
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='close')return box.close();
  if(a==='swap'){mode=mode==='signup'?'login':'signup';return render();}
  if(a==='del'){box.innerHTML=`<button class="rm-x" data-a="close" aria-label="닫기">✕</button><h2>회원 탈퇴</h2><p>보관함과 모든 앱 구독이 바로 삭제되며 되돌릴 수 없습니다. 결제 기록은 법에서 정한 기간 동안만 보관합니다.</p><form data-f="del"><label>비밀번호<input name="password" type="password" autocomplete="current-password" required></label><button class="rm-btn">탈퇴하기</button></form><p class="rm-msg" role="status"></p>`;return;}
  if(a==='cancel'&&!confirm('구독을 해지할까요? 이미 결제한 기간까지는 계속 쓸 수 있습니다.'))return;
  if(a==='down'&&!confirm('이 기기의 내용이 보관함 내용으로 바뀝니다. 계속할까요?'))return;
  if(a==='buy'&&!box.querySelector('#rm-agree-'+b.dataset.p).checked)return say('자동 결제 동의에 체크해 주세요');
  b.disabled=true;
  try{
    if(a==='buy'){
      const s=await api('POST','/billing/start',{app:b.dataset.p});await loadToss();
      await window.TossPayments(s.clientKey).payment({customerKey:s.customerKey}).requestBillingAuth({method:'CARD',successUrl:s.successUrl,failUrl:s.failUrl,customerEmail:s.email});
    }
    if(a==='cancel'||a==='resume')set(await api('POST','/billing/'+a,{app:b.dataset.p}));
    if(a==='logout'){mode='login';set(await api('POST','/logout',{}));}
    if(a==='up'){await api('POST','/data/'+RM.sync.app,{data:RM.sync.get()});say('보관함에 올렸습니다');}
    if(a==='down'){const d=await api('GET','/data/'+RM.sync.app);if(!d.data)say('보관함이 비어 있습니다');else{RM.sync.set(d.data);say('내려받았습니다');}}
    if(a==='hist'){const d=await api('GET','/billing/history');say(d.list.length?d.list.map(p=>`${day(p.created)} ${(RM.product(p.app)||{name:''}).name} ${won(p.amount)} ${{paid:'완료',failed:'실패',pending:'확인 중'}[p.status]}`).join(' / '):'결제 내역이 없습니다');}
  }catch(x){say(x.code==='USER_CANCEL'?'결제를 취소했습니다':x.message);}
  if(b.isConnected)b.disabled=false;
}
// 토스 카드 등록 창에서 돌아왔을 때
async function handleReturn(){
  const q=new URLSearchParams(location.search),k=q.get('billing');if(!k)return;
  history.replaceState(null,'',location.pathname);
  if(k==='fail')return RM.open('카드 등록이 끝나지 않았습니다. '+(q.get('message')||''));
  RM.open('결제를 확인하고 있습니다…');
  try{const d=await api('POST','/billing/confirm',{authKey:q.get('authKey'),customerKey:q.get('customerKey')});note=d.pending?'결제 결과를 확인하고 있습니다':'구독이 시작됐습니다. 고맙습니다!';set(d);}
  catch(e){await RM.refresh();RM.open(e.message);}
}
document.addEventListener('DOMContentLoaded',async()=>{paint();await RM.refresh();if(RM.online)handleReturn();});
})();
