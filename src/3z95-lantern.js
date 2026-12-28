// ============================================================ the Lantern Expedition: you load a basket, a villager trades it out there for something better, and you decide what a lost one is worth
// prog.exp.trips: one for each villager out there. st away, home, lost, trail, ready or fight. What they find is fixed when they leave, so what you see is what you fight for
SUFFIX.add('bxbrave');
const newExp=()=>({trips:[],asks:{},last:null,crew:{},n:0,won:0}),crewXp=k=>prog.exp.crew[k]|0,crewRank=k=>{const x=crewXp(k);let r=0;while(r<5&&x>=RANKAT[r+1])r++;return r;},lampOpen=()=>G.maxLevel>=LAMPFROM||G.riftMax>0;
const tripOf=k=>prog.exp.trips.find(t=>t.who===k),huntTrip=()=>prog.exp.trips.find(t=>['trail','ready','fight'].includes(t.st)),endTrip=t=>{prog.exp.trips=prog.exp.trips.filter(q=>q!==t);},lampSlots=()=>G.maxLevel>=40?3:2;
// ---- what things are worth in Glimmer, close to what Pell asks for them. No Eternal Lock and no Twin Mirror goes on the road
const SHC=['chaos','temper','sever','seed','twist'],SHG=['crown','whet','anchor'],SHT=['zenith','soul'],lampS=()=>1+G.maxLevel/30;
const worthG=id=>{const L=G.maxLevel;return id==='glim'?1:id==='prism'?20+L:id==='chaos'?3+L/10:SHC.includes(id)?3.7+L*.12:SHG.includes(id)?17+L/2:150+5*L;};
const gearG=it=>it.rarity==='star'?4*(40+G.maxLevel):it.rarity==='relic'?40+G.maxLevel:Math.max(1,Math.round(salvageValue(it).g*1.5));
// ---- a load: {glim, sh:{id:n}, items:[ids]}. Prisms ride along with the shards
const loadItems=l=>l.items.map(id=>inv.bag.find(i=>i.id===id)).filter(Boolean),loadVal=l=>Math.round((l.glim||0)+Object.entries(l.sh).reduce((s,[id,n])=>s+n*worthG(id),0)+loadItems(l).reduce((s,i)=>s+gearG(i),0));
const roadCap=(who,far)=>Math.round(FARS[far].cap*lampS()*(1+.2*crewRank(who))/10)*10,roadMin=(who,far)=>Math.round(FARS[far].cap*lampS()*.1/5)*5;
const roadSafe=(who,far,v)=>{const F=FARS[far];return clamp(Math.round(F.safe-F.drop*Math.min(1,v/roadCap(who,far))+3*crewRank(who)+(who==='marga'?8:0)+(who==='osk'&&far===2?14:0)),5,95);},roadMaps=(who,far)=>Math.max(1,FARS[far].maps-(who==='wenna'?1:0));
// ---- a place can ask for something. Bring all of it and everything they find there is a third more
const ASKUP=1.3,askN={chaos:12,temper:6,sever:6,seed:6,twist:6,crown:2,whet:2,anchor:2,prism:3};
function askFor(){if(Math.random()<.5)return{k:'slot',id:pick(SLOTS.filter(s=>s!=='weapon'&&s!=='amulet')),n:2,t:5};const id=pick(['chaos','temper','sever','seed','twist','crown','whet','anchor','prism']);return{k:'sh',id,n:askN[id],t:5};}
function lampAsks(){const A=prog.exp.asks;if(!Object.keys(A).length){const l=Object.keys(ROADS).sort(()=>Math.random()-.5);A[l[0]]=askFor();A[l[1]]=askFor();A[l[2]]={k:'',t:2};}return A;}
const askHave=(a,l)=>a.k==='slot'?loadItems(l).filter(i=>i.slot===a.id).length:a.k==='sh'?l.sh[a.id]||0:0,askMet=(place,l)=>{const a=lampAsks()[place];return !!a&&!!a.k&&askHave(a,l)>=a.n;};
// ---- what comes back. One list for both: the window shows it as a forecast, and the pack is rolled from it
const packVal=(who,far,v,met)=>(FARS[far].base*lampS()*(G.maxLevel<30?.5:1)+Math.min(v,roadCap(who,far))*FARS[far].mul)*(who==='tobin'?1.1:1)*(met?ASKUP:1);
function lampPlan(place,V){const L=G.maxLevel,relW=800+28*L,rich=clamp(2.4-(L-15)*.02,1.6,2.4),o=[]; // rich: what a shard costs out there against what it is worth, more at the start, where shards should stay scarce
 
  if(place==='mine')o.push(['glim',.1*V],['common',.3*V/((3.5+L*.11)*rich)],['good',.35*V/(worthG('crown')*rich)],['top',.25*V/(worthG('soul')*rich)]);
  else if(place==='field'){const q=.5*V/(60+L);o.push(['glim',.15*V],['rare',Math.min(6,Math.max(1,q))],['relic',Math.min(3,(.35*V+Math.max(0,q-6)*(60+L))/relW)]);}
  else if(keyDeep())o.push(['glim',.15*V],['key',.5*V/600],['bx',Math.min(2,.3*V/1500)]);
  else o.push(['glim',.15*V],['prism',.5*V/(worthG('prism')*1.2)],['relic',Math.min(2,.35*V/relW)]);
  if(L>=60)o.push(['eternal',Math.min(.02,V/3e5)]);return o;}
