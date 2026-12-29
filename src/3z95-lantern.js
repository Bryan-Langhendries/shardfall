// ============================================================ the Lantern Expedition: you load a basket, a villager trades it out there for something better, and you decide what a lost one is worth
// prog.exp.trips: one for each villager out there. st away, home, lost, ready (paid, the door is open) or fight. What they find is fixed when they leave, so what you see is what you fight for
SUFFIX.add('bxbrave');
const newExp=()=>({trips:[],cart:0,gear:{},asks:{},last:null,seen:0,fast:0,crew:{},n:0,won:0,xv:2}),crewXp=k=>prog.exp.crew[k]|0,crewRank=k=>{const x=crewXp(k);let r=0;while(r<5&&x>=RANKAT[r+1])r++;return r;},lampOpen=()=>G.maxLevel>=LAMPFROM||G.riftMax>0;
const tripOf=k=>prog.exp.trips.find(t=>t.who===k),huntTrip=()=>prog.exp.trips.find(t=>t.st==='fight'),endTrip=t=>{prog.exp.trips=prog.exp.trips.filter(q=>q!==t);},lampSlots=()=>G.maxLevel>=40?3:2;
// ---- what things are worth in Glimmer, close to what Pell asks for them. No Shackled Orb and no Twinning Orb goes on the road
const SHC=['chaos','temper','sever','seed','twist'],SHG=['crown','whet','anchor'],SHT=['zenith','soul'],lampS=()=>1+G.maxLevel/30;
const worthG=id=>{const L=G.maxLevel;return id==='glim'?1:id==='prism'?20+L:id==='chaos'?3+L/10:SHC.includes(id)?3.7+L*.12:SHG.includes(id)?17+L/2:150+5*L;};
const gearG=it=>it.rarity==='star'?4*(40+G.maxLevel):it.rarity==='relic'?40+G.maxLevel:Math.max(1,Math.round(salvageValue(it).g*1.5));
// ---- a load: {glim, sh:{id:n}, items:[ids]}. Fated Orbs ride along with the shards
const loadItems=l=>l.items.map(id=>inv.bag.find(i=>i.id===id)).filter(Boolean),loadVal=l=>Math.round((l.glim||0)+Object.entries(l.sh).reduce((s,[id,n])=>s+n*worthG(id),0)+loadItems(l).reduce((s,i)=>s+gearG(i),0));
const cartCap=(k=cartLv())=>CARTS[k].x; // the cart grows with prog.exp.cart
const roadCap=(who,far,k)=>Math.round(FARS[far].cap*lampS()*(1+.2*crewRank(who))*cartCap(k)*crewMods(who).cap/10)*10,roadMin=(who,far)=>Math.round(FARS[far].cap*lampS()*.1/5)*5;
const roadSafe=(who,far,v)=>{const F=FARS[far];return clamp(Math.round(F.safe-F.drop*Math.min(1,v/roadCap(who,far))+3*crewRank(who)+(who==='marga'?8:0)+(who==='osk'&&far===2?14:0)+crewMods(who).safe),5,95);};
// ---- trips run on the real clock, also while the game is closed. fast: heroes made with the name tester wait seconds where others wait minutes
const roadMs=(who,far)=>FARS[far].min*6e4*(who==='wenna'?.75:1)*(1-crewMods(who).fast/100)/(prog.exp.fast?60:1),ASKMS=4*36e5;
const durTxt=ms=>{const m=Math.round(ms/6e4);return ms<9e4?`${Math.max(1,Math.round(ms/1000))} sec`:m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`;},leftTxt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return s>=3600?`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')} min`:`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const hhmm=t=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;},backAt=t=>`${new Date(t).toDateString()===new Date().toDateString()?'':'tomorrow '}${hhmm(t)}`;
// ---- a place can ask for something. Bring all of it and everything they find there is a third more
const ASKUP=1.3,askEnd=()=>Date.now()+ASKMS*rnd(.7,1.3),askN={chaos:12,temper:6,sever:6,seed:6,twist:6,crown:2,whet:2,anchor:2,prism:3};
const askMany=id=>Math.round(askN[id]*[1,1.5,2,3,4,6][cartLv()]);
function askFor(){if(Math.random()<.5)return{k:'slot',id:pick(SLOTS.filter(s=>s!=='weapon'&&s!=='amulet')),n:2,until:askEnd()};const id=pick(['chaos','temper','sever','seed','twist','crown','whet','anchor','prism']);return{k:'sh',id,n:askMany(id),until:askEnd()};}
function lampAsks(){const A=prog.exp.asks;if(!Object.keys(A).length){const l=Object.keys(ROADS).sort(()=>Math.random()-.5);A[l[0]]=askFor();A[l[1]]=askFor();A[l[2]]={k:'',until:Date.now()+36e5};}return A;}
const askHave=(a,l)=>a.k==='slot'?loadItems(l).filter(i=>i.slot===a.id).length:a.k==='sh'?l.sh[a.id]||0:0,askMet=(place,l)=>{const a=lampAsks()[place];return !!a&&!!a.k&&askHave(a,l)>=a.n;};
// ---- what comes back. One list for both: the window shows it as a forecast, and the pack is rolled from it
const packVal=(who,far,v,met)=>{const F=FARS[far],cap=roadCap(who,far),c=Math.min(v,cap);return (F.base*lampS()*(G.maxLevel<30?.5:1)+c*lerp(F.mul[0],F.mul[1],c/cap))*(who==='tobin'?1.1:1)*crewMods(who).back*(met?ASKUP:1);};
// a big load brings better things, not more of them. x: how many plain ones the money buys. Gives how many come, and how good each is: worth so many plain ones
function fewGood(x,most,best){const n=Math.min(most,x<=2?x:2+(x-2)*.3);return[n,n?clamp(x/n,1,best):1];}
// the names for that. rare: 0 plain, 1 good, 2 excellent with two top stats, 3 masterwork with three. relic: how well its numbers rolled
const lampGrade=(k,p)=>(k==='relic'?[1.5,2.2]:[2,5,12]).filter(q=>p>=q).length;
// each entry: what, how many, how good. What finds no place in the pack comes back as Glimmer
function lampPlan(place,V){const L=G.maxLevel,relW=800+28*L,rich=clamp(2.4-(L-15)*.026,1.25,2.4),o=[];let left=V; // rich: what a shard costs out there against what it is worth, more at the start, where shards should stay scarce
  const some=(k,part,price,most)=>{const n=Math.min(most,part/price);left-=n*price;o.push([k,n]);},fine=(k,part,price,most,best)=>{const [n,p]=fewGood(part/price,most,best);left-=n*p*price;o.push([k,n,p]);};
  if(place==='mine'){some('common',.3*V,(3.5+L*.11)*rich,10+.6*L);some('good',.35*V,worthG('crown')*rich,3+.35*L);some('top',Math.max(.25*V,left-.35*V),worthG('soul')*rich,Math.max(1,.42*L-5));}
  else if(place==='field'){fine('rare',.5*V,60+L,6,20);fine('relic',left-.15*V,relW,3,2.5);}
  else if(keyDeep()){some('key',.45*V,600,6);fine('bx',left-.15*V,1500,3,5);}
  else{some('prism',.5*V,worthG('prism')*1.2,10+1.5*L);fine('relic',Math.min(left-.15*V,.6*V),relW,3,2.5);}
  // a load too big for what the place has: they trade the rest for fine rares and the best shards, and only then for Glimmer
  if(V>4000&&left>.35*V&&!o.some(q=>q[0]==='rare'||q[0]==='bx'))fine('rare',left-.3*V,60+L,4,20);if(V>4000&&left>.35*V&&!o.some(q=>q[0]==='top'))some('top',left-.3*V,worthG('soul')*rich,8);
  o.unshift(['glim',left]);return o;}
// a rare worth p plain ones: the best of several for your build, and from excellent on with top stats. bx: a boss stat goes on first
function lampRare(p,bx){const n=Math.min(16,1+Math.floor((p-1)*1.5)),g=lampGrade('rare',p),it=n<2?makeItem('rare',rewardIl()):bestRare(pick(dropKinds()),n);if(bx)putBx(it,bx);if(g<2)return it;
  while(modCount(it)<5&&addOne(it));const t=topTier(it);for(const a of it.affixes.filter(a=>real(a)&&a.t).sort(()=>Math.random()-.5).slice(0,g))if(a.t>t)Object.assign(a,rollMod(AFFBY[a.id],t,homeV(a.id,it),it.ilvl||1));return it;}
function lampRelic(p){const it=makeItem('relic',rewardIl()),k=[0,.45,.8][lampGrade('relic',p)];if(k)for(const a of it.affixes)if(a.hi>a.lo)a.v=Math.max(a.v,Math.round(a.lo+(a.hi-a.lo)*k));return it;}
const roll=x=>Math.floor(x)+(Math.random()<x%1?1:0);
function lampLoot(place,V,who,far){const l=[],add=(id,n)=>{if(n>0){const h=l.find(q=>q.k==='shard'&&q.id===id);if(h)h.n+=n;else l.push({k:'shard',id,n});}};
  for(const [k,x,p=1] of lampPlan(place,V)){const thing=k==='rare'||k==='relic'||k==='bx',n=roll(x<3||thing?x:x*rnd(.85,1.15));if(!n)continue;
    if(k==='glim')l.push({k:'glim',n});else if(k==='prism')l.push({k:'prism',n});else if(k==='eternal')add('eternal',1);else if(k==='key')l.push({k:'key',id:keyRw(1).id,n});
    else if(k==='common'){const c=[...SHC].sort(()=>Math.random()-.5),a=Math.ceil(n*rnd(.5,.75));add(c[0],a);add(c[1],n-a);}
    else if(k==='good'||k==='top'){const c=k==='good'?SHG:SHT;for(let i=0;i<n;i++)add(pick(c),1);}
    else if(thing)for(let i=0;i<n;i++)l.push({k:'item',it:k==='relic'?lampRelic(p):lampRare(p,k==='bx'?pick(GREAT):0)});}
  const J=jackRoll(who,place,far,V);if(J)l.push(J);
  if(!l.length)l.push({k:'glim',n:Math.max(1,Math.round(V*.2))});return l;}
// what a villager saves when they drop the rest and run: about a third, and never the best pieces
const lampPart=(l,f=.35)=>{const o=[],R=l.filter(q=>q.k==='item'&&q.it.rarity==='rare'&&!q.it.affixes.some(a=>a.bx));o.push(...R.slice(0,Math.ceil(R.length*f)));for(const q of l)if(q.k!=='item'&&q.id!=='eternal'){const n=Math.round(q.n*f);if(n)o.unshift({...q,n});}return o;};
const lampG=t=>Math.round(Math.max(FARS[t.far].g*(1+topL()/40),(t.val||0)*.2)/5)*5,lampP=t=>FARS[t.far].p;
function lampSend(who,place,far,l){const e=prog.exp,v=loadVal(l),items=loadItems(l);if(tripOf(who)||e.trips.length>=lampSlots()||!lampOpen()||v<roadMin(who,far)||v>roadCap(who,far)||l.glim>inv.glimmer||Object.entries(l.sh).some(([id,n])=>n>shardN(id)))return false;
  const met=askMet(place,l),val=packVal(who,far,v,met),safe=roadSafe(who,far,v),ok=Math.random()*100<safe,free=ok?0:outfitFree(who);inv.glimmer-=l.glim;for(const id in l.sh)if(id==='prism')inv.prism-=l.sh[id];else inv.shards[id]-=l.sh[id];inv.bag=inv.bag.filter(i=>!items.includes(i));
  e.trips.push({st:'away',who,place,far,safe,val:Math.round(val),L:Math.max(LAMPFROM,topL()),dur:roadMs(who,far),end:Date.now()+roadMs(who,far),ok:ok||!!free,free,load:{glim:l.glim,sh:{...l.sh},size:l.size},loot:lampLoot(place,val,who,far),esc:0,full:0,part:0,met:0});
  if(met)e.asks[place]={k:'',until:Date.now()+36e5};e.last={place,far,glim:l.glim,sh:{...l.sh},size:l.size};e.n++;save();return true;}
// what the clock did since the last look. Gives the trips that ended. A clock set back moves every end back with it, so nobody is ever stuck out there
let lampNews=[];
function lampTick(){const e=prog.exp,n=Date.now(),d=e.seen&&n<e.seen-5000?n-e.seen:0,over=[],A=e.asks;e.seen=n;if(d){for(const t of e.trips)if(t.st==='away')t.end+=d;for(const k in A)A[k].until+=d;}
  for(const k in A)if(A[k].until<=n)A[k]=askFor();for(const t of e.trips)if(t.st==='away'){t.end=Math.min(t.end,n+t.dur);if(t.end<=n){t.st=t.ok?'home':'lost';t.met=0;over.push(t);}}return over;}
// once a second while you play. News waits for a quiet moment: in town, or when the map is clear
function lampBeat(){if(G.title||!prog.exp||!prog.exp.trips.length&&!lampNews.length)return;const over=lampTick(),town=G.mode==='town',open=$('#vNpc').classList.contains('on')&&who&&who.id==='lamp';
  if(over.length){save();lampNews.push(...over);if(town)lampTown();if(open){if(over.some(t=>t.who===lampWho)&&lampView!=='outfit')lampUnpack();renderLamp();}}
  for(const el of document.querySelectorAll('[data-lend]'))el.textContent=leftTxt(el.dataset.lend-Date.now());
  if(open)lampNews=[];if(!lampNews.length||!(town||G.cleared)||$('.veil.on'))return;const l=lampNews.filter(t=>prog.exp.trips.includes(t)),N=l=>l.map(t=>`<b>${CREW[t.who].n}</b>`).join(' and '),back=l.filter(t=>t.st==='home'),gone=l.filter(t=>t.st==='lost'),free=back.filter(t=>t.free);lampNews=[];
  if(back.length&&!town)toast(`${N(back)} ${back.length>1?'are':'is'} back in Lanternrest, with a full pack${free.length?`. ${N(free)} fought free from ${shortBoss('snuffer')}!`:''}`,6000);if(gone.length){SND.descend();toast(`The great lantern flickers. ${N(gone)} did not come home. Hessa knows where to look`,7000);}}
setInterval(lampBeat,1000);
const lampXp=(k,n)=>{const r=crewRank(k);prog.exp.crew[k]=crewXp(k)+n;return crewRank(k)>r;};
// bring them home: a part of the loot, and what they learned
function lampGiveUp(t){if(!t||!['lost','ready'].includes(t.st))return;t.loot=lampPart(t.loot,outfitPart(t.who));t.st='home';t.full=0;t.met=0;t.part=1;}
function lampPay(t){const g=lampG(t),p=lampP(t);if(t.st!=='lost'||inv.glimmer<g||inv.prism<p)return false;inv.glimmer-=g;inv.prism-=p;t.st='ready';startLair(t);return true;}
function lampLose(){const t=huntTrip();if(!t||t.st!=='fight')return;const r=crewRank(t.who);prog.exp.crew[t.who]=r?(RANKAT[r-1]+RANKAT[r])>>1:0;outfitLost(t);endTrip(t);G.lairLost=t.who;}
// one villager's pack into yours. What does not fit stays with them
function lampTake(t){if(!t||t.st!=='home')return true;const keep=[];for(const q of t.loot){if(q.k==='glim')inv.glimmer+=q.n;else if(q.k==='prism')inv.prism+=q.n;else if(q.k==='shard')inv.shards[q.id]=(inv.shards[q.id]||0)+q.n;else if(q.k==='key'){prog.keys=prog.keys||{};prog.keys[q.id]=keyN(q.id)+q.n;}
    else if(inv.bag.length<BAG){q.it.id=uid++;inv.bag.push(q.it);G.newBag++;if(q.it.rarity==='relic'){G.relicsFound++;prog.codex[q.it.name]=(prog.codex[q.it.name]||0)+1;}}else keep.push(q);}
  t.loot=keep;if(keep.length){save();return false;}const up=lampXp(t.who,FARXP[t.far]*(t.full?3:1));endTrip(t);G.lampUp=up?t.who:null;refresh();save();return true;}
const sizeOk=n=>[0,1,2].includes(n)?n:-1; // how full: a little, half, all that fits, or -1 when you chose it yourself
function loadTrip(x,d){if(!x||!['away','home','lost','trail','ready','fight'].includes(x.st)||!CREW[x.who]||!ROADS[x.place]||!FARS[x.far]||!Array.isArray(x.loot))return null;
  return{st:x.st==='trail'?'ready':x.st, // up to version 125 there were signs to find first
    who:x.who,place:x.place,far:x.far,safe:x.safe|0,val:Math.max(0,x.val|0),L:clamp(x.L|0,LAMPFROM,999),dur:+x.dur>0?+x.dur:3e5*clamp(x.left|0,1,2),end:+x.end>0?+x.end:Date.now()+3e5*clamp(x.left|0,1,2),ok:!!x.ok,free:x.free?1:0,esc:x.esc|0,full:x.full?1:0,part:x.part?1:0,met:0,load:{size:sizeOk((x.load||{}).size),glim:Math.max(0,(x.load||{}).glim|0),sh:Object.fromEntries(Object.entries((x.load||{}).sh||{}).filter(([id,n])=>(askN[id]||SHT.includes(id))&&n>0))},
    loot:x.loot.filter(q=>q&&(q.k==='item'?okItem(q.it):q.n>0&&(q.k==='shard'?SHARDS[q.id]:q.k==='key'?APEX[q.id]:['glim','prism'].includes(q.k)))).map(q=>q.k==='item'?{k:'item',it:fixItem(q.it,d)}:q)};}
function loadExp(p,d){const e=newExp(),x=p.exp;if(x&&typeof x==='object'){for(const k in CREW)if(x.crew&&x.crew[k]>0)e.crew[k]=x.xv===2?Math.min(999,x.crew[k]|0):RANKAT[[1,3,6,10,15].filter(q=>x.crew[k]>=q).length];e.seen=+x.seen||0;e.fast=x.fast?1:0;e.n=x.n|0;e.won=x.won|0;
    for(const q of Array.isArray(x.trips)?x.trips:[x]){const t=loadTrip(q,d);if(t&&!e.trips.some(o=>o.who===t.who))e.trips.push(t);} // up to version 124 there was one trip, and it was the whole record
    for(const k in ROADS){const a=x.asks&&x.asks[k];if(a&&(a.t>0||a.until>0)&&(a.k===''||a.k==='slot'&&SLOTS.includes(a.id)||a.k==='sh'&&askN[a.id]))e.asks[k]={k:a.k,id:a.id,n:a.k==='slot'?2:clamp(a.n|0,askN[a.id],askN[a.id]*6),until:+a.until||Date.now()+a.t*12e5};}if(Object.keys(e.asks).length<3)e.asks={};
    const l=x.last;if(l&&ROADS[l.place]&&FARS[l.far]){e.last={size:sizeOk(l.size),place:l.place,far:l.far,glim:Math.max(0,l.glim|0),sh:{}};for(const id in l.sh||{})if(askN[id]||SHT.includes(id))e.last.sh[id]=Math.max(0,l.sh[id]|0);}}
  loadOutfit(e,x,d);e.cart=clamp((x&&x.cart)|0,0,9);
  prog.exp=e;{const was=e.seen;G.lampAway=lampTick().length&&Date.now()-was>12e4?Date.now()-was:0;}const f=e.trips.find(t=>t.st==='fight');if(f){if(f.esc<1){f.esc++;f.st='ready';}else{lampLose();G.lairLost=null;}}} // the page closed during the fight: once the door is still open, the second time it counts as lost
// ---- the lair: one life, no way back, and whoever is in the cage watches
const inLair=()=>G.mode==='level'&&G.info&&G.info.apex==='snuffer',LAIRSEE=520,lairCap=()=>[.35,.42,.5][(huntTrip()||{far:1}).far]; // one mistake is never the end
// whoever sits in the cage lifts you up once
function lairHold(){const t=huntTrip(),b=G.boss;if(!t||!inLair()||G.lairUp||!b||b.dead)return false;G.lairUp=1;P.life=ST.maxLife*.6;P.es=ST.maxEs;P.ifr=3;P.flask=Math.max(1,P.flask);teles=[];shots=[];FX.pillar(P.x,P.y,170);if(G.cage)FX.pillar(G.cage.x,G.cage.y,110);SND.phoenix();G.slowT=.8;G.slowTo=.3;UI.banner(`${CREW[t.who].n} holds up a light for you`,'That works only once','#ffd890',3);return true;}
function startLair(e){if(!e||e.st!=='ready'||huntTrip())return;e.st='fight';save();const F=FARS[e.far];BOSSES.snuffer.hp=F.hp;APEX.snuffer.hard=F.hard;APEX.snuffer.marks=e.far?[.75,.5,.25]:[.66,.33];G.modIds=[];computeMod();forgetLevel();closeAll(true);G.portalLatch=false;genRift(e.L,'snuffer');G.lives=1;G.lairUp=0;G.tw={see:LAIRSEE};
  const [cx,cy,R]=arena(),q=openNear(cx-R*.55,cy-R*.55,cx,cy);G.cage={m:CREW[e.who].m,x:q[0],y:q[1],face:Math.PI/4,s:.3,walk:0,go:null};SND.portal();after(1.5,()=>toast(`${CREW[e.who].n} sits in the cage and can lift you up <b>once</b>. There is no way back`,5000));}
function lairWon(b){const e=huntTrip(),X=prog.exp,N=CREW[e.who].n,I=LAMPREL,odds=[40,22,7].map(v=>v*[.8,1,1.6][e.far]);G.boss=null;G.bossAwake=false;G.slowT=1.8;G.slowTo=.15;G.trauma=1;G.flash=.9;G.flashC=[1,.8,.4];SND.bossDie();shots=[];teles=[];G.tw={};for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  if(G.cage){G.cage.open=1;FX.pillar(G.cage.x,G.cage.y,90);}hoard(b,10,[['rare',40],['glimmer',30],['prism',14],['magic',10]]);
  const first=!X.won;X.won++;let any=false;after(2.1,()=>{I.forEach((q,i)=>{if(Math.random()*100<odds[i]||first&&i===0||i===1&&!any&&X.won%4===0){any=true;after(.35*i,()=>dropThe(b,q));}});if(Math.random()<[.35,.6,1][e.far])after(1.2,()=>dropBx(b,'snuffer'));if(Math.random()<[0,.01,.03][e.far])after(1.6,()=>dropShardOf(b,'eternal'));});
  e.st='home';e.full=1;e.met=0;after(1.2,()=>UI.banner(`${N} is free`,'And walks home with everything','#ffd890',4));areaDone(b,1.1);save();}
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
// ---- town: whoever comes home walks up to the great lantern, and Hessa calls you when there is something to say
const npcCalls=n=>n.id==='capt'?prog.bounties.some(b=>b.have>=b.n):n.id==='lamp'&&lampOpen()&&(prog.exp.trips.some(t=>['home','lost','ready'].includes(t.st))||!prog.seen.lamp);
