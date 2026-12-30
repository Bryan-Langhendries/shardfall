// ============================================================ hooks: the simulation never touches the screen or speakers directly
const noop=()=>{};
let FX=new Proxy({},{get:()=>noop}), SND=new Proxy({},{get:()=>noop}), UI=new Proxy({},{get:()=>noop});

// ============================================================ state
const G={state:'title',level:1,maxLevel:1,riftMax:0,pw:1,mode:'level',modIds:[],mod:null,t:0,timeScale:1,slowT:0,slowTo:1,hitstop:0,trauma:0,dim:0,flash:0,flashC:[1,1,1],
  kills:0,mapTotal:1,totalKills:0,combo:0,comboT:0,comboBest:0,boss:null,bossAwake:false,cleared:false,portal:null,paused:false,realm:REALMS[0],relicsFound:0,starsFound:0,newBag:0,runTime:0,runDrops:{},run:0,skyN:0};
const inv={equip:{},bag:[],stash:[],glimmer:0,prism:0,mastery:0,attune:0};for(const s of WORN)inv.equip[s]=null;
const prog={pair:0,level:1,xp:0,build:'thunder',picks:{},borrow:null,skills:{l:'spark',r:'nova',e:'arc',f:null},auras:[],ranks:{},mods:{},path:null,tal:{},codex:{},best:{},seen:{},bounties:[],shop:[],perks:{},offer:[],look:'storm'};
// power behind a level: monsters, items and rewards all read from this one curve
const PW=L=>1+(L-1)*PK;const PK=.3;
const opt={filter:1,autoScrap:1,shake:1,numbers:true,meter:false,music:.5,sfx:.8,loot:.85,quality:'auto',mute:false,zoom:1,btn:1,saver:false,fast:false,pad:false,keys:{}};
const BAG=60;
let P=null,ST={},uid=1;
let mobs=[],projs=new Kept(),shots=[],novas=new Kept(),meteors=new Kept(),blades=new Kept(),wells=new Kept(),totems=new Kept(),stars=[],fires=new Kept(),booms=new Kept(),orbs=new Kept(),waves=new Kept(),npcs=[],teles=[],loot=[],events=[],timers=[];
let frameKills=0;
const pend={l:false,r:false,e:false,f:false,dash:false,flask:false,mx:0,my:0,ax:0,ay:0}; // player intent, filled by input or by the test bot
const after=(s,fn)=>{const c=GC;timers.push({t:s,fn:c?()=>withGC(c,fn):fn});}; // sim-time timers die with the rift, so nothing leaks into the next one

function computeMod(){const m={hp:1,dmg:1,size:1,spd:1,elite:1,quant:0,rar:0,ilvl:0,star:1,relic:1,fiss:0};
  for(const id of G.modIds){const s=SIGILS.find(x=>x.id===id);if(!s)continue;for(const k of ['hp','dmg','size','spd','elite','star','relic'])if(s[k])m[k]*=s[k];for(const k of ['quant','rar','ilvl','fiss'])if(s[k])m[k]+=s[k];}G.mod=m;}
computeMod();
const ramp=(t,k,a=1,b=2.5)=>1+k*clamp((t-a)/(b-a),0,1), hpScale=t=>1.6*(1+.018*Math.min(t-1,59))*ramp(t,.9)*ramp(t,.9,2,12)*ramp(t,.65,3,7)*ramp(t,.15,4,10)*Math.pow(1.45,Math.min(t,12)-1)*Math.pow(1.37,Math.max(0,t-12)), dmgScale=t=>2.7*(1+.007*Math.min(t-1,59))*ramp(t,.7)*ramp(t,.18,3,8)*Math.pow(1.187,Math.min(t,12)-1)*Math.pow(1.05,Math.max(0,t-12)); 
const learn=()=>G.mode==='level'&&G.level<7?[.42,.52,.64,.77,.88,.95][G.level-1]:1; // tough: a whole pack used to die in half a second until level 15
const tough=()=>{const L=G.level;return L<5?1.6+.1*L:L<15?2.05:Math.max(1.3,2.05-.075*(L-15));}; // the first six levels teach the game, so monsters hit softer there
// armour tiers run out around level 40, so monster damage rises slower from there
const xpX=L=>Math.pow(1.09,L-1);
// what a level costs, in whole maps of your own level: one map at first, two by level 15, six at 60. The late ones are counted in full clears on Insane with swarming packs, on a map as high as the hero (90 at most): 5 at level 85, 10 at 90, 35 at 95, 100 at 98 and 200 for level 100. On normal it takes about 1.7 times as many
const MAPSLV=[[1,1],[6,1.4],[15,2],[30,3.2],[45,4.6],[60,6.4],[75,12],[80,25],[85,79],[88,102],[90,280],[91,332],[92,405],[93,504],[94,634],[95,824],[96,1092],[97,1538],[98,2123],[99,4102],[100,4102]];
const mapsFor=l=>{const i=Math.max(1,MAPSLV.findIndex(a=>a[0]>=l)),[a,x]=MAPSLV[i-1],[b,y]=MAPSLV[i];return x+(y-x)*(l-a)/(b-a);};
const xpNeed=l=>Math.round((l<6?420+216*l:1700)*mapsFor(l)*xpX(l<=60?l:60+(l-60)*.4)); // past 60 the maps you run rise slower than you do
// ranks you bought plus ranks from gear, and damage from the tags of the spell. The second counts together with element damage
const skX=(id,s=ST)=>tuneOf(id)*freeX(id)*elX(id)*rawPow(id)*(1+.08*((prog.ranks[id]||0)+(s.sp.axseal?4:0)+(s.sp.axfirst?5:0)+(s.sp.lvrank?2:0)+(s.bxlvl||0)+rkEl(id,s)))*(1+(SKILLS[id].tags.reduce((n,t)=>n+(s[t]||0),0)+(s.sp.pkBlade&&!SKILLS[id].tags.some(t=>t==='mel'||t==='pro')?Math.max(s.mel||0,s.pro||0):0))/(100+(s[EL[SKILLS[id].el].k]||0)))*(s.sp.vboost&&VSK.includes(id)?1.3:1)*(s.sp.pkCaster?SKILLS[id].mana?1.25:.8:1)*(s.sp.pkFighter?SKILLS[id].mana?.85:1.4:1);
const rankX=id=>skX(id), SD=id=>(SKILLS[id].dmg&&SKILLS[id].dmg+flatOf(ST)*flatX(id))*skX(id), PD=id=>(SKILLS[id].dmg+flatOf(ST)*flatX(id))*Math.max(skX(id),...BU().k.map(k=>tuneOf(id)*freeX(id)*(1+.08*(prog.ranks[k]||0)))); // PD: free extras hit as hard as your best rank
const MAXLV=100;
const up=(id,t)=>(prog.ranks[id]||0)>=MODRANK[t]&&prog.mods[id]?prog.mods[id][t]||0:0; // 0 none, 1 or 2 for the chosen upgrade
// upgrades you could choose and have not been shown yet. Looking into the Spellbook once is enough, the mark on its button then waits for the next one
// only the skills on your bar count: the book shows no others, so a trained skill you put away would keep the mark on forever
const upNews=()=>[...new Set(Object.values(prog.skills))].filter(id=>id&&MODS[id]).flatMap(id=>(MODS[id]||[]).map((_,t)=>(prog.ranks[id]||0)>=MODRANK[t]&&!up(id,t)&&!prog.seen['up_'+id+t]?'up_'+id+t:0).filter(Boolean));
function bookSeen(){G.newSkill=G.newGl=false;for(const k of upNews())prog.seen[k]=1;if(prog.level>=AURALV)prog.seen.aura=1;}
const ownKit=()=>prog.look==='hunt'||prog.look==='rogue'||prog.look==='sun'||prog.look==='war'||prog.look==='necro'; // heroes whose powers follow the buttons and not one skill
const heat=()=>P&&P.heat>0?1+P.heat*.01:1;
// a new Wizard has only a few spells to live on, so they cost 40% less at the start. By level 12 they cost the full price
const wizEase=()=>prog.look==='storm'?1-.4*clamp((12-prog.level)/11,0,1):1;
// the High Priestess pays for her auras with mana she would cast with, so every aura that is on gives some of it back
const choirEase=()=>onPath('high',1)?1-Math.min(.6,.08*liveAuras().length):1;
const skCost0=id=>(id==='trap'&&trapWait()?.5:1)*wizEase()*choirEase()*(ST.sp.axname||ST.sp.hand&&id===prog.borrow||P&&P.charged||id==='flash'&&(ST.sp.stepless||P&&P.fstep)?0:manaOf(id)*(id==='meteor'&&up(id,1)===2?1.4:1))*glMana(id)*(ST.sp.ru_thrift?.75:1)*(ST.sp.lvthrift?.7:1)*(hasTal('mana.c')?.88:1)*(1-Math.min(60,ST.bxcost||0)/100);
const skCost=id=>{const c=skCost0(id);return c>0?lessCost(c):0;};
const skCd=id=>SKILLS[id].cd*(id==='trap'&&trapWait()?.4:1)*glCd(id)/spX(id)/heat()/(P&&P.bers>0?1+P.bers*.01:1)*(ST.sp.star&&(ownKit()?BU().k[3]:CL().big)===id?.4:1)*warCd(id)*necCd(id)*(id==='barrier'&&up(id,1)===1||id==='bless'&&up(id,0)===2?.65:1)*(id==='halo'&&up(id,1)===1?.6:1)/(P&&P.bless>0?1.25:1)*(id==='srush'&&up(id,0)===2?.6:1)*(id==='meteor'&&up(id,0)===2?.65:1)*(id==='leap'&&up(id,0)===1?.75:1)*(id==='fjump'&&up(id,0)===1||id==='grip'&&up(id,0)===2?.65:1)*(id==='strike'&&up(id,1)===2?1.2:1)*(id==='nova'&&ST.sp.snap||id==='guard'&&ST.sp.longguard?.6:1)*(id==='well'&&ST.sp.loop?.5:1)/(P&&P.rv>0?1+P.rv*.02:1)/(P&&P.mom>0?1+P.mom*.02:1)/(P&&ST.sp.gfeath&&P.gfT>G.t?1+P.gf*.01:1);

// ============================================================ stats
function calcStats(eq=inv.equip){
  const s={sp:{}};for(const a of AFF)s[a.id]=0;s.mok=0;
  for(const k of WORN){const it=eq[k];if(!it)continue;const two=k==='weapon'&&dblH(it);for(const a of it.affixes)s[a.id]=(s[a.id]||0)+affV(two?it:null,a);if(it.special)s.sp[it.special]=true;if(it.rune)s.sp['ru_'+it.rune]=true;if(it.marks)for(const m of it.marks)s.sp['mk_'+m]=true;}
  gearSpeed(s);s.ares+=s.bxall-(s.bane||0);s.dmg+=(s.bane||0)*BANEX;if(bigShield(eq.weapon))s.block+=BIGBLOCK;
  setStats(s,eq);fitStats(s);buildStats(s);varStats(s);pathStats(s);auraStats(s);boonStats(s);perkStats(s);runeStats(s);
  {const c=CL().st;for(const k in c)s[k]+=c[k];}
  if(LIKES[prog.look]==='heavy')s.dr-=Math.min(10,Math.floor(prog.level/4)); // later the plate you wear does this work
  levelStats(s);s.dmg+=(prog.level-1)*2;s.life+=inv.mastery*2+(prog.level-1)*6;s.rar+=inv.attune*4;s.quant+=inv.attune;
  if(s.sp.gilded){s.quant+=50;s.rar+=50;}
  if(prog.look==='storm'&&prog.level<12)s.dmg+=Math.round(30*(1-prog.level/12));
  if(prog.level<12&&(SKILLS[BU().k[0]].tags.includes('mel')||prog.look==='rogue'))s.dr+=Math.round(18*(1-prog.level/12)); // up close is hard before you have any armour
  s.dr=Math.min(s.dr,60);s.crit=Math.min(95,5+s.crit);s.critX=2+s.cmul/100;
  s.maxLife=Math.max(60,110+s.life)*(s.sp.trophy?.85:1)*(1+s.lifeP/100);s.maxEs=Math.max(0,s.es)*(1+s.bxskin/100);s.maxMana=60+prog.level*.8+s.mana;s.manaReg=manaRegen(prog.level,s.mreg);talentEnd(s);
  let more=(auraOn('fury')?1+.15*AP('fury'):1)*(1+s.dmgP/100)*(1+s.byP/100)*(1+inv.mastery*.02);auraHold(s);if(s.sp.pkMana)more*=1+Math.min(.6,s.manaCap/500);more*=talMore(s);if(s.sp.blood)more*=1.4;if(s.sp.glass)more*=1.6;if(s.sp.lowrobe&&s.low)more*=1.4;if(s.sp.mass)more*=1+Math.min(.6,s.maxLife/2500);
  wpnStats(s,eq);more*=s.wpnX;s.mult={};let top=0;for(const e of CL().els)top=Math.max(top,s.mult[e]=(1+s.dmg/100)*(1+s[EL[e].k]/100)*more);{const own=growth(BU(),prog.level)[EL[CL().el].k]||0;for(const e in EL)if(!s.mult[e])s.mult[e]=Math.max(top,(1+s.dmg/100)*(1+((s[EL[e].k]||0)+own)/100)*more);}pathMult(s);s.adds=addsOf(s);triStats(s,more);
  s.areaX=Math.sqrt(1+s.area/50);// radius grows with the square root, so area stays strong without covering the screen
  s.frail=gemOn('frail')?Math.max(0,-lowRes(s))*gemV('frail')/100:0;speedX(s);s.speed=250*(1+Math.min(s.move,110)/100);
  s.flaskMax=3+(s.sp.vial?2:0)+(s.sp.lvflask?2:0)+(s.pkFlask||0);
  return s;
}
function refresh(){tidyHands();for(const k of ['weapon','off'])giveWpn(inv.equip[k]);G.gear=(G.gear||0)+1;ST=calcStats();trimAuras();if(P){P.life=Math.min(P.life,ST.maxLife);P.es=Math.min(P.es||0,ST.maxEs);P.mana=Math.min(P.mana,ST.manaCap);P.flask=Math.min(P.flask,ST.flaskMax);barFresh();}}
// one honest number for "is this better": damage of the skills you actually use, and how much punishment you take
const MINSKILL=['raise','smages','golem'];
function rate(s){
  let off=0;const by={},used=Object.values(prog.skills).filter(id=>id&&!SKILLS[id].aura);
  for(const id of used){const k=SKILLS[id];let v=(isTri(id)?TRI.reduce((n,e)=>n+penWorth(e,s)/3,0):penWorth(skEl(id),s))*spX(id,s)*baseM(id,s)*(1+addsX(s,id))*(isSteel(id)?1+.4*s.crit/100:1)*skX(id,s)*(k.cd>2?1.1:1)*(k.dmg?1+flatOf(s)*flatX(id)/k.dmg:1)*(k.el==='fire'?1+.4*(kindX('dot','fire',s)-1):k.el==='poison'?1+.73*(kindX('dot','poison',s)-1):k.el==='frost'?1+.7*(kindX('cold','frost',s)-1):1)*(id==='clones'||id==='myriad'?kindX('cln','shade',s):MINSKILL.includes(id)?kindX('cln','bone',s):1);if(k.x&&(!k.mana||k.px))v*=1+s.xproj*k.x;off+=v;by[id]=v;}
  const avg=off/Math.max(1,used.length);
  off/=Math.max(1,used.length);if(s.thorn)off*=1+s.thorn/500;off*=(1+s.crit/100*(s.critX-1))*(1+s.area/160)*(1+Math.min(s.mreg,150)/700)*(1+s.mana/600)*(1+flatLess(s)*.012);
  const def=(s.maxLife+s.maxEs*.9)/(1-s.dr/100)/(.5+.5*armTake(s,false))/(1-evaOf(s))/(1-glanceOf(s))/s.less/(1-blockOf(s)/100)*(1+s.lok/45)*resWorth(s)*(s.mlife&&used.some(id=>MINSKILL.includes(id))?1+s.mlife/900:1);
  if(s.frail)off*=1+s.frail/100;off*=runeWorth(s);for(const id in by)by[id]*=avg?off/avg:1;return{off,by,def,all:off*Math.pow(def,.55)*(1+s.move/260)*(1+s.rar/900)*(1+s.quant/500)};
}
function compare(it,at){const s=at||spotOf(it)||bestSpot(it);if(!s)return{cur:null,off:0,def:0,all:-1,hands:true};const cur=inv.equip[s],eq=tryOn(it,s);const a=rate(ST),b=rate(calcStats(eq));const lost=s==='weapon'&&BU().k.some(k=>!canUse(k,it));if(lost)return{cur,off:-.7,def:b.def/a.def-1,all:-.7,lost:true};return{cur,by:b.by&&a.by?Object.keys(b.by).filter(k=>a.by[k]>0).map(k=>[k,b.by[k]/a.by[k]-1]):[],off:b.off/a.off-1,def:b.def/a.def-1,all:b.all/a.all-1};}
const isUpgrade=it=>!spotOf(it)&&canWear(it)&&compare(it).all>.015;

