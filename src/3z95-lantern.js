// ============================================================ the Lantern Expedition: gear feeds the lantern, a villager carries it out, and you decide what a lost one is worth
// prog.exp: st idle, away, home, lost, trail, ready or fight. What they find is fixed when they leave, so what you see is what you fight for
SUFFIX.add('bxbrave');
const newExp=()=>({st:'idle',crew:{},lit:0,n:0,won:0}),crewXp=k=>prog.exp.crew[k]|0,crewRank=k=>{const x=crewXp(k);let r=0;while(r<5&&x>=RANKAT[r+1])r++;return r;},lampOpen=()=>G.maxLevel>=LAMPFROM||G.riftMax>0;
const lampRef=()=>Math.max(1,Math.min(topL(),prog.level+4));
const lightOf=it=>Math.max(1,Math.round(({common:2,magic:5,rare:12,relic:45,star:80}[it.rarity]+it.affixes.reduce((s,a)=>s+(a.t===1?8:a.t===2?3:0),0))*clamp((it.ilvl||1)/lampRef(),.25,1.1)));
const roadSafe=(who,far,light)=>clamp(Math.round(FARS[far].safe+.3*Math.min(100,light)+3*crewRank(who)+(who==='marga'?8:0)+(who==='osk'&&far===2?14:0)),5,95),roadMaps=(who,far)=>Math.max(1,FARS[far].maps-(who==='wenna'?1:0));
const roll=x=>Math.floor(x)+(Math.random()<x%1?1:0);
function lampLoot(who,place,far){const m=(1+.06*crewRank(who))*(who==='tobin'?1.25:1),s=1+G.maxLevel/30,l=[],young=G.maxLevel<30?.5:1,add=(id,n)=>{n=roll(n);if(n>0){const h=l.find(q=>q.k==='shard'&&q.id===id);if(h)h.n+=n;else l.push({k:'shard',id,n});}},item=(t,slot)=>{huntSlot=slot||null;const it=makeItem(t,rewardIl());huntSlot=null;l.push({k:'item',it});return it;};
  l.push({k:'glim',n:Math.round([12,25,45][far]*s*m*rnd(.9,1.1))});
  if(place==='mine'){const c=['temper','chaos','sever','seed','twist'].sort(()=>Math.random()-.5);[.6,.4].forEach((f,i)=>add(c[i],[5,10,16][far]*f*m*young));add(pick(['crown','whet','anchor']),[.2,1,2.4][far]*m*young);add(pick(['zenith','soul']),[0,.15,.55][far]*m*young);}
  else if(place==='field'){const n=roll([2,3,4.4][far]*m);for(let i=0;i<n;i++)item('rare',i%2?null:'weapon');if(Math.random()<[.05,.2,.55][far]*m)item('relic');}
  else if(keyDeep()){l.push({k:'key',id:keyRw(1).id,n:roll([1,1.7,2.6][far]*m)});if(Math.random()<[.05,.25,.55][far]*m)putBx(item('rare'),pick(GREAT));}
  else{l.push({k:'prism',n:Math.max(1,roll([1.6,3.2,6][far]*m))});if(Math.random()<[.08,.22,.5][far]*m)item('relic');}
  return l;}
// what a villager saves when they drop the rest and run: about a third, and never the best piece
const lampPart=l=>{const o=[];let one=0;for(const q of l)if(q.k==='item'){if(q.it.rarity==='rare'&&!q.it.affixes.some(a=>a.bx)&&!one)one=o.push(q);}else{const n=Math.round(q.n*.35);if(n)o.push({...q,n});}return o;};
const lampG=e=>Math.round(FARS[e.far].g*(1+topL()/40)/5)*5,lampP=e=>FARS[e.far].p;
function lampSend(who,place,far,fuel){const e=prog.exp,items=fuel.map(id=>inv.bag.find(i=>i.id===id)).filter(Boolean),light=Math.min(100,(e.lit||0)+items.reduce((s,i)=>s+lightOf(i),0));if(e.st!=='idle'||!lampOpen()||light<LAMPMIN)return false;
  inv.bag=inv.bag.filter(i=>!items.includes(i));const safe=roadSafe(who,far,light);Object.assign(e,{st:'away',who,place,far,light,safe,L:Math.max(LAMPFROM,topL()),left:roadMaps(who,far),ok:Math.random()*100<safe,loot:lampLoot(who,place,far),step:0,esc:0,full:0,part:0,met:0,lit:0,n:e.n+1});save();return true;}
