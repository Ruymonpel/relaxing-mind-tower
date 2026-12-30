// 번호 화실 — 그림 한 장을 번호 도안으로 바꾸는 계산. 화면 코드는 app.js
'use strict';
(function(G){
const lab=(r,g,b)=>{const f=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92;},R=f(r),Gg=f(g),B=f(b),h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=h((R*.4124+Gg*.3576+B*.1805)/.95047),y=h(R*.2126+Gg*.7152+B*.0722),z=h((R*.0193+Gg*.1192+B*.9505)/1.08883);return[116*y-16,500*(x-y),200*(y-z)];};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function name(r,g,b){const[L,A,B]=lab(r,g,b),C=Math.hypot(A,B),h=(Math.atan2(B,A)*180/Math.PI+360)%360;if(C<9)return L<14?'검정':L<34?'먹색':L<55?'짙은 회색':L<76?'회색':L<92?'밝은 회색':'흰색';
 let n=h<18?'자주':h<42?'빨강':h<62?(L<52?'밤색':'주황'):h<82?(L<48?'갈색':L<72?'황토':'살구'):h<102?(L<45?'카키':L<80?'겨자':'노랑'):h<128?(L<50?'올리브':'연두'):h<162?'초록':h<200?'청록':h<245?'하늘':h<285?'파랑':h<320?'보라':'분홍';if(C<20&&h>=18&&h<102)n=L<45?'흙색':L<72?'모래색':'상아색';return(L<28?'아주 짙은 ':L<44?'짙은 ':L>84?'옅은 ':L>70?'밝은 ':C<18&&!/색$/.test(n)?'흐린 ':'')+n;}
// d: RGBA, 결과: 조각 번호 지도와 조각 목록
function make(d,w,h,{k=24,min=60,on}={}){const N=w*h,P=[0,1,2].map(()=>new Float32Array(N)),say=v=>on&&on(v);
 for(let i=0;i<N;i++){const q=lab(d[i*4],d[i*4+1],d[i*4+2]);P[0][i]=q[0];P[1][i]=q[1];P[2][i]=q[2];}say(.1);
 // 가장자리는 두고 안쪽만 고르게 (양방향 흐림)
 for(let t=0;t<2;t++){const Q=P.map(p=>p.slice());for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=Q[0][i],b=Q[1][i],c=Q[2][i];let s=0,A=0,B=0,C=0;for(let v=-2;v<=2;v++){const yy=y+v;if(yy<0||yy>=h)continue;for(let u=-2;u<=2;u++){const xx=x+u;if(xx<0||xx>=w)continue;const j=yy*w+xx,e=(Q[0][j]-a)**2+(Q[1][j]-b)**2+(Q[2][j]-c)**2,z=1/(1+e/90+(e/90)**2);s+=z;A+=Q[0][j]*z;B+=Q[1][j]*z;C+=Q[2][j]*z;}}P[0][i]=A/s;P[1][i]=B/s;P[2][i]=C/s;}say(.2+t*.12);}
 // 물감 고르기 (k-평균)
 const R=rng(7),M=Math.min(9000,N),S=[];for(let i=0;i<M;i++){const j=R()*N|0;S.push([P[0][j],P[1][j],P[2][j]]);}
 const D=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,cs=[S[0]];const near=new Float64Array(M).fill(1e9);while(cs.length<k){let sum=0;const c=cs[cs.length-1];for(let i=0;i<M;i++){near[i]=Math.min(near[i],D(S[i],c));sum+=near[i];}let r=R()*sum,i=0;while(i<M-1&&(r-=near[i])>0)i++;cs.push(S[i]);}
 for(let t=0;t<14;t++){const a=cs.map(()=>[0,0,0,0]);for(const s of S){let b=0,e=1e9;for(let c=0;c<k;c++){const z=D(s,cs[c]);if(z<e){e=z;b=c;}}const q=a[b];q[0]+=s[0];q[1]+=s[1];q[2]+=s[2];q[3]++;}a.forEach((q,c)=>{if(q[3])cs[c]=[q[0]/q[3],q[1]/q[3],q[2]/q[3]];});}say(.55);
 let C=new Uint8Array(N);for(let i=0;i<N;i++){let b=0,e=1e9;for(let c=0;c<k;c++){const q=cs[c],z=(P[0][i]-q[0])**2+(P[1][i]-q[1])**2+(P[2][i]-q[2])**2;if(z<e){e=z;b=c;}}C[i]=b;}
 // 톱니 다듬기 (둘레 다수결)
 for(let t=0;t<2;t++){const O=C.slice(),n=new Uint16Array(k);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;n.fill(0);let b=O[i],m=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const c=O[i+v*w+u],q=++n[c];if(q>m||(q===m&&c===O[i])){m=q;b=c;}}C[i]=b;}}say(.65);
 const L=new Int32Array(N),st=new Int32Array(N);let reg;
 const split=()=>{L.fill(-1);reg=[];for(let s=0;s<N;s++){if(L[s]>=0)continue;const id=reg.length,c=C[s];let t=0,n=0;st[t++]=s;L[s]=id;while(t){const i=st[--t],x=i%w;n++;if(x&&L[i-1]<0&&C[i-1]===c){L[i-1]=id;st[t++]=i-1;}if(x<w-1&&L[i+1]<0&&C[i+1]===c){L[i+1]=id;st[t++]=i+1;}if(i>=w&&L[i-w]<0&&C[i-w]===c){L[i-w]=id;st[t++]=i-w;}if(i<N-w&&L[i+w]<0&&C[i+w]===c){L[i+w]=id;st[t++]=i+w;}}reg.push({c,n,r:0,p:0});}};
 // 조각마다 가장 넉넉한 자리(번호 쓸 곳)와 반지름
 const T=new Float32Array(N),dist=()=>{for(let i=0;i<N;i++){const x=i%w,l=L[i];T[i]=x===0||x===w-1||i<w||i>=N-w||L[i-1]!==l||L[i+1]!==l||L[i-w]!==l||L[i+w]!==l?.5:1e4;}for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;T[i]=Math.min(T[i],T[i-1]+1,T[i-w]+1,T[i-w-1]+1.41,T[i-w+1]+1.41);}for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;T[i]=Math.min(T[i],T[i+1]+1,T[i+w]+1,T[i+w+1]+1.41,T[i+w-1]+1.41);if(T[i]>reg[L[i]].r){reg[L[i]].r=T[i];reg[L[i]].p=i;}}};
 for(let t=0;t<14;t++){split();dist();const lim=min*Math.min(1,(t+1)/6),bad=reg.map(r=>r.n<lim||r.r<(t<3?1.6:2.3)),to=new Map();let any=0;for(let i=0;i<N;i++){const a=L[i];const x=i%w;for(const j of[x<w-1?i+1:-1,i<N-w?i+w:-1]){if(j<0)continue;const b=L[j];if(a===b)continue;for(const[p,q]of[[a,b],[b,a]])if(bad[p]&&(!bad[q]||reg[q].n>reg[p].n||(reg[q].n===reg[p].n&&q<p))){const e=D(cs[reg[p].c],cs[reg[q].c]),o=to.get(p);if(!o||e<o[0])to.set(p,[e,reg[q].c]);}}}
  for(let i=0;i<N;i++){const o=to.get(L[i]);if(o){C[i]=o[1];any=1;}}say(.65+t*.02);if(!any)break;}
 split();dist();
 // 색: 원래 그림의 평균. 밝기 차례로 번호를 매김
 const a=cs.map(()=>[0,0,0,0]);for(let i=0;i<N;i++){const q=a[C[i]];q[0]+=d[i*4];q[1]+=d[i*4+1];q[2]+=d[i*4+2];q[3]++;}const use=a.map((q,i)=>[i,q]).filter(x=>x[1][3]).map(([i,q])=>({i,rgb:q.slice(0,3).map(v=>Math.round(v/q[3])),n:q[3]})).sort((x,y)=>lab(...x.rgb)[0]-lab(...y.rgb)[0]),map={};const pal=use.map((u,i)=>{map[u.i]=i;return{rgb:u.rgb,name:name(...u.rgb),L:lab(...u.rgb)[0]};});
 reg.forEach(r=>{r.c=map[r.c];r.x=r.p%w+.5;r.y=(r.p/w|0)+.5;});
 // 단계: 넓은 면 → 중간 → 모양 → 세밀 → 마지막 빛(가장 밝은 색들)
 const lt=pal.length-Math.max(2,Math.round(pal.length*.14)),ord=reg.map((r,i)=>i).filter(i=>reg[i].c<lt).sort((x,y)=>reg[y].n-reg[x].n);ord.forEach((id,i)=>{const q=i/ord.length;reg[id].s=q<.07?0:q<.23?1:q<.52?2:3;});reg.forEach(r=>{if(r.c>=lt)r.s=4;});say(.95);
 return{w,h,L,reg,pal,edge:trace(L,w,h,reg.length)};}