// ============================================================ items
const ILVL=()=>G.level+G.mod.ilvl;
// flat Mana off every skill, by tier. All your gear together never takes off more than MCOSTMAX
const MCOST=[0,3,2,2,1,1],MCOSTMAX=4,flatLess=s=>Math.min(MCOSTMAX,s.mcost||0);
// rings from before gave Mana on Kill. They keep the stat and its tier in the new form
function newMana(it){for(const a of it.affixes)if(a.id==='bane'&&a.v>36){a.v=a.hi=36;a.lo=Math.min(a.lo||30,30);}else if(a.id==='mok'){a.id='mcost';a.v=a.lo=a.hi=a.t?MCOST[a.t]:clamp(Math.round((a.v||1)*.6),1,3);}}
// how deep an item was found decides the best tier it can ever hold. Orsa can raise its numbers, but never this
const TIERLV=[0,90,60,42,20,1],bestT=il=>{for(let t=1;t<5;t++)if(il>=TIERLV[t])return t;return 5;},foundLv=it=>it.fl||it.ilvl||1,topTier=it=>bestT(foundLv(it));
function tierRange(a,t,mult=1,il=1){il=PW(il);if(a.id==='xproj')return t<=2?[2,2]:[1,1];if(a.id==='mcost'){const v=MCOST[t];return[v,v];}if(a.id.endsWith('rk')&&a.id.length===3){const f=1+(il-1)/9;return[Math.max(1,Math.round((5.6-t)*f*.8)),Math.max(1,Math.round((6-t)*f))];}
  const sc=(a.cap?1+.03*Math.min(il-1,15):1+.13*(il-1))*mult,top=a.max*1.6,span=top-a.min;return[Math.max(1,Math.round((a.min+span*(5-t)/5)*sc)),Math.max(1,Math.round((a.min+span*(6-t)/5)*sc))];}
let luckyRoll=false; // a Fated Orb lets every stat roll three times and keeps the better tier
function rollTierNum(il){if(luckyRoll){luckyRoll=false;const t=Math.min(rollTierNum(il),rollTierNum(il),rollTierNum(il));luckyRoll=true;return t;}const b=1+.12*(PW(il)-1),bt=bestT(il);return wpick([[1,2*b],[2,6*b],[3,14*b],[4,30],[5,48]].filter(e=>e[0]>=bt));}
function rollMod(a,t,mult,il){const [lo,hi]=tierRange(a,t,mult,il);return{id:a.id,t,lo,hi,v:ri(lo,hi)};}
const modCount=it=>it.affixes.filter(real).length;
function rollAffix(it,mult=1,forceT){const pr=sideRoom(it,'P')>0,su=sideRoom(it,'S')>0,av=AFF.filter(a=>!a.bx&&!useless(a.id)&&rollsOn(a.id,it)&&(sideOf(a.id)==='P'?pr:su)&&!it.affixes.some(x=>real(x)&&x.id===a.id));if(!av.length)return;const a=wpick(av.map(a=>[a,a.w*homeK(a.id,it)])),il=it.ilvl||1;it.affixes.push(rollMod(a,forceT||rollTierNum(foundLv(it)),mult*homeV(a.id,it),il));}
function addImplicit(it){const im=IMPL[it.base],own=armourImp(it);if(im&&!(own&&own.id===im[0])){const sc=AFFBY[im[0]].cap?1:1+.1*(PW(it.ilvl||1)-1),lo=Math.max(1,Math.round(im[1]*sc)),hi=Math.max(lo,Math.round(im[2]*sc));it.affixes.unshift({id:im[0],v:ri(lo,hi),lo,hi,imp:true});}if(own)it.affixes.unshift(own);giveWpn(it);if(it.slot==='off'&&!isQuiver(it)){const [l,h]=BLOCKIMP;it.affixes.unshift({id:'block',v:ri(l,h),lo:l,hi:h,imp:true});}}
const rareName=()=>`${pick(RP)} ${pick(RS)}`;
function rerollItem(it){
  it.affixes=it.affixes.filter(a=>a.imp||a.lock||a.fix||a.dw);const kept=it.affixes.filter(a=>a.lock||a.fix).length;for(const a of it.affixes)delete a.lock;
  if(it.rarity==='common'){rollAffix(it,.45,5);it.name=it.base;}
  else if(it.rarity==='magic'){const n=ri(1,2);for(let i=kept;i<n;i++)rollAffix(it);it.name=`${it.base} of ${pick(MAGSUF)}`;}
  else{const n=ri(3,5);for(let i=kept;i<n;i++)rollAffix(it);if(!it.name||it.name===it.base)it.name=rareName();}
}
let relicForce=null,relicHint=null; // the guardian whose own Relics are dropping right now
const powerStat=(id,v,il)=>{id=ownEl(id);const b=v*(AFFBY[id].cap?1:1+.09*(PW(il)-1)),lo=Math.max(1,Math.round(b*.75)),hi=Math.max(1,Math.round(b*1.25));return{id,v:ri(lo,hi),lo,hi};};
// Relics found before they grew stronger get the stats they now come with. Nothing they had is touched
// every legendary but the weapons also brings one resistance, a different one each time, so that a finished build can afford to wear them
const RESIDS=Object.values(RES).map(r=>r.k);
function relRes(it){if(it.slot==='weapon'||it.affixes.some(a=>RESIDS.includes(a.id)))return;const l=LOWREL.some(r=>r.name===it.name),[a,b]=l?[8,14]:[24,34];it.affixes.push({id:pick(RESIDS),v:ri(a,b),lo:a,hi:b});}
function renewRelic(it){if(it.rarity!=='relic'||it.rel===4)return;if(it.rel===3){it.rel=4;relRes(it);return;}it.rel=4;relRes(it);const r=RELICS.find(r=>r.name===it.name);if(!r)return;if(r.b)it.affixes=it.affixes.filter(a=>a.id!=='dmg'||a.imp||a.cor||a.z||a.t||r.aff.some(e=>e[0]==='dmg'));for(const [id,v] of r.aff){const a=it.affixes.find(a=>a.id===ownEl(id)&&!a.cor),n=powerStat(id,v,it.ilvl||1);if(!a)it.affixes.push(n);else if(!a.z&&n.hi>a.hi){const at=a.hi>a.lo?clamp((a.v-a.lo)/(a.hi-a.lo),0,1):1;a.lo=n.lo;a.hi=n.hi;a.v=Math.max(a.v,Math.round(n.lo+(n.hi-n.lo)*at));}}}
function makeItem(rarity,il=ILVL()){
  if(rarity==='relic'&&!relicForce&&!relicPool().some(q=>hereToo(q)&&relFits(q,il)&&(!huntSlot||q.slot===huntSlot)))rarity='rare';
  if(rarity==='relic'||rarity==='star'){const own=relicPool().filter(q=>hereToo(q)&&relFits(q,il)&&!(q.slot==='weapon'&&q.cls&&huntSlot!=='weapon'&&!['any',typeOfB(BU())].includes(kindOf({...q,rarity:'relic'}))&&Math.random()<.75)&&(!huntSlot||q.slot===huntSlot)),near=own.filter(q=>HOME[q.name]===relicHint),r=rarity==='star'?pick(STARS):relicForce?relicForce:relicHint&&near.length&&Math.random()<.65?pick(near):wpick(own.map(q=>[q,(SETBY[q.special]||0).id===BU().id?prog.codex[q.name]?2.5:4:q.b===BU().id?2.5:1]));const i={id:uid++,ilvl:il,slot:r.slot,base:r.base,name:r.name,rarity,special:r.special,desc:r.desc,
    rel:rarity==='relic'?4:undefined,affixes:r.aff.map(([id,v])=>powerStat(id,v,il))};if(rarity==='relic')relRes(i);giveBase(i);return i;}
  const slot=huntSlot||pick(dropKinds()),it={id:uid++,ilvl:il,slot,base:slot==='weapon'?pick(weaponDrop(il)):basePick(slot,il),rarity,affixes:[]};rerollItem(it);addImplicit(it);maybeAhead(it);maybeFine(it);return it;
}
// ---- crafting: each returns {ok,msg}
const mastCost=()=>Math.round(30*Math.pow(1.3,Math.min(inv.mastery,12))*Math.pow(1.07,Math.max(0,inv.mastery-12))), attCost=()=>Math.round(2*Math.pow(1.45,inv.attune));
// what Orsa does that nobody else can: bring an item you like up to your own level. Every stat keeps its tier and how well it rolled, so nothing here is luck
const raiseTo=()=>Math.max(1,Math.min(prog.level,topL()));
const raiseCost=it=>Math.max(3,Math.ceil(1.6*(raiseTo()-(it.ilvl||1))*(1+raiseTo()/15)*({common:.4,magic:.6,rare:1,relic:1.8,star:3}[it.rarity]||1)));
function raised(it){const from=it.ilvl||1,to=raiseTo(),plain=(id,il,k)=>AFFBY[id].cap?1:1+k*(PW(il)-1);
  return it.affixes.map(a=>{const b={...a},A=AFFBY[a.id];if(!A||to<=from||a.ben)return b;const at=a.lo!==undefined&&a.hi>a.lo?clamp((a.v-a.lo)/(a.hi-a.lo),0,1):1;
    if(a.t&&!a.imp&&!a.cor)[b.lo,b.hi]=tierRange(A,a.t,(it.rarity==='common'?.45:1)*homeV(a.id,it),to);else{const f=a.nd?powK(to)/powK(from):a.bd?baseSc(to)/baseSc(from):plain(a.id,to,a.imp||a.cor?.1:.09)/plain(a.id,from,a.imp||a.cor?.1:.09);if(a.id==='xproj')return b;if(a.id==='wdmg'){[b.lo,b.hi]=wpnRange(it,to);b.v=Math.max(a.v,Math.round(b.lo+(b.hi-b.lo)*at));b.hi=Math.max(b.hi,b.v);return b;}b.lo=Math.max(1,Math.round((a.lo??a.v)*f));b.hi=Math.max(b.lo,Math.round((a.hi??a.v)*f));}
    b.v=Math.max(a.v,a.z?Math.round(b.hi*1.15):Math.round(b.lo+(b.hi-b.lo)*at));b.hi=Math.max(b.hi,a.z?b.hi:b.v);return b;});}
const raiseWhy=it=>!forMe(it)?'Made for another hero':it.corrupted?'Corrupted items cannot be changed':(it.ilvl||1)>=raiseTo()?`Already level ${it.ilvl||1}. Come back when you are higher`:'';
function raiseItem(it){const no=raiseWhy(it),c=raiseCost(it);if(no||inv.glimmer<c){SND.deny();return{ok:false,msg:no||`Needs ${c} Glimmer`};}inv.glimmer-=c;it.affixes=raised(it);it.fl=foundLv(it);it.ilvl=raiseTo();refresh();SND.craft('exalt');return{ok:true,msg:`${it.name} is now level ${it.ilvl}`};}
// legendary items are strong as they are, and that is their price: nobody can change what they came with
const fixedIt=it=>it.rarity==='relic'||it.rarity==='star',FIXED='Legendary items cannot be crafted on';
// what an item is worth in pieces. Deeper gear holds more, and its luck is rolled once, so what the bag shows is exactly what you get
function salvageValue(it){const u=it.luck??(it.luck=Math.random()),k=1+(it.ilvl||1)/30;let g={common:u<.35?1:0,magic:1,rare:2,relic:8,star:40}[it.rarity];for(const a of it.affixes)if(a.t===1)g+=2;else if(a.t===2)g+=1;
  return{g:Math.round(g*k),p:it.rarity==='star'?4:(it.rarity==='rare'&&u<.05)||(it.rarity==='relic'&&u<.5)?1:0};}
function salvage(it){const v=salvageValue(it);inv.glimmer+=v.g;inv.prism+=v.p;return v;}

// maps get harder with every map level, and from map level MAPHARD on they hit harder still. Their Life already doubles every 3 or 4 maps with their level, so past map 75 that is slowed down to about 16% a map. How hard they hit grows slowly, because their level already adds to it: a hero in good gear should live through a few hits on map 90. Great bosses have numbers of their own
const MAPHARD=80,mapSteps=L=>[Math.max(0,(L-60)/2),Math.max(0,60+(L-60)/2-MAPHARD)],mapDmgAt=L=>{const [a,b]=mapSteps(L);return Math.pow(1.003,a)*Math.pow(1.012,b);},mapHpAt=L=>Math.pow(.95,Math.max(0,mapNo(L)-75));
const mapDmg=()=>G.info&&G.info.apex&&!inLair()?1:mapDmgAt(G.level),mapHp=()=>G.info&&G.info.apex&&!inLair()?1:mapHpAt(G.level);

