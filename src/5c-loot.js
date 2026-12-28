// ============================================================ how a drop looks. Dark plates are everyday, a solid colour is worth a stop, and a white plate is the best there is
// bg, fg, edge: the name plate. beam: colour of the light. h, w: its height and width. lvl: 0 quiet, 1 worth a stop, 2 great, 3 the best.
const LOOTK={
  common:{bg:'#0d0c0ba8',fg:'#a8a297',lvl:0},
  magic:{bg:'#0b1024c8',fg:'#86aeff',lvl:0},
  glimmer:{bg:'#0d0c0bc8',fg:'#ecd2a0',lvl:0},
  rare:{bg:'#1a1503e0',fg:'#ffe066',edge:'#ffe066',beam:0xffd840,h:3.8,w:.3,lvl:0},
  fine:{bg:'#0b6b5c',fg:'#eafff8',edge:'#8affdc',beam:0x3cf0c0,h:12,w:.5,lvl:1}, // a flawless base
  prism:{bg:'#c9169a',fg:'#ffffff',edge:'#ffffff',beam:0xff4fd8,h:9,w:.45,lvl:1},
  shard:{fg:'#0c0b0a',edge:'#ffffff',h:10,w:.5,lvl:1},
  shardTop:{bg:'#ffffff',h:17,w:.75,lvl:2},
  relic:{bg:'#ff7a1a',fg:'#160800',edge:'#ffe2b8',beam:0xff7a1f,h:16,w:.7,lvl:2},
  relicSet:{bg:'#ffffff',fg:'#d8420a',edge:'#ff5a14',beam:0xff4a10,h:22,w:.85,lvl:2},
  star:{bg:'#ffffff',fg:'#e00016',edge:'#ff1024',beam:0xff1830,h:34,w:1.15,lvl:3},
};
const dark=(c,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
{for(const k in SHARDS){const c=SHARDS[k].c,top=SHARDS[k].w<8;if(DEEPONLY.includes(k)){LOOTK['shard-'+k]=k==='twin'?LOOTK.star:{...LOOTK.star,bg:'#e9fff7',fg:'#0a5a48',edge:c,beam:0x5dfac8};continue;}LOOTK['shard-'+k]=top?{...LOOTK.shardTop,fg:dark(c,.55),edge:c,beam:parseInt(c.slice(1),16)}:{...LOOTK.shard,bg:c,beam:parseInt(c.slice(1),16)};}}
for(const k in GLK){const c=GLK[k].c;LOOTK['glyph-'+k]={bg:c,fg:'#17130f',edge:'#ffffff',beam:parseInt(c.slice(1),16),h:14,w:.6,lvl:2};}LOOTK.glyph=LOOTK['glyph-shape'];
function lootK(l){if(l.lkG===G.gear&&l.lk)return l.lk;l.lkG=G.gear;return l.lk=l.gly?LOOTK['glyph-'+GLYPHS[l.gly].k]:l.tier==='shard'&&LOOTK['shard-'+l.shard]||(l.mine?LOOTK[l.tier]:LOOTK[dropKind(l)])||LOOTK.common;}
// the name plate. It jumps up as the item lands, and a gleam runs over the great ones
function plate(c,a,hv,fight){const K=a.tier===a.l.tier?lootK(a.l):LOOTK[a.tier],T=a.l.t,pop=K.lvl?1+(K.lvl>1?.55:.3)*Math.max(0,1-T*4)**2:1,big=K.lvl>1;
  c.save();c.globalAlpha=fight&&!hv&&!K.edge?.72:1;const X=a.x+a.w/2,Y=a.y+a.h/2;c.translate(X,Y);if(pop!==1)c.scale(pop,pop);const w=a.w,h=a.h,x=-w/2,y=-h/2;
  if(big){const p=.5+.5*Math.sin(G.t*(K.lvl>2?7:4)),g=K.lvl>2?16:9;c.globalAlpha=.35+.3*p;c.fillStyle=K.edge;for(let i=3;i>0;i--){const e=g*i/3*(.6+.4*p);c.globalAlpha=.16;c.fillRect(x-e,y-e*.7,w+e*2,h+e*1.4);}c.globalAlpha=1;}
  c.fillStyle=hv&&!K.lvl?'#3a362eff':K.bg;c.fillRect(x,y,w,h);
  if(big){const s=(G.t*.55+a.l.id*.37)%1.6;if(s<1){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const q=x-h+(w+h*2)*s;c.fillStyle=K.edge;c.globalAlpha=.32;c.beginPath();c.moveTo(q,y);c.lineTo(q+h*.7,y);c.lineTo(q-h*.1,y+h);c.lineTo(q-h*.8,y+h);c.fill();c.restore();}}
  if(K.edge||hv){const e=K.edge||K.fg;c.strokeStyle=e;c.lineWidth=big?3:hv?2:1.5;c.strokeRect(x+.5,y+.5,w-1,h-1);if(big){c.lineWidth=1;c.strokeRect(x-4.5,y-4.5,w+9,h+9);c.fillStyle=e;for(const [u,v] of [[x-4,0],[x+w+4,0]]){c.beginPath();c.moveTo(u,v-6);c.lineTo(u+6,v);c.lineTo(u,v+6);c.lineTo(u-6,v);c.fill();}}}
  if(PICS.width&&a.pi!==undefined){if(K.lvl){c.fillStyle='#120f0dee';c.fillRect(x+3,y+3,h-6,h-6);}c.drawImage(PICS,a.pi%8*96,Math.floor(a.pi/8)*96,96,96,x+3,y-1,h+2,h+2);}
  if(a.l.gly)glDraw(c,a.l.gly,x+5,y+3,h-6);
  c.font=a.f;c.fillStyle=K.fg;c.fillText(a.name,h/2-2,1);c.restore();}
// the light over a drop: a wide soft column, a white core and rings that climb it
function lootLight(L,t,put,ground){const K=lootK(L);if(!K.beam)return;const c=H3(K.beam),on=Math.min(1,L.t*4),kick=1+1.6*Math.max(0,1-L.t*1.6)**2,x=L.x*U,z=L.y*U,h=K.h*on*(1+.25*(kick-1)),pul=1+.12*Math.sin(t*4+L.id);
  const r=[34,52,84,130][K.lvl];ground(L.x,L.y,r*pul,r*pul,0,0,c,(.6+.1*Math.sin(t*4))*kick);
  const V=(y0,y1,w,b,a)=>put({bA:[x,y0,z],bB:[x,y1,z],bC:[c[0]*b,c[1]*b,c[2]*b,a],bW:[w,1]});V(0,h,K.w*pul*kick,1.35,1);
  if(K.lvl){put({bA:[x,0,z],bB:[x,h*.8,z],bC:[1.7,1.7,1.7,.6],bW:[K.w*.28*kick,1]});ground(L.x,L.y,r*.62,r*.62,7,0,c,.7);}
  if(K.lvl>1){V(0,h*.55,K.w*2.6*pul,.4,.6);for(let i=0;i<3;i++){const f=(t*.5+i/3)%1;ground(L.x,L.y,r*(.35+1.1*f),r*(.35+1.1*f),1,f,c,.85*(1-f),0,.08);}
    const n=K.lvl>2?6:3;for(let i=0;i<n;i++){const a=t*(K.lvl>2?1.9:1.2)+i*TAU/n,q=K.lvl>2?.75:.5;put({bA:[x+Math.cos(a)*q,0,z+Math.sin(a)*q],bB:[x+Math.cos(a+1.1)*q*.4,h*(K.lvl>2?.45:.35),z+Math.sin(a+1.1)*q*.4],bC:i%2?[2,2,2,.8]:[c[0]*1.7,c[1]*1.7,c[2]*1.7,.9],bW:[.2,1]});}}}
// the moment it lands: the ground flashes, sparks fly up, and the best ones throw a shockwave
function lootLand(L){const K=lootK(L);if(!K.beam)return;const c=H3(K.beam),v=K.lvl,R=[70,150,300,480][v];ringFx(L.x,L.y,R,K.beam,[.5,.6,.85,1.3][v],1.5);if(v)ringFx(L.x,L.y,R*.55,0xffffff,.45,1.4);if(v>1)after(.12,()=>ringFx(L.x,L.y,R*.8,K.beam,.9,1.3));
  light(L.x,L.y,2,K.beam,[2.5,3.5,5,7][v],[10,14,20,28][v],[.4,.6,.9,1.3][v]);if(v)light(L.x,L.y,3,0xffffff,[0,2.5,4,6][v],[0,10,14,20][v],.14);
  const n=[14,34,95,190][v];for(let i=0;i<n;i++){const col=i%4===0&&v?[2.4,2.4,2.4]:c.map(q=>q*1.9),a=rnd(0,TAU),s=rnd(1,[4,6,9,15][v]);spark(L.x*U,.3,L.y*U,Math.cos(a)*s,rnd(2,[6,9,14,19][v]),Math.sin(a)*s,rnd(.45,1.5),rnd(.22,.55),col,-7,1.4);}
  if(v>1){const x=L.x*U,z=L.y*U;for(let i=0;i<(v>2?14:8);i++){const a=i/(v>2?14:8)*TAU,l=v>2?7:4.2;bolts.push({pts:[[x,.25,z],[x+Math.cos(a)*l,.25,z+Math.sin(a)*l]],t:.32,m:.32,w:.55,c:i%2?[2,2,2]:c.map(q=>q*1.7)});}if(insane(L))G.trauma=1;}}