const roll=x=>Math.floor(x)+(Math.random()<x%1?1:0);
function lampLoot(place,V){const l=[],add=(id,n)=>{if(n>0){const h=l.find(q=>q.k==='shard'&&q.id===id);if(h)h.n+=n;else l.push({k:'shard',id,n});}},item=t=>{const it=makeItem(t,rewardIl());l.push({k:'item',it});return it;};
  for(const [k,x] of lampPlan(place,V)){const n=roll(x<1?x:x*rnd(.85,1.15));if(!n)continue;
    if(k==='glim')l.push({k:'glim',n});else if(k==='prism')l.push({k:'prism',n});else if(k==='eternal')add('eternal',1);else if(k==='key')l.push({k:'key',id:keyRw(1).id,n});
    else if(k==='common'){const c=[...SHC].sort(()=>Math.random()-.5),a=Math.ceil(n*rnd(.5,.75));add(c[0],a);add(c[1],n-a);}
    else if(k==='good'||k==='top'){const c=k==='good'?SHG:SHT;for(let i=0;i<n;i++)add(pick(c),1);}
    else for(let i=0;i<n;i++){const it=item(k==='relic'?'relic':'rare');if(k==='bx')putBx(it,pick(GREAT));}}
  if(!l.length)l.push({k:'glim',n:Math.max(1,Math.round(V*.2))});return l;}
// what a villager saves when they drop the rest and run: about a third, and never the best pieces
const lampPart=l=>{const o=[],R=l.filter(q=>q.k==='item'&&q.it.rarity==='rare'&&!q.it.affixes.some(a=>a.bx));o.push(...R.slice(0,Math.ceil(R.length*.35)));for(const q of l)if(q.k!=='item'&&q.id!=='eternal'){const n=Math.round(q.n*.35);if(n)o.unshift({...q,n});}return o;};
const lampG=t=>Math.round(Math.max(FARS[t.far].g*(1+topL()/40),(t.val||0)*.2)/5)*5,lampP=t=>FARS[t.far].p;
function lampSend(who,place,far,l){const e=prog.exp,v=loadVal(l),items=loadItems(l);if(tripOf(who)||e.trips.length>=lampSlots()||!lampOpen()||v<roadMin(who,far)||v>roadCap(who,far)||l.glim>inv.glimmer||Object.entries(l.sh).some(([id,n])=>n>shardN(id)))return false;
  const met=askMet(place,l),val=packVal(who,far,v,met),safe=roadSafe(who,far,v);inv.glimmer-=l.glim;for(const id in l.sh)if(id==='prism')inv.prism-=l.sh[id];else inv.shards[id]-=l.sh[id];inv.bag=inv.bag.filter(i=>!items.includes(i));
  e.trips.push({st:'away',who,place,far,safe,val:Math.round(val),L:Math.max(LAMPFROM,topL()),left:roadMaps(who,far),ok:Math.random()*100<safe,loot:lampLoot(place,val),step:0,esc:0,full:0,part:0,met:0});
  if(met)e.asks[place]={k:'',t:3};e.last={place,far,glim:l.glim,sh:{...l.sh}};e.n++;save();return true;}