// ============================================================ spawning
function newPlayer(){return{x:0,y:0,vx:0,vy:0,r:12,life:ST.maxLife,es:ST.maxEs,mana:ST.manaCap,face:0,cd:{l:0,r:0,e:0,f:0,dash:0},ifr:0,dashT:0,ddx:0,ddy:0,goal:null,hurt:0,moving:false,walk:0,trail:0,flask:3,flaskP:0,heal:0,castT:0,slow:0,buffs:{},thornT:0,darkT:0,dev:0,devT:0,shield:false,shieldT:0,mx:0,my:0};}
// up to level 10 ordinary monsters have a little less life and hit a little softer. It fades out by level 14, so no level is suddenly harder
const mild=(type,cut)=>type==='boss'||G.mode!=='level'?1:1-cut*clamp((14-G.level)/4,0,1);
// up to level 10 monsters are slower, sprint less and take longer before they jump at you, so that you can step aside. All of it is back at level 15
const brisk=a=>G.mode==='level'?a+(1-a)*clamp((G.level-10)/5,0,1):1;
// the first levels are calmer: smaller and slower packs, further apart. By level n it is all there
const early=(a,n=14)=>a+(1-a)*clamp((G.level-1)/(n-1),0,1);
// every monster is born with all the fields it can ever get, in the same order. The browser then sees one kind of object, and every loop over the monsters is about twice as fast. A field that something new sets on monsters belongs in here too
const newMob=o=>Object.assign({id:0,type:'',x:0,y:0,vx:0,vy:0,face:0,r:0,scale:1,hp:0,sp:0,dmg:0,rar:'',pack:null,awake:false,flash:0,atk:0,wind:0,cd:0,chill:0,frz:0,shk:0,ign:0,ignD:0,dotA:0,dotT:0,res:null,walk:0,dead:false,mods:null,los:false,losT:0,ward:0,born:0,lunge:0,maxhp:0,nap:false,
  psnT:0,psnD:0,psnN:0,bldT:0,bldD:0,rush:0,rushW:0,leap:0,leapW:0,lx:0,ly:0,wx:0,wy:0,wl:0,wa:0,
  rushC:undefined,fl:undefined,foe:undefined,foT:undefined,eT:undefined,wT:undefined,name:undefined,extra:undefined,champ:undefined,ev:undefined,def:undefined,atkT:undefined,weak:undefined,fogT:undefined,preyT:undefined,juT:undefined,wiT:undefined,hexT:undefined,hexed:undefined,
  webT:undefined,openT:undefined,sunT:undefined,trT:undefined,utT:undefined,cbT:undefined,cryT:undefined,gangT:undefined,armN:undefined,armT:undefined,brkN:undefined,brkT:undefined,brgT:undefined,impN:undefined,impT:undefined,impA:undefined,pyred:undefined,hide:undefined,wob:undefined,red:undefined,void:undefined,
  run:undefined,runT:undefined,hunter:undefined,wanted:undefined,warden:undefined,keeper:undefined,duel:undefined,circ:undefined,dummy:undefined,x0:undefined,y0:undefined},o);
function spawnMob(type,x,y,rar='normal',pack=null){
  const t=MT[type],hs=hpScale(G.pw)*mapHp()*G.mod.hp*(type==='boss'?1:tough())*mild(type,.15),hm=rar==='magic'?2.4:rar==='rare'?7:1;
  const m=newMob({id:uid++,type,x,y,vx:0,vy:0,face:rnd(0,TAU),r:t.r*(rar==='rare'?1.4:rar==='magic'?1.15:1),scale:rar==='rare'?1.4:rar==='magic'?1.15:rnd(.92,1.08),hp:t.hp*hs*hm,sp:t.sp*(rar==='normal'?1:1.1)*rnd(.9,1.1)*G.mod.spd*early(.72)*(type==='boss'?1:brisk(.82)),
    dmg:t.dmg*dmgScale(G.pw)*mapDmg()*learn()*mild(type,.2)*1.08*G.mod.dmg*(rar==='rare'?1.5:rar==='magic'?1.2:1)*(ST.sp&&ST.sp.gilded?1.4:1),rar,pack,awake:false,flash:0,atk:0,wind:0,cd:rnd(.5,2),chill:0,frz:0,shk:0,ign:0,ignD:0,walk:rnd(0,9),dead:false,mods:[],los:false,losT:rnd(0,.3),ward:0,born:0,lunge:0});
  m.maxhp=m.hp;
  if(rar==='rare'){const ks=Object.keys(ELITE).sort(()=>Math.random()-.5);m.mods=ks.slice(0,G.level<8?1:G.level<25?2:3);m.name=`${pick(RP)}${pick(['maw','claw','gut','spine','fang','hide'])} the ${pick(['Ravenous','Unbroken','Vile','Endless','Bitter','Hollow'])}`;if(m.mods.includes('frenzied'))m.sp*=1.45;}
  if(type!=='boss')giveRes(m,pack?pack.res:Math.random()<RESPACK);
  mobs.push(m);return m;
}
function spawnPack(x,y,awake,sizeX=1){
  const pack={awake:!!awake,res:Math.random()<RESPACK},size=Math.round((ri(8,13)+Math.min(7,G.level*.15))*G.mod.size*sizeX*early(.5)),mix=Object.entries(G.realm.mix),main=wpick(mix);
  const l=Math.random(),lead=l<Math.min(.5,.13*G.mod.elite)?'rare':l<.42?'magic':'normal',nm=ri(2,4);let c=0;
  for(let i=0;i<size;i++){let type=Math.random()<.68?main:wpick(mix);if((main==='brute'&&i>2)||(main==='hexer'&&i>2)||(main==='bloater'&&i>5))type=Math.random()<.7?'gnasher':'husk';
    let rar='normal';if(lead==='rare'&&i===0){rar='rare';if(type==='bloater')type='husk';}else if(lead==='rare'&&i<3)rar='magic';else if(lead==='magic'&&i<nm)rar='magic';
    let mx=x,my=y;for(let k=0;k<8;k++){const a=rnd(0,TAU),d=rnd(0,45+size*4.5);const tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d;if(isOpen(tx,ty)){mx=tx;my=ty;break;}}
    const m=spawnMob(type,mx,my,rar,pack);if(awake)m.awake=true;collide(m,m.r);c++;}
  return c;
}
function clearLists(){G.cage=null;whips=[];gangs=[];if(P){P.chn=null;P.ball=null;}if(!G.leaving)gather(loot);keepMins();clearGrid();boxes=[];lights=new Kept();guards=new Kept();traps=new Kept();servs=new Kept();storms=new Kept();birds=new Kept();falls=new Kept();marks=new Kept();mobs=[];projs=new Kept();shots=[];novas=new Kept();meteors=new Kept();blades=new Kept();wells=new Kept();totems=new Kept();stars=[];balls=new Kept();auras=new Kept();shades=new Kept();gases=new Kept();fires=new Kept();booms=new Kept();orbs=new Kept();waves=new Kept();npcs=[];teles=[];loot=[];events=[];timers=[];}
function genRift(L=G.level,side=null,card=null){G.flash=0;
  const I=side?levelInfo(L):cardInfo(card,L),AX=APEX[side],S=AX?null:SIDE[side];if(AX)Object.assign(I,{side,apex:side,rift:0,name:AX.at,shape:'arena',boss:side,realm:REALMS[AX.r]});if(S){Object.assign(I,{side,name:S.n,shape:S.shape,boss:null});for(const k in S.m)G.mod[k]=k==='quant'||k==='rar'||k==='fiss'?G.mod[k]+S.m[k]:G.mod[k]*S.m[k];}Object.assign(G,{level:L,pw:PW(L),info:I,realm:I.realm,mode:'level',roam:16,roamN:0,quiet:0,lives:LIVES,runKills:0,find:null,runEnd:0});G.run++;logAdd('n');boonStart();clearLists();genMap(L<=2?4:Math.min(8,5+Math.floor(L/9)),shapeOf(I));refresh();
  P=newPlayer();P.flask=ST.flaskMax;P.x=World.start.x;P.y=World.start.y;P.ifr=2;buildFlow(P.x,P.y);reveal(P.x,P.y);
  // packs, never close to the entrance and never in the guardian's chamber
  const spots=[];for(let i=0;i<GN*GN;i++)if(World.cells[i]===1&&World.flow[i]>17&&World.flow[i]<65535){const x=(i%GN+.5)*CELL,y=(Math.floor(i/GN)+.5)*CELL;if(Math.hypot(x-World.boss.x,y-World.boss.y)>World.boss.r+120)spots.push([x,y]);}
  spots.sort(()=>Math.random()-.5);const used=[];const want=AX?0:Math.round(World.floorCount/World.area/21*early(.72));
  for(const s of spots){if(used.length>=want)break;if(used.every(u=>Math.hypot(u[0]-s[0],u[1]-s[1])>185*WIDE)){used.push(s);spawnPack(s[0],s[1],false);}}
  // events
  const evSpot=type=>{for(const s of spots)if((type!=='duel'||Math.hypot(s[0]-World.boss.x,s[1]-World.boss.y)>World.boss.r+520)&&events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>500)&&isOpen(s[0]+40,s[1])&&isOpen(s[0]-40,s[1])&&isOpen(s[0],s[1]+40)&&isOpen(s[0],s[1]-40))return s;return pick(spots);};
  const add=(type,n)=>{for(let i=0;i<n;i++){const s=evSpot(type);events.push({type,x:s[0],y:s[1],state:'idle',t:0,kind:type==='shrine'?pick(Object.keys(SHRINES)):null,r:ENCR[type]||0,kills:0,wave:0,mobs:[]});}};
  G.wanted=null;if(!AX){placeMix(add,S);mistPlace(add);}G.tw={};if(!AX)twistStart(spots,add);
  let B=null;
  if(I.boss){const b=BOSSES[I.boss];B=spawnMob('boss',World.boss.x,World.boss.y,'boss');B.hp=B.maxhp=1.6*MT.boss.hp*(b.hp||1)*Math.pow(1.47,Math.min(G.pw,12)-1)*Math.pow(1.38,Math.max(0,G.pw-12))*mapHp()*G.mod.hp*Math.min(1,.35+L*.065)*ramp(G.pw,.9,2,12);B.def=b;B.name=b.name;bossReady(B);B.r=42;B.scale=1;B.atkT=2.2;}
  else{const pack={awake:false},t=wpick(Object.entries(I.realm.mix).filter(e=>!['gnasher','wisp','bloater'].includes(e[0])));const c=spawnMob(t,World.boss.x,World.boss.y,'rare',pack);c.champ=true;c.scale*=1.35;c.r*=1.3;c.hp=c.maxhp*=2.2;G.champ=c;
    for(let i=0;i<Math.round(10*early(.5))+Math.min(8,L/4);i++){const a=i*2.4,d=50+i*7,x=World.boss.x+Math.cos(a)*d,y=World.boss.y+Math.sin(a)*d;if(isOpen(x,y))collide(spawnMob(wpick(Object.entries(I.realm.mix)),x,y,i<2?'magic':'normal',pack),14);}}
  Object.assign(G,{boss:B,bossAwake:false,cleared:false,portal:null,kills:0,mapTotal:mobs.length-1,combo:0,comboT:0,runTime:0,runDrops:{},slowT:0,timeScale:1,dim:0,hitstop:0,state:'play',skyN:0});
  placeTwist(spots);if(!AX){placeWanted(spots);G.mapTotal=mobs.filter(m=>!m.extra).length-1;}placeVeins();placeBoxes();FX.newMap();UI.rift();
}

// ============================================================ spatial grid
// each cell of 64 is a chain of monsters: gHead holds the first, gTail the last and gNext who comes after, as numbers in gMob. Building it makes no new objects
const HS=64,GW=96,gHead=new Int32Array(GW*GW).fill(-1),gTail=new Int32Array(GW*GW),gMob=[],gCell=v=>{v=Math.floor(v/HS);return v<0?0:v>GW-1?GW-1:v;};
let gNext=new Int32Array(2048);
function clearGrid(){gHead.fill(-1);gMob.length=0;}
function buildGrid(){gHead.fill(-1);let n=0;if(mobs.length>gNext.length)gNext=new Int32Array(mobs.length*2);
  for(const m of mobs){if(m.dead)continue;const k=gCell(m.x)*GW+gCell(m.y);gMob[n]=m;gNext[n]=-1;if(gHead[k]<0)gHead[k]=n;else gNext[gTail[k]]=n;gTail[k]=n++;}gMob.length=n;}
function query(x,y,r,cb){const p=r+46,x0=gCell(x-p),x1=gCell(x+p),y0=gCell(y-p),y1=gCell(y+p);
  for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++)for(let i=gHead[a*GW+b];i>=0;i=gNext[i]){const m=gMob[i];if(!m)return;if(m.dead)continue;const dx=m.x-x,dy=m.y-y,rr=r+m.r,d=dx*dx+dy*dy;if(d<rr*rr)cb(m,Math.sqrt(d));}}
function nearest(x,y,r,skip){let b=null,bd=r;const p=r+46,x0=gCell(x-p),x1=gCell(x+p),y0=gCell(y-p),y1=gCell(y+p);
  for(let a=x0;a<=x1;a++)for(let c=y0;c<=y1;c++)for(let i=gHead[a*GW+c];i>=0;i=gNext[i]){const m=gMob[i];if(m.dead)continue;const dx=m.x-x,dy=m.y-y,d=dx*dx+dy*dy;if(d<bd*bd&&!(skip&&skip.has(m))){bd=Math.sqrt(d);b=m;}}return b;}

