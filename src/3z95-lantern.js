// ============================================================ the Mist Ship: you load her with the ore you mined, choose how deep she sails, and open what she brings home. Bigger loads and deeper mist bring more, and are lost more often
// prog.exp.trips holds the one ship that is out. st away, home, lost, ready (the way to Morrow is open) or fight. What she brings is fixed when she leaves, so what you see is what you fight for
SUFFIX.add('bxbrave');
const no4=()=>Object.fromEntries(OREK.map(k=>[k,0]));
const newExp=()=>({trips:[],seen:0,fast:0,n:0,won:0,xv:3,ore:no4(),up:{pick:0,nose:0,crew:0,hold:0},luck:0,idle:0,far:0}),lampOpen=()=>G.maxLevel>=ORE.iron.lv||G.riftMax>0,shipOpen=()=>G.maxLevel>=LAMPFROM||G.riftMax>0; // the ore and the tools come first, the ship after the first act
const digLv=k=>prog.exp.up[k]|0,oreN=k=>prog.exp.ore[k]|0,theShip=()=>prog.exp.trips[0]||null,tripOf=k=>prog.exp.trips.find(t=>t.who===k),huntTrip=()=>prog.exp.trips.find(t=>t.st==='fight'),endTrip=t=>{prog.exp.trips=prog.exp.trips.filter(q=>q!==t);};
// ---- upgrades
const digCost=k=>DIGCOST[digLv(k)]||null,digCan=k=>{const c=digCost(k);return !!c&&OREK.every(o=>oreN(o)>=(c[o]||0));};
function digBuy(k){if(!DIGUP[k]||!digCan(k))return false;const c=digCost(k);for(const o in c)prog.exp.ore[o]-=c[o];prog.exp.up[k]=digLv(k)+1;if(k==='crew'&&digLv(k)===5)prog.exp.idle=Date.now();save();return true;}
// ---- a load is {iron:n,...}
const loadW=l=>OREK.reduce((s,k)=>s+(l[k]||0)*ORE[k].w,0),shipHold=()=>SHIPCAP[digLv('hold')],shipMin=()=>Math.ceil(shipHold()*.2),shipFill=l=>Math.min(1,loadW(l)/shipHold());
// what one map brings at your level, in Glimmer. Measured: about 450 on map 15, 750 on 45, 1700 on 90
const mapWorth=(L=mapNo(topL()))=>300+10*Math.min(60,L)+27*clamp(L-60,0,30);
const shipFirst=()=>!prog.exp.n; // nobody waits for the first ship, and she is back soon
const shipMaps=(l,f)=>HOLDV[digLv('hold')]*shipFill(l)*FARS[f].v,shipLose=(l,f)=>shipFirst()&&!f?0:Math.round(FARS[f].lose[0]+FARS[f].lose[1]*shipFill(l));
const shipMs=f=>(shipFirst()&&!f?5:FARS[f].min)*6e4/(prog.exp.fast?60:1);
// the chance of a wonder, if she comes home. A half empty ship has much less than half of it, so one full ship beats many small ones. Every ship that comes home without one adds a little to the next
const WONDERTOP=.6,LUCKTOP=.12;
const shipWonder=(l,f)=>loadW(l)?Math.min(WONDERTOP,(FARS[f].w*HOLDW[digLv('hold')]+(prog.exp.luck||0))*Math.pow(shipFill(l),1.25)+.02*FARS[f].star*(l.star||0)):0;
// ---- how long, in words
const durTxt=ms=>{const m=Math.round(ms/6e4);return ms<9e4?`${Math.max(1,Math.round(ms/1000))} sec`:m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`;},leftTxt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=3600?`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')} min`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const hhmm=t=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;},backAt=t=>`${new Date(t).toDateString()===new Date().toDateString()?'':'tomorrow '}${hhmm(t)}`;
// ---- what comes back
const SHC=['chaos','temper','sever','seed','twist'],SHG=['crown','whet','anchor'],SHT=['zenith','soul'];
const worthG=id=>{const L=G.maxLevel;return id==='glim'?1:id==='prism'?20+L:id==='chaos'?3+L/10:SHC.includes(id)?3.7+L*.12:SHG.includes(id)?17+L/2:150+5*L;};
const roll=x=>Math.floor(x)+(Math.random()<x%1?1:0);
// a big load brings better things, not more of them. x: how many plain ones the money buys. Gives how many come, and how good each is: worth so many plain ones
function fewGood(x,most,best){const n=Math.min(most,x<=2?x:2+(x-2)*.3);return[n,n?clamp(x/n,1,best):1];}
// rare: 0 plain, 1 good, 2 excellent with two top stats, 3 masterwork with three. relic: how well its numbers rolled
const lampGrade=(k,p)=>(k==='relic'?[1.5,2.2]:[2,5,12]).filter(q=>p>=q).length;
// a rare worth p plain ones: the best of several for your build, and from excellent on with top stats
function lampRare(p,bx){const n=Math.min(16,1+Math.floor((p-1)*1.5)),g=lampGrade('rare',p),it=n<2?makeItem('rare',rewardIl()):bestRare(pick(dropKinds()),n);if(bx)putBx(it,bx);if(g<2)return it;
  while(modCount(it)<5&&addOne(it));const t=topTier(it);for(const a of it.affixes.filter(a=>real(a)&&a.t).sort(()=>Math.random()-.5).slice(0,g))if(a.t>t)Object.assign(a,rollMod(AFFBY[a.id],t,homeV(a.id,it),it.ilvl||1));return it;}
function lampRelic(p){const it=makeItem('relic',rewardIl()),k=[0,.45,.8][lampGrade('relic',p)];if(k)for(const a of it.affixes)if(a.hi>a.lo)a.v=Math.max(a.v,Math.round(a.lo+(a.hi-a.lo)*k));return it;}
// each kind of ore turns into its own kind of loot, by its share of the hold. V: worth in Glimmer
function shipLoot(l,f){const o=[],W=loadW(l),V=mapWorth()*shipMaps(l,f),L=G.maxLevel,add=(id,n)=>{if(n>0){const h=o.find(q=>q.k==='shard'&&q.id===id);if(h)h.n+=n;else o.push({k:'shard',id,n});}},
  some=(ids,v,most)=>{for(let i=roll(Math.min(most,v/worthG(ids[0]))*rnd(.85,1.15));i>0;i--)add(pick(ids),1);},fine=(v,price,most,best,make)=>{const [n,p]=fewGood(v/price,most,best);for(let i=roll(n);i>0;i--)o.push({k:'item',it:make(p)});};
  const part=k=>V*(l[k]||0)*ORE[k].w/(W||1),iron=part('iron'),silver=part('silver'),glass=part('glass')+part('star');
  if(iron)fine(iron,60+L,6,20,p=>lampRare(p,keyDeep()&&p>=8&&Math.random()<.3?pick(GREAT):0));
  if(silver){const c=[...SHC].sort(()=>Math.random()-.5);some([c[0]],silver*.15,60);some([c[1]],silver*.1,40);some(SHG,silver*.45,60);some(SHT,silver*.15,5);const n=roll(silver*.15/worthG('prism'));if(n)o.push({k:'prism',n});}
  if(glass){const K=keyDeep()?.2:0;some(SHT,glass*.4,14);fine(glass*(.6-K),500+8*L,5,2.5,lampRelic);const n=K?roll(glass*K/600):0;if(n)o.push({k:'key',id:keyRw(1).id,n});}
  const w=shipWonder(l,f);if(Math.random()<w)o.push(wonder(w,l.star>0));
  if(!o.length)o.push({k:'glim',n:Math.max(1,Math.round(V*.6))});return o;}
// ---- she leaves
function shipSend(l,f){const e=prog.exp;e.seen=Date.now();if(e.trips.length||!shipOpen()||!FARS[f]||loadW(l)<shipMin()||loadW(l)>shipHold()||OREK.some(k=>(l[k]||0)>oreN(k)||(l[k]||0)<0))return false;
  const lose=shipLose(l,f),w=shipWonder(l,f),loot=shipLoot(l,f),ms=shipMs(f),ok=Math.random()*100>=lose;for(const k of OREK)e.ore[k]-=l[k]||0;
  e.trips.push({st:'away',who:pick(Object.keys(CREW)),place:'mine',far:f,safe:100-lose,w,val:Math.round(mapWorth()*shipMaps(l,f)),L:Math.max(LAMPFROM,topL()),dur:ms,end:Date.now()+ms,ok,ore:{...l},loot,esc:0,full:0,part:0,met:0});e.far=f;e.n++;save();Cloud.queue(hid,true);return true;}
// what the clock did since the last look. Gives the ships that came in. A clock set back moves the end back with it, so nobody is ever stuck out there
let lampNews=[];
function lampTick(){const e=prog.exp,n=Date.now(),d=e.seen&&n<e.seen-5000?n-e.seen:0,over=[];e.seen=n;if(d){for(const t of e.trips)if(t.st==='away')t.end+=d;if(e.idle)e.idle+=d;}
  for(const t of e.trips)if(t.st==='away'){t.end=Math.min(t.end,n+t.dur);if(t.end<=n){t.st=t.ok?'home':'lost';t.met=0;over.push(t);}}return over;}
// once a second while you play. News waits for a quiet moment: in town, or when the map is clear
function lampBeat(){if(G.title||!prog.exp)return;const over=lampTick(),dug=digIdle();if(dug)toast(`<b>Your miners kept digging while you were away.</b> ${OREK.filter(k=>dug[k]).map(k=>`${num(dug[k])} ${ORE[k].n}`).join(', ')}`,8000);if(!prog.exp.trips.length&&!lampNews.length)return;const town=G.mode==='town',open=$('#vNpc').classList.contains('on')&&who&&who.id==='lamp';
  if(over.length){save();lampNews.push(...over);if(open){shipTab='ship';lampUnpack();renderNpc();}}
  for(const el of document.querySelectorAll('[data-lend]'))el.textContent=leftTxt(el.dataset.lend-Date.now());
  if(open)lampNews=[];if(!lampNews.length||!(town||G.cleared)||$('.veil.on'))return;const t=lampNews.find(t=>prog.exp.trips.includes(t));lampNews=[];if(!t)return;
  if(t.st==='home'){if(!town)toast('A horn in the mist: <b>your ship is home</b>. Hessa keeps her cargo for you',6000);}else if(t.st==='lost'){SND.descend();toast('The great lantern flickers. <b>Your ship did not come home</b>. Hessa knows who has her',7000);}}
setInterval(lampBeat,1000);
// ---- after a loss: let her go, or get her back. Whoever sailed her always comes home
function lampGiveUp(t){if(!t||!['lost','ready'].includes(t.st))return false;endTrip(t);save();return true;}
function lampLose(){const t=huntTrip();if(!t)return;endTrip(t);G.lairLost=t.who;}
// ---- the cargo into your bag. What does not fit stays on board
function lampTake(t){if(!t||t.st!=='home')return true;const keep=[];if(!t.told){t.told=1;const e=prog.exp;if(t.loot.some(q=>q.won))e.luck=0;else if(t.w)e.luck=Math.min(LUCKTOP,(e.luck||0)+t.w*.2);}
  for(const q of t.loot){if(q.k==='glim')inv.glimmer+=q.n;else if(q.k==='prism')inv.prism+=q.n;else if(q.k==='shard')inv.shards[q.id]=(inv.shards[q.id]||0)+q.n;else if(q.k==='key'){prog.keys=prog.keys||{};prog.keys[q.id]=keyN(q.id)+q.n;}
    else if(inv.bag.length<BAG){q.it.id=uid++;inv.bag.push(q.it);G.newBag++;if(q.it.rarity==='relic'||q.it.rarity==='star'){if(q.it.rarity==='star')G.starsFound++;else G.relicsFound++;prog.codex[q.it.name]=(prog.codex[q.it.name]||0)+1;}}else keep.push(q);}
  t.loot=keep;if(keep.length){save();return false;}endTrip(t);refresh();save();return true;}
// ---- the last step of the miners: they dig while you are away, up to ten hours. One hour is about one map
const IDLEMAX=10;
function digIdle(){const e=prog.exp;if(digLv('crew')<5)return null;const n=Date.now(),h=clamp((n-(e.idle||n))/36e5,0,IDLEMAX);e.idle=n;if(h<.25)return null;const got=no4();
  for(const k of OREK){got[k]=roll(k==='star'?h*starOdds()*starPer():h*VEINS[digLv('nose')]*oreShare(k)*veinOre(k));e.ore[k]+=got[k];}save();return got;}
// ---- saves
function loadTrip(x,d){if(!x||!['away','home','lost','trail','ready','fight'].includes(x.st)||!CREW[x.who]||!FARS[x.far]||!Array.isArray(x.loot))return null;
  return{st:x.st==='trail'?'ready':x.st,who:x.who,place:'mine',far:x.far,safe:x.safe|0,w:clamp(+x.w||0,0,1),val:Math.max(0,x.val|0),L:clamp(x.L|0,LAMPFROM,999),dur:+x.dur>0?+x.dur:3e5,end:+x.end>0?+x.end:Date.now(),ok:!!x.ok,esc:x.esc|0,full:x.full?1:0,part:x.part?1:0,met:0,told:x.told?1:0,ore:cleanOre(x.ore),
    loot:x.loot.filter(q=>q&&(q.k==='item'?okItem(q.it):q.n>0&&(q.k==='shard'?SHARDS[q.id]:q.k==='key'?APEX[q.id]:['glim','prism'].includes(q.k)))).map(q=>q.k==='item'?{k:'item',it:fixItem(q.it,d),...(q.won?{won:1,o:q.o}:{})}:q)};}
const cleanOre=o=>Object.fromEntries(OREK.map(k=>[k,clamp(Math.floor(+(o||{})[k]||0),0,1e9)]));
// what the carts of the old expedition had cost, step by step. All of it comes back
const OLDCARTS=[[300,3],[1200,10],[3500,25],[8000,50],[16000,80]];
// gives the items that came back with it
function loadExp(p,d){const e=newExp(),x=p.exp,back=[];G.shipNote=null;if(x&&typeof x==='object'){e.seen=+x.seen||0;e.fast=x.fast?1:0;e.won=x.won|0;
    for(const q of Array.isArray(x.trips)?x.trips:[x]){const t=loadTrip(q,d);if(t&&!e.trips.some(o=>o.who===t.who))e.trips.push(t);}
    if(x.xv===3){e.n=x.n|0;e.ore=cleanOre(x.ore);for(const k in e.up)e.up[k]=clamp((x.up||{})[k]|0,0,5);e.luck=clamp(+x.luck||0,0,LUCKTOP);e.idle=+x.idle||0;e.far=clamp(x.far|0,0,2);}
    else{ // a hero from the lantern expedition. Whoever is still out there comes home with a full pack, their gear lies in your bag, and the carts are paid back
      for(const t of e.trips)if(t.st!=='fight'){t.st='home';t.ok=true;}
      let g=0,pr=0;for(const c of OLDCARTS.slice(0,clamp(x.cart|0,0,5))){g+=c[0];pr+=c[1];}inv.glimmer+=g;inv.prism+=pr;
      const ids=new Set([...inv.bag,...Object.values(inv.equip),...e.trips.flatMap(t=>t.loot).map(q=>q.it)].filter(Boolean).map(i=>i.id));
      for(const k in x.gear||{})for(const s in x.gear[k]||{}){let it=x.gear[k][s];if(!okItem(it))continue;it=fixItem(it,d);it.id=it.id|0;uid=Math.max(uid,it.id+1);if(!it.id||ids.has(it.id))it.id=uid++;ids.add(it.id);inv.bag.push(it);back.push(it);}
      if(x.n|0){e.ore.iron=80;e.ore.silver=G.maxLevel>=ORE.silver.lv?30:0;}
      if(x.n|0||g||back.length)G.shipNote={g,p:pr,n:back.length};}}
  prog.exp=e;if(G.shipNote)e.note=G.shipNote;else if(x&&x.xv===3&&x.note)e.note={g:x.note.g|0,p:x.note.p|0,n:x.note.n|0};{const was=e.seen;G.lampAway=lampTick().length&&Date.now()-was>12e4?Date.now()-was:0;}
  const f=huntTrip();if(f){if(f.esc<1){f.esc++;f.st='ready';}else{lampLose();G.lairLost=null;}}return back;} // the page closed during the fight: once the way is still open, the second time it counts as lost
// ---- the lair: one life, no way back, and whoever is in the cage watches
const inLair=()=>G.mode==='level'&&G.info&&G.info.apex==='snuffer',LAIRSEE=520,lairCap=()=>[.35,.42,.5][(huntTrip()||{far:1}).far]; // one mistake is never the end
// whoever sits in the cage lifts you up once
function lairHold(){const t=huntTrip(),b=G.boss;if(!t||!inLair()||G.lairUp||!b||b.dead)return false;G.lairUp=1;P.life=ST.maxLife*.6;P.es=ST.maxEs;P.ifr=3;P.flask=Math.max(1,P.flask);teles=[];shots=[];FX.pillar(P.x,P.y,170);if(G.cage)FX.pillar(G.cage.x,G.cage.y,110);SND.phoenix();G.slowT=.8;G.slowTo=.3;UI.banner(`${CREW[t.who].n} holds up a light for you`,'That works only once','#ffd890',3);return true;}
function startLair(e){if(!e||e.st!=='ready'||huntTrip())return;e.st='fight';save();const F=FARS[e.far];BOSSES.snuffer.hp=F.hp;APEX.snuffer.hard=F.hard;APEX.snuffer.marks=e.far?[.75,.5,.25]:[.66,.33];G.modIds=[];computeMod();forgetLevel();closeAll(true);G.portalLatch=false;genRift(e.L,'snuffer');G.lives=1;G.lairUp=0;G.tw={see:LAIRSEE};
  const [cx,cy,R]=arena(),q=openNear(cx-R*.55,cy-R*.55,cx,cy);G.cage={m:CREW[e.who].m,x:q[0],y:q[1],face:Math.PI/4,s:.3,walk:0,go:null};SND.portal();after(1.5,()=>toast(`${CREW[e.who].n} sits in the cage and can lift you up <b>once</b>. There is no way back`,5000));}
function lairWon(b){const e=huntTrip();if(!e)return;const X=prog.exp,N=CREW[e.who].n,I=LAMPREL,odds=[40,22,7].map(v=>v*[.8,1,1.6][e.far]);G.boss=null;G.bossAwake=false;G.slowT=1.8;G.slowTo=.15;G.trauma=1;G.flash=.9;G.flashC=[1,.8,.4];SND.bossDie();shots=[];teles=[];G.tw={};for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  if(G.cage){G.cage.open=1;FX.pillar(G.cage.x,G.cage.y,90);}hoard(b,10,[['rare',40],['glimmer',30],['prism',14],['magic',10]]);
  const first=!X.won;X.won++;let any=false;after(2.1,()=>{I.forEach((q,i)=>{if(Math.random()*100<odds[i]||first&&i===0||i===1&&!any&&X.won%4===0){any=true;after(.35*i,()=>dropThe(b,q));}});if(Math.random()<[.35,.6,1][e.far])after(1.2,()=>dropBx(b,'snuffer'));if(Math.random()<[0,.01,.03][e.far])after(1.6,()=>dropShardOf(b,'eternal'));});
  e.st='home';e.full=1;e.met=0;after(1.2,()=>UI.banner('The ship is yours again',`${N} sails her home with everything`,'#ffd890',4));areaDone(b,1.1);save();}
const FLAMEC=[2.6,1.4,.35];
Object.assign(BSAY,{flame:['Carry the flame to the cage','#ffcf80'],lit:['Stay in the light','#ffcf80']});
Object.assign(BOSS_ATK,{
  // he drinks the light of the hall. The last flame lies on the far side, and only the cage can hold it
  flame(b){const [cx,cy,R]=arena(),C=G.cage||{x:cx,y:cy},a=Math.atan2(cy-C.y,cx-C.x)+rnd(-.5,.5),f=openNear(cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62,cx,cy),T=b.rage?10:12;let has=0,next=1.8;goMid(b);SND.windup('void',2);
    const over=()=>{if(G.tw)G.tw.see=LAIRSEE;};
    mech(b,{hold:1,want:()=>has?[C.x,C.y]:f,step(){const t=this.t;if(t<2)shots=[];if(G.tw)G.tw.see=lerp(LAIRSEE,has?330:260,Math.min(1,t/(T*.75)));if(!has&&Math.hypot(P.x-f[0],P.y-f[1])<50){has=1;SND.shrine();FX.ring(P.x,P.y,70,0xffc060);}
        if(t>=next&&t<T-.7){next=t+(b.rage?1:1.35);const q=lead(.5);tele({k:'c',x:q[0],y:q[1],r:64,dur:1,dmg:b.dmg*.9,c:b.def.glow});}
        if(has&&Math.hypot(P.x-C.x,P.y-C.y)<78){over();FX.pillar(C.x,C.y,150);G.flash=.5;G.flashC=[1,.8,.4];daze(b,3.4,'The light burns his eyes');return false;}
        if(t<T)return;over();G.flash=.4;G.flashC=[.3,.2,.5];SND.boom(1);G.trauma=.9;FX.blast(P.x,P.y,170,'void',true);hurt(b.dmg*1.6,'dark');return false;},
      draw(put,ground,t){const x=(has?P.x:f[0])*U,z=(has?P.y:f[1])*U,y=has?3.1:1.1,w=Math.sin(t*13)*.1;put({bA:[x,y-.5,z],bB:[x+w,y+.8,z],bC:[...FLAMEC,2],bW:[.9,1]});if(!has){ground(f[0],f[1],50,50,7,0,FLAMEC,1.6);put({bA:[x,0,z],bB:[x,9,z],bC:[1.5,.8,.2,.7],bW:[1.1,1]});}
        ground(C.x,C.y,78,78,7,0,has?SAFEC:[.8,.6,.3],has?1.8:.7);if(has)put({bA:[C.x*U,0,C.y*U],bB:[C.x*U,9,C.y*U],bC:[.3,1.5,.8,.8],bW:[1.2,1]});{const a=Math.atan2((has?C.y:f[1])-P.y,(has?C.x:f[0])-P.x),d=Math.hypot((has?C.y:f[1])-P.y,(has?C.x:f[0])-P.x);if(d>150)lampArrow(put,P.x,P.y,a,62+6*Math.sin(t*7),has?[.4,1.9,1]:FLAMEC);}const k=this.t/T;ground(cx,cy,R*1.2*(1-k)+40,R*1.2*(1-k)+40,7,0,[1.1,.12,.08],.4);}});b.cast=.6;},
  // he puts out every light but one, and that one wanders. It starts where you stand. Outside it the dark bites, a little at a time
  lit(b){const [cx,cy,R]=arena(),T=b.rage?8.5:8,r=b.rage?130:150,sp=b.rage?122:100;let x=P.x,y=P.y,to=null,out=0,bite=0,wait=1.3;b.hide=true;teles=[];shots=[];FX.vanish(b);SND.shade(1);if(G.tw)G.tw.see=640;
    const next=()=>{const a=Math.atan2(y-cy,x-cx)+Math.PI+rnd(-1.1,1.1),d=R*rnd(.2,.6);to=openNear(cx+Math.cos(a)*d,cy+Math.sin(a)*d,cx,cy);};
    mech(b,{hold:1,lit:1,pos:()=>[x,y],step(dt){const t=this.t;b.dash=null;if(t<3.4){shots=[];if(teles.length)teles=teles.filter(q=>q.k==='p');} // nothing he started before this may land in the light
        b.immune=Math.max(b.immune,.15);
        if((wait-=dt)<=0){if(!to)next();const dx=to[0]-x,dy=to[1]-y,l=Math.hypot(dx,dy);if(l<6){to=null;wait=.45;}else{const s=Math.min(l,sp*dt);x+=dx/l*s;y+=dy/l*s;}}
        if(t>1.3&&Math.hypot(P.x-x,P.y-y)>r+8){out+=dt;if((bite-=dt)<=0){bite=.7;hurt(b.dmg*.22,'dark');FX.ring(P.x,P.y,46,0x9a50ff);}}
        if(t<T)return;if(G.tw)G.tw.see=LAIRSEE;const q=openNear(x+60,y,cx,cy);b.x=q[0];b.y=q[1];b.hide=false;b.immune=0;FX.pillar(x,y,90);if(out<1.2)daze(b,3.2,'The light finds him');return false;},
      draw(put,ground,t){const k=1+.02*Math.sin(t*5),X=x*U,Z=y*U;ground(x,y,r,r,0,0,[1,.62,.2],.34);ground(x,y,r*k,r*k,7,0,FLAMEC,2.2);put({bA:[X,0,Z],bB:[X,10,Z],bC:[1.5,.85,.25,.55],bW:[1.6,1.2]});if(to){const d=Math.hypot(to[0]-x,to[1]-y);for(let i=1;i<4;i++){const f=Math.min(1,(r+26*i)/(d||1));if(d>r+26*i)ground(x+(to[0]-x)*f,y+(to[1]-y)*f,9,9,0,0,FLAMEC,.9-.2*i);}}}});b.cast=.6;},
});
// a bright arrow on the ground that starts at you
function lampArrow(put,x,y,a,d,c){const C=Math.cos(a),S=Math.sin(a),at=(l,s)=>[(x+C*l-S*s)*U,.35,(y+S*l+C*s)*U],tip=at(d+46,0);for(const [A,w] of [[at(d,0),.2],[at(d+24,18),.24],[at(d+24,-18),.24]])put({bA:A,bB:tip,bC:[...c,2],bW:[w,2]});}
function drawCage(put,ground,t){const c=G.cage;if(c.open||!inLair())return;const x=c.x*U,z=c.y*U,w=1.5;put({bA:[x,3,z],bB:[x,12,z],bC:[1.3,.75,.25,.4],bW:[.8,1]});for(let i=0;i<8;i++){const a=i*TAU/8,X=x+Math.cos(a)*w,Z=z+Math.sin(a)*w;put({bA:[X,0,Z],bB:[X,3.9,Z],bC:[.62,.5,.36,1.6],bW:[.16,2]});const A=a+TAU/8;for(const h of [.15,3.9])put({bA:[X,h,Z],bB:[x+Math.cos(A)*w,h,z+Math.sin(A)*w],bC:[.62,.5,.36,1.6],bW:[.18,2]});put({bA:[X,3.9,Z],bB:[x,5,z],bC:[.5,.4,.3,1.4],bW:[.14,2]});}}
// ---- what his things do
const nearFoe=()=>P.lnN>0;
function lampMore(m){const s=ST.sp;let k=1;if((s.lnlight||ST.bxsee)&&Math.hypot(m.x-P.x,m.y-P.y)<260+(m.r||0))k*=(s.lnlight?1.25:1)*(1+(ST.bxsee||0)/100);if(s.lnwick&&P.wkT>G.t)k*=1+.02*(P.wk||0);return k;}
function lampHit(m,d){const s=ST.sp;if(lampHit.on||m.dead)return;if(s.lnwick&&(m.rar==='rare'||m.type==='boss')){P.wk=P.wkT>G.t?Math.min(20,(P.wk||0)+1):1;P.wkT=G.t+3;}
  if(s.lnsnuff&&!(P.snT>G.t)){P.snT=G.t+2;lampHit.on=true;try{rawDmg(m,d*4,CL().el);}finally{lampHit.on=false;}FX.blast(m.x,m.y,54,'fire',true);SND.thud();}}
function lampStep(dt){if((ST.sp.lnlight)&&(P.lnT=(P.lnT||0)-dt)<=0){P.lnT=.3;P.lnN=0;query(P.x,P.y,260,()=>P.lnN++);}}
const lampTakeX=()=>(ST.sp.lnlight&&nearFoe()?.85:1)*(1-(ST.bxbrave||0)/100);
// ---- Hessa calls you when the ship is in, or lost, or when you own ore and never looked
const npcCalls=n=>n.id==='capt'?prog.bounties.some(b=>b.have>=b.n):n.id==='lamp'&&shipOpen()&&(prog.exp.trips.some(t=>['home','lost','ready'].includes(t.st))||!prog.seen.ship);
