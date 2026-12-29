// 난이도 자동 시험: node app/rpg/sim.js — 자동 플레이어가 처음부터 끝까지 진행
const D=require('./data.js'),{Battle,heroStats,skills,addExp}=require('./battle.js');
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// 실력: good 약점을 찾고 타이밍도 잘 맞춤 / mid 보통 / poor 기본 공격 위주
function bot(kind,r){const pf={good:.65,mid:.3,poor:.08}[kind];return{timing:()=>r()<pf?'perfect':r()<.45?'good':'ok',choose(b,u){
  const F=b.live(1),H=b.live(0),low=H.filter(h=>h.hp<h.mhp*.42).sort((a,c)=>a.hp/a.mhp-c.hp/c.mhp),dead=b.heroes.find(h=>h.hp<=0),sk=skills(u.hero).filter(s=>D.SK[s].mp<=u.mp);
  if(b.res>=100&&b.heroes.length===3)return{k:'unite'};
  if(dead){if(sk.includes('wake'))return{k:'skill',id:'wake',to:dead};if(b.items.bell>0)return{k:'item',id:'bell',to:dead};}
  if(low.length>1&&sk.includes('ripple'))return{k:'skill',id:'ripple'};
  if(low.length){if(sk.includes('ripple')&&low[0].hp<low[0].mhp*.35)return{k:'skill',id:'ripple'};if(sk.includes('warm'))return{k:'skill',id:'warm',to:low[0]};if(b.items.milk>0)return{k:'item',id:'milk',to:low[0]};}
  if(b.mem.length&&F[0].f.boss&&u.id==='haru'&&r()<.5)return{k:'memory',to:F[0]};
  if(kind!=='poor'&&F.some(f=>f.charge&&f.sh>2)&&r()<.6)return{k:'guard'};
  if(u.mp<6&&b.boss&&b.items.candy>0)return{k:'item',id:'candy',to:u};
  if(kind==='poor'&&r()<.6)return{k:'attack',to:F[0]};
  let best={k:'attack',to:F[0]},bv=-1;for(const s of['',...sk]){const q=s?D.SK[s]:{el:u.el,pow:1,t:'one',k:'atk'};if(q.k!=='atk')continue;for(const t of F){const kn=b.known[t.id]?.[q.el],w=kind==='good'?t.weak.includes(q.el):kn===1;let v=q.pow*(q.hits||1)*(w?1.3+(t.broken?0:.35*(q.hits||1)):1)*(q.t==='all'?Math.min(F.length,2.4):1)-(q.mp||0)*.035+(t.hp/t.mhp<.5?.15:0)+r()*.15;if(v>bv){bv=v;best=s?{k:'skill',id:s,to:t}:{k:'attack',to:t};}}}return best;}};}
async function play(kind,seed,diff=1){
  const r=rng(seed),party=[{id:'haru',lv:1,wp:0}],items={milk:3,candy:1,bell:0},known={},log=[];let dust=0,turns=0,deaths=0;
  const rest=()=>party.forEach(h=>{const s=heroStats(h);h.hp=s.mhp;h.mp=s.mmp;});rest();
  const shop=w=>{party.forEach(h=>{if((h.wp||0)<w&&dust>=D.WCOST[w]){dust-=D.WCOST[w];h.wp=w;}});while(items.milk<5&&dust>=25){dust-=25;items.milk++;}while(items.candy<3&&dust>=35){dust-=35;items.candy++;}while(items.bell<1&&dust>=60){dust-=60;items.bell++;}};
  let di=0;for(const m of['sea','clock','snow','moon']){let n=0,bl=0,bt=0,tries=0;
    for(const p of D.PUT[m]){if(p[0]==='join'){const h={id:p[4],lv:Math.max(...party.map(x=>x.lv)),wp:party[0].wp};party.push(h);const s=heroStats(h);h.hp=s.mhp;h.mp=s.mmp;}
      if(p[0]==='save')rest();if(p[0]==='chest'){if(p[4][0]==='#'){const c=party.find(h=>!h.charm);if(c)c.charm=p[4].slice(1);}else items[p[4]]+=p[5];}
      if(p[0]==='foe'||p[0]==='boss'){const foes=p[0]==='boss'?[p[4]]:p[4];for(;;){const ui=bot(kind,r);let t=0;const keep={...items};const ch=ui.choose;ui.choose=(b,u)=>{t++;if(t>400)throw Error('끝나지 않는 전투');return ch(b,u);};
        const b=new Battle({party,foes,items,known,diff,rand:r,ui,memories:p[0]==='boss'?D.MEM[m]:[]});const res=await b.run();turns+=t;n++;
        if(res==='win'){b.commit(1);const w=b.reward();dust+=w.dust;party.forEach(h=>addExp(h,w.exp));if(p[0]==='boss')bt=t;break;}
        deaths++;p[0]==='boss'&&bl++;Object.assign(items,keep);rest();if(++tries>12)return{fail:m+' '+foes,log};}}}
    di++;log.push(`${m} 레벨${party[0].lv} 보스${bt}턴 패배${bl} 가루${dust}`);shop(Math.min(3,di));rest();}
  return{log,turns,deaths};
}
(async()=>{for(const[k,d]of[['good',1],['mid',1],['poor',1],['poor',0],['good',2]]){const R=[];for(let s=1;s<=30;s++)R.push(await play(k,s*77,d));const ok=R.filter(x=>!x.fail);console.log(`${k}/난이도${d}: 완주 ${ok.length}/30, 평균 패배 ${(ok.reduce((a,x)=>a+x.deaths,0)/ok.length).toFixed(1)}, 평균 행동 ${Math.round(ok.reduce((a,x)=>a+x.turns,0)/ok.length)}회`);console.log('   ',(ok[0]||R[0]).log.join(' | '),R.filter(x=>x.fail).slice(0,2).map(x=>x.fail).join());}})();