// a map counts when it is not far below what you can do
function lampCleared(){const e=prog.exp;if(G.info.apex==='snuffer'||G.level<topL()-14)return;const A=lampAsks();for(const k in A)if(--A[k].t<=0)A[k]=askFor();
  const back=[],gone=[];for(const t of e.trips)if(t.st==='away'&&--t.left<=0){t.st=t.ok?'home':'lost';t.met=0;(t.ok?back:gone).push(`<b>${CREW[t.who].n}</b>`);}
  if(back.length)after(3.5,()=>toast(`${back.join(' and ')} ${back.length>1?'are':'is'} back in Lanternrest, with a full pack`,6000));if(gone.length)after(back.length?7:3.5,()=>{SND.descend();toast(`The great lantern flickers. ${gone.join(' and ')} did not come home`,7000);});}
const lampXp=(k,n)=>{const r=crewRank(k);prog.exp.crew[k]=crewXp(k)+n;return crewRank(k)>r;};
// bring them home: a part of the loot, and what they learned
function lampGiveUp(t){if(!t||!['lost','trail','ready'].includes(t.st))return;t.loot=lampPart(t.loot);t.st='home';t.full=0;t.met=0;t.part=1;}
function lampPay(t){const g=lampG(t),p=lampP(t);if(t.st!=='lost'||huntTrip()||inv.glimmer<g||inv.prism<p)return false;inv.glimmer-=g;inv.prism-=p;t.st='trail';t.step=0;save();return true;}
function lampLose(){const t=huntTrip();if(!t||t.st!=='fight')return;const r=crewRank(t.who);prog.exp.crew[t.who]=RANKAT[Math.max(0,r-1)];endTrip(t);G.lairLost=t.who;}
// one villager's pack into yours. What does not fit stays with them
function lampTake(t){if(!t||t.st!=='home')return true;const keep=[];for(const q of t.loot){if(q.k==='glim')inv.glimmer+=q.n;else if(q.k==='prism')inv.prism+=q.n;else if(q.k==='shard')inv.shards[q.id]=(inv.shards[q.id]||0)+q.n;else if(q.k==='key'){prog.keys=prog.keys||{};prog.keys[q.id]=keyN(q.id)+q.n;}
    else if(inv.bag.length<BAG){q.it.id=uid++;inv.bag.push(q.it);G.newBag++;if(q.it.rarity==='relic'){G.relicsFound++;prog.codex[q.it.name]=(prog.codex[q.it.name]||0)+1;}}else keep.push(q);}
  t.loot=keep;if(keep.length){save();return false;}const up=lampXp(t.who,t.full?3:1);endTrip(t);G.lampUp=up?t.who:null;refresh();save();return true;}
function loadTrip(x,d){if(!x||!['away','home','lost','trail','ready','fight'].includes(x.st)||!CREW[x.who]||!ROADS[x.place]||!FARS[x.far]||!Array.isArray(x.loot))return null;
  return{st:x.st,who:x.who,place:x.place,far:x.far,safe:x.safe|0,val:Math.max(0,x.val|0),L:clamp(x.L|0,LAMPFROM,999),left:clamp(x.left|0,1,FARS[x.far].maps),ok:!!x.ok,step:x.step|0,esc:x.esc|0,full:x.full?1:0,part:x.part?1:0,met:0,
    loot:x.loot.filter(q=>q&&(q.k==='item'?okItem(q.it):q.n>0&&(q.k==='shard'?SHARDS[q.id]:q.k==='key'?APEX[q.id]:['glim','prism'].includes(q.k)))).map(q=>q.k==='item'?{k:'item',it:fixItem(q.it,d)}:q)};}