// ============================================================ damage
// poison skills hit softly and do their work over time: this much of a hit lands at once, and ROTK of it becomes poison. o.front: a heavy blow that keeps its full hit
const ROTHIT=.4,ROTK=1.3;
function hit(m,base,el,kx=0,ky=0,o={}){
  if(m.dead)return;const el0=el,gid=GC&&GC.id&&SKILLS[GC.id]?GC.id:null,tri=isTri(gid),st3=isSteel(gid);el=pEl(el);const mB=tri?el0==='steel'?ST.triM:Math.max(ST.triM,ST.mult[el0]):mX(el0,el)*(st3?PHYSX:1);let d=base*(el==='steel'&&m.armT?armX(m):1)*(ST.frail>0&&el!=='steel'?frailX(m):1)*mB*rnd(.88,1.12)*heat();
  if(P.buffs.wrath>0)d*=1.6;if(ST.sp.devour&&P.devT>0)d*=1+Math.min(.4,P.dev*.01);if(ST.sp.laststand&&wounded(.35))d*=1.5;if(m.shk>0)d*=ST.sp.overcharge?1.35:1.2;if(m.weak>G.t)d*=1.3;if(m.fogT>G.t)d*=1.3;if(m.psnT>0&&ST.sp.weakp)d*=1.25;d*=moreDmg(m)*setMore(m)*pathMore(m)*bowMore(m)*growMore(m)*varMore(m)*boardMore(m)*auraMore(m)*apexMore(m);if(m.ward>0)d*=.6;
  const crit=!o.noCrit&&(o.sure||m.preyT>G.t||P.sure&&!o.quietCrit&&prog.look==='rogue'?(P.sure=false,true):Math.random()*100<ST.crit);if(crit){d*=ST.critX*(st3?1.4:1);if(ST.sp.brittle&&(m.chill>0||m.frz>0))d*=1.4;}
  const rot=el==='poison'&&!o.front?ROTHIT:1;let ex=null,sum=0;if(ST.adds.length){ex=ST.adds.map(([e,r])=>{const x=st3||tri&&TRI.includes(e)?1:ST.addM[e]/mB;if(st3)e='steel';const p=d*r*x*bossEl(m,e);sum+=p*(e==='poison'?ROTHIT:1);return[e,p];});}d*=rot;const d0=d;if(m.type==='boss'||m.res)d*=tri?TRI.reduce((n,e)=>n+bossEl(m,e)/3,0):bossEl(m,el);d+=sum;if(m.type==='boss'&&!(d=bossTake(m,d)))return;m.hp-=d;onHit(m,d,el,crit,o);m.flash=1;m.awake=true;if(m.pack)m.pack.awake=true;
  if(m.type!=='boss'){const w=MT[m.type].hp>150?.35:1/(m.scale*m.scale);m.vx+=kx*w;m.vy+=ky*w;}
  const big=m.type==='boss';
  if(tri)for(const e of TRI)ail(m,Math.min(d,d0)/2,e,crit,o);else ail(m,(ex?Math.min(d,d0):d)/rot+(ex?ex.reduce((n,x)=>x[0]===el?n+x[1]:n,0):0),el,crit,o);if(ex)for(const [e,p] of ex)if((tri||e!==el)&&(e!=='bolt'&&e!=='frost'||Math.random()<.4))ail(m,p,e,false,{});
  rageHit();ascHit(m);if(gangs.length)gangHit(m,d);apexHit(m,d,crit,el);if(GC)glyphHit(m);if(crit)gTrig('tcrit',m);
  FX.hit(m,d,crit,el);SND.hit();manaLeech();
  if(ST.sp.cull&&!big&&m.hp>0&&m.hp<m.maxhp*.15)m.hp=0;
  if(ST.sp.detonate&&crit&&m.ign>0&&!o.noCrit&&booms.length<90)booms.push({x:m.x,y:m.y,d:d*.4,r:70*ST.areaX,t:.05});
  if(m.hp<=0)kill(m,el,kx,ky,d);else{hitExtra(m,d,el);pathHit(m,d,el,crit);}
}
function explode(x,y,r,dmg,el,kb=160,o={}){
  if(dmg>0)query(x,y,r,(m,d)=>{if(o.skip&&o.skip.has(m))return;const k=(1-Math.min(1,d/r)*.4)*kb/(d||1);hit(m,dmg*(1-Math.min(1,d/r)*.25),el,(m.x-x)*k,(m.y-y)*k,o);});
  if(dmg>0)smash(x,y,r*.85);if(!o.quiet)FX.blast(x,y,r,pEl(el),o.big);
}
let lastDead='',lastBig=false;
function kill(m,el,kx=0,ky=0,over=0){
  if(m.dead||m.dummy||undying(m))return;m.dead=true;frameKills++;G.runKills=(G.runKills||0)+1;lastDead=m.type;if(m.rar==='rare'||m.type==='boss'||m.type==='brute')lastBig=true;G.totalKills++;if(!m.extra)G.kills++;
  FX.death(m,el,kx,ky,over>m.maxhp*.5);
  UI.slain(m);if(ST.sp.devour){P.dev=P.devT>0?Math.min(40,(P.dev||0)+1):1;P.devT=4;}
  if(ST.sp.herald&&(G.herN=(G.herN||0)+1)>=10){G.herN=0;after(.03,()=>{const s=new Set();for(let i=0;i<5;i++){const t=nearest(m.x,m.y,300,s);if(!t)break;s.add(t);FX.bolt(t.x+20,t.y-20,260,t.x,t.y,16);hit(t,45,'bolt',0,0,{noCrit:true});}if(s.size)SND.zap();});}
  G.combo++;G.comboT=3.2;if(G.combo>G.comboBest)G.comboBest=G.combo;const mi=[25,50,100,200,400,800].indexOf(G.combo);if(mi>=0){UI.streak(mi,G.combo);SND.streak(mi);}
  if(stillOn())stillGet(.8+ST.lok);else P.life=Math.min(ST.maxLife,P.life+.8+ST.lok);if(ST.lok||ST.mok||ST.sp.lvdrink)P.mana=Math.min(ST.manaCap,P.mana+ST.lok*.5+ST.mok+(ST.sp.lvdrink?4:0));
  P.flaskP+=(m.rar==='rare'?8:m.rar==='magic'?2.5:1)*(ST.sp.vial?2:1);while(P.flaskP>=28){P.flaskP-=28;P.flask=Math.min(ST.flaskMax,P.flask+1);}
  gainXp(MT[m.type].xp*(m.rar==='rare'?9:m.rar==='magic'?2.5:1)*xpX(xpLv(G.level))*(m.champ?3:1));
  if(ST.sp.corpse&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.12,r:80*ST.areaX,t:rnd(.05,.14)});
  if(ST.sp.zero&&m.frz>0&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.2,r:90*ST.areaX,t:.06,el:'frost'});
  if(ST.sp.pyre&&m.ign>0)query(m.x,m.y,110,o=>{if(o!==m){o.ign=2.2;o.ignD=Math.max(o.ignD,m.ignD*.8);}});
  if(ST.sp.star&&stars.length<30)stars.push({x:m.x,y:m.y,z:380,vx:rnd(-60,60),vy:rnd(-60,60),t:null});
  if(ST.sp.horizon&&Math.random()<.07&&wells.length<4)wells.push({x:m.x,y:m.y,t:0,dur:.9,r:150*ST.areaX,dmg:45});
  if(ST.sp.sky&&++G.skyN>=12){G.skyN=0;const t=nearest(m.x,m.y,420);if(t)meteors.push({x:t.x,y:t.y,t:0,dur:.5,r:160*ST.areaX,dmg:SD('meteor')});}
  if(m.type==='bloater'){after(.05,()=>{const d=MT.bloater.hp*hpScale(G.pw)*mapHp()*G.mod.hp*.9;query(m.x,m.y,85,o=>rawDmg(o,d,'fire'));FX.blast(m.x,m.y,85,'acid');SND.pop();});}
  if(m.mods.includes('molten'))teles.push({k:'c',x:m.x,y:m.y,r:125,t:0,dur:1.1,dmg:m.dmg*1.3,c:0xff6a20});
  if(m.mods.includes('splitter')){for(let i=0;i<6;i++){const a=i/6*TAU,s=spawnMob('gnasher',m.x+Math.cos(a)*18,m.y+Math.sin(a)*18);s.awake=true;s.extra=true;s.vx=Math.cos(a)*330;s.vy=Math.sin(a)*330;collide(s,s.r);}}
  varKill(m);killExtra(m);apexKill(m);onKill(m,el);growKill(m);pathKill(m,el);if(m.ev)evKill(m);
  gTrig('tkill',m);rollLoot(m);twistKill(m);if(m.type==='boss')bossDeath(m);else if(m.champ)champDeath(m);
}
function rawDmg(m,d,el){if(m.dead||m.type==='boss'&&!(d=bossTake(m,d)))return;m.hp-=d;m.flash=1;m.awake=true;if(m.hp<=0)kill(m,el);} // already-scaled damage: burns, corpse blasts
// what a monster is worth: past level 60 it follows the number of the map, not how strong the monsters are, or a level would take half a map up there.
// Monsters up to 15 levels below you give everything, and for every level more it is a fifth less
const XPNEAR=15,xpLv=L=>L>LAST?LAST+(mapNo(L)-LAST)*1.3:L,xpFar=L=>Math.pow(.8,Math.max(0,prog.level-mapNo(L)-XPNEAR));
// up to level 20 you level 1.5 times as fast, and that fades out until level 25
function gainXp(x){if(prog.level>=MAXLV)return;if(ST.sp.lvlearn)x*=1.2;x*=1+.5*clamp((25-prog.level)/5,0,1);x*=xpFar(G.level);x/=early(.5);prog.xp+=x;while(prog.xp>=xpNeed(prog.level)&&prog.level<MAXLV){prog.xp-=xpNeed(prog.level);prog.level++;refresh();P.life=ST.maxLife;P.mana=ST.manaCap;FX.levelUp();SND.levelUp();UI.levelUp();}}
// nobody blocks a great boss completely: half of the blow comes through
const BIGHIT=.5;
function hurt(d,el){
  if(P.ifr>0||G.state!=='play')return;{const g=1-(1-(auraOn('slip')?Math.min(.4,.12*AP('slip')):0)-.1*T1('guard.m'))*(1-ascDodge())*(1-evaOf(ST));if(g&&Math.random()<g){P.ifr=.2;FX.ring(P.x,P.y,40,0x7ff0d0);SND.step();ascDodged();return;}}if(P.shield){P.shield=false;P.ifr=.35;FX.ring(P.x,P.y,70,0x9aecff);SND.shatter();P.shieldT=8;return;}if(warBlock()||handBlock()){if(!G.info.apex)return;d*=BIGHIT;P.ifr=0;}if(ST.sp.axmail&&!(P.axM>G.t)){P.axM=G.t+5;P.ifr=.35;FX.ring(P.x,P.y,70,0x9aecff);SND.shatter();return;}if(!el||el==='steel')d*=armTake(ST);d*=(1-glanceOf(ST)*(G.boss&&G.bossAwake?.5:1))*(1-ST.dr/100)*ST.less*ascTake();if(P.bers>0)d*=1+P.bers*.006;if(P.tough>0)d*=.7;if(ST.sp.laststand&&wounded(.35))d*=.8;if((ST.sp.stone||ST.sp.lvstand)&&wounded())d*=.75;if(T1('blood.t')&&wounded())d*=.9;d*=takeLess()*setLess()*lampTakeX();if(mins.length)d=necShare(d);if(ST.sp.ru_bul&&P.life<ST.maxLife*.5)d*=.75;if(el)d*=resTake(el);if(up('field',1)===1&&inAura('field'))d*=.75;
  onHurt();if(ST.sp.lvchill){FX.ring(P.x,P.y,150,0x9aecff);query(P.x,P.y,150,m=>{m.chill=Math.max(m.chill,2.5);});}
  if(ST.thorn>0&&!(P.spkT>G.t)){P.spkT=G.t+.4;explode(P.x,P.y,125,ST.thorn*1.6,CL().el,120,{quiet:true,noCrit:true});for(let i=0;i<6;i++)FX.spikes(P.x+Math.cos(i*TAU/6)*62,P.y+Math.sin(i*TAU/6)*62,34);}
  if(P.guard){const g=P.guard,k=Math.min(g.hp,d);g.hp-=k;d-=k;if(g.hp<=0)endGuard();if(d<=0){P.ifr=.06;FX.ring(P.x,P.y,50,0xb85cff);SND.thud();return;}}
  if(P.wall){const b=P.wall,k=Math.min(b.hp,d);b.hp-=k;d-=k;if(b.hp<=0)endWall();if(d<=0){P.ifr=.06;FX.block(P.x,P.y,P.face);SND.block();return;}}
  if(P.bar){const b=P.bar,k=Math.min(b.hp,d);b.hp-=k;d-=k;if(b.hp<=0)endBar();if(d<=0){P.ifr=.06;FX.ring(P.x,P.y,60,0xffd880);SND.shield();return;}}
  P.esT=(ST.sp.cglass?.8:2.5)*(T1('mind.u')?.5:1);if(manaSh()&&P.mana>0){const k=Math.min(P.mana,d*manaSh());P.mana-=k;d-=k;}if(ST.ci)d=Math.min(d,ST.maxEs*.5);if(P.es>0&&d>0){const k=Math.min(P.es,d);P.es-=k;d-=k;FX.ring(P.x,P.y,44,0x8fd8ff);if(P.es<=0){SND.shatter();shieldBroke();}if(d<=0){P.hurt=Math.max(P.hurt,.25);SND.shield();return;}}
  if(P.buffs.stone>0)d*=.5;
  if(ST.ci&&d>0)d=1;else d=Math.min(d,ST.maxLife*(G.boss&&G.bossAwake?inLair()?lairCap():G.boss.def.apex?.85:.72:.45)); // nothing takes a full life in one blow
  P.life-=d;if(T1('guard.t'))P.rec=(P.rec||0)+d*.3;P.hurt=1;P.hitBy=el||null;resHint(el,d);if(d>ST.maxLife*.25)G.trauma=Math.max(G.trauma,clamp(d/ST.maxLife,.3,.6));SND.hurt(d/ST.maxLife);FX.playerHit(d);
  if(ST.sp.thorn&&P.thornT<=0){P.thornT=1.5;classBurst();}
  if(P.life<=0){
    if(lastLight()||lairHold())return;
    if(ST.sp.axdawn&&!(P.axD>G.t)){P.axD=G.t+90;P.life=ST.maxLife;P.es=ST.maxEs;P.ifr=2;FX.pillar(P.x,P.y,220);UI.banner('A new dawn','The Mantle brought you back','#ff9a8a',2.4);SND.phoenix();G.slowT=.8;G.slowTo=.3;return;}
    if(ST.sp.ru_pho&&!G.pho){G.pho=1;P.life=ST.maxLife*.5;P.ifr=2;explode(P.x,P.y,300,160,CL().el,600,{big:true});UI.banner('Not yet','The rune of the Phoenix burned for you','#ffb060',2.4);SND.phoenix();G.slowT=.8;G.slowTo=.3;return;}
    if(ST.sp.dark&&P.darkT<=0){P.darkT=60;P.life=ST.maxLife*.5;P.ifr=2;explode(P.x,P.y,330,260,'void',700,{big:true});UI.banner('Death denied','Mantle of the First Dark','#d890ff',2.4);SND.boom(1);G.slowT=.8;G.slowTo=.3;return;}
    P.life=0;G.state='dead';G.lives--;logAdd('dead');jobDied();if(inLair())lampLose();FX.playerDeath();SND.death();UI.dead();}
}

