// ============================================================ crates, urns and chests: anything you hit breaks, most are empty, a few are not
const BREAK={crate:{r:17,s:1,c:0x8a5c34,odds:.13},barrel:{r:15,s:1,c:0x7a5030,odds:.13},bags:{r:16,s:1,c:0x9a8460,odds:.16},chest:{r:20,s:1.1,c:0xc89040,odds:1}};
let boxes=[];
function placeBoxes(){boxes=nestBoxes();const F=World.flow,C=World.cells,at=[];
  for(let i=GN+1;i<GN*GN-GN-1;i++)if(C[i]===1&&F[i]>5&&F[i]<65535){const wall=[1,-1,GN,-GN].find(d=>C[i+d]!==1),free=[1,-1,GN,-GN].filter(d=>C[i+d]===1).length;if(wall&&free===3)at.push([(i%GN+.5)*CELL+(Math.abs(wall)===1?wall*8:0),(Math.floor(i/GN)+.5)*CELL+(Math.abs(wall)===GN?Math.sign(wall)*8:0)]);}
  at.sort(()=>Math.random()-.5);const spots=[],want=Math.round((World.floorCount/World.area/70+4)*(G.info.apex?.25:G.info.side&&SIDE[G.info.side].boxes||1)),near=G.info.side==='vault'?150:300,far=(s,d)=>spots.every(q=>Math.hypot(q[0]-s[0],q[1]-s[1])>d)&&events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>110);
  for(const s of at){if(spots.length>=want)break;if(far(s,near))spots.push(s);}
  const put=(k,x,y)=>boxes.push({k,x,y,r:BREAK[k].r,rot:rnd(0,TAU),s:BREAK[k].s*rnd(.92,1.12)}),chests=(G.info.side==='vault'?4:0)+(Math.random()<.7?1:0)+(Math.random()<.25?1:0)+(ST.sp.trove?1:0);
  spots.forEach((s,i)=>{if(i<chests){put('chest',s[0],s[1]);boxes[boxes.length-1].rot=rnd(-.3,.3);return;}
    for(let n=ri(2,5),t=0;n>0&&t<14;t++){const a=rnd(0,TAU),d=t?rnd(24,62):0,x=s[0]+Math.cos(a)*d,y=s[1]+Math.sin(a)*d;if(!isOpen(x,y)||boxes.some(b=>Math.hypot(b.x-x,b.y-y)<33))continue;put(wpick([['crate',4],['barrel',4],['bags',2]]),x,y);n--;}});}
// everything breakable in this circle breaks
function smash(x,y,r){if(!boxes.length)return;for(const b of boxes)if(!b.done&&Math.abs(b.x-x)<r+b.r&&Math.abs(b.y-y)<r+b.r&&Math.hypot(b.x-x,b.y-y)<r+b.r)breakBox(b);}
function breakBox(b){b.done=true;if(b.ev){FX.smash(b.x,b.y,0xa8d848,true);SND.smash('bags');eggBroke(b);return;}const {q,r}=lootMult();FX.smash(b.x,b.y,BREAK[b.k].c,b.k==='chest');
  if(b.k==='chest'){SND.chest();if(Math.random()<.35*LESS())dropShard(b.x,b.y);const n=Math.max(1,few(rnd(2.2,4.2)*Math.sqrt(q)))+(ST.sp.lvchest?2:0);for(let i=0;i<n;i++)after(.1+i*.09,()=>drop(b.x,b.y,wpick([['magic',42],['rare',11*r*rareEarly()],['glimmer',34],['prism',1.5*r],['relic',.22*r*G.mod.relic]])));return;}
  SND.smash(b.k);if(Math.random()<BREAK[b.k].odds*Math.sqrt(q)*LESS())drop(b.x,b.y,rollRarity(r));
  else if(Math.random()<.05&&P.flask<ST.flaskMax){P.flask++;SND.flask();UI.got('A flask charge was inside','glimmer');}
  else if(Math.random()<.025&&mobs.length<300){for(let i=0;i<3;i++){const p=openNear(b.x+rnd(-40,40),b.y+rnd(-40,40),b.x,b.y),m=spawnMob('gnasher',p[0],p[1],'normal');m.awake=true;m.extra=true;collide(m,m.r);}}}
// attacks, dashes and the hero's own weight. Solid at first, but leaning on one breaks it, so nothing ever blocks the way
function shotAt(b){const r=(b.r+9)**2;for(let i=0;i<projs.length;i++){const p=projs[i];if((p.x-b.x)**2+(p.y-b.y)**2<r)return true;}return false;}
function stepBoxes(dt){if(!boxes.length)return;let gone=false;const R=blades.length?bladeR():0;
  for(const b of boxes){if(b.done){gone=true;continue;}const d2=(P.x-b.x)**2+(P.y-b.y)**2;if(d2>1210000)continue;const d=Math.sqrt(d2);
    if(d<P.r+b.r){b.push=(b.push||0)+dt;if(P.dashT>0||P.leap||b.push>.3){breakBox(b);continue;}const k=(P.r+b.r-d)/(d||1),x=P.x+(P.x-b.x)*k,y=P.y+(P.y-b.y)*k;if(isOpen(x,y)){P.x=x;P.y=y;}else breakBox(b);}
    if(!b.done&&(shotAt(b)||novas.some(n=>!n.end&&Math.hypot(n.x-b.x,n.y-b.y)<n.r)||waves.some(w=>Math.hypot(w.x+Math.cos(w.a)*w.d-b.x,w.y+Math.sin(w.a)*w.d-b.y)<w.w)||(R&&Math.abs(d-R)<b.r+14)))breakBox(b);}
  if(gone)boxes=boxes.filter(b=>!b.done);}
// a cast reaches what stands right in front of you, and what you point at
function castAt(){if(!boxes.length)return;smash(P.x+Math.cos(P.face)*55,P.y+Math.sin(P.face)*55,42);if(Math.hypot(pend.ax-P.x,pend.ay-P.y)<480&&los(P.x,P.y,pend.ax,pend.ay))smash(pend.ax,pend.ay,12);}