// a map counts when it is not far below what you can do
function lampCleared(){const e=prog.exp;if(e.st!=='away'||G.info.apex==='snuffer'||G.level<topL()-14)return;if(--e.left>0)return;const N=CREW[e.who].n;
  if(e.ok){e.st='home';e.met=0;after(3.5,()=>toast(`<b>${N}</b> is back in Lanternrest, with a full pack`,6000));}else{e.st='lost';after(3.5,()=>{SND.descend();toast(`The great lantern flickers. <b>${N}</b> did not come home`,7000);});}}
const lampXp=(k,n)=>{const r=crewRank(k);prog.exp.crew[k]=crewXp(k)+n;return crewRank(k)>r;};
// bring them home: a part of the loot, what they learned, and half a lantern
function lampGiveUp(){const e=prog.exp;if(!['lost','trail','ready'].includes(e.st))return;e.loot=lampPart(e.loot);e.st='home';e.full=0;e.met=0;e.part=1;e.lit=Math.round((e.light||0)*.5);}
function lampPay(){const e=prog.exp,g=lampG(e),p=lampP(e);if(e.st!=='lost'||inv.glimmer<g||inv.prism<p)return false;inv.glimmer-=g;inv.prism-=p;e.st='trail';e.step=0;save();return true;}
function lampLose(){const e=prog.exp;if(e.st!=='fight')return;const r=crewRank(e.who);e.crew[e.who]=RANKAT[Math.max(0,r-1)];e.st='idle';e.loot=[];e.lost=e.who;G.lairLost=e.who;}
// one villager's pack into yours. What does not fit stays with them
function lampTake(){const e=prog.exp;if(e.st!=='home')return true;const keep=[];for(const q of e.loot){if(q.k==='glim')inv.glimmer+=q.n;else if(q.k==='prism')inv.prism+=q.n;else if(q.k==='shard')inv.shards[q.id]=(inv.shards[q.id]||0)+q.n;else if(q.k==='key'){prog.keys=prog.keys||{};prog.keys[q.id]=keyN(q.id)+q.n;}
    else if(inv.bag.length<BAG){q.it.id=uid++;inv.bag.push(q.it);G.newBag++;if(q.it.rarity==='relic'){G.relicsFound++;prog.codex[q.it.name]=(prog.codex[q.it.name]||0)+1;}}else keep.push(q);}
  e.loot=keep;if(keep.length){save();return false;}const up=lampXp(e.who,e.full?3:1);e.st='idle';e.part=0;G.lampUp=up?e.who:null;refresh();save();return true;}
function loadExp(p,d){const e=newExp(),x=p.exp;if(x&&typeof x==='object'){for(const k in CREW)if(x.crew&&x.crew[k]>0)e.crew[k]=Math.min(99,x.crew[k]|0);e.lit=clamp(x.lit|0,0,100);e.n=x.n|0;e.won=x.won|0;
    if(['away','home','lost','trail','ready','fight'].includes(x.st)&&CREW[x.who]&&ROADS[x.place]&&FARS[x.far]&&Array.isArray(x.loot)){Object.assign(e,{st:x.st,who:x.who,place:x.place,far:x.far,light:x.light|0,safe:x.safe|0,L:clamp(x.L|0,LAMPFROM,999),left:Math.max(1,x.left|0),ok:!!x.ok,step:x.step|0,esc:x.esc|0,full:x.full?1:0,part:x.part?1:0,met:0,
      loot:x.loot.filter(q=>q&&(q.k==='item'?okItem(q.it):q.n>0&&(q.k==='shard'?SHARDS[q.id]:q.k==='key'?APEX[q.id]:['glim','prism'].includes(q.k)))).map(q=>q.k==='item'?{k:'item',it:fixItem(q.it,d)}:q)});}}
  prog.exp=e;if(e.st==='fight'){if(e.esc<1){e.esc++;e.st='ready';}else lampLose();}} // the page closed during the fight: once the door is still open, the second time it counts as lost