// ============================================================ skills
// one skill at a time: a quick skill keeps your hands busy until it is ready again, a big one for a moment. The Oracle casts everything at once, and what sets itself off never waits
const manyHands=()=>ST.auto||P.buffs&&P.buffs.many>0,handsBusy=(slot,id)=>!manyHands()&&P.busyT>G.t&&P.busyS!==slot&&!SKILLS[id].aura&&SKILLS[id].dmg>0;
const castTime=id=>{const cd=skCd(id);return cd<=.8/spX(id)+.001||cd<.3?cd:Math.max(.12,.35/spX(id));};
function trySkill(slot,ready){
  const id=prog.skills[slot];if(!id||P.cd[slot]>0||P.dashT>0||P.leap||P.fz||P.rush||P.wind||handsBusy(slot,id))return;if(!canUse(id)){noWeapon(id);return;}const paid=SKILLS[id].mana>0,k={...SKILLS[id],dmg:SD(id)*(id===prog.borrow&&ST.sp.hand?1.4:1)*(P.charged&&paid?2:1)*(isHeavy(id)&&up(id,1)===1?1.4:1)*chanX(id)};
  const free=P.buffs.flow>0;let cost=free?0:skCost(id);
  if(ST.sp.blood){if(P.life<=cost*.8+1)return;}else if(P.mana<cost){if(!isFree(id))UI.noMana();return;}
  if(!ready&&windOf(id)>0){startWind(slot,id);return;}
  leechCast(id);if(ST.sp.hollow&&ownKit()&&id===BU().k[3])k.dmg*=2;if(gCast(id,k)===false)return;onCast(id,k);if(id!=='setoff'&&SKILLS[id].dmg>0&&!SKILLS[id].aura)P.handy=id==='trap';apexCast(id,k);if(isRogue()||isHunt())rogueCast(id,k);else if(prog.look==='sun')sunCast(id,k);else if(prog.look==='war')warCast(id,k);else if(prog.look==='necro')necCast(id,k);castAt();if(P.charged&&paid)P.charged=false;
  if(ST.sp.blood)P.life=Math.max(1,P.life-cost*.8);else P.mana-=cost;
  const cd=skCd(id)/(P.buffs.haste>0?1.4:1);P.cd[slot]=cd;P.cdMax=P.cdMax||{};P.cdMax[slot]=cd;P.castT=P.castD||.22;if(SKILLS[id].dmg>0&&!SKILLS[id].aura){P.busyT=G.t+castTime(id);P.busyS=slot;}
  if(prog.look==='storm'&&(P.echo=(P.echo||0)+1)>=6){P.echo=0;after(.17,()=>{redo(id,k);onCast(id,k);FX.ring(P.x,P.y,46,0x69d2ff);});}
}
const aim=(max)=>{let dx=pend.ax-P.x,dy=pend.ay-P.y;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d;}return openNear(P.x+dx,P.y+dy,P.x,P.y);};
function doNova(x,y,mult=1,kb=330){novas.push({kb,x,y,r:0,max:200*ST.areaX,t:0,dur:.26,hit:new Set(),dmg:SD('nova')*mult,ice:up('nova',0)===2,fz:up('nova',1)===2});if(ST.sp.glacier&&fires.length<40)fires.push({x,y,r:165*ST.areaX,t:4,tick:.2,dmg:11,el:'frost'});FX.nova(x,y,200*ST.areaX);SND.nova();}
function bolt(m,n,dmg,fromX,fromY,z0,pop){ // chain lightning
  if(n<9&&ST.sp.fork)n+=2;const hitS=new Set();let x=fromX,y=fromY,z=z0;for(let i=0;i<n&&m;i++){FX.bolt(x,y,z,m.x,m.y,16*m.scale);hitS.add(m);const dx=m.x-x,dy=m.y-y,l=Math.hypot(dx,dy)||1;x=m.x;y=m.y;z=16*m.scale;hit(m,dmg*Math.pow(.92,i),'bolt',dx/l*70,dy/l*70);if(pop)explode(x,y,54*ST.areaX,dmg*.2,'bolt',40,{skip:new Set([m]),noCrit:true});m=nearest(x,y,170*ST.areaX*(ST.sp.reach?1.3:1),hitS);}
}
const DO={
  spark(k){const ring=up('spark',0)===1,pw=up('spark',1),n=5+extra('spark')+(ring?4:0)+2*SPN('conduit'),sp=Math.min(1.5,.42+n*.045),cast={n:0};
    for(let i=0;i<n;i++){const a=P.face+(ring?i/n*TAU:(i/(n-1)-.5)*sp)+rnd(-.04,.04),s=rnd(780,900);projs.push({x:P.x+Math.cos(a)*18,y:P.y+Math.sin(a)*18,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.5,.62)*(pw===2?1.4:1),pierce:pw===2?3:1,seek:up('spark',0)===2,over:pw===1,cast,hit:new Set(),split:!!ST.sp.conduit,dmg:k.dmg});}SND.spark();FX.muzzle(EL.bolt.rgb);},
  nova(k){const [x,y]=up('nova',0)===1?aim(520):[P.x,P.y];doNova(x,y,k.dmg/SD('nova'));if(ST.sp.echo)after(.32,()=>doNova(x,y));if(up('nova',1)===1)after(.45,()=>doNova(x,y,.5,-420));},
  meteor(k){const a0=up('meteor',0),big=up('meteor',1)===2,[x,y]=aim(620);let r=170*ST.areaX*(big?1.3:1);const dur=a0===2?.28:.55,giant=ST.sp.third&&(P.thN=(P.thN||0)+1)%3===0;r*=(ST.sp.skyfall?1.25:1)*(giant?1.5:1);k.dmg*=(big?1.4:1)*(giant?2:1);meteors.push({x,y,t:0,dur,r,dmg:k.dmg,mag:up('meteor',1)===1,main:true});
    if(a0===1)for(let i=0;i<4;i++){const a=i*TAU/4+rnd(-.4,.4),p=openNear(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15,x,y);meteors.push({x:p[0],y:p[1],t:-.12-i*.09,dur,r:r*.5,dmg:k.dmg*.35});}SND.meteorFall();
    if(ST.sp.twin)for(const s of [-1,1]){const a=P.face+Math.PI/2;const p=openNear(x+Math.cos(a)*s*r*1.05,y+Math.sin(a)*s*r*1.05,x,y);meteors.push({x:p[0],y:p[1],t:-.14*(s+1.6),dur:.55,r:r*.7,dmg:k.dmg*.6});}},
  arc(k){let t=nearest(pend.ax,pend.ay,130);if(t&&Math.hypot(t.x-P.x,t.y-P.y)>560)t=null;if(!t){let bd=1e9;query(P.x,P.y,500,(m,d)=>{const da=Math.abs(Math.atan2(Math.sin(Math.atan2(m.y-P.y,m.x-P.x)-P.face),Math.cos(Math.atan2(m.y-P.y,m.x-P.x)-P.face)));if(da<.7&&d*(1+da)<bd&&los(P.x,P.y,m.x,m.y)){bd=d*(1+da);t=m;}});}
    else if(!los(P.x,P.y,t.x,t.y))t=null;
    if(!t){FX.bolt(P.x,P.y,34,P.x+Math.cos(P.face)*200,P.y+Math.sin(P.face)*200,4);SND.arc();return;}const a0=up('arc',0),a1=up('arc',1),n=6+[0,4,-2][a0],d=k.dmg*(a0===2?1.7:1);const t2=a1===2||ST.sp.twin?nearest(P.x,P.y,520,new Set([t])):null;bolt(t,n,d,P.x,P.y,34,a1===1);if(t2&&!t2.dead&&los(P.x,P.y,t2.x,t2.y))bolt(t2,n,d*.6,P.x,P.y,34);SND.arc();},
  cyclone(k){const on=auras.some(a=>a.id==='cyclone');startAura('cyclone',k.dmg,ST.sp.dancer?1e9:12);if(!on){SND.boom(.6);SND.cyclone();FX.ring(P.x,P.y,auraR('cyclone'),EL[skEl('cyclone')].rgb);}else SND.burn();},
  well(k){const [x,y]=aim(560);const a0=up('well',0),a1=up('well',1),w={x,y,t:0,dur:a0===1?2.1:1.35,r:(ST.sp.tidal?1.4:1)*(a0===1?1.2:1)*230*ST.areaX,dmg:k.dmg*(ST.sp.hollow?2:1),main:true,twice:a1===1,weak:a1===2};wells.push(w);if(a0===2){const a=P.face+Math.PI/2*(Math.random()<.5?1:-1),p=openNear(x+Math.cos(a)*210,y+Math.sin(a)*210,x,y);wells.push({...w,x:p[0],y:p[1],t:-.15,r:w.r*.8,dmg:w.dmg*.6,main:false});}SND.well();},
  lance(k){const a0=up('lance',0),a1=up('lance',1),w=24*ST.areaX*(a0===2?2:1),A=a0===1?[-.24,0,.24]:[0],D=k.dmg*(a0===1?.55:1);let n=0;
    for(const back of a1===1?[0,Math.PI]:[0])for(const o of A){const a=P.face+o+back,c=Math.cos(a),s=Math.sin(a);let L=0,thru=0,first=null;while(L<680&&isOpen(P.x+c*(L+16),P.y+s*(L+16)))L+=16;
      for(const m of mobs){if(m.dead)continue;const dx=m.x-P.x,dy=m.y-P.y,al=dx*c+dy*s;if(al<0||al>L+m.r)continue;if(Math.abs(dx*s-dy*c)<w+m.r){hit(m,D*(ST.sp.skewer?1+Math.min(.6,thru*.1):1),'void',c*300,s*300);n++;thru++;if(!first||al<first[0])first=[al,m.x,m.y];if(a1===2&&!m.dead&&m.type!=='boss'&&m.hp<m.maxhp*.15)kill(m,'void',c*300,s*300,m.maxhp);}}
      if(ST.sp.edge&&first&&!k.again)smallWell(first[1],first[2],SD('well')*.4);
      FX.lance(P.x,P.y,P.x+c*L,P.y+s*L,w);}
    if(ST.sp.twin&&!k.again){const f=P.face;after(.16,()=>{const o=P.face;P.face=f;DO.lance({...k,again:true});P.face=o;});}SND.lance();},
  orb(k){const a0=up('orb',0),a1=up('orb',1);for(const o of a1===2?[-.4,.4]:[0]){const a=P.face+o;orbs.push({x:P.x+Math.cos(a)*24,y:P.y+Math.sin(a)*24,vx:Math.cos(a)*175,vy:Math.sin(a)*175,t:2.3,tick:0,a:0,dmg:k.dmg*(ST.sp.hollow?2:1)*(a1===2?.65:1),gap:a0===1?.037:.055,guide:a0===2,o,boom:a1===1});}SND.orb();},
  wave(k){const a0=up('wave',0),a1=up('wave',1);for(const o of a0===1?[0,Math.PI]:[0])waves.push({x:P.x,y:P.y,a:P.face+o,d:20,w:95*ST.areaX*(a0===2?1.5:1),t:0,tick:0,hit:new Set(),dmg:k.dmg*(a1===2?1.35:1),kb:a1===2?700:340,hot:a1===1});if(ST.sp.echo&&!k.again)after(.35,()=>DO.wave({...k,again:true}));SND.wave();},
  totem(k){const [x,y]=aim(320);while(totems.filter(t=>!t.big).length>=totemMax())totems.splice(totems.findIndex(t=>!t.big),1);totems.push({x:x+(k.again?46:0),y,t:9,tick:.2,dmg:k.dmg,a:rnd(0,TAU)});SND.totem();FX.ring(x,y,50,EL.bolt.rgb);},
};
function drinkFlask(){if(P.flask<=0||P.heal>0||(ST.ci?P.es>=ST.maxEs-1:P.life>=ST.maxLife-1&&!(stillOn()&&P.es<ST.maxEs-1))){return;}P.flask--;G.drank=1;P.heal=ST.maxLife*.55;if(ST.sp.vow&&!P.guard){DO.guard({dmg:SD('guard')});}if(ST.sp.breath)P.mana=Math.min(ST.manaCap,P.mana+ST.maxMana*.5);SND.flask();FX.flask();}
function blink(wx,wy){if(P.cd.dash>0||P.leap||P.fz||P.rush)return;const c=(ST.sp.step?.84:1.4)*(ST.sp.axstep?.4:1)*(1-Math.min(60,ST.bxdash||0)/100)*(ST.sp.quick||ST.sp.lightf?.5:1)*(ST.sp.lvdash?.7:1)*(onPath('shad',2)?.67:1)*(T1('bolt.y')?.6:1)*(T1('shade.d')?.8:1);P.cd.dash=c;P.cdMax=P.cdMax||{};P.cdMax.dash=c;if(!wx&&!wy){wx=Math.cos(P.face);wy=Math.sin(P.face);}P.wind=null;P.dashT=.13;P.sideT=G.t+2;boltStep(P.x,P.y);P.ddx=wx*1750;P.ddy=wy*1750;P.ifr=Math.max(P.ifr,.28);SND.dash();FX.dash();dashStart();if(ST.sp.axstep)after(.14,()=>{const S=new Set();for(let i=0;i<4;i++){const m=nearest(P.x,P.y,260,S);if(!m)break;S.add(m);FX.bolt(m.x+20,m.y-20,260,m.x,m.y,16);hit(m,main1()*50/ST.mult[CL().el],'bolt',0,0,{noCrit:true});}SND.zap();});if(ST.sp.step){const el=CL().el;explode(P.x,P.y,95*ST.areaX,45,el,260);after(.14,()=>explode(P.x,P.y,95*ST.areaX,45,el,260));}}

// ============================================================ loot
// gear falls 1.4 times as often as before and Glimmer has a smaller part in it, so there are about twice as many magic and rare items and as much Glimmer as ever
const GEARUP=1.4;
// everything drops half as often as it used to. The first levels stay kinder, so that a new hero finds something to wear
const LESS=()=>clamp(1-(G.level-5)*.05,.5,1),few=n=>{n*=LESS();return Math.floor(n)+(Math.random()<n%1?1:0);};
function lootMult(){return{q:(1+(ST.quant+G.mod.quant)/100)*(P.buffs.greed>0?2:1),r:1+(ST.rar+G.mod.rar)/100};}
function rollRarity(r,b=1){return wpick([['common',20],['magic',43],['rare',12*r*b*rareEarly()],['glimmer',13],['prism',.6*r*b],['relic',.05*r*b*G.mod.relic]]);}
function rollLoot(m){
  if(m.type==='boss')return;const {q,r}=lootMult();let n=(m.rar==='normal'?.045:m.rar==='magic'?.25:1.6)*GEARUP*q*(m.extra?.5:1)*LESS();if(m.rar==='rare'&&ST.sp.hunger)n+=2;
  n=Math.floor(n)+(Math.random()<n%1?1:0);for(let i=0;i<n;i++)drop(m.x,m.y,rollRarity(r,m.rar==='rare'?2.5:1));
  if(Math.random()<(m.rar==='normal'?1/220000:m.rar==='magic'?1/70000:1/15000)*r*G.mod.star*LESS())drop(m.x,m.y,'star');
  if(m.rar==='rare'&&ST.sp.trophy&&Math.random()<.5)drop(m.x,m.y,'rare');
  rollShard(m);rollGlyph(m);
}
// which sound and look a drop deserves
// the drops the whole screen reacts to: Starforged, great boss items, Cores and the Twinning Orb. Everything else keeps its light and its sound
const insane=L=>L.tier==='star'||!!L.item&&APREL.some(r=>r.name===L.item.name)||L.tier==='shard'&&(DEEPONLY.includes(L.shard)||!!SHARDS[L.shard].core);
const dropKind=L=>L.tier==='shard'?DEEPONLY.includes(L.shard)||SHARDS[L.shard].core?'relicSet':SHARDS[L.shard].w<8?'shardTop':'shard':L.tier==='relic'&&wanted(L.item)?'relicSet':L.tier==='relic'&&L.item&&APREL.some(r=>r.name===L.item.name)?'relicSet':L.item&&(isFine(L.item)||L.item.rune||hasBx(L.item))?'fine':L.tier;
// a legendary of the set your build wants and you do not wear yet counts as the best kind of legendary
const wanted=it=>{const S=SETBY[it.special];return!!S&&S.id===BU().id&&!WORN.some(s=>inv.equip[s]&&inv.equip[s].special===it.special);};
let shardForce=null;
function drop(x,y,tier){if(tier==='prism'&&!drop.fated)tier=G.level>=SHARD_MIN&&Math.random()<.45*scarce()?'shard':'glimmer';if(tier==='star'&&G.level<STARFROM)tier='relic';
  const L={id:uid++,sx:x,sy:y,x,y,z:0,t:0,dur:tier==='star'?1.25:tier==='relic'?.62:tier==='shard'||tier==='prism'?.42:rnd(.5,.65),tier,landed:false,done:false,amt:1};
  let tx=x,ty=y;for(let i=0;i<10;i++){const a=rnd(0,TAU),d=rnd(25,95);if(isOpen(x+Math.cos(a)*d,y+Math.sin(a)*d)){tx=x+Math.cos(a)*d;ty=y+Math.sin(a)*d;break;}}L.tx=tx;L.ty=ty;
  if(tier==='glimmer'){L.amt=ri(2,4)+(ST.sp.keen?1:0)+(ST.sp.lvpenny?2:0);L.name=`${L.amt} Glimmer`;}else if(tier==='prism')L.name=SHARDS.prism.n;else if(tier==='shard'){L.shard=shardForce||wpick(Object.entries(SHARDS).map(([k,s])=>[k,s.w]));const S=SHARDS[L.shard];L.amt=S.w>15?ri(1,2):1;L.name=L.amt>1?`${L.amt} ${curName(L.shard,2)}`:S.n;}else{L.item=groundItem(tier);if(dropBx.k)putBx(L.item,dropBx.k);L.name=L.item.name+(forMe(L.item)?'':` (${CLASSES[L.item.own].n})`);}
  G.runDrops[tier]=(G.runDrops[tier]||0)+1;if(tier==='rare'||tier==='relic'||tier==='star')logAdd('good');
  if(tier==='star'){G.slowT=1.7;G.slowTo=.25;G.dim=1;G.starsFound++;SND.starSwell();}else if(tier!=='common')SND.drop(dropKind(L),L.dur);if(tier==='relic'){G.relicsFound++;if(insane(L)){G.slowT=1;G.slowTo=.25;G.dim=1;}else G.dim=.35;}else if(insane(L)){G.slowT=.8;G.slowTo=.3;G.dim=.9;}
  loot.push(L);
}
// an item you put down yourself. It keeps its sound and its glow, but it is no new find, no filter touches it, and only a click picks it up again
const TOSS=.26; // seconds in the air
function toss(it){
  if(G.state!=='play')return false;const worn=spotOf(it);if(!worn&&!inv.bag.includes(it))return false;
  let q=null,far=-1;for(let i=0;i<24;i++){const a=P.face+i*2.4,d=58+i%3*20,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(!isOpen(x,y)||!los(P.x,P.y,x,y))continue;const m=Math.min(60,...loot.filter(l=>!l.done).map(l=>Math.hypot(l.tx-x,l.ty-y)));if(m>far){far=m;q=[x,y];}if(m>=60)break;}
  q=q||[P.x,P.y];if(worn){inv.equip[worn]=null;refresh();}else inv.bag=inv.bag.filter(i=>i!==it);it.id=uid++;const t=it.rarity;
  loot.push({id:uid++,sx:P.x,sy:P.y,x:P.x,y:P.y,z:0,t:0,dur:TOSS,tx:q[0],ty:q[1],tier:t,landed:false,done:false,amt:1,item:it,name:it.name,mine:true});
  if(t==='star'||t==='relic')SND.toss(t);return true;}
