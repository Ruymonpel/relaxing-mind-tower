// 꿈지기 — 모든 그림을 코드로 그림
const TAU=Math.PI*2;
const PAL={
 town:{bg:['#10183c','#26305f'],edge:'#1a2347',side:'#121a38',top:'#3b5a5c',top2:'#466a66',det:'#6c9480',path:'#7d7a70',dark:'10,14,44',da:.5,glow:'#ffd58a'},
 sea:{bg:['#04101f','#0c2f46'],edge:'#0a2536',side:'#071a28',top:'#3d5f6e',top2:'#48707d',det:'#8fb7b8',path:'#5a7e86',dark:'2,12,28',da:.62,glow:'#ffcf7e'},
 clock:{bg:['#1d1410','#4a3320'],edge:'#2b1d14',side:'#1d130d',top:'#6b5a35',top2:'#7c6a3f',det:'#c09a4e',path:'#8f7547',dark:'24,12,8',da:.55,glow:'#ffd98a'},
 snow:{bg:['#59627f','#aab4c8'],edge:'#6d7794',side:'#525c79',top:'#d3dae6',top2:'#e2e7ef',det:'#a9b5cb',path:'#c2cbda',dark:'38,44,80',da:.42,glow:'#ffdca0'},
 moon:{bg:['#160f38','#5a3f86'],edge:'#2c2058',side:'#1e153f',top:'#6d5da0',top2:'#7f6eb3',det:'#cdbcf2',path:'#8a79bd',dark:'14,8,44',da:.46,glow:'#fff0c4'}};
function el(g,x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill();}
function pg(g,c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();}
function ln(g,c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();}
const _gl={};function glow(g,x,y,r,c='#ffe0a0',a=1){let k=_gl[c];if(!k){k=_gl[c]=document.createElement('canvas');k.width=k.height=128;const q=k.getContext('2d'),e=q.createRadialGradient(64,64,0,64,64,64);if(c.length===4)c='#'+[...c.slice(1)].map(x=>x+x).join('');e.addColorStop(0,c);e.addColorStop(.3,c+'88');e.addColorStop(1,c+'00');q.fillStyle=e;q.fillRect(0,0,128,128);}
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=a;g.drawImage(k,x-r,y-r,r*2,r*2);g.restore();}
// ── 사람 ── 발끝이 원점, 키 약 60
const LOOK={
 haru:{skin:'#f6d3b6',hair:'#2c3159',hs:'bob',coat:'#f2c66d',coat2:'#d79a42',in:'#34406f',scarf:'#d9604f',hold:'lamp'},
 para:{skin:'#eec3a4',hair:'#2f8a94',hs:'long',coat:'#eaf3f2',coat2:'#a9cbd0',in:'#2a5a7c',scarf:'#f08a76',hold:'shell'},
 teo:{skin:'#d9a57e',hair:'#a5512e',hs:'spike',coat:'#4f7a55',coat2:'#365a41',in:'#5b4030',scarf:'#e0b45a',hold:'bow',gog:1},
 gran:{skin:'#eccbb0',hair:'#e8e4ea',hs:'bun',coat:'#8f6aa5',coat2:'#6d4d84',in:'#4c3a66',scarf:'#f0dba8'},
 elder:{skin:'#e6bd98',hair:'#dcd9d2',hs:'bald',coat:'#7a6149',coat2:'#5b4735',in:'#3e3329',beard:'#eeeae2'},
 shop:{skin:'#f0c8a6',hair:'#6b3f2a',hs:'hat',hat:'#c24f5c',coat:'#5d6fb5',coat2:'#434f8c',in:'#ecd9a5',wide:1.2},
 hae:{skin:'#cf9d78',hair:'#8d949c',hs:'cap',hat:'#24395c',coat:'#2f4f74',coat2:'#213a58',in:'#d8d3c4',beard:'#a4abb2'},
 geu:{skin:'#ecc7a8',hair:'#565060',hs:'bob',coat:'#7d5a3a',coat2:'#5d4229',in:'#e6dcc6',gls:1},
 sol:{skin:'#f8d8bf',hair:'#4a3028',hs:'long',coat:'#e5737d',coat2:'#bd505f',in:'#fff2dd',hat:'#c9414e',beret:1,small:.78},
 luna:{skin:'#fdf6e6',hair:'#f3e6b9',hs:'long',coat:'#e9ddff',coat2:'#b9a4e6',in:'#7f6eb3',cres:1}};