// ---- the trail: the burnt out lantern of the one who is missing lies somewhere in your next map
const TRAIL=[N=>[`The lantern of ${N}`,'It is not broken. Something drank the light out of it'],N=>[`Drag marks, and a boot of ${N}`,'Whoever took them hums while he walks. He collects lights']];
function placeTrail(spots){const e=prog.exp;if(!e||e.st!=='trail'||G.info.apex||G.level<topL()-14)return;const far=spots.filter(s=>events.every(q=>Math.hypot(q.x-s[0],q.y-s[1])>330)&&isOpen(s[0]+40,s[1])&&isOpen(s[0]-40,s[1])),s=far.length?pick(far):pick(spots);if(!s)return;events.push({type:'trail',x:s[0],y:s[1],state:'idle',t:0,r:0,kills:0,wave:0,mobs:[]});after(2.4,()=>toast(`You are on the trail of <b>${CREW[e.who].n}</b>. The amber mark on your map`,6000));}
XEV.trail=(e,dt,d)=>{if(e.state!=='idle'||d>54)return;const x=prog.exp;e.state='done';if(x.st!=='trail')return;const [a,b]=TRAIL[Math.min(x.step,TRAIL.length-1)](CREW[x.who].n);x.step++;const end=x.step>=FARS[x.far].steps;if(end)x.st='ready';save();UI.banner(a,b,'#ffcf80',5);SND.descend();FX.pillar(e.x,e.y,70);G.trauma=Math.max(G.trauma,.4);
  // his shades come for the light
  for(let i=0;i<10;i++)after(1+i*.07,()=>{const q=i*TAU/10,p=openNear(e.x+Math.cos(q)*230,e.y+Math.sin(q)*230,e.x,e.y),m=spawnMob(i%3?'wisp':'husk',p[0],p[1],i<1?'rare':i<3?'magic':'normal');m.awake=true;m.extra=true;collide(m,m.r);FX.ring(m.x,m.y,30,0xffb24a);});
  after(5.5,()=>toast(end?`The trail ends at a stair without light. <b>Hessa</b> in town knows the way down`:'One more sign and you know where he sleeps',7000));};
// ---- the lair: one life, no way back, and whoever is in the cage watches
const inLair=()=>G.mode==='level'&&G.info&&G.info.apex==='snuffer',LAIRSEE=430;
function startLair(){const e=prog.exp;if(e.st!=='ready')return;e.st='fight';save();const F=FARS[e.far];BOSSES.snuffer.hp=F.hp;APEX.snuffer.hard=F.hard;APEX.snuffer.marks=e.far?[.75,.5,.25]:[.66,.33];G.modIds=[];computeMod();forgetLevel();closeAll(true);G.portalLatch=false;genRift(e.L,'snuffer');G.lives=1;G.tw={see:LAIRSEE};
  const [cx,cy,R]=arena(),q=openNear(cx-R*.55,cy-R*.55,cx,cy);G.cage={m:CREW[e.who].m,x:q[0],y:q[1],face:Math.PI/4,s:.3,walk:0,go:null};SND.portal();after(1.5,()=>toast(`${CREW[e.who].n} is in the cage. You have <b>one life</b>, and there is no way back`,6000));}