// 조각 테두리: 칸 모서리를 따라 돌고, 변의 가운데 점을 이어 부드럽게. 이웃 조각과 같은 점을 쓰므로 틈이 없음
function trace(L,w,h,n){const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:L[y*w+x],W=w+1,E=Array.from({length:n},()=>[]);
 // 방향 0→ 1↓ 2← 3↑ (조각이 오른쪽에 오도록)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=at(x,y);if(at(x,y-1)!==l)E[l].push(y*W+x,0);if(at(x+1,y)!==l)E[l].push(y*W+x+1,1);if(at(x,y+1)!==l)E[l].push((y+1)*W+x+1,2);if(at(x-1,y)!==l)E[l].push((y+1)*W+x,3);}
 const dx=[1,0,-1,0],dy=[0,1,0,-1];
 return E.map(e=>{const m=new Map();for(let i=0;i<e.length;i+=2){const k=e[i];(m.get(k)||m.set(k,[]).get(k)).push(e[i+1]);}const loops=[];for(const[k0,ds]of m)while(ds.length){let k=k0,dir=ds.pop();const pts=[];for(;;){const x=k%W,y=k/W|0;pts.push(x+dx[dir]/2,y+dy[dir]/2);k=(y+dy[dir])*W+x+dx[dir];const o=m.get(k);if(!o||!o.length)break;let b=0;if(o.length>1){const t=o.indexOf((dir+1)%4);b=t<0?0:t;}dir=o.splice(b,1)[0];}loops.push(pts);}
  return loops;});}
G.PC={make,name,lab,rng};if(typeof module!=='undefined')module.exports=G.PC;
if(typeof document==='undefined'&&typeof importScripts==='function')G.onmessage=e=>{const{d,w,h,o}=e.data,r=make(d,w,h,{...o,on:v=>G.postMessage({p:v})});G.postMessage({r},[r.L.buffer]);};
})(typeof self!=='undefined'?self:globalThis);
