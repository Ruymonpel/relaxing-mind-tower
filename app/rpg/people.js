// 꿈지기 사람들. 진짜 사람 모형을 불러와 숨 쉬고, 눈을 깜빡이고, 걷게 함. 아직 못 불러왔으면 false 를 돌려주고 원래 그림을 씀
// 인물 바탕: Microsoft Rocketbox (MIT). people/LICENSE.txt
import * as R from '../lib/r3.js';
const ld=new R.GLTFLoader();ld.setMeshoptDecoder(R.MeshoptDecoder);
const B=new URL('people/',import.meta.url).href,T={},ALL=new Map(),V=new R.Vector3(),Q=new R.Quaternion(),Q2=new R.Quaternion(),X=new R.Vector3(1,0,0),Z=new R.Vector3(0,0,1);
export const IDS=['haru','para','teo','gran','elder','shop','hae','geu','sol','luna'];
function tune(o,low){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=!low;m.frustumCulled=false;const a=m.material,n=a.name||'';a.envMapIntensity=.7;a.fog=false;
 if(n.startsWith('opacity')){a.transparent=false;a.alphaTest=.42;a.side=R.DoubleSide;a.depthWrite=true;if(!low)a.alphaToCoverage=true;m.castShadow=false;}
 if(n.startsWith('glass')){a.transparent=true;a.opacity=.35;a.transmission=0;}
 if(n.startsWith('head')||n.startsWith('chest')){a.roughness=.6;
  // 살결: 그늘 쪽으로 붉은 기가 번지게
  a.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.055,.016,.008)*smoothstep(.05,.3,diffuseColor.r);');};}});}
export function load(id,low){if(T[id])return T[id].g;const q=T[id]={g:null};ld.loadAsync(B+id+'.glb').then(f=>{tune(f.scene,low);const b=new R.Box3().setFromObject(f.scene);f.h={haru:1.5,sol:1.38}[id]||Math.min(1.84,b.max.y-b.min.y);q.g=f;}).catch(e=>console.warn('인물을 불러오지 못했어요',id,e.message));return null;}
for(const i of['haru','para','teo'])setTimeout(()=>load(i,Math.min(innerWidth,innerHeight)<560),0);
export const has=id=>!!T[id]?.g;
const wq=(b,ax,a,root)=>{if(!b||!a)return;root.getWorldQuaternion(Q2);V.copy(ax).applyQuaternion(Q2);b.parent.getWorldQuaternion(Q2).invert();V.applyQuaternion(Q2);Q.setFromAxisAngle(V,a);b.quaternion.premultiply(Q);b.updateMatrixWorld(true);};
/* o: yaw 방향, move 걷기, act 공격(0~1), guard, hurt, down 쓰러짐, sleep, rate, tilt, sad, smile */
export function human(sc,key,id,x,y,z,px,t,o={},low){const f=load(id,low);if(!f)return false;let p=ALL.get(key);
 if(!p){const r=new R.Group(),b=R.cloneSkinned(f.scene);r.add(b);sc.add(r);r.rotation.order='YXZ';const mx=new R.AnimationMixer(b),c=n=>{const a=f.animations.find(a=>a.name===n);return a&&mx.clipAction(a);};p={r,b,mx,idle:c('idle'),walk:c('walk'),w:0,yaw:o.yaw||0,t,n:ALL.size,k:{act:0,guard:0,hurt:0,down:0},mo:[],bl:1+Math.random()*3};if(p.idle){p.idle.play();p.idle.time=Math.random()*5;}if(p.walk){p.walk.play();p.walk.setEffectiveWeight(0);}
  b.traverse(m=>{if(m.morphTargetDictionary)p.mo.push(m);if(m.isBone)p[m.name.replace(/Bip01_?/,'').replace(/_/g,'')]=m;});ALL.set(key,p);}
 const dt=Math.min(.05,Math.max(0,t-p.t));p.t=t;p.seen=true;p.r.visible=true;const s=px/f.h,e=1-Math.exp(-dt*10),K=p.k;
 let d=(o.yaw??p.yaw)-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw+=d*(1-Math.exp(-dt*11));for(const n in K)K[n]+=((+o[n]||0)-K[n])*(n==='act'?1-Math.exp(-dt*16):e);
 p.w+=((o.move?1:0)-p.w)*e;if(p.walk){p.walk.setEffectiveWeight(p.w);p.walk.timeScale=o.rate||1.6;p.idle.setEffectiveWeight(1-p.w);}p.mx.update(dt);
 p.r.position.set(x,y,z);p.r.scale.setScalar(s);p.r.rotation.set(0,p.yaw,0);p.b.position.set(0,0,0);p.b.rotation.set(0,0,0);
 if(!p.walk&&p.w>.01)p.b.position.y=Math.abs(Math.sin(t*9))*.03*p.w;
 if(o.sleep){p.r.rotation.set(-Math.PI/2+.06,Math.PI/2,0);p.r.position.y+=.1*s;p.r.position.x+=.52*px;}
 if(o.tilt){p.r.quaternion.premultiply(Q.setFromAxisAngle(X,-o.tilt));}
 if(K.down>.01){p.b.rotation.x=-1.45*K.down;p.b.position.y=.12*K.down;}
 if(K.hurt>.01)p.b.rotation.x-=.22*K.hurt;
 p.r.updateMatrixWorld(true);
 if(K.act>.01||K.guard>.01){const a=K.act,g=K.guard;wq(p.Spine1,X,.34*a+.16*g,p.r);wq(p.RUpperArm,X,-1.75*a-.75*g,p.r);wq(p.RForearm,X,-.35*a-.7*g,p.r);wq(p.LUpperArm,X,.45*a-.7*g,p.r);wq(p.LForearm,X,-.9*g,p.r);wq(p.LThigh,X,-.45*a-.25*g,p.r);wq(p.LCalf,X,.4*a+.5*g,p.r);wq(p.RThigh,X,.3*a+.1*g,p.r);}
 else if(!o.sleep&&!o.down){const q=t*.5+p.n*2.1;wq(p.Head,X,Math.sin(q)*.03,p.r);}
 p.bl-=dt;if(p.bl<-.16)p.bl=1.6+Math.random()*3.4;const bl=o.sleep||K.down>.5?1:p.bl<0?Math.sin(Math.min(1,-p.bl/.16)*Math.PI):0,br=.5+.5*Math.sin(t*.37+p.n*1.7);
 for(const m of p.mo){const D=m.morphTargetDictionary,I=m.morphTargetInfluences,S=(n,v)=>{if(D[n]!==undefined)I[D[n]]=v;};S('blink',bl);S('smile',(o.smile||0)*br+(o.sad?0:.12*br));S('brow',.25*br*(1-K.act));S('sad',Math.max(o.sad||0,K.hurt*.8));S('talk',o.talk?Math.max(0,Math.sin(t*11+Math.sin(t*5)))*.7:0);}
 return p;}
export function rest(){for(const[k,p]of ALL){if(!p.seen){p.r.visible=false;if((p.gone=(p.gone||0)+1)>900){p.r.parent?.remove(p.r);p.b.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose();});ALL.delete(k);}}else p.gone=0;p.seen=false;}}