function lairWon(b){const e=prog.exp,N=CREW[e.who].n,I=LAMPREL,odds=[40,22,7].map(v=>v*[.8,1,1.6][e.far]);G.boss=null;G.slowT=1.8;G.slowTo=.15;G.trauma=1;G.flash=.9;G.flashC=[1,.8,.4];SND.bossDie();shots=[];teles=[];G.tw={};for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  if(G.cage){G.cage.open=1;FX.pillar(G.cage.x,G.cage.y,90);}hoard(b,10,[['rare',40],['glimmer',30],['prism',14],['magic',10]]);
  const first=!e.won;e.won++;let any=false;after(2.1,()=>{I.forEach((q,i)=>{if(Math.random()*100<odds[i]||first&&i===0||i===1&&!any&&e.won%4===0){any=true;after(.35*i,()=>dropThe(b,q));}});if(Math.random()<[.35,.6,1][e.far])after(1.2,()=>dropBx(b,'snuffer'));if(Math.random()<[0,.01,.03][e.far])after(1.6,()=>dropShardOf(b,'eternal'));});
  e.st='home';e.full=1;e.met=0;after(1.2,()=>UI.banner(`${N} is free`,'And walks home with everything','#ffd890',4));areaDone(b,1.1);save();}
const FLAMEC=[2.6,1.4,.35];
Object.assign(BSAY,{flame:['Carry the flame to the cage','#ffcf80'],which:['Keep your eye on the lantern','#ffcf80']});
Object.assign(BOSS_ATK,{
  // he drinks the light of the hall. The last flame lies on the far side, and only the cage can hold it
  flame(b){const [cx,cy,R]=arena(),C=G.cage||{x:cx,y:cy},a=Math.atan2(cy-C.y,cx-C.x)+rnd(-.5,.5),f=openNear(cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62,cx,cy),T=b.rage?8:9.5;let has=0,next=1.3;goMid(b);SND.windup('void',2);
    const over=()=>{if(G.tw)G.tw.see=LAIRSEE;};
    mech(b,{step(){const t=this.t;if(G.tw)G.tw.see=lerp(LAIRSEE,has?190:135,Math.min(1,t/(T*.75)));if(!has&&Math.hypot(P.x-f[0],P.y-f[1])<50){has=1;SND.shrine();FX.ring(P.x,P.y,70,0xffc060);}
        if(t>=next&&t<T-.7){next=t+(b.rage?.72:.95);const q=lead(.5);tele({k:'c',x:q[0],y:q[1],r:70,dur:.85,dmg:b.dmg*1.2,c:b.def.glow});}
        if(has&&Math.hypot(P.x-C.x,P.y-C.y)<78){over();FX.pillar(C.x,C.y,150);G.flash=.5;G.flashC=[1,.8,.4];daze(b,3.4,'The light burns his eyes');return false;}
        if(t<T)return;over();G.flash=.4;G.flashC=[.3,.2,.5];SND.boom(1);G.trauma=.9;FX.blast(P.x,P.y,170,'void',true);hurt(b.dmg*2.6,'dark');return false;},
      draw(put,ground,t){const x=(has?P.x:f[0])*U,z=(has?P.y:f[1])*U,y=has?3.1:1.1,w=Math.sin(t*13)*.1;put({bA:[x,y-.5,z],bB:[x+w,y+.8,z],bC:[...FLAMEC,2],bW:[.9,1]});if(!has){ground(f[0],f[1],50,50,7,0,FLAMEC,1.6);put({bA:[x,0,z],bB:[x,9,z],bC:[1.5,.8,.2,.7],bW:[1.1,1]});}
        ground(C.x,C.y,78,78,7,0,has?SAFEC:[.8,.6,.3],has?1.8:.7);if(has)put({bA:[C.x*U,0,C.y*U],bB:[C.x*U,9,C.y*U],bC:[.3,1.5,.8,.8],bW:[1.2,1]});const k=this.t/T;ground(cx,cy,R*1.2*(1-k)+40,R*1.2*(1-k)+40,7,0,[1.2,.5,.1],.6);}});b.cast=.6;},
  // he hides among his shades. One of them holds the lantern: follow it while they trade places, then stand with it
  which(b){const [cx,cy,R]=arena(),n=5,rounds=b.rage?3:2,sw=b.rage?.36:.46,d=R*.52,a0=rnd(0,TAU),spot=i=>[cx+Math.cos(a0+i*TAU/n)*d,cy+Math.sin(a0+i*TAU/n)*d];let round=0,at=.7,st=0,place=[0,1,2,3,4],real=0,s=null,left=0,bad=0;b.hide=true;FX.vanish(b);SND.shade(1);if(G.tw)G.tw.see=900;
    const pos=i=>{const p=spot(place[i]);if(!s||i!==s.i&&i!==s.j)return p;const q=spot(i===s.i?s.b:s.a),k=Math.min(1,s.t/sw),e=k*k*(3-2*k),side=i===s.i?1:-1,dx=q[0]-p[0],dy=q[1]-p[1];return[p[0]+dx*e-dy*Math.sin(Math.PI*e)*.16*side,p[1]+dy*e+dx*Math.sin(Math.PI*e)*.16*side];};
    mech(b,{hold:1,which:1,pos,real:()=>real,get st(){return st;},step(dt){b.immune=Math.max(b.immune,.15);const t=this.t;
        if(st===0&&t>=at){if(round>=rounds){if(G.tw)G.tw.see=LAIRSEE;const q=openNear(...pos(real),cx,cy);b.x=q[0];b.y=q[1];b.hide=false;b.immune=0;if(!bad)daze(b,3.2,'You never lost sight of him');return false;}round++;real=ri(0,n-1);st=1;at=t+1.15;left=(b.rage?4:3)+round;SND.descend();}
        else if(st===1&&t>=at){st=2;s=null;}
        else if(st===2){if(s){s.t+=dt;if(s.t>=sw){place[s.i]=s.b;place[s.j]=s.a;s=null;}}if(!s){if(left-->0){const i=Math.random()<.62?real:ri(0,n-1);let j=ri(0,n-2);if(j>=i)j++;s={i,j,a:place[i],b:place[j],t:0};SND.shot(.5);}else{st=3;const w=b.rage?1.35:1.6;at=t+w;const q=pos(real);tele({k:'n',x:cx,y:cy,r:900,dur:w,dmg:b.dmg*1.7,safe:[q],sr:88,c:b.def.glow,big:true,mem:1});SND.warn();after(w-.02,()=>{if(Math.hypot(P.x-q[0],P.y-q[1])>96)bad++;});}}}
        else if(st===3&&t>=at){st=0;at=t+.55;FX.pillar(...pos(real),80);}},
      draw(put,ground,t){const lit=st===1;for(let i=0;i<n;i++){const [x,y]=pos(i),X=x*U,Z=y*U,on=lit&&i===real,h=3.3,w=Math.sin(t*7+i*2)*.08;ground(x,y,44,44,0,0,[.02,.02,.03],1);put({bA:[X,0,Z],bB:[X+w,h,Z],bC:[.34,.3,.42,1.5],bW:[1.5,2]});put({bA:[X-.3,h-.5,Z+.2],bB:[X+.3,h-.5,Z+.2],bC:[1.6,1.5,1.7,1.6],bW:[.16,2]});
          if(on){put({bA:[X+.7,.9,Z+.3],bB:[X+.7,2.1,Z+.3],bC:[...FLAMEC,2.4],bW:[1.1,1]});ground(x,y,88,88,7,0,FLAMEC,1.7);}else if(st===3)ground(x,y,88,88,7,0,[.7,.55,.4],.8);}}});},
});
function drawCage(put,ground,t){const c=G.cage;if(c.open||!inLair())return;const x=c.x*U,z=c.y*U,w=1.5;for(let i=0;i<8;i++){const a=i*TAU/8,X=x+Math.cos(a)*w,Z=z+Math.sin(a)*w;put({bA:[X,0,Z],bB:[X,3.9,Z],bC:[.62,.5,.36,1.6],bW:[.16,2]});const A=a+TAU/8;for(const h of [.15,3.9])put({bA:[X,h,Z],bB:[x+Math.cos(A)*w,h,z+Math.sin(A)*w],bC:[.62,.5,.36,1.6],bW:[.18,2]});put({bA:[X,3.9,Z],bB:[x,5,z],bC:[.5,.4,.3,1.4],bW:[.14,2]});}}
// ---- what his things do
const nearFoe=()=>P.lnN>0;
function lampMore(m){const s=ST.sp;let k=1;if((s.lnlight||ST.bxsee)&&Math.hypot(m.x-P.x,m.y-P.y)<260+(m.r||0))k*=(s.lnlight?1.25:1)*(1+(ST.bxsee||0)/100);if(s.lnwick&&P.wkT>G.t)k*=1+.02*(P.wk||0);return k;}
function lampHit(m,d){const s=ST.sp;if(lampHit.on||m.dead)return;if(s.lnwick&&(m.rar==='rare'||m.type==='boss')){P.wk=P.wkT>G.t?Math.min(20,(P.wk||0)+1):1;P.wkT=G.t+3;}
  if(s.lnsnuff&&!(P.snT>G.t)){P.snT=G.t+2;lampHit.on=true;try{rawDmg(m,d*4,CL().el);}finally{lampHit.on=false;}FX.blast(m.x,m.y,54,'fire',true);SND.thud();}}