function person(g,x,y,s,id,t=0,o={}){
 const L=LOOK[id],m=o.move?Math.sin(t*11):0,br=Math.sin(t*2.2)*.7,f=o.dir||1,up=o.up,sm=(L.small||1)*s;
 g.save();g.translate(x,y);if(!o.noshadow)el(g,0,0,17*sm,5.5*sm,'#00000055');g.scale(sm*f,sm);if(o.sleep){g.translate(0,-8);g.rotate(-Math.PI/2);g.translate(8,20);}
 if(o.lean)g.rotate(o.lean);const bob=o.move?-Math.abs(m)*2.6:0;
 // 다리
 ln(g,L.in,6.5,-5,-13,-5+m*5,-2);ln(g,L.in,6.5,5,-13,5-m*5,-2);el(g,-4+m*5,-1.5,5,3,'#2b2230');el(g,6-m*5,-1.5,5,3,'#2b2230');
 g.translate(0,bob);
 if(L.hs==='long'){g.fillStyle=L.hair;g.beginPath();g.moveTo(-15,-46);g.quadraticCurveTo(-21,-26+br,-14+m,-17);g.lineTo(13+m,-17);g.quadraticCurveTo(19,-28,14,-46);g.fill();}
 // 몸: 망토
 const w=L.wide||1;g.fillStyle=L.coat;g.beginPath();g.moveTo(-8*w,-34);g.quadraticCurveTo(-17*w,-20,-15*w+m,-9);g.quadraticCurveTo(0,-4,15*w+m,-9);g.quadraticCurveTo(17*w,-20,8*w,-34);g.closePath();g.fill();
 g.fillStyle=L.coat2;g.beginPath();g.moveTo(-8*w,-34);g.quadraticCurveTo(-17*w,-20,-15*w+m,-9);g.quadraticCurveTo(-9*w,-7,-5*w,-6.5);g.quadraticCurveTo(-7*w,-22,-8*w,-34);g.fill();
 if(!up){ln(g,L.coat2,1.4,1,-30,1.5,-8);el(g,1,-24,1.5,1.5,L.scarf||'#fff');el(g,1.2,-17,1.5,1.5,L.scarf||'#fff');}
 // 머리
 el(g,0,-46,14.5,14,L.skin);
 if(!up){const bl=o.sleep||o.close||(t%4.3)<.12;const ex=2.5;
  if(bl){ln(g,'#30263a',1.7,-6+ex,-44,-2.5+ex,-43.2);ln(g,'#30263a',1.7,3+ex,-43.2,6.5+ex,-44);}else{el(g,-4.3+ex,-44.5,2.2,3.1,'#30263a');el(g,4.8+ex,-44.5,2.2,3.1,'#30263a');el(g,-3.7+ex,-45.7,.85,1,'#fff');el(g,5.4+ex,-45.7,.85,1,'#fff');}
  el(g,-7+ex,-40,2.7,1.5,'#e8705c55');el(g,8+ex,-40,2.7,1.5,'#e8705c55');if(!L.beard)ln(g,'#9c5148',1.3,-1+ex,-38.6,.6+ex,-37.9,2.2+ex,-38.6);
  if(L.gls){g.strokeStyle='#d6b25c';g.lineWidth=1.4;g.beginPath();g.arc(-4.3+ex,-44.3,4.2,0,TAU);g.moveTo(9+ex,-44.3);g.arc(4.8+ex,-44.3,4.2,0,TAU);g.stroke();}}
 if(L.beard&&!up){g.fillStyle=L.beard;g.beginPath();g.moveTo(-11,-41);g.quadraticCurveTo(-8,-26,2,-23+br);g.quadraticCurveTo(12,-28,13.5,-41);g.quadraticCurveTo(2,-35,-11,-41);g.fill();}
 // 머리카락
 g.fillStyle=L.hair;g.beginPath();
 if(up){g.arc(0,-47,15.6,0,TAU);g.fill();}
 else if(L.hs==='bald'){el(g,-13.5,-45,3.5,5.5,L.hair);el(g,13.5,-45,3,5,L.hair);}
 else if(L.hs==='spike'){g.moveTo(-15,-42);g.lineTo(-19,-53);g.lineTo(-12.5,-54);g.lineTo(-13,-64);g.lineTo(-4,-59);g.lineTo(3,-67);g.lineTo(7,-59);g.lineTo(16,-61);g.lineTo(14.5,-52);g.lineTo(17,-45);g.quadraticCurveTo(9,-54,2,-52);g.quadraticCurveTo(-7,-53,-15,-42);g.fill();}
 else{g.moveTo(-15.5,-39);g.quadraticCurveTo(-18.5,-62,0,-62.5);g.quadraticCurveTo(18.5,-62,16,-41);g.quadraticCurveTo(13.5,-51,6,-53);g.quadraticCurveTo(-3,-47,-9.5,-50);g.quadraticCurveTo(-12,-46,-10.5,-37);g.closePath();g.fill();
  if(L.hs==='bun')el(g,-2,-64,7,6,L.hair);g.globalAlpha=.22;el(g,-3,-57.5,6,2.2,'#fff',-.2);g.globalAlpha=1;}
 if(L.hs==='hat'||L.hs==='cap'){g.fillStyle=L.hat;g.beginPath();g.moveTo(-15,-52);g.quadraticCurveTo(-14,-69,1,-68);g.quadraticCurveTo(15,-68,15,-52);g.fill();el(g,L.hs==='cap'?6:0,-52,L.hs==='cap'?14:21,3.4,L.hat);if(L.hs==='cap')el(g,3,-60,3,3,'#e8c25e');}
 if(L.beret){el(g,-3,-59,15,6.5,L.hat,-.18);ln(g,L.hat,2.4,-3,-64,-1,-68);}
 if(L.gog){ln(g,'#3a2a20',3,-15,-53,15,-54);el(g,-3,-55,5,4.4,'#d8b35a');el(g,-3,-55,3.2,2.8,'#9fd9d2');el(g,8,-55.3,4.6,4.2,'#d8b35a');el(g,8,-55.3,3,2.6,'#9fd9d2');}
 if(L.cres){g.fillStyle='#fff3c0';g.beginPath();g.arc(0,-68,7,.4,4.7);g.arc(3,-70,5.4,4.3,.9,true);g.fill();}
 // 목도리
 if(L.scarf){el(g,0,-33.5,10,4,L.scarf);if(id==='haru'){g.fillStyle=L.scarf;g.beginPath();g.moveTo(-7,-34);g.quadraticCurveTo(-18-m*2,-31+br*2,-22-m*3,-22+br*2);g.lineTo(-15-m*2,-22);g.quadraticCurveTo(-11,-28,-4,-31);g.fill();}}
 // 든 것
 if(L.hold&&!o.sleep){const hx=15,hy=-21+m*1.5;el(g,hx-1,hy,3.4,3.4,L.skin);
  if(L.hold==='lamp'){const sw=Math.sin(t*3)*1.2;ln(g,'#6b4a2f',2.2,hx-3,hy+8,hx+3,hy-17,hx+11,hy-17);const lx=hx+11+sw,ly=hy-7;glow(g,lx,ly,30+Math.sin(t*7)*2,'#ffc56a',.9);g.fillStyle='#8a5a2c';g.fillRect(lx-5,ly-8,10,2.5);g.fillRect(lx-5,ly+6,10,2.5);el(g,lx,ly,5,6.4,'#ffdf8f');el(g,lx,ly+1,2.4,3.6,'#fffbe0');}
  if(L.hold==='shell'){el(g,hx+3,hy-2,6,4.6,'#ffe2cf',-.4);ln(g,'#e59a86',1.2,hx-1,hy,hx+7,hy-4);ln(g,'#e59a86',1.2,hx+1,hy+2,hx+8,hy-1);}
  if(L.hold==='bow'){g.strokeStyle='#8c5a30';g.lineWidth=2.6;g.beginPath();g.arc(hx-2,hy-3,15,-1.25,1.25);g.stroke();ln(g,'#f4ead0',.9,hx+2.7,hy-17,hx+2.7,hy+11);}}
 g.restore();
}
// ── 악몽들 ── 발밑이 원점
function eyes(g,x,y,d,r,shut,c='#fff7d8'){for(const k of[-1,1])if(shut)ln(g,c,r*.45,x+k*d-r,y,x+k*d,y+r*.6,x+k*d+r,y);else{el(g,x+k*d,y,r,r*1.25,c);el(g,x+k*d+r*.2,y+r*.15,r*.45,r*.62,'#1a1430');}}
function foeArt(g,id,x,y,s,t,o={}){
 const z=o.broken,b=Math.sin(t*2.1+x)*3*(z?.3:1);g.save();g.translate(x,y);g.scale(s,s);if(id!=='luna'&&!o.noshade)el(g,0,0,id.match(/whale|tower|white/)?62:24,7,'#00000050');if(z)g.rotate(.09);
 const G=(a,c,y0,y1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,c);return q;};
 switch(id){
 case'jelly':{g.translate(0,-38+b*1.6);glow(g,0,0,58,'#7fd8ff',.5);for(let i=-3;i<=3;i++){g.strokeStyle='#a9e4ffaa';g.lineWidth=2.6;g.beginPath();g.moveTo(i*6,4);g.bezierCurveTo(i*7+Math.sin(t*3+i)*6,14,i*5-Math.sin(t*3+i)*7,22,i*7,34);g.stroke();}
  g.fillStyle=G('#d6f5ff','#5aa3d8cc',-26,10);g.beginPath();g.moveTo(-25,5);g.bezierCurveTo(-29,-34,29,-34,25,5);g.quadraticCurveTo(12,11,0,5);g.quadraticCurveTo(-12,11,-25,5);g.fill();el(g,-9,-16,7,4,'#ffffffaa',-.5);eyes(g,2,-5,8,4,z);break;}
 case'crab':{for(const k of[-1,1])for(let i=0;i<3;i++)ln(g,'#74402f',4,k*16,-14+i*3,k*(28+i*3),-19+i*7+Math.sin(t*5+i)*1.5,k*(31+i*3),-2);
  g.fillStyle=G('#c0714a','#6d3527',-38,-6);g.beginPath();g.ellipse(0,-19,26,17,0,0,TAU);g.fill();ln(g,'#e0a06c',3,-15,-28,-5,-33);el(g,12,-13,4,3,'#d99055');el(g,-13,-11,3,2.4,'#d99055');
  for(const k of[-1,1]){g.save();g.translate(k*29,-31+b);g.scale(k,1);ln(g,'#8b9aa5',5,0,10,0,-13);g.strokeStyle='#8b9aa5';g.lineWidth=5;g.beginPath();g.arc(0,-6,12,-.2,Math.PI+.2);g.stroke();el(g,0,-17,4,4,'#a9b6bf');g.restore();}eyes(g,0,-24,8,4.4,z);break;}
 case'gull':{g.translate(0,-42+b*2);const w=Math.sin(t*6)*(z?2:12);for(const k of[-1,1]){pg(g,k<0?'#8793a8':'#aab6c8',k*6,-3,k*28,-15-w,k*47,-3-w*.6,k*28,1-w*.3,k*10,8);}
  el(g,0,0,14,16,'#dfe6ef');el(g,0,-13,11,10,'#eef2f7');pg(g,'#f0a24e',-4,-10,4,-10,0,-1);eyes(g,0,-15,5,3,z);el(g,-6,-6+(t*18%22),1.8,3,'#7fc9f2');el(g,6,-6+(t*18+11)%22,1.8,3,'#7fc9f2');pg(g,'#b7c2d2',-7,13,7,13,0,26);break;}
 case'beetle':{for(const k of[-1,1])for(let i=0;i<3;i++)ln(g,'#5d4220',4,k*14,-12+i*2,k*(28+i),-16+i*6+Math.sin(t*6+i*2)*2,k*(30+i*2),-1);
  g.fillStyle=G('#e8bb58','#80541f',-44,-4);g.beginPath();g.ellipse(0,-22,25,21,0,0,TAU);g.fill();ln(g,'#5f3f18',2,0,-42,0,-14);g.save();g.translate(0,-30);g.rotate(t*(z?0:1.6));for(let i=0;i<8;i++){g.rotate(TAU/8);g.fillStyle='#f7dc8e';g.fillRect(-2.5,-13,5,6);}el(g,0,0,9.5,9.5,'#f7dc8e');el(g,0,0,4,4,'#80541f');g.restore();el(g,0,-9,15,9,'#5b3e1c');eyes(g,0,-10,6,3.6,z);ln(g,'#d9ab4b',3,24,-26,36,-28+b,36,-36+b,30,-35+b);break;}
 case'owl':{g.translate(0,b);for(const k of[-1,1])pg(g,'#5a4632',k*16,-46,k*32,-28,k*24,-6,k*12,-10);g.fillStyle=G('#9a7750','#5c4431',-66,-4);g.beginPath();g.moveTo(-20,-58);g.lineTo(-22,-72);g.lineTo(-8,-64);g.lineTo(8,-64);g.lineTo(22,-72);g.lineTo(20,-58);g.quadraticCurveTo(28,-18,0,-3);g.quadraticCurveTo(-28,-18,-20,-58);g.fill();
  for(const k of[-1,1]){el(g,k*10,-49,11,11,'#e8c878');el(g,k*10,-49,9,9,'#fff8e2');const a=t*(k>0?2:.6);if(z)ln(g,'#40301f',2,k*10-5,-49,k*10+5,-49);else{ln(g,'#40301f',2,k*10,-49,k*10+7*Math.sin(a),-49-7*Math.cos(a));ln(g,'#c2523f',1.4,k*10,-49,k*10+5*Math.sin(a*.3),-49-5*Math.cos(a*.3));}}
  pg(g,'#e09a42',-4,-41,4,-41,0,-33);for(let i=0;i<3;i++)ln(g,'#c9a56f',2,-7+i*7,-25,-4+i*7,-20,-1+i*7,-25);break;}
 case'knight':{ln(g,'#7f8a8c',6,24,-8,24,-70+b);pg(g,'#b9c3c2',19,-66+b,29,-66+b,24,-88+b);pg(g,'#8a3f38',-14,-48,-25,-8+b,-6,-6,6,-46);g.fillStyle=G('#a9b4ae','#4c5a5a',-60,0);g.beginPath();g.moveTo(-17,-46);g.lineTo(17,-46);g.lineTo(21,-6);g.lineTo(-17,-6);g.closePath();g.fill();el(g,-17,-43,9,8,'#8d9a95');el(g,18,-43,9,8,'#a4b0aa');g.fillStyle=G('#c9d2cb','#6b7977',-80,-46);g.beginPath();g.moveTo(-14,-47);g.lineTo(-15,-66);g.quadraticCurveTo(0,-84,15,-66);g.lineTo(14,-47);g.fill();g.fillStyle='#17131f';g.fillRect(-10,-65,22,6);eyes(g,2,-62,5,2,z,'#ffd36b');ln(g,'#c98d49',3,-9,-34,-3,-27);ln(g,'#c98d49',3,4,-20,11,-14);break;}
 case'paper':{g.translate(0,-10+b*1.5);g.rotate(Math.sin(t*1.4)*.06);g.fillStyle=G('#ffffff','#c5cbe0',-74,0);g.beginPath();g.moveTo(-24,-70);g.lineTo(14,-74);g.lineTo(25,-62);g.lineTo(24,-6);for(let i=0;i<5;i++)g.lineTo(24-10*(i+.5),i%2?-7:2+Math.sin(t*4+i)*2);g.lineTo(-24,-6);g.fill();pg(g,'#a9b1ca',14,-74,25,-62,14,-61);g.strokeStyle='#8f9ac0';g.lineWidth=2.4;if(z)eyes(g,0,-42,9,5,1,'#59648c');else{for(const k of[-1,1]){g.beginPath();for(let a=0;a<9;a+=.4)g.lineTo(k*10+Math.cos(a)*a*.75,-42+Math.sin(a)*a*.75);g.stroke();}}ln(g,'#8f9ac0',2.2,-6,-24,0,-27,6,-24);break;}
 case'hare':{const j=z?0:Math.abs(Math.sin(t*3+x))*7;g.translate(0,-j);for(const k of[-1,1]){pg(g,k<0?'#9fc7e8':'#c9e6fa',k*4,-42,k*15,-82+b,k*17,-46);}el(g,-3,-16,22,17,'#a9d0ee');pg(g,'#8ab8dd',-22,-24,-34,-34,-22,-8);pg(g,'#8ab8dd',-12,-30,-17,-46,-3,-33);el(g,6,-35,16,14,'#d6edfb');el(g,1,-41,6,3,'#ffffffcc',-.4);eyes(g,9,-35,6,3.4,z);pg(g,'#eef9ff',3,-24,6,-24,4.5,-14);pg(g,'#eef9ff',10,-24,13,-24,11.5,-14);el(g,-12,-2,9,4,'#c9e6fa');el(g,12,-2,8,4,'#d6edfb');break;}
 case'wolf':{for(const q of[-18,-8,12,20])ln(g,'#454a63',8,q,-20,q+Math.sin(t*2+q),-3);g.fillStyle=G('#7d849f','#3d4159',-56,-10);g.beginPath();g.moveTo(-34,-26);g.quadraticCurveTo(-20,-52,8,-42);g.lineTo(28,-34);g.lineTo(26,-14);g.quadraticCurveTo(0,-8,-28,-15);g.fill();pg(g,'#5c627d',-30,-30,-56,-44+b*2,-42,-18);g.save();g.translate(25,-46+b*.6);pg(g,'#6d748f',-14,-8,-9,-27,0,-12);pg(g,'#8f96b0',2,-13,10,-28,14,-8);el(g,0,0,17,14,'#8f96b0');pg(g,'#a7aec6',8,-4,29,3,10,11);el(g,28,2,3.4,3,'#262a3f');eyes(g,3,-3,6,3.4,z,'#ffe9a8');g.restore();for(let i=0;i<4;i++){g.fillStyle='#f3f5fb';g.fillRect(-24+i*13,-40+((t*14+i*9)%30),6,4);}break;}
 case'shade':{g.translate(0,b);glow(g,0,-40,60,'#8f7ae0',.5);g.fillStyle=G('#7a66c9','#1d1442',-80,4);g.beginPath();g.moveTo(-20,2);g.bezierCurveTo(-34,-34,-20,-78,2,-78);g.bezierCurveTo(26,-78,32,-36,22,2);for(let i=0;i<4;i++)g.lineTo(22-10*(i+.5),i%2?3:-8+Math.sin(t*4+i)*3);g.fill();g.fillStyle='#ffe9a8';g.beginPath();g.arc(1,-54,13,.5,4.6);g.arc(6,-57,10.5,4.2,.9,true);g.fill();eyes(g,3,-34,8,4,z);for(const k of[-1,1])ln(g,'#5b49a4',6,k*22,-40,k*34,-30+b*2,k*31,-18+b*2);break;}
 case'eye':{g.translate(0,-46+b*2);glow(g,0,0,66,'#ff9fc4',.4);for(let i=0;i<10;i++){const a=i/10*TAU+t*.3;ln(g,'#b78adf',4,Math.cos(a)*24,Math.sin(a)*22,Math.cos(a)*(35+Math.sin(t*3+i)*4),Math.sin(a)*(33+Math.sin(t*3+i)*4));}el(g,0,0,28,26,'#f7eefb');if(z){el(g,0,0,28,26,'#8f6cb8');ln(g,'#f7eefb',3,-17,2,0,9,17,2);}else{const px=Math.sin(t)*5;el(g,px,0,14,15,'#c0527f');el(g,px,0,7,9,'#1c1030');el(g,px+4,-6,3.6,3.6,'#fff');ln(g,'#e8a0b8',1.2,-26,-3,-16,-6);ln(g,'#e8a0b8',1.2,25,6,15,9);}break;}
 case'whale':{g.translate(0,-10+b);const q=G('#3e6f8f','#0f2438',-120,0);g.fillStyle=q;g.beginPath();g.moveTo(-92,-34);g.bezierCurveTo(-80,-108,50,-122,84,-52);g.bezierCurveTo(94,-24,62,4,8,4);g.bezierCurveTo(-44,6,-74,-8,-92,-34);g.fill();pg(g,'#2c5672',-84,-38,-126,-76+b*3,-108,-42,-130,-20+b*3);g.fillStyle='#a8c6cf';g.beginPath();g.moveTo(80,-34);g.bezierCurveTo(60,4,-10,8,-54,-4);g.bezierCurveTo(0,-8,50,-10,80,-34);g.fill();for(let i=0;i<5;i++)ln(g,'#7ea2ae',1.6,60-i*20,-14+i*2,52-i*20,-1+i);pg(g,'#25485f',2,-14,-14,24+b*2,34,-6);
  g.fillStyle='#d9d3c3';g.beginPath();g.moveTo(-34,-90);g.lineTo(-28,-138);g.lineTo(-12,-138);g.lineTo(-6,-95);g.fill();g.fillStyle='#b5493f';g.fillRect(-32,-122,22,9);g.fillRect(-34,-104,26,8);g.fillStyle='#30384a';g.fillRect(-31,-150,22,13);pg(g,'#8a3a34',-34,-150,-6,-150,-20,-163);if(o.low)glow(g,-20,-144,60,'#ffd58a',.9);if(z)ln(g,'#fff3d0',3.5,44,-52,52,-48,60,-52);else{el(g,52,-52,7,8,'#fff3d0');el(g,54,-51,3.4,4.4,'#101a2b');}el(g,47,-40+(t*16%26),2.4,4,'#8fd6f7');break;}
 case'tower':{for(const k of[-1,1]){ln(g,'#5f4526',15,k*22,-30,k*28,-5);el(g,k*30,-4,17,8,'#4a351c');ln(g,'#7a5b30',13,k*38,-104,k*62,-80+b*2,k*57,-48+b*3);el(g,k*57,-44+b*3,13,12,'#c4964a');}
  g.fillStyle=G('#b08848','#59401f',-190,-20);g.beginPath();g.moveTo(-36,-24);g.lineTo(-42,-128);g.lineTo(42,-128);g.lineTo(36,-24);g.fill();for(let i=0;i<4;i++)ln(g,'#8a672f',3,-37,-44-i*20,37,-44-i*20);pg(g,'#6b3b2c',-52,-126,0,-186,52,-126);pg(g,'#8d5140',-52,-126,0,-186,-10,-126);el(g,0,-94,32,32,'#e9c571');el(g,0,-94,27,27,'#fff6dc');for(let i=0;i<12;i++){const a=i/12*TAU;ln(g,'#5a4322',2,Math.sin(a)*21,-94-Math.cos(a)*21,Math.sin(a)*25,-94-Math.cos(a)*25);}
  if(z)eyes(g,0,-96,10,5,1,'#5a4322');else{eyes(g,0,-99,10,5,0,'#ffd36b');const a=-.1+Math.sin(t*8)*.03;ln(g,'#3b2a14',4,0,-94,Math.sin(a)*21,-94-Math.cos(a)*21);ln(g,'#b8443a',2.4,0,-94,Math.sin(a*2)*24,-94-Math.cos(a*2)*24);}g.save();g.translate(0,-42);g.rotate(Math.sin(t*2)*(z?.05:.4));ln(g,'#e9c571',3,0,-16,0,16);el(g,0,18,8,8,'#f7dc8e');g.restore();break;}
 case'white':{g.translate(0,b);glow(g,0,-84,150,'#dfe6ff',.55);g.fillStyle=G('#ffffff','#b9c1dc',-176,0);g.beginPath();g.moveTo(-70,2);g.bezierCurveTo(-92,-60,-66,-128,-38,-146);g.bezierCurveTo(-26,-182,30,-182,38,-146);g.bezierCurveTo(70,-126,92,-60,70,2);g.closePath();g.fill();for(const k of[-1,1]){g.fillStyle='#e9edf8';g.beginPath();g.moveTo(k*58,-104);g.bezierCurveTo(k*104,-90,k*112,-40,k*92,-14+b*2);g.bezierCurveTo(k*80,-30,k*74,-62,k*54,-72);g.fill();}
  g.save();g.globalAlpha=.55;const c=['#ef6d6d','#f5c04e','#5b9be0','#6fc48a'];for(let i=0;i<4;i++){const h=o.low||z?1:.35;g.globalAlpha=.6*h;ln(g,c[i],6,-44+i*24,-30-i*7,-34+i*24,-48-i*5,-22+i*24,-34-i*6);}g.restore();if(z)eyes(g,0,-130,15,7,1,'#7b86aa');else{g.strokeStyle='#b4bdd8';g.lineWidth=3;g.setLineDash([5,6]);g.beginPath();g.arc(-15,-132,8,0,TAU);g.moveTo(23,-132);g.arc(15,-132,8,0,TAU);g.moveTo(-10,-110);g.lineTo(10,-110);g.stroke();g.setLineDash([]);}break;}
 case'luna':{g.translate(0,-96+b*1.5);glow(g,0,0,190,'#ffeebc',.75);for(let i=0;i<12;i++){const a=i/12*TAU+t*.12,R=98+Math.sin(t*2+i)*5;el(g,Math.cos(a)*R,Math.sin(a)*R*.9,3.4,3.4,'#fff6d5');}
  const q=g.createRadialGradient(-22,-26,8,0,0,74);q.addColorStop(0,'#fffdf2');q.addColorStop(1,'#e2c88e');g.fillStyle=q;g.beginPath();g.arc(0,0,72,0,TAU);g.fill();for(const[a,c,r]of[[-38,22,13],[30,-34,10],[40,28,15],[-20,-46,8]])el(g,a,c,r,r*.85,'#cdb07a55');
  if(z){eyes(g,0,-2,24,12,1,'#7d6236');}else{for(const k of[-1,1]){el(g,k*24,-2,14,15,'#fff');el(g,k*24+Math.sin(t)*3,0,7,9,'#5b4a86');el(g,k*24+3,-4,2.6,2.6,'#fff');ln(g,'#b8955c',2.4,k*24-12,17,k*24,21,k*24+12,17);ln(g,'#e5a0a0',1.1,k*24-12,-5,k*24-7,-3);}}ln(g,'#7d6236',3,-9,34,0,31,9,34);for(const k of[-1,1]){g.fillStyle='#b9a4e6cc';g.beginPath();g.moveTo(k*62,34);g.bezierCurveTo(k*112,40+b*3,k*106,84,k*70+b*3,100);g.bezierCurveTo(k*82,72,k*66,60,k*44,56);g.fill();}break;}
 }g.restore();}