// what you put down is never lost: it is saved as if it lay in your stash, and goes there when you leave the place
const onFloor=()=>[...loot,...(away?away.l.loot:[]),...(mist?mist.l.loot:[])].filter(l=>l.mine&&!l.done).map(l=>l.item);
function gather(list){const l=list.filter(q=>q.mine&&!q.done);if(!l.length||G.title)return;for(const q of l){q.done=true;(inv.stash.length<STASH||inv.bag.length>=BAG?inv.stash:inv.bag).push(q.item);}UI.gathered(l.length);}
function forgetLevel(){if(away)gather(away.l.loot);away=null;if(mist)gather(mist.l.loot);mist=null;}
const junk=it=>filled(it)&&!isFine(it)&&!it.rune&&((opt.filter>=1&&it.rarity==='common')||(opt.filter>=2&&it.rarity==='magic')); // what the loot filter hides. Never while that slot is still empty
const LIVES=3,PULL=215;
// breaks down magic items, or rare ones too, as you pick them up. An item that is better than yours, or fits an empty slot, is always kept
const scraps=L=>{const it=L.item;if(!opt.autoScrap||!it||L.mine||it.special||it.rune||isFine(it)||forMe(it)&&!canWear(it)||it.rarity!=='magic'&&!(opt.autoScrap>1&&it.rarity==='rare'))return false;if(L.scG!==G.gear){L.scG=G.gear;L.sc=filled(it)&&!isUpgrade(it);}return L.sc;};
// back on your feet where you fell. What stood close is thrown back, and nothing can touch you for a moment
function riseAgain(){if(G.state!=='dead'||G.lives<1)return false;bloodOut();Object.assign(P,{wind:null,life:ST.maxLife,es:ST.maxEs,mana:ST.manaCap,flask:Math.max(P.flask,2),ifr:3,hurt:0,slow:0,fz:null,...(G.boss&&(mechOff(G.boss),G.boss.rocks=null),{}),leap:null,rush:null,dashT:0,goal:null});shots=[];teles=teles.filter(t=>t.k==='p'&&Math.hypot(t.x-P.x,t.y-P.y)>t.r+30);
  for(const m of mobs)if(!m.dead&&m.type!=='boss'){const dx=m.x-P.x,dy=m.y-P.y,d=Math.hypot(dx,dy)||1;if(d<330){m.vx+=dx/d*900;m.vy+=dy/d*900;m.wind=0;m.cd=Math.max(m.cd||0,1.2);}}
  G.state='play';G.slowT=0;G.timeScale=1;buildFlow(P.x,P.y);FX.ring(P.x,P.y,330,0xffe0a0);FX.nova&&FX.ring(P.x,P.y,190,0xffffff);SND.shrine();return true;}
function pickup(L){
  if(L.done||!L.landed)return;
  if(L.gly){L.done=true;L.gem?gotGem(L.gem):gotGlyph(L.gly);return;}
  if(L.shard){L.done=true;inv.shards[L.shard]+=L.amt;SND.coin(1);UI.shard(L.shard,L.amt);return;}
  if(!L.item){inv[L.tier]+=L.amt;L.done=true;SND.coin(L.tier==='prism');UI.got(L.name,L.tier);return;}
  const it=L.item;
  if(L.mine){if(inv.bag.length>=BAG){UI.bagFull();return;}L.done=true;inv.bag.push(it);SND.pickup(it.slot);UI.took(it);return;}
  if(junk(it)){const v=salvage(it);L.done=true;if(v.g){SND.coin();UI.got(`+${v.g} Glimmer`,'glimmer');}return;}
  const at=canWear(it)&&(it.slot!=='weapon'||!inv.equip.weapon||['any',typeOfB(BU()),handKind(inv.equip.weapon)].includes(kindOf(it)))&&freeSpot(it),c=forMe(it)?compare(it):null;
  if(scraps(L)){const v=salvage(it);L.done=true;SND.coin();UI.got(v.g||v.p?`+${v.g} Glimmer${v.p?`, +${v.p} ${curName('prism',v.p)}`:''}`:'Salvaged',v.g||!v.p?'glimmer':'prism');return;}
  const wear=!!at; // only an empty slot fills itself. What you wear is your choice
  if(!wear&&inv.bag.length>=BAG){UI.bagFull();return;}
  L.done=true;SND.pickup(it.slot);if(wear)SND.equip(it.slot);
  if(wear){inv.equip[at]=it;refresh();UI.equipped(it,c);}else{inv.bag.push(it);G.newBag++;}
  UI.got(it.name,it.rarity);
}

// every guardian owes you: the chance that it drops one of its own legendaries you never had grows by 4% with each kill, and starts over once it does
const luckOf=boss=>Math.min(1,.04*(1+((prog.luck||{})[boss]||0)));
function guardLuck(b){const id=G.info.boss,L=relicPool().filter(r=>HOME[r.name]===id&&relFits(r,G.level)&&!prog.codex[r.name]);if(!id||!L.length)return;prog.luck=prog.luck||{};if(Math.random()>=luckOf(id)){prog.luck[id]=(prog.luck[id]||0)+1;return;}prog.luck[id]=0;
  relicForce=L.find(r=>r.slot==='weapon'&&canUse(BU().k[0],{...r,rarity:'relic'}))||pick(L);drop(b.x,b.y,'relic');relicForce=null;}
const dropOf=(b,t)=>{relicHint=G.info.boss||null;drop(b.x,b.y,t);relicHint=null;};
function hoard(b,n,w){n=Math.max(1,few(n));w=w.map(q=>q[0]==='rare'?['rare',q[1]*rareEarly()]:q);for(let i=0;i<n;i++)after(.35+i*.09,()=>dropOf(b,wpick(w)));}
function areaDone(b,t){ // the way onward opens
  if(!G.info.side&&prog.maps)prog.maps.l=null;
  G.cleared=true;G.runEnd=G.runTime;logAdd('done');logAdd('time',G.runTime);const L=G.level,top0=topL();
  if(G.info.side);else if(L<LAST)G.maxLevel=Math.max(G.maxLevel,L+1);else if(L===LAST){G.maxLevel=LAST;if(!G.riftMax&&(!G.info.card||G.info.boss===REALMS[5].boss))G.riftMax=1;}else G.riftMax=Math.min(RIFTTOP,Math.max(G.riftMax,G.info.rift+1));
  const done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal));
  after(t,()=>{G.portal={x:World.boss.x,y:World.boss.y,t:0};G.portalLatch=false; // beside the spoils, never on top of them, so picking up loot does not open it
    for(let i=0,ok=false;i<24&&!ok;i++){const a=-Math.PI/2+(i%2?1:-1)*Math.ceil(i/2)*.26,d=i<12?230:170,x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d;if([[0,0],[40,0],[-40,0],[0,40],[0,-40]].every(([p,q])=>isOpen(x+p,y+q))&&los(b.x,b.y,x,y)){G.portal.x=x;G.portal.y=y;ok=true;}}
    if(!isOpen(G.portal.x,G.portal.y)){G.portal.x=b.x;G.portal.y=b.y;}UI.cleared(topL()>top0,done);SND.portal();});
}
function bossDeath(b){
  if(b.def.apex){apexDeath(b);return;}keyDrop(b);
  G.boss=null;G.bossAwake=false;huntPay(b);G.slowT=1.3;G.slowTo=.2;G.trauma=1;G.flash=.7;G.flashC=[1,.6,.95];SND.bossDie();shots=[];teles=[];
  for(const m of mobs)if(!m.dead&&m.extra&&!m.run&&!m.hunter&&!(m.pack&&m.pack.hoard))after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  const {q,r}=lootMult(),done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal)); // the hoard grows with how much of the level you cleared
  hoard(b,Math.round((5+7*done)*Math.sqrt(q)),[['magic',38],['rare',26*r],['glimmer',24],['prism',6*r],['relic',.45*r*G.mod.relic]]);
  after(1.4,()=>{drop(b.x,b.y,'rare');for(let i=0;i<few(2+done);i++)after(.12*i,()=>dropShard(b.x,b.y));if(Math.random()<(.03+.08*done)*G.mod.relic*LESS())dropOf(b,'relic');guardLuck(b);if(TOOTH.once===G.info.boss&&G.level<20&&!prog.codex[TOOTH.name])dropThe(b,TOOTH);if(Math.random()<.002*r*G.mod.star*LESS())drop(b.x,b.y,'star');});
  areaDone(b,1.1);
}
function champDeath(b){G.champ=null;huntPay(b);G.slowT=.5;G.slowTo=.35;SND.chest();const {q,r}=lootMult(),done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal));
  hoard(b,Math.round((2+4*done)*Math.sqrt(q)),[['magic',44],['rare',15*r],['glimmer',34],['prism',4*r],['relic',.2*r*G.mod.relic]]);areaDone(b,.9);}

// ============================================================ rift events
function updateEvents(dt){stepBoard();
  for(const e of [...events]){if(G.blood&&G.blood.e!==e)continue;if(e.type==='hoard'||e.type==='seal'||e.type==='brazier')continue;const d=Math.hypot(P.x-e.x,P.y-e.y);e.t+=dt;if(XEV[e.type]){XEV[e.type](e,dt,d);continue;}
    if(e.state==='idle'){if(d>46)continue;e.t=0;
      if(e.type==='shrine'){e.state='done';const sec=Math.round(25*bdPay('shrine')*(bdRule('shrine')===1?2:1));P.buffs[e.kind]=sec;SND.shrine();UI.banner(SHRINES[e.kind].n,SHRINES[e.kind].d+` for ${sec} seconds`,'#'+SHRINES[e.kind].c.toString(16).padStart(6,'0'),2.2);FX.ring(e.x,e.y,260,SHRINES[e.kind].c);}
      else if(e.type==='fissure')fisOpen(e);
      else{e.state='open';e.wave=0;e.next=.5;SND.horn();UI.banner('Cursed Reliquary',`Survive ${wavesN()} waves to break the seal`,'#ff8f6a',2.2);}
    }else if(e.state==='open'){
      if(e.type==='fissure')stepFissure(e,dt,d);
      else{e.mobs=e.mobs.filter(m=>!m.dead);e.next-=dt;if(e.next<=0&&e.mobs.length<4){if(e.wave<wavesN()){e.wave++;e.next=1.4;SND.summon();const n0=mobs.length;for(let i=0;i<9+e.wave*3;i++){const a=rnd(0,TAU),r=rnd(110,190),p=openNear(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,e.x,e.y+20);const m=spawnMob(wpick(Object.entries(G.realm.mix)),p[0],p[1],e.wave===3&&i===0?'rare':Math.random()<.16?'magic':'normal');m.awake=true;m.extra=true;collide(m,m.r);FX.ring(m.x,m.y,26,0xff7a50);}e.mobs=mobs.slice(n0);}
          else if(!e.mobs.length){e.state='done';UI.eventDone('cache');SND.chest();FX.blast(e.x,e.y,140,'fire',true);const {q,r}=lootMult(),n=Math.max(2,few(ri(5,7)*Math.sqrt(q)*bdPay('cache')));for(let i=0;i<n;i++)after(i*.09,()=>drop(e.x,e.y,wpick([['magic',36],['rare',24*r],['glimmer',24],['prism',3.2*r],['relic',.6*r*G.mod.relic]])));}}}
    }}
}

