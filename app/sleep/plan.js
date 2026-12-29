// 교대근무 수면 계산 (화면과 시험이 함께 씀). 시간 단위는 분, 기준은 그날 0시.
(function(root){
const DEF={D:{n:'주간',s:420,e:900},E:{n:'저녁',s:900,e:1380},N:{n:'야간',s:1380,e:1860},O:{n:'휴무'}};
const PRE=90,POST=90,GOAL=450;           // 출근 준비, 퇴근 후 정리, 목표 수면
// a: 오늘 근무, b: 내일 근무 → 오늘 근무가 끝난 뒤의 잠
function sleepAfter(a,b,T=DEF){
  const A=T[a],B=T[b],from=A.s==null?0:A.e+POST,to=B.s==null?Infinity:1440+B.s-PRE;
  let bed,wake;
  if(a==='N'){bed=from;wake=Math.min(b==='O'?bed+240:bed+GOAL,to);}      // 야간 뒤 쉬는 날이면 짧게 자고 밤잠으로 복귀
  else if(B.s!=null&&to<1380+GOAL){wake=to;bed=Math.max(from,to-GOAL);}  // 이른 출근
  else{bed=Math.max(1380,from);wake=Math.min(bed+GOAL,to);}
  const len=Math.max(0,wake-bed);
  return{bed,wake,len,clash:len===0,short:len<360&&!(a==='N'&&b==='O')};
}
function day(prev,cur,next,T=DEF){
  const main=sleepAfter(cur,next,T),r={main,nap:null,caffeine:0,tips:[]};
  if(cur==='N'&&T.N.s!=null){const e=T.N.s-PRE;r.nap={bed:e-(prev==='N'?30:90),wake:e};}
  else if(prev==='N'&&cur!=='N'){const m=sleepAfter('N',cur,T);r.recover={bed:m.bed-1440,wake:m.wake-1440};}
  r.caffeine=main.bed-(cur==='N'?360:480);
  if(cur==='N')r.tips.push('퇴근길에 졸리면 운전하지 말고 대중교통이나 짧은 쪽잠을 고르세요.','퇴근길에는 밝은 빛을 줄이고, 잘 방은 최대한 어둡게 하세요. 운전 중에는 선글라스로 시야가 어두워지지 않게 주의하세요.');
  if(cur==='D')r.tips.push('일어나자마자 밝은 빛을 쬐면 몸이 빨리 깨어납니다.');
  if(cur==='E')r.tips.push('퇴근 후 야식은 가볍게. 화면은 잠들기 한 시간 전에 끄세요.');
  if(cur==='O')r.tips.push(prev==='N'?'낮잠을 길게 자기보다 오늘 밤에 이어 자는 편이 회복에 좋습니다.':'쉬는 날에도 기상 시간을 두 시간 이상 늦추지 마세요.');
  if(main.clash)r.tips.unshift('두 근무 사이에 잘 시간이 없습니다. 근무표가 맞는지 확인해 주세요.');
  else if(main.short)r.tips.unshift('다음 근무까지 간격이 짧아 잠이 모자랍니다. 내일 20분 낮잠을 계획하세요.');
  return r;
}
const fmt=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
root.SleepPlan={DEF,day,sleepAfter,fmt};
if(typeof module!=='undefined')module.exports=root.SleepPlan;
})(typeof window!=='undefined'?window:globalThis);