function loadExp(p,d){const e=newExp(),x=p.exp;if(x&&typeof x==='object'){for(const k in CREW)if(x.crew&&x.crew[k]>0)e.crew[k]=Math.min(99,x.crew[k]|0);e.n=x.n|0;e.won=x.won|0;
    for(const q of Array.isArray(x.trips)?x.trips:[x]){const t=loadTrip(q,d);if(t&&!e.trips.some(o=>o.who===t.who))e.trips.push(t);} // up to version 124 there was one trip, and it was the whole record
    for(const k in ROADS){const a=x.asks&&x.asks[k];if(a&&a.t>0&&(a.k===''||a.k==='slot'&&SLOTS.includes(a.id)||a.k==='sh'&&askN[a.id]))e.asks[k]={k:a.k,id:a.id,n:a.k==='slot'?2:askN[a.id],t:a.t|0};}if(Object.keys(e.asks).length<3)e.asks={};
    const l=x.last;if(l&&ROADS[l.place]&&FARS[l.far]){e.last={place:l.place,far:l.far,glim:Math.max(0,l.glim|0),sh:{}};for(const id in l.sh||{})if(askN[id]||SHT.includes(id))e.last.sh[id]=Math.max(0,l.sh[id]|0);}}
  prog.exp=e;const f=e.trips.find(t=>t.st==='fight');if(f){if(f.esc<1){f.esc++;f.st='ready';}else lampLose();}} // the page closed during the fight: once the door is still open, the second time it counts as lost
// ---- the trail: the burnt out lantern of the one who is missing lies somewhere in your next map
const TRAIL=[N=>[`The lantern of ${N}`,'It is not broken. Something drank the light out of it'],N=>[`Drag marks, and a boot of ${N}`,'Whoever took them hums while he walks. He collects lights']];
function placeTrail(spots){const e=prog.exp&&huntTrip();if(!e||e.st!=='trail'||G.info.apex||G.level<topL()-14)return;const far=spots.filter(s=>events.every(q=>Math.hypot(q.x-s[0],q.y-s[1])>330)&&isOpen(s[0]+40,s[1])&&isOpen(s[0]-40,s[1])),s=far.length?pick(far):pick(spots);if(!s)return;events.push({type:'trail',x:s[0],y:s[1],state:'idle',t:0,r:0,kills:0,wave:0,mobs:[]});after(2.4,()=>toast(`You are on the trail of <b>${CREW[e.who].n}</b>. The amber mark on your map`,6000));}
XEV.trail=(e,dt,d)=>{if(e.state!=='idle'||d>54)return;const x=huntTrip();e.state='done';if(!x||x.st!=='trail')return;const [a,b]=TRAIL[Math.min(x.step,TRAIL.length-1)](CREW[x.who].n);x.step++;const end=x.step>=FARS[x.far].steps;if(end)x.st='ready';save();UI.banner(a,b,'#ffcf80',5);SND.descend();FX.pillar(e.x,e.y,70);G.trauma=Math.max(G.trauma,.4);
  // his shades come for the light
  for(let i=0;i<10;i++)after(1+i*.07,()=>{const q=i*TAU/10,p=openNear(e.x+Math.cos(q)*230,e.y+Math.sin(q)*230,e.x,e.y),m=spawnMob(i%3?'wisp':'husk',p[0],p[1],i<1?'rare':i<3?'magic':'normal');m.awake=true;m.extra=true;collide(m,m.r);FX.ring(m.x,m.y,30,0xffb24a);});
  after(5.5,()=>toast(end?`The trail ends at a stair without light. <b>Hessa</b> in town knows the way down`:'One more sign and you know where he sleeps',7000));};
// ---- the lair: one life, no way back, and whoever is in the cage watches
const inLair=()=>G.mode==='level'&&G.info&&G.info.apex==='snuffer',LAIRSEE=430;
function startLair(){const e=huntTrip();if(!e||e.st!=='ready')return;e.st='fight';save();const F=FARS[e.far];BOSSES.snuffer.hp=F.hp;APEX.snuffer.hard=F.hard;APEX.snuffer.marks=e.far?[.75,.5,.25]:[.66,.33];G.modIds=[];computeMod();forgetLevel();closeAll(true);G.portalLatch=false;genRift(e.L,'snuffer');G.lives=1;G.tw={see:LAIRSEE};
  const [cx,cy,R]=arena(),q=openNear(cx-R*.55,cy-R*.55,cx,cy);G.cage={m:CREW[e.who].m,x:q[0],y:q[1],face:Math.PI/4,s:.3,walk:0,go:null};SND.portal();after(1.5,()=>toast(`${CREW[e.who].n} is in the cage. You have <b>one life</b>, and there is no way back`,6000));}