// ============================================================ step
let flowT=0;
function step(dt){const back=lockAim(dt);try{step1(dt);}finally{if(back)[pend.ax,pend.ay]=back;}}
function step1(dt){
  G.t+=dt;G.runTime+=dt;
  for(const t of timers)t.t-=dt;if(timers.some(t=>t.t<=0)){const due=timers.filter(t=>t.t<=0);timers=timers.filter(t=>t.t>0);for(const t of due)t.fn();}
  stepPlayer(dt);if(G.state!=='play')return;
  flowT-=dt;if(flowT<=0){flowT=.18;buildFlow(P.x,P.y);reveal(P.x,P.y);}
  buildGrid();if(G.mode==='town'){stepSpells(dt);stepLoot(dt);stepTown(dt);frameKills=0;return;}
  stepMobs(dt);stepSpells(dt);updateEvents(dt);stepTwist(dt);stepTwist2(dt);stepLoot(dt);
  if(frameKills){SND.kill(frameKills,lastDead,lastBig);lastBig=false;frameKills=0;}
  if(mobs.some(m=>m.dead))mobs=mobs.filter(m=>!m.dead);
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0;}
  stepPortal(dt);stepBoxes(dt);
}
function stepPlayer(dt){
  for(const k in P.cd)P.cd[k]-=dt;for(const k in P.buffs)P.buffs[k]-=dt;P.ifr-=dt;P.hurt=Math.max(0,P.hurt-dt*5);P.castT-=dt;P.thornT-=dt;P.darkT-=dt;P.slow-=dt;
  let wx=pend.mx,wy=pend.my;const l=Math.hypot(wx,wy);if(l>.01){wx/=l;wy/=l;P.goal=null;}
  else if(P.goal){const L=P.goal;if(L.done)P.goal=null;else{const dx=L.x-P.x,dy=L.y-P.y,d=Math.hypot(dx,dy);if(d<(L.walk?10:L.portal?70:L.npc?72:L.vein?VEINR-16:22)){if(L.walk){}else if(L.portal){if(G.portal)G.portal.enter=true;}else if(L.vein)mineStart(L.vein,L.deep);else if(L.npc)UI.talk(L);else pickup(L);P.goal=null;}else{wx=dx/d;wy=dy/d;if((G.mode==='town'||L.portal||L.vein)&&!los(P.x,P.y,L.x,L.y)){[wx,wy]=flowTo(L);if(!wx&&!wy)P.goal=null;}}}}
  stepHero(dt);stepPowers(dt);pathStep(dt);glyphStep(dt);const sp=ST.speed*(P.fast?1.3:1)*(P.buffs.haste>0?1.4:1)*(P.slow>0?.7:1)*(P.wind?.25:P.fz?.65:1)*(calmTown()?1.35:1); // the city is large, so everyone walks a little faster there
  if(P.leap||P.rush){P.mx=P.my=0;}else if(P.dashT>0){const k=dt>.02?Math.min(dt,P.dashT):dt;P.dashT-=dt;moveBy(P,P.ddx*k,P.ddy*k,P.r);dashStep();FX.dashTrail();}else{P.mx=lerp(P.mx,wx*sp,Math.min(1,dt*18));P.my=lerp(P.my,wy*sp,Math.min(1,dt*18));moveBy(P,P.mx*dt,P.my*dt,P.r);}
  P.moving=!!(wx||wy);if(P.moving)P.walk+=dt*sp/42;
  P.face=Math.atan2(pend.ay-P.y,pend.ax-P.x);
  const still=stillOn();if(still)stillGet(((P.esT||0)<=dt?ST.maxEs*(ST.sp.cglass?.7:.35)*dt:0)+(ST.ci?0:ST.maxLife*(ST.sp.lvregen?.018:.008)*dt));if(ST.sp.lvregen&&P.life>0&&!still)P.life=Math.min(ST.maxLife,P.life+ST.maxLife*.01*dt);P.mana=Math.min(ST.manaCap,P.mana+ST.manaReg*dt);P.devT-=dt;P.shieldT-=dt;if(((P.esT=(P.esT||0)-dt)<=0||G.mode==='town')&&!still)P.es=Math.min(ST.maxEs,(P.es||0)+ST.maxEs*(ST.sp.cglass?.7:.35)*dt);if(!still)P.life=Math.min(ST.maxLife,P.life+ST.maxLife*(G.mode==='town'?.5:.008)*dt);
  if(P.heal>0&&ST.ci){P.es=Math.min(ST.maxEs,P.es+ST.maxEs*.3*dt/.7);P.heal-=.55*dt/.7;if(P.heal<.01)P.heal=0;}else if(P.heal>0){const h=Math.min(P.heal,ST.maxLife*.55*dt/.7);P.heal-=h;P.life=Math.min(ST.maxLife,P.life+h);if(still)P.es=Math.min(ST.maxEs,(P.es||0)+h/ST.maxLife*ST.maxEs);if(P.heal<.01)P.heal=0;}
  if(pend.dash){blink(wx,wy);pend.dash=false;}if(pend.flask){drinkFlask();pend.flask=false;}
  if(!calmTown())for(const s of ['f','e','r','l'])if(pend[s])trySkill(s);
  if(ST.auto&&canFight())autoCast();
  if(ST.sp.trail&&P.moving){P.trail-=dt;if(P.trail<=0){P.trail=.11;fires.push({x:P.x,y:P.y,r:34*ST.areaX,t:1.6,tick:.1,dmg:7});}}
}
// most of a map sleeps far away. Those nap: nothing is worked out for them until you have moved 150 or a quarter of a second has passed. They only wake within 760, so none can miss you
let napT=0,napX=0,napY=0;
function napCheck(dt){napT-=dt;if(napT>0&&(P.x-napX)**2+(P.y-napY)**2<22500)return;napT=.25;napX=P.x;napY=P.y;
  for(const m of mobs)m.nap=!m.awake&&m.type!=='boss'&&!m.run&&m.born>2&&m.flash<=0&&m.lunge<=0&&m.ward<=0&&!(m.ign>0||m.psnT>0||m.bldT>0)&&Math.abs(m.vx)+Math.abs(m.vy)<4&&(m.x-P.x)**2+(m.y-P.y)**2>864900;}
