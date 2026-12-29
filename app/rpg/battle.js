// 꿈지기 — 전투 규칙 (화면과 분리되어 자동 시험이 가능)
(function(root){
const D=typeof module!=='undefined'?require('./data.js'):{EL,SK,HERO,ITEM,CHARM,MV,FOE};
const need=l=>Math.round(14+l*l*7.5+l*8);
function heroStats(h){
  const b=D.HERO[h.id],v=b.base.map((x,i)=>x+b.up[i]*(h.lv-1)),c=h.charm;
  let[mhp,mmp,atk,mag,def,spd]=v;const w=1+.12*(h.wp||0);atk*=w;mag*=w;
  if(c==='shell')mhp*=1.2;if(c==='button')def*=1.2;if(c==='feather')spd*=1.15;if(c==='ember'){atk*=1.15;mag*=1.15;}
  return{mhp:Math.round(mhp),mmp:Math.round(mmp),atk,mag,def,spd};
}
function skills(h){const l=D.HERO[h.id].learn;return Object.keys(l).filter(k=>+k<=h.lv).flatMap(k=>l[k]);}
const DIFF=[{n:'이야기',foe:.65,hp:.8},{n:'보통',foe:1,hp:1},{n:'도전',foe:1.25,hp:1.2}];
class Battle{
  constructor({party,foes,items,diff=1,scale=1,known={},memories=[],rand=Math.random,ui}){
    this.r=rand;this.ui=ui;this.items=items;this.known=known;this.mem=[...memories];this.res=0;this.now=0;this.fled=false;const q=DIFF[diff];
    this.heroes=party.map(h=>{const s=heroStats(h);return{hero:h,id:h.id,n:D.HERO[h.id].n,side:0,...s,hp:Math.min(h.hp??s.mhp,s.mhp),mp:Math.min(h.mp??s.mmp,s.mmp),el:D.HERO[h.id].el,charm:h.charm,b:{}};});
    this.heroes.forEach(h=>{if(h.hp<1)h.hp=1;});
    const cnt={};this.foes=foes.map((id,i)=>{const f=D.FOE[id],[hp,atk,def,spd,sh]=f.s,m=Math.round(hp*q.hp*scale);cnt[id]=(cnt[id]||0)+1;
      return{f,id,i,n:f.n+(foes.filter(x=>x===id).length>1?' '+'가나다'[cnt[id]-1]:''),side:1,mhp:m,hp:m,atk:atk*q.foe*(1+(scale-1)*.55),def:def*(1+(scale-1)*.4),spd,sh,msh:sh,weak:f.weak,b:{},turn:0};});
    this.all=[...this.heroes,...this.foes];this.all.forEach(u=>u.next=100/u.spd*(.55+this.r()*.4));this.boss=this.foes.some(f=>f.f.boss);
  }
  live(s){return(s?this.foes:this.heroes).filter(u=>u.hp>0);}
  order(n=7){const a=this.all.filter(u=>u.hp>0).map(u=>({u,t:u.next})),o=[];while(o.length<n&&a.length){a.sort((x,y)=>x.t-y.t);o.push(a[0].u);a[0].t+=100/a[0].u.spd;}return o;}
  async run(){
    await this.ui.start?.(this);
    for(;;){
      if(!this.live(1).length)return'win';if(!this.live(0).length)return'lose';if(this.fled)return'flee';
      const u=this.all.filter(x=>x.hp>0).sort((a,b)=>a.next-b.next)[0];this.now=u.next;u.next+=100/u.spd;
      u.guard=false;for(const k in u.b)if(--u.b[k]<0)delete u.b[k];
      await this.ui.order?.(this,u);
      if(u.side)await this.foeTurn(u);else{if(u.charm==='ink')u.mp=Math.min(u.mmp,u.mp+2);await this.heroTurn(u);}
    }
  }
  async heroTurn(u){
    const a=await this.ui.choose(this,u);
    if(a.k==='guard'){u.guard=true;u.mp=Math.min(u.mmp,u.mp+Math.ceil(u.mmp*.14));await this.ui.msg?.(`${u.n}, 숨을 고르며 막을 준비를 한다`);return;}
    if(a.k==='flee'){if(!this.boss&&this.r()<.75){this.fled=true;await this.ui.msg?.('무사히 빠져나왔다');}else await this.ui.msg?.('빠져나가지 못했다');return;}
    if(a.k==='item'){this.items[a.id]--;const t=a.to;await this.ui.msg?.(`${u.n}, ${D.ITEM[a.id].n}`);
      if(a.id==='milk')await this.heal(t,t.mhp*.6);if(a.id==='candy'){t.mp=Math.min(t.mmp,t.mp+Math.round(t.mmp*.6));await this.ui.dmg?.(t,0,{text:'기력 회복'});}if(a.id==='bell'){t.hp=Math.round(t.mhp*.5);t.next=this.now+100/t.spd;await this.ui.dmg?.(t,t.hp,{heal:1});}return;}
    if(a.k==='memory'){const m=this.mem.shift(),t=a.to;await this.ui.memory?.(m);this.heroes.forEach(h=>{if(h.hp>0)h.mp=Math.min(h.mmp,h.mp+Math.round(h.mmp*.3));});await this.hurt(t,Math.round(t.mhp*.07),{});if(t.hp>0&&!t.broken)await this.chip(t,2);return;}
    if(a.k==='unite'){this.res=0;await this.ui.msg?.('세 사람의 빛이 하나로, 「달맞이」');await this.ui.cast?.('unite',u,this.live(1));for(const t of this.live(1))await this.strike(u,t,{el:'star',pow:2.5,n:'달맞이'},'perfect',(u.atk+u.mag)/2,2);for(const h of this.live(0))await this.heal(h,h.mhp*.3);return;}
    const s=a.k==='attack'?{id:'attack',n:'공격',el:u.el,pow:1,t:'one',k:'atk',mag:u.mag>u.atk}:{id:a.id,...D.SK[a.id]};
    if(a.k==='skill')u.mp-=s.mp;else u.mp=Math.min(u.mmp,u.mp+1);
    if(s.k!=='atk'){
      await this.ui.msg?.(`${u.n}, 「${s.n}」`);const g=await this.time('help',u),m=g==='perfect'?1.25:1;await this.ui.cast?.(s.id,u,s.t==='allies'?this.live(0):[a.to]);
      if(s.k==='heal')for(const t of s.t==='ally'?[a.to]:this.live(0))await this.heal(t,(18+u.mag*s.pow)*m);
      if(s.k==='shield'){for(const t of this.live(0)){t.b.def=3;await this.ui.dmg?.(t,0,{text:'방어 상승'});}}
      if(s.k==='haste'){for(const t of this.live(0)){t.b.atk=3;if(t!==u)t.next=Math.max(this.now,t.next-60/t.spd);await this.ui.dmg?.(t,0,{text:'태엽!'});}}
      if(s.k==='revive'){a.to.hp=Math.round(a.to.mhp*s.pow*m);a.to.next=this.now+80/a.to.spd;await this.ui.dmg?.(a.to,a.to.hp,{heal:1});}
      return;
    }
    const ts=s.t==='all'?this.live(1):[a.to];await this.ui.msg?.(s.n==='공격'?`${u.n}의 공격`:`${u.n}, 「${s.n}」`);
    const g=await this.time('attack',ts[0],u);if(g==='perfect')this.gain(6);
    for(let h=0;h<(s.hits||1);h++){await this.ui.cast?.(s.id,u,ts.filter(t=>t.hp>0),h);for(const t of ts)if(t.hp>0){await this.strike(u,t,s,g,s.mag?u.mag:u.atk);if(s.delay&&t.hp>0){t.next+=100/t.spd*s.delay*(t.f.boss?.5:1);}}}
  }
  async time(kind,t,by){return await this.ui.timing?.(kind,t,by)||'ok';}
  gain(n){this.res=Math.min(100,this.res+n);}
  async strike(u,t,s,g,pw,chip=1){
    const w=t.weak.includes(s.el);let d=s.pow*pw*pw/(pw+t.def)*(.95+this.r()*.1);
    if(w)d*=u.charm==='moon'?1.55:1.3;if(t.broken)d*=1.6;if(u.b.atk)d*=1.25;d*=g==='perfect'?1.35:g==='good'?1.12:1;
    (this.known[t.id]=this.known[t.id]||{})[s.el]=w?1:0;
    await this.hurt(t,Math.max(1,Math.round(d)),{weak:w,el:s.el,perfect:g==='perfect'});
    if(w&&t.hp>0&&!t.broken){this.gain(5);await this.chip(t,chip);}
  }
  async chip(t,n){t.sh=Math.max(0,t.sh-n);if(!t.sh){t.broken=true;t.charge=null;t.next=this.now+160/t.spd;this.gain(14);await this.ui.broke?.(t);}}
  async hurt(t,d,o){t.hp=Math.max(0,t.hp-d);await this.ui.dmg?.(t,d,o);if(!t.hp){t.b={};await this.ui.fall?.(t);}}
  async heal(t,v){v=Math.round(Math.min(v,t.mhp-t.hp));t.hp+=v;await this.ui.dmg?.(t,v,{heal:1});}
  async foeTurn(u){
    if(u.broken){u.broken=false;u.sh=u.msh;await this.ui.msg?.(`${u.n}, 다시 눈을 떴다`);}
    u.turn++;let mv;
    if(u.charge){mv=u.charge;u.charge=null;}
    else if(u.f.boss&&u.turn%(u.hp<u.mhp*.4?3:4)===0){u.charge=D.MV.big;await this.ui.msg?.(`${u.n}, 숨을 깊이 들이마신다. 방패를 깨면 막을 수 있다!`);return;}
    else{const pool=u.f.mv.filter(m=>!(m==='mend'&&u.hp>u.mhp*.6));mv=D.MV[pool[Math.floor(this.r()*pool.length)]];}
    await this.ui.msg?.(`${u.n}의 「${mv.n}」`);
    if(mv.heal){await this.heal(u,u.mhp*mv.heal);return;}
    const L=this.live(0),ts=mv.all?L:[L[Math.floor(this.r()*L.length)]],g=await this.time('defend',ts[0],u);if(g==='perfect')this.gain(5);await this.ui.cast?.('foe_'+(mv===D.MV.big?'big':mv.drain?'drain':mv.all?'wail':'hit'),u,ts);
    let sum=0;for(const t of ts){let d=mv.pow*u.atk*u.atk/(u.atk+t.def*1.15)*(.92+this.r()*.16);if(t.guard)d*=.5;if(t.b.def)d*=.68;d*=g==='perfect'?.55:g==='good'?.8:1;d=Math.max(1,Math.round(d));sum+=d;await this.hurt(t,d,{el:'dark',blocked:g==='perfect'});}
    if(mv.drain&&u.hp>0)await this.heal(u,sum*.6);
  }
  reward(){return this.foes.reduce((a,f)=>({exp:a.exp+f.f.exp,dust:a.dust+f.f.dust}),{exp:0,dust:0});}
  commit(win){for(const h of this.heroes){h.hero.hp=Math.max(win?Math.round(h.mhp*.25):1,h.hp);h.hero.mp=h.mp;}}
}
function addExp(h,n){h.exp=(h.exp||0)+n;const up=[];while(h.lv<30&&h.exp>=need(h.lv)){h.exp-=need(h.lv);const a=heroStats(h);h.lv++;const b=heroStats(h);h.hp=Math.min(b.mhp,(h.hp??a.mhp)+b.mhp-a.mhp);h.mp=Math.min(b.mmp,(h.mp??a.mmp)+b.mmp-a.mmp);up.push(...(D.HERO[h.id].learn[h.lv]||[]));h.up=(h.up||0)+1;}return up;}
root.BT={Battle,heroStats,skills,need,addExp,DIFF};
if(typeof module!=='undefined')module.exports=root.BT;
})(typeof window!=='undefined'?window:globalThis);