// ── 지도 장식 ──
function prop(g,k,x,y,s,t,r){g.save();g.translate(x,y);g.scale(s,s);el(g,0,0,20,6,'#00000044');
 switch(k){
 case'tree':ln(g,'#4a3527',8,0,0,1,-30);for(const[a,b,q,c]of[[0,-52,28,'#234a4a'],[-14,-42,19,'#2b5753'],[15,-44,20,'#2b5753'],[-3,-62,19,'#38695f']])el(g,a+Math.sin(t+r)*.8,b,q,q*.86,c);el(g,-8,-66,6,3,'#5d927a99',-.4);break;
 case'house':{const c=['#a85d4c','#4f6f9c','#7c5a92','#b58443'][r&3];g.fillStyle='#d8c7a6';g.fillRect(-46,-58,92,58);g.fillStyle='#b9a582';g.fillRect(-46,-58,16,58);pg(g,c,-60,-54,-30,-104,40,-104,60,-54);g.globalAlpha=.25;for(let i=0;i<4;i++)ln(g,'#000',2,-50+i*3,-66-i*10,52-i*4,-66-i*10);g.globalAlpha=1;g.fillStyle='#5a3d2a';g.beginPath();g.moveTo(-11,0);g.lineTo(-11,-36);g.arc(0,-36,11,Math.PI,0);g.lineTo(11,0);g.fill();for(const q of[-32,20]){g.fillStyle='#ffdb8a';g.fillRect(q,-42,16,17);ln(g,'#6b4a33',2,q+8,-42,q+8,-25);ln(g,'#6b4a33',2,q,-34,q+16,-34);glow(g,q+8,-33,32,'#ffcf7a',.5);}g.fillStyle='#8b7560';g.fillRect(22,-118,13,24);el(g,30+Math.sin(t)*3,-126-(t*6%16),6,5,'#ffffff22');break;}
 case'coral':for(const[a,c]of[[-.5,'#c86f86'],[0,'#e08a8a'],[.5,'#b85f86']]){g.save();g.rotate(a+Math.sin(t*1.4+r)*.05);ln(g,c,7,0,0,0,-34);ln(g,c,5,0,-18,11,-30);ln(g,c,5,0,-22,-10,-34);g.restore();}break;
 case'wreck':pg(g,'#5b4534',-42,-26,44,-20,30,2,-28,2);pg(g,'#7a5d45',-42,-26,44,-20,42,-12,-39,-17);ln(g,'#6b5140',5,-4,-20,2,-78);pg(g,'#c9d2cbaa',4,-74,34,-44+Math.sin(t)*3,2,-34);break;
 case'weed':for(let i=-2;i<3;i++){g.strokeStyle=i%2?'#2f7d78':'#3f9a88';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(i*6,0);g.quadraticCurveTo(i*8+Math.sin(t*1.5+i)*8,-22,i*7+Math.sin(t*1.5+i+1)*10,-42-i*i*2);g.stroke();}break;
 case'gear':g.translate(0,-26);g.rotate(t*.4*(r&1?1:-1));for(let i=0;i<10;i++){g.rotate(TAU/10);g.fillStyle='#a87b36';g.fillRect(-5,-34,10,12);}el(g,0,0,27,27,'#b98a42');el(g,0,0,19,19,'#8a6229');for(let i=0;i<4;i++){g.rotate(Math.PI/2);ln(g,'#b98a42',6,0,0,0,-20);}el(g,0,0,7,7,'#e3bd6c');break;
 case'ctree':ln(g,'#50351f',10,0,0,0,-36);for(const[a,b,q,c]of[[0,-60,30,'#8a5a28'],[-16,-48,19,'#a8702f'],[16,-50,20,'#b9812f'],[2,-72,18,'#cf9a42']])el(g,a+Math.sin(t+r)*.8,b,q,q*.86,c);el(g,0,-58,11,11,'#f3dfae');ln(g,'#50351f',2,0,-58,0,-66);ln(g,'#50351f',2,0,-58,5,-56);break;
 case'pine':ln(g,'#5c4d56',7,0,0,0,-14);for(let i=0;i<3;i++){pg(g,'#8495b4',-27+i*6,-10-i*20,0,-48-i*18,27-i*6,-10-i*20);pg(g,'#f3f6fb',-13+i*3,-30-i*18,0,-49-i*18,13-i*3,-30-i*18,3,-34-i*18);}break;
 case'easel':ln(g,'#7d6552',4,-17,0,0,-66,17,0);g.fillStyle='#fbfcff';g.fillRect(-23,-62,46,36);g.strokeStyle='#7d6552';g.lineWidth=3;g.strokeRect(-23,-62,46,36);if(r&1){ln(g,'#c3cadb',2,-14,-38,-4,-50,4,-42,13,-52);}break;
 case'pencil':g.rotate(.18);pg(g,'#e6b84f',-8,0,8,0,8,-62,-8,-62);pg(g,'#f3dcc0',-8,-62,8,-62,0,-82);pg(g,'#3c3f55',-3,-75,3,-75,0,-82);g.fillStyle='#d9828c';g.fillRect(-8,-7,16,8);break;
 case'crys':for(const[a,h,c]of[[-.45,40,'#8d78cf'],[.4,46,'#a48fe2'],[0,66,'#cbb9f6']]){g.save();g.rotate(a);pg(g,c,-8,0,-9,-h*.7,0,-h,9,-h*.7,8,0);pg(g,'#ffffff44',-8,0,-9,-h*.7,0,-h,-1,0);g.restore();}glow(g,0,-34,54,'#c9b4ff',.4);break;
 case'arch':ln(g,'#a493d8',13,-34,0,-34,-60);ln(g,'#a493d8',13,34,0,34,-40);g.strokeStyle='#b9a9e8';g.lineWidth=13;g.beginPath();g.arc(0,-60,34,Math.PI,-.7);g.stroke();break;
 case'lamp':ln(g,'#2d2a3c',5,0,0,0,-58,12,-58);glow(g,12,-46,74+Math.sin(t*5+r)*3,'#ffca75',.8);el(g,12,-46,7,9,'#ffe6a3');break;
 case'well':g.fillStyle='#6b7390';g.beginPath();g.ellipse(0,-14,36,17,0,0,TAU);g.fill();g.fillRect(-36,-14,72,14);el(g,0,0,36,15,'#535b78');el(g,0,-16,27,11,'#131a3a');glow(g,0,-16,46,'#b9a4ff',.7+Math.sin(t*2)*.2);ln(g,'#5b4535',5,-30,-16,-30,-62);ln(g,'#5b4535',5,30,-16,30,-62);pg(g,'#8d5140',-44,-58,0,-86,44,-58);break;
 case'bed':g.fillStyle='#7a5a42';g.fillRect(-46,-30,92,28);el(g,-28,-32,15,8,'#fff');break;
 }g.restore();}
const PROPS={town:['tree','tree','tree','lamp'],sea:['coral','weed','weed','wreck'],clock:['ctree','ctree','gear'],snow:['pine','pine','easel','pencil'],moon:['crys','crys','arch']};