function stepMobs(dt){
  const F=World.flow;napCheck(dt);
  for(const m of mobs)if(!m.nap||m.awake)m.ward-=dt;
  for(const m of mobs){if(m.nap&&!m.awake||m.dead)continue;m.flash=Math.max(0,m.flash-dt*9);m.born+=dt;m.lunge=Math.max(0,m.lunge-dt*4);
    if(m.ign>0){m.ign-=dt;const bd=m.type==='boss'?bossTake(m,m.ignD*dt/BURNT*.8):m.ignD*dt/BURNT;m.hp-=bd;dotNum(m,bd,'fire');if(Math.random()<dt*7)FX.ember(m);if(m.hp<=0){kill(m,'fire');continue;}}
    if(m.psnT>0&&stepPoison(m,dt))continue;if(m.bldT>0&&stepBleed(m,dt))continue;
    if(m.type==='boss'){m.chill-=dt;m.shk-=dt;if(m.ice>0){m.ice-=dt;m.frz=m.ice;continue;}bossAI(m,dt);continue;}if(duelWaits(m))continue;if(m.run){stepRun(m,dt);continue;}
    const Q=mins.length?foeOf(m,dt):P,px=Q.x,py=Q.y,dx=px-m.x,dy=py-m.y,d=Math.hypot(dx,dy)||1;
    if(!m.awake){if(d<760&&!(m.pack&&m.pack.hoard&&!m.pack.awake)){m.losT-=dt;if(m.pack&&m.pack.awake)m.awake=true;else if(m.losT<=0){m.losT=.25;const f=F[ci(m.x,m.y)];if(f<11||(d<600&&f<19&&los(m.x,m.y,px,py))){m.awake=true;if(m.pack)m.pack.awake=true;}}}if(!m.awake&&Math.abs(m.vx)+Math.abs(m.vy)<4)continue;}
    m.chill-=dt;m.shk-=dt;m.frz-=ST.sp.abs?dt*.5:dt;
    const T=MT[m.type];let mx=0,my=0;const frozen=m.frz>0,slow=m.chill>0?.62:1;
    if(!frozen&&m.awake&&m.born>.25){
      m.losT-=dt;if(m.losT<=0){m.losT=rnd(.2,.35);m.los=d<620&&los(m.x,m.y,px,py);}
      const go=m.los?[dx/d,dy/d]:flowDir(m.x,m.y);
      if(d<900)m.face=Math.atan2(m.wind>0?m.wy:(m.los?dy:go[1]),m.wind>0?m.wx:(m.los?dx:go[0]));
      m.cd-=dt;
      if(T.ranged){if(!m.los||d>T.ranged){mx=go[0];my=go[1];}else if(d<T.ranged*.55){mx=-dx/d;my=-dy/d;}
        if(m.wind>0){m.wind-=dt;mx=my=0;if(m.wind<=0){m.lunge=1;if(m.type==='spitter'){shots.push({x:m.x,y:m.y,vx:dx/d*250,vy:dy/d*250,life:2.8,dmg:m.dmg*.65,c:0x9dff5a});SND.shot(.5);}else if(m.type==='archer'){shots.push({x:m.x,y:m.y,vx:m.wx/m.wl*620,vy:m.wy/m.wl*620,life:1,dmg:m.dmg*.6,c:0xffe0a0});SND.shot(.7);}
          else if(m.type==='shaman'){if(mobs.length<240)for(let i=0;i<3;i++){const p=openNear(m.x+rnd(-60,60),m.y+rnd(-60,60),m.x,m.y),s=spawnMob('gnasher',p[0],p[1]);s.awake=true;s.extra=true;collide(s,s.r);FX.ring(s.x,s.y,24,0x8dff6e);}SND.summon();}
          else tele({k:'c',x:px+Q.mx*.45,y:py+Q.my*.45,r:66,dur:.95,dmg:m.dmg,c:0xd860ff});}}
        else if(m.cd<=0&&m.los&&d<T.ranged*1.45){m.cd=m.type==='spitter'?rnd(1.9,2.9):m.type==='shaman'?rnd(5,7):rnd(2.6,3.6);m.wind=m.type==='archer'?.7:.35;m.wx=dx;m.wy=dy;m.wl=d;if(m.type==='archer')tele({k:'l',x:m.x,y:m.y,x2:m.x+dx/d*560,y2:m.y+dy/d*560,w:9,dur:.7,dmg:0,c:0xffd890,own:m});}}
      else if(m.leap>0){m.leap-=dt;mx=my=0;moveBy(m,m.lx*dt,m.ly*dt,m.r);m.lunge=1;}
      // small melee monsters crouch, then rush the last stretch, so running straight away is not always enough
      else if(m.rush>0){m.rush-=dt;mx=my=0;m.lunge=1;moveBy(m,m.lx*dt,m.ly*dt,m.r);if(d<m.r+Q.r+9){m.rush=0;m.cd=.7;strikeAt(Q,m.dmg*1.5,mobEl(m),m);}}
      else if(m.rushW>0){m.rushW-=dt;m.wind=.05;if(m.rushW<=0){m.wind=0;m.rush=.36;const ld=.22*brisk(.2),tx=px+Q.mx*ld-m.x,ty=py+Q.my*ld-m.y,l=Math.hypot(tx,ty)||1,v=Math.min(720,l/.3+90);m.lx=tx/l*v;m.ly=ty/l*v;}}
      else if((m.type==='gnasher'||m.type==='husk'||m.type==='wisp')&&m.los&&d>70&&d<270&&m.wind<=0&&(m.rushC=(m.rushC??rnd(0,.35))-dt)<=0){m.rushC=rnd(2.2,3.8)/brisk(.7);m.rushW=.26/brisk(.62);m.wx=dx;m.wy=dy;}
      else if(m.type==='leaper'&&m.los&&d>120&&d<340&&m.cd<=0&&m.wind<=0){m.cd=rnd(2.4,3.6);m.leapW=.42;m.lx=dx/.3;m.ly=dy/.3;tele({k:'c',x:px,y:py,r:46,dur:.72,dmg:m.dmg*1.3,c:0xc88aff,own:m});}
      else if(m.leapW>0){m.leapW-=dt;if(m.leapW<=0)m.leap=.3;}
      else if(m.type==='bloater'){if(m.wind>0){m.wind-=dt;if(m.wind<=0){explodeBloater(m);continue;}}else if(d<62){m.wind=.75;m.wx=dx;m.wy=dy;tele({k:'c',x:m.x,y:m.y,r:92,dur:.75,dmg:0,c:0xc8e040,own:m});SND.fuse();}else{mx=go[0];my=go[1];}}
      else if(m.wind>0){m.wind-=dt;if(m.type!=='brute'&&d>m.r+Q.r+3){mx=dx/d*1.35;my=dy/d*1.35;}if(m.wind<=0){m.lunge=1;m.cd=m.type==='brute'?1.5:.75;if(m.type==='brute'){SND.thud();FX.ring(m.x+Math.cos(m.wa)*42,m.y+Math.sin(m.wa)*42,62,0xffb070);if(Math.hypot(m.x+Math.cos(m.wa)*42-px,m.y+Math.sin(m.wa)*42-py)<64+Q.r)strikeAt(Q,m.dmg,mobEl(m),m);}else if(d<m.r+Q.r+T.reach+7)strikeAt(Q,m.dmg*1.3,mobEl(m),m);}}
      else if(d<m.r+Q.r+T.reach+(m.type==='brute'?0:20)&&m.cd<=0){m.wind=T.wind/(m.mods.includes('frenzied')?1.5:1)/brisk(.75);m.wa=Math.atan2(dy,dx);m.wx=dx;m.wy=dy;if(m.type==='brute')tele({k:'c',x:m.x+Math.cos(m.wa)*42,y:m.y+Math.sin(m.wa)*42,r:62,dur:m.wind,dmg:0,c:0xff8a50,own:m});}
      else if(d>m.r+Q.r+3){mx=go[0];my=go[1];if(m.los&&d>110){const a=(m.fl??(m.fl=rnd(-1,1)))*Math.min(1,(d-110)/160),c=Math.cos(a),s=Math.sin(a);mx=go[0]*c-go[1]*s;my=go[0]*s+go[1]*c;}}
      if(m.mods.length)eliteAI(m,Q===P?d:Math.hypot(P.x-m.x,P.y-m.y),dt);
    }
    let sx=0,sy=0;query(m.x,m.y,m.r,(o,dd)=>{if(o===m||dd<.01)return;const rr=m.r+o.r,k=(rr-dd)/rr*(o.r>m.r?1.4:.8);sx+=(m.x-o.x)/dd*k;sy+=(m.y-o.y)/dd*k;});
    if(m.type==='wisp'&&(mx||my)){const w=Math.sin(G.t*5+m.id)*.8,ox=mx;mx-=my*w;my+=ox*w;}
    const s=m.sp*slow*(!MT[m.type].ranged&&d>230?1+.55*brisk(.4):1);m.walk+=dt*(mx||my?s:0)/26;
    moveBy(m,(mx*s+sx*150+m.vx)*dt,(my*s+sy*150+m.vy)*dt,m.r);
    const k=Math.exp(-7*dt);m.vx*=k;m.vy*=k;
  }
}
function explodeBloater(m){if(m.wanted){m.wind=0;kill(m,'acid');return;}m.dead=true;frameKills++;lastDead=m.type;G.kills+=m.extra?0:1;FX.death(m,'acid',0,0,true);FX.blast(m.x,m.y,92,'acid');SND.pop();if(mins.length)minArea({k:'c',x:m.x,y:m.y,r:92,dmg:m.dmg});if(Math.hypot(P.x-m.x,P.y-m.y)<92+P.r)hurt(m.dmg,'dark');}
function eliteAI(m,d,dt){
  m.eT=(m.eT||rnd(1,3))-dt;
  if(m.mods.includes('warded')){m.wT=(m.wT||0)-dt;if(m.wT<=0){m.wT=.3;query(m.x,m.y,170,o=>{if(o!==m)o.ward=.45;});}}
  if(m.mods.includes('frost')&&d<150)P.slow=.15;
  if(m.eT<=0){m.eT=rnd(2.8,4);
    if(m.mods.includes('storm')&&m.los)for(let i=0;i<3;i++)tele({k:'c',x:P.x+(i?rnd(-110,110):0),y:P.y+(i?rnd(-110,110):0),r:54,dur:.9+i*.15,dmg:m.dmg*.9,c:0x9fd0ff,sky:true});
    if(m.mods.includes('blink')&&d>130&&d<620){const a=rnd(0,TAU),p=openNear(P.x+Math.cos(a)*75,P.y+Math.sin(a)*75,m.x,m.y);FX.vanish(m);m.x=p[0];m.y=p[1];collide(m,m.r);FX.ring(m.x,m.y,50,0xd080ff);SND.dash();m.cd=.4;}}
}
const bladeEl=()=>({storm:'frost',ember:'fire',void:'void',rogue:'shade',sun:'holy',war:'steel',necro:'bone'})[prog.look]||'fire';
const bladeR=()=>88*ST.areaX;
function stepSpells(dt){
  for(const p of projs){GC=p.gc||null;if(p.zig)zigStep(p,dt);if(p.seek){const m=nearest(p.x,p.y,210,p.hit);if(m){const a=Math.atan2(p.vy,p.vx),b=Math.atan2(m.y-p.y,m.x-p.x),v=Math.hypot(p.vx,p.vy),n=a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-9*dt,9*dt);p.vx=Math.cos(n)*v;p.vy=Math.sin(n)*v;}}p.life-=dt;
    // on a long step a fast shot goes in pieces of 24 at most, so that it never skips over a monster
    const n=dt>.02?Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)*dt/24)):1;for(let i=0;i<n&&!p.wall;i++){p.x+=p.vx*dt/n;p.y+=p.vy*dt/n;if(!isOpen(p.x,p.y)){p.life=0;p.wall=true;}
    if(p.life>0)query(p.x,p.y,p.flame?20:p.wide?12:7,m=>{if(p.life<=0||p.hit.has(m))return;p.hit.add(m);if(p.dmg||!p.on)hit(m,p.dmg*fewX(p,m)*(p.flame?kindX('dot','fire'):1),p.el||'bolt',p.vx*pushOf(p,m),p.vy*pushOf(p,m),p.o);if(p.on)p.on(m,p);if(p.boom){explode(p.x,p.y,p.boom,p.dmg*.6,'fire',120,{skip:new Set([m]),noCrit:true});if(p.coal&&fires.length<40)fires.push({x:p.x,y:p.y,r:36*ST.areaX,t:1.6*(ST.sp.scorch?2:1),tick:.2,dmg:8});}if(!p.el)explode(p.x,p.y,40*ST.areaX,p.dmg*.4,'bolt',60,{skip:p.hit,noCrit:true});if(!p.flame&&!p.hunt)SND.pop();
      if(p.split){p.split=false;const a=Math.atan2(p.vy,p.vx),s=Math.hypot(p.vx,p.vy);for(const o of [-.5,.5])projs.push({x:p.x,y:p.y,vx:Math.cos(a+o)*s,vy:Math.sin(a+o)*s,life:.32,pierce:0,hit:new Set(p.hit),dmg:p.dmg*.75,el:p.el,few:p.few});}
      if(--p.pierce<0)p.life=0;});}
    if(p.life<=0&&p.boom&&!p.hit.size){explode(p.x-p.vx*.012,p.y-p.vy*.012,p.boom,p.dmg*.6,'fire',120);SND.pop();}
    if(p.life<=0&&!p.pop&&(!p.el||p.sp)){p.pop=true;explode(p.x-p.vx*.012,p.y-p.vy*.012,(p.over?78:40)*ST.areaX,p.dmg*(p.over?.8:.4),'bolt',60,{skip:p.hit,noCrit:true});}}
  for(const p of projs)if(p.life<=0&&p.end){GC=p.gc||null;p.end(p);}GC=null;
  projs=projs.filter(p=>p.life>0);
  const kids=[];for(const o of orbs){GC=o.gc||null;o.t-=dt;o.tick-=dt;if(o.guide){const dx=pend.ax-o.x,dy=pend.ay-o.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*5);o.vx=lerp(o.vx,dx/d*Math.min(230,d*3),k);o.vy=lerp(o.vy,dy/d*Math.min(230,d*3),k);}const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;if(isOpen(nx,ny)){o.x=nx;o.y=ny;}
    while(o.tick<=0){o.tick+=o.gap/ST.castX;o.a+=2.4;projs.push({x:o.x,y:o.y,vx:Math.cos(o.a)*560,vy:Math.sin(o.a)*560,life:.42*ST.areaX,pierce:1,hit:new Set(),dmg:o.dmg,el:'frost',gc:o.gc});}
    if(o.t<=0&&ST.sp.core&&!o.kid)doNova(o.x,o.y,.9);if(o.t<=0&&ST.sp.snow&&!o.kid)for(let i=0;i<3;i++){const a=i/3*TAU+o.a;kids.push({...o,kid:true,vx:Math.cos(a)*190,vy:Math.sin(a)*190,t:1.3,tick:0,dmg:o.dmg*.6,guide:false,boom:false});}
    if(o.t<=0)explode(o.x,o.y,(o.boom?210:120)*ST.areaX,o.dmg*(o.boom?8:2.5),'frost',300,{big:true});}
  orbs=orbs.filter(o=>o.t>0).concat(kids);
  for(const w of waves){GC=w.gc||null;w.t+=dt;w.tick-=dt;w.d+=640*dt;const c=Math.cos(w.a),s=Math.sin(w.a),x=w.x+c*w.d,y=w.y+s*w.d;w.w+=70*dt;
    if(w.t>.85||!isOpen(x,y))w.done=true;query(x,y,w.w,m=>{if(w.hit.has(m))return;const al=(m.x-w.x)*c+(m.y-w.y)*s;if(al>w.d+26||al<w.d-60)return;w.hit.add(m);hit(m,w.dmg,'fire',c*w.kb,s*w.kb);});
    if(w.tick<=0&&!w.done){w.tick=.11;fires.push({x,y,r:w.w*.55,t:1.5*(ST.sp.scorch?2:1)*(w.hot?1.7:1),tick:.2,dmg:w.hot?20:8});}}
  waves=waves.filter(w=>!w.done);
  for(const n of novas){GC=n.gc||null;n.t+=dt;const k=Math.min(1,n.t/n.dur);n.r=n.max*(1-Math.pow(1-k,2.4));if(!n.end)query(n.x,n.y,n.r,(m,d)=>{if(n.hit.has(m))return;n.hit.add(m);hit(m,n.dmg,'frost',(m.x-n.x)/(d||1)*n.kb,(m.y-n.y)/(d||1)*n.kb);if(m.dead){if(n.ice&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.12,r:85*ST.areaX,t:rnd(.05,.12),el:'frost'});}else if(n.fz&&m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.3)m.frz=2.1;});if(k>=1)n.end=true;}
  novas=novas.filter(n=>n.t<n.dur);
  for(const m of meteors){GC=m.gc||null;m.t+=dt;if(m.t>=m.dur){m.done=true;FX.meteorHit(m.x,m.y,m.r);SND.boom(m.r/170*(m.small?.4:1));if(!m.small){G.trauma=Math.min(1,G.trauma+.42);G.hitstop=Math.max(G.hitstop,.05);}explode(m.x,m.y,m.r,m.dmg,'fire',m.small?160:480,{big:!m.small});
    if(m.main&&ST.sp.shower)for(let i=0;i<6;i++){const a=i/6*TAU+.3;projs.push({x:m.x+Math.cos(a)*30,y:m.y+Math.sin(a)*30,vx:Math.cos(a)*430,vy:Math.sin(a)*430,life:.6,pierce:0,hit:new Set(),dmg:m.dmg*.3,el:'fire',boom:58*ST.areaX});}
    if(m.main&&ST.sp.crown){const q={x:m.x,y:m.y,r:m.r*.8,d:m.dmg*.6};after(.75,()=>{explode(q.x,q.y,q.r,q.d,'fire',260,{big:true});SND.boom(.6);});}
    if(!m.small||fires.length<30)fires.push({x:m.x,y:m.y,r:m.r*.62,t:2.4*(ST.sp.scorch?2:1)*(m.mag?2:1),tick:.2,dmg:m.mag?32:12,big:true});}}
  meteors=meteors.filter(m=>!m.done);GC=null;
  // blades share one slowly turning ring
  if(ST.sp.wheel&&blades.filter(b=>b.perm).length<3)blades.push({perm:true,t:1,tick:0});if(!ST.sp.wheel)blades=blades.filter(b=>!b.perm);
  G.bladeA=(G.bladeA||0)+dt*4.6*(P.buffs.haste>0?1.3:1);blades.forEach((b,i)=>{if(!b.perm&&!ST.sp.dancer)b.t-=dt;const a=G.bladeA+i/blades.length*TAU,R=bladeR()*(i%2&&blades.length>5?.62:1);b.px=b.x;b.py=b.y;b.x=P.x+Math.cos(a)*R;b.y=P.y+Math.sin(a)*R;b.a=a;b.tick-=dt;if(b.tick<=0){b.tick=.13;let any=false;const c1=0;query(b.x,b.y,(24)*(ST.sp.moreblades?1.25:1)*ST.areaX,m=>{any=true;hit(m,SD('cyclone')*1.4*(ST.sp.hand&&prog.borrow==='cyclone'?1.4:1)*(ST.sp.dervish&&P.moving?1.6:1),b.perm?bladeEl():'fire',Math.cos(a)*50,Math.sin(a)*50);if(c1===2)P.life=Math.min(ST.maxLife,P.life+ST.maxLife*.0012);});
      if(c1===1&&(b.toss=(b.toss??rnd(0,1.2))-.13)<=0){b.toss=1.2;const m=nearest(b.x,b.y,300);if(m){const l=Math.hypot(m.x-b.x,m.y-b.y)||1;projs.push({x:b.x,y:b.y,vx:(m.x-b.x)/l*640,vy:(m.y-b.y)/l*640,life:.5,pierce:1,hit:new Set(),dmg:SD('cyclone')*2,el:'fire'});}}if(any)FX.slash(b);}});blades=blades.filter(b=>b.t>0);
  for(const w of wells){GC=w.gc||null;w.t+=dt*(ST.sp.wander?.6:1);if(w.t<0)continue;if(ST.sp.wander){const q=nearest(w.x,w.y,w.r*2.2,w.seen||(w.seen=new Set()));if(q){const d=Math.hypot(q.x-w.x,q.y-w.y);if(d<w.r*.35)w.seen.add(q);else{const nx=w.x+(q.x-w.x)/d*150*dt,ny=w.y+(q.y-w.y)/d*150*dt;if(isOpen(nx,ny)){w.x=nx;w.y=ny;}}}}const pull=Math.min(1,dt*4.2);query(w.x,w.y,w.r,(m,d)=>{if(m.type==='boss')return;const k=pull*(m.rar==='rare'?.5:1)*(1-.35*d/w.r);if(d>14)moveBy(m,(w.x-m.x)*k,(w.y-m.y)*k,m.r);m.awake=true;if(m.pack)m.pack.awake=true;m.vx*=.7;m.vy*=.7;if(w.weak||ST.sp.crush)m.weak=G.t+4;});if(w.t>=w.dur){w.done=true;explode(w.x,w.y,w.r*.62,w.dmg,'void',w.twice?60:420,{big:w.main});if(w.main&&ST.sp.darkstar)for(let i=0;i<8;i++){const a=i/8*TAU;projs.push({x:w.x+Math.cos(a)*20,y:w.y+Math.sin(a)*20,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:.55,pierce:9,hit:new Set(),dmg:SD('lance')*.6,el:'void',wide:1});}if(w.twice)after(.5,()=>{explode(w.x,w.y,w.r*.75,w.dmg*.7,'void',420,{big:w.main});SND.boom(.5);});if(w.main){SND.implode();G.trauma=Math.min(1,G.trauma+.3);}}}
  wells=wells.filter(w=>!w.done);GC=null;
  for(const t of totems){if(t.sk){stepTotem(t,dt);continue;}if(t.big){stepColossus(t,dt);continue;}t.t-=dt;t.tick-=dt;if(t.tick<=0){t.tick=.5/ST.castX/(up('totem',0)===2?1.6:1)/(ST.sp.overtotem?1.4:1)/(ST.sp.carver?1.3:1);const s=new Set();for(let i=0;i<3;i++){const m=nearest(t.x,t.y,330*ST.areaX,s);if(m){s.add(m);bolt(m,1+(up('totem',1)===1?2:0),t.dmg,t.x,t.y,58,ST.sp.king);if(ST.sp.icetotem&&!m.dead){m.chill=2;if(m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.22)m.frz=1.2;}}}if(s.size)SND.zap();}}
  for(const t of totems)if(t.t<=0&&!t.big&&!t.sk&&up('totem',1)===2){explode(t.x,t.y,190*ST.areaX,t.dmg*9,'bolt',420,{big:true});SND.boom(.7);}
  totems=totems.filter(t=>t.t>0);
  const due=booms.filter(b=>(b.t-=dt)<=0);booms=booms.filter(b=>b.t>0);for(const b of due){query(b.x,b.y,b.r,m=>rawDmg(m,b.d,b.el||'fire'));FX.blast(b.x,b.y,b.r,pEl(b.el||'fire'));SND.pop();}
  for(const s of stars){if(!s.t||s.t.dead)s.t=nearest(s.x,s.y,430);if(s.t){const dx=s.t.x-s.x,dy=s.t.y-s.y,d=Math.hypot(dx,dy)||1;s.vx+=dx/d*2600*dt;s.vy+=dy/d*2600*dt;}const v=Math.hypot(s.vx,s.vy);if(v>640){s.vx*=640/v;s.vy*=640/v;}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z-=680*dt;if(s.z<=0){s.done=true;explode(s.x,s.y,70*ST.areaX,30,'void',160);SND.pop();}}
  stars=stars.filter(s=>!s.done);
  for(const f of fires){f.t-=dt;f.tick-=dt;if(f.tick<=0){f.tick=.25;query(f.x,f.y,f.r,m=>f.gl?rawDmg(m,f.dmg,pEl('fire')):hit(m,f.dmg*kindX('dot',f.el||'fire'),f.el||'fire',0,0,{noCrit:true}));}}fires=fires.filter(f=>f.t>0);
  for(const e of shots){e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt;if(!isOpen(e.x,e.y))e.life=0;else if(mins.length&&minShot(e))e.life=0;else if((e.x-P.x)**2+(e.y-P.y)**2<(P.r+(e.big?9:6))**2){e.life=0;hurt(e.dmg,HITEL[e.c]);FX.ring(e.x,e.y,26,e.c);}}shots=shots.filter(e=>e.life>0);
  for(const t of teles){t.t+=dt;if(t.own&&(t.own.dead||t.own.frz>0)){t.done=true;continue;}if(t.k==='p'){stepPool(t,dt);continue;}if(t.t>=t.dur){t.done=true;if(!t.dmg)continue;if(mins.length)minArea(t);let inside;if(t.k==='n')inside=Math.hypot(P.x-t.x,P.y-t.y)<t.r&&!t.safe.some(q=>Math.hypot(P.x-q[0],P.y-q[1])<t.sr+6);else if(t.k==='c')inside=Math.hypot(P.x-t.x,P.y-t.y)<t.r+4;else{const dx=t.x2-t.x,dy=t.y2-t.y,L=Math.hypot(dx,dy),al=((P.x-t.x)*dx+(P.y-t.y)*dy)/L;inside=al>0&&al<L&&Math.abs((P.x-t.x)*dy-(P.y-t.y)*dx)/L<t.w+4;}if(inside){hurt(t.dmg,HITEL[t.c]);if(t.slow)P.slow=Math.max(P.slow,t.slow);}if(!t.quiet){FX.teleHit(t);if(t.big){SND.boom(.6);G.trauma=Math.min(1,G.trauma+.35);}else SND.thud();}}}teles=teles.filter(t=>!t.done);
}
function stepLoot(dt){
  for(const L of loot){L.t+=(L.tier==='star'||L.tier==='relic')&&!L.landed?dt/Math.max(.2,G.timeScale):dt;
    if(!L.landed){const k=Math.min(1,L.t/L.dur);L.x=lerp(L.sx,L.tx,k);L.y=lerp(L.sy,L.ty,k);L.z=Math.sin(k*Math.PI)*(L.tier==='star'?210:70);if(k>=1){L.landed=true;L.z=0;L.t=0;FX.land(L);if(L.mine){if(L.tier==='common')SND.pickup();else if(L.tier!=='star'&&L.tier!=='relic')SND.drop(L.tier);G.flash=L.tier==='star'?.5:L.tier==='relic'?.2:0;G.flashC=L.tier==='star'?[1,1,1]:[1,.5,.15];}else if(L.tier==='star'){SND.starLand();G.flash=1;G.flashC=[1,1,1];G.trauma=1;UI.star(L);}else if(L.tier==='relic'){G.flash=insane(L)?.6:.1;G.flashC=[1,.5,.15];}}}
    else if(!L.mine){const d=Math.hypot(P.x-L.x,P.y-L.y);if(d<PULL&&(!L.item||junk(L.item)||scraps(L))&&L.t>(L.tier==='glyph'?1.7:L.tier==='shard'?SHARDS[L.shard].w<8?1.7:1.1:L.tier==='prism'?.9:0)){ // a filtered item lies there as shards, so it comes to you like shards
      const s=Math.min(1,dt*(3+(PULL-d)/12));L.x=lerp(L.x,P.x,s);L.y=lerp(L.y,P.y,s);}if(d<(L.item?46:34))pickup(L);}}
  if(loot.some(l=>l.done))loot=loot.filter(l=>!l.done);
}