function lairWon(b){const e=huntTrip(),X=prog.exp,N=CREW[e.who].n,I=LAMPREL,odds=[40,22,7].map(v=>v*[.8,1,1.6][e.far]);G.boss=null;G.slowT=1.8;G.slowTo=.15;G.trauma=1;G.flash=.9;G.flashC=[1,.8,.4];SND.bossDie();shots=[];teles=[];G.tw={};for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  if(G.cage){G.cage.open=1;FX.pillar(G.cage.x,G.cage.y,90);}hoard(b,10,[['rare',40],['glimmer',30],['prism',14],['magic',10]]);
  const first=!X.won;X.won++;let any=false;after(2.1,()=>{I.forEach((q,i)=>{if(Math.random()*100<odds[i]||first&&i===0||i===1&&!any&&X.won%4===0){any=true;after(.35*i,()=>dropThe(b,q));}});if(Math.random()<[.35,.6,1][e.far])after(1.2,()=>dropBx(b,'snuffer'));if(Math.random()<[0,.01,.03][e.far])after(1.6,()=>dropShardOf(b,'eternal'));});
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
const npcCalls=n=>n.id==='capt'?prog.bounties.some(b=>b.have>=b.n):n.id==='lamp'&&lampOpen()&&(prog.exp.trips.some(t=>['home','lost','ready'].includes(t.st))||!prog.seen.lamp);
let homers=[];
function lampTown(){homers=homers.filter(h=>World.folk.includes(h));const at=(u,v)=>{const [x,y]=seen2(u,v);return[(42+x+.5)*CELL,(42+y+.5)*CELL];};
  for(const e of prog.exp.trips)if(e.st==='home'&&!homers.some(h=>h.trip===e)){const i=[0,1,2,3].find(i=>!homers.some(h=>h.spot===i))||0,way=[[-.3,-5],[-2,-2.5],[-3,.1],[-1.45-1.1*i,2+.75*i]].map(p=>at(...p)),p=e.met?way[3]:at(0,-7.6),h={m:CREW[e.who].m,x:p[0],y:p[1],face:DOWN,t:1e9,s:.4,walk:0,go:null,way:e.met?[]:way,wait:homers.length*1.7,home:1,trip:e,spot:i};homers.push(h);World.folk.push(h);if(e.met)lampPack(h);}}
const lampPack=h=>{if(!h.pack){h.pack={k:'pack',x:h.x+34,y:h.y+6,r:1.2,s:1,h:0};World.props.push(h.pack);R3.propX=1e9;}};
function stepLamp(dt){for(const w of World.folk)if(w.road){w.t=1e9;if(!w.go||Math.hypot(w.go[0]-w.x,w.go[1]-w.y)<8)w.go=w.road.shift()||null;if(!w.go){FX.ring(w.x,w.y,90,0x80b0ff);SND.portal();World.folk.splice(World.folk.indexOf(w),1);break;}}if(G.mode!=='town')return;
  for(const h of homers.slice()){h.t=1e9;const e=h.trip;if(!prog.exp.trips.includes(e)||e.st!=='home'){h.t=1;World.props=World.props.filter(p=>p!==h.pack);R3.propX=1e9;homers.splice(homers.indexOf(h),1);continue;}
    if((h.wait-=dt)>0)continue;if(!h.go&&h.way.length)h.go=h.way[0];if(h.go&&Math.hypot(h.go[0]-h.x,h.go[1]-h.y)<8){h.way.shift();h.go=h.way[0]||null;if(!h.go&&!e.met){e.met=1;lampPack(h);FX.ring(h.x,h.y,90,0xffc060);SND.trophy();UI.banner(`${CREW[e.who].n} is home`,e.full?'Safe, and with everything':'Talk to Hessa at the great lantern','#ffd890',3);}}}}