function lampStep(dt){if((ST.sp.lnlight)&&(P.lnT=(P.lnT||0)-dt)<=0){P.lnT=.3;P.lnN=0;query(P.x,P.y,260,()=>P.lnN++);}}
const lampTakeX=()=>(ST.sp.lnlight&&nearFoe()?.85:1)*(1-(ST.bxbrave||0)/100);
// ---- town: whoever comes home walks up to the great lantern, and Hessa calls you when there is something to say
const npcCalls=n=>n.id==='capt'?prog.bounties.some(b=>b.have>=b.n):n.id==='lamp'&&lampOpen()&&(['home','lost','ready'].includes(prog.exp.st)||!prog.seen.lamp);
let homer=null;
function lampTown(){homer=null;const e=prog.exp;if(e.st!=='home')return;const at=(u,v)=>{const [x,y]=seen2(u,v);return[(42+x+.5)*CELL,(42+y+.5)*CELL];},way=[[-.3,-5],[-2,-2.5],[-3,.1],[-1.45,2]].map(p=>at(...p)),s=at(0,-7.6),fast=e.met,p=fast?way[3]:s;homer={m:CREW[e.who].m,x:p[0],y:p[1],face:DOWN,t:1e9,s:.4,walk:0,go:null,way:fast?[]:way,home:1};World.folk.push(homer);if(fast)lampPack();}
const lampPack=()=>{if(homer&&!homer.pack){homer.pack=1;World.props.push({k:'pack',x:homer.x+34,y:homer.y+6,r:1.2,s:1,h:0});}};
function stepLamp(dt){for(const w of World.folk)if(w.road){w.t=1e9;if(!w.go||Math.hypot(w.go[0]-w.x,w.go[1]-w.y)<8)w.go=w.road.shift()||null;if(!w.go){FX.ring(w.x,w.y,90,0x80b0ff);SND.portal();World.folk.splice(World.folk.indexOf(w),1);break;}}const h=homer;if(!h||G.mode!=='town')return;h.t=1e9;if(prog.exp.st!=='home'){h.t=1;World.props=World.props.filter(p=>!(p.k==='pack'&&p.x===h.x+34));homer=null;return;}
  if(!h.go&&h.way.length)h.go=h.way[0];if(h.go&&Math.hypot(h.go[0]-h.x,h.go[1]-h.y)<8){h.way.shift();h.go=h.way[0]||null;if(!h.go&&!prog.exp.met){prog.exp.met=1;lampPack();FX.ring(h.x,h.y,90,0xffc060);SND.trophy();UI.banner(`${CREW[prog.exp.who].n} is home`,prog.exp.full?'Safe, and with everything':'Talk to Hessa at the great lantern','#ffd890',3);}}}
