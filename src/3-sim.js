// ============================================================ hooks: the simulation never touches the screen or speakers directly
const noop=()=>{};
let FX=new Proxy({},{get:()=>noop}), SND=new Proxy({},{get:()=>noop}), UI=new Proxy({},{get:()=>noop});

// ============================================================ state
const G={state:'title',level:1,maxLevel:1,riftMax:0,pw:1,mode:'level',modIds:[],mod:null,t:0,timeScale:1,slowT:0,slowTo:1,hitstop:0,trauma:0,dim:0,flash:0,flashC:[1,1,1],
  kills:0,mapTotal:1,totalKills:0,combo:0,comboT:0,comboBest:0,boss:null,bossAwake:false,cleared:false,portal:null,paused:false,realm:REALMS[0],relicsFound:0,starsFound:0,newBag:0,runTime:0,runDrops:{},run:0,skyN:0};
const inv={equip:{},bag:[],stash:[],glimmer:0,prism:0,mastery:0,attune:0};for(const s of SLOTS)inv.equip[s]=null;
const prog={level:1,xp:0,build:'thunder',picks:{},borrow:null,skills:{l:'spark',r:'nova',e:'arc',f:null},auras:[],ranks:{},mods:{},codex:{},best:{},seen:{},bounties:[],shop:[],look:'storm'};
// power behind a level: monsters, items and rewards all read from this one curve
const PW=L=>1+(L-1)*PK;const PK=.3;
const opt={filter:1,autoEquip:true,shake:1,numbers:true,music:.5,sfx:.8,loot:.85,quality:'auto',mute:false,zoom:1,keys:{}};
const BAG=60;
let P=null,ST={},uid=1;
let mobs=[],projs=[],shots=[],novas=[],meteors=[],blades=[],wells=[],totems=[],stars=[],fires=[],booms=[],orbs=[],waves=[],npcs=[],teles=[],loot=[],events=[],timers=[];
let frameKills=0;
const pend={l:false,r:false,e:false,f:false,dash:false,flask:false,mx:0,my:0,ax:0,ay:0}; // player intent, filled by input or by the test bot
const after=(s,fn)=>timers.push({t:s,fn}); // sim-time timers die with the rift, so nothing leaks into the next one

function computeMod(){const m={hp:1,dmg:1,size:1,spd:1,elite:1,quant:0,rar:0,ilvl:0,star:1,relic:1,fiss:0};
  for(const id of G.modIds){const s=SIGILS.find(x=>x.id===id);if(!s)continue;for(const k of ['hp','dmg','size','spd','elite','star','relic'])if(s[k])m[k]*=s[k];for(const k of ['quant','rar','ilvl','fiss'])if(s[k])m[k]+=s[k];}G.mod=m;}
computeMod();
const ramp=(t,k,a=1,b=2.5)=>1+k*clamp((t-a)/(b-a),0,1), hpScale=t=>1.6*ramp(t,.9)*ramp(t,.9,2,12)*ramp(t,.65,3,7)*ramp(t,.15,4,10)*Math.pow(1.45,Math.min(t,12)-1)*Math.pow(1.37,Math.max(0,t-12)), dmgScale=t=>2.7*ramp(t,.7)*ramp(t,.18,3,8)*Math.pow(1.187,Math.min(t,12)-1)*Math.pow(1.05,Math.max(0,t-12)); 
const learn=()=>G.mode==='level'&&G.level<7?[.34,.42,.53,.67,.8,.9][G.level-1]:1; // the first six levels teach the game, so monsters hit softer there
// armour tiers run out around level 40, so monster damage rises slower from there
const xpX=L=>Math.pow(1.09,L-1), xpNeed=l=>Math.round((l<12?170+48*l:750)*xpX(l));
// ranks you bought plus ranks from gear, and damage from the tags of the spell. The second counts together with element damage
const skX=(id,s=ST)=>(1+.08*((prog.ranks[id]||0)+(s[RKS[SKILLS[id].el]]||0)))*(1+SKILLS[id].tags.reduce((n,t)=>n+(s[t]||0),0)/(100+(s[EL[SKILLS[id].el].k]||0)));
const rankX=id=>skX(id), SD=id=>SKILLS[id].dmg*skX(id), PD=id=>SKILLS[id].dmg*Math.max(skX(id),...BU().k.map(k=>1+.08*(prog.ranks[k]||0))); // PD: free extras hit as hard as your best rank
const MAXLV=60;
const up=(id,t)=>(prog.ranks[id]||0)>=MODRANK[t]&&prog.mods[id]?prog.mods[id][t]||0:0; // 0 none, 1 or 2 for the chosen upgrade
const upOpen=()=>mySkills().filter(id=>[0,1].some(t=>(prog.ranks[id]||0)>=MODRANK[t]&&!up(id,t)));
const heat=()=>P&&P.heat>0?1+P.heat*.01:1;
const skCost=id=>ST.sp.hand&&id===prog.borrow||P&&P.charged?0:SKILLS[id].mana*(id==='meteor'&&up(id,1)===2?1.4:1);
const skCd=id=>SKILLS[id].cd/ST.castX/heat()*(ST.sp.star&&CL().big===id?.4:1)*(id==='meteor'&&up(id,0)===2?.65:1)*(id==='leap'&&up(id,0)===1?.75:1)*(id==='fjump'&&up(id,0)===1||id==='grip'&&up(id,0)===2?.65:1)*(id==='strike'&&up(id,1)===2?1.2:1)*(id==='nova'&&ST.sp.snap||id==='guard'&&ST.sp.longguard?.6:1)*(id==='well'&&ST.sp.loop?.5:1)/(P&&P.rv>0?1+P.rv*.02:1);

// ============================================================ stats
function calcStats(eq=inv.equip){
  const s={sp:{}};for(const a of AFF)s[a.id]=0;
  for(const k of SLOTS){const it=eq[k];if(!it)continue;for(const a of it.affixes)s[a.id]=(s[a.id]||0)+a.v;if(it.special)s.sp[it.special]=true;}
  buildStats(s);auraStats(s);
  {const c=CL().st;for(const k in c)s[k]+=c[k];}
  s.dmg+=inv.mastery*3+(prog.level-1)*2;s.life+=inv.mastery*2+(prog.level-1)*6;s.rar+=inv.attune*4;s.quant+=inv.attune;
  if(s.sp.gilded){s.quant+=50;s.rar+=50;}
  if(prog.level<12&&SKILLS[BU().k[0]].tags.includes('mel'))s.dr+=Math.round(18*(1-prog.level/12)); // up close is hard before you have any armour
  s.dr=Math.min(s.dr,60);s.crit=Math.min(95,5+s.crit);s.critX=2+s.cmul/100;
  s.maxLife=Math.max(60,110+s.life+(prog.look==='void'?prog.level*2:0))*(s.sp.trophy?.85:1);s.maxMana=60+prog.level*.8+s.mana;s.manaReg=(15+prog.level*.3)*(1+s.mreg/100);
  let more=auraOn('fury')?1.15:1;auraHold(s);if(s.sp.blood)more*=1.4;if(s.sp.glass)more*=1.6;if(s.sp.mass)more*=1+Math.min(.6,s.maxLife/2500);
  s.mult={};let top=0;for(const e of CL().els)top=Math.max(top,s.mult[e]=(1+s.dmg/100)*(1+s[EL[e].k]/100)*more);for(const e in EL)if(!s.mult[e])s.mult[e]=top;
  s.areaX=Math.sqrt(1+s.area/50);// radius grows with the square root, so area stays strong without covering the screen
  s.castX=1+s.cast/100;s.speed=250*(1+Math.min(s.move,110)/100);
  s.flaskMax=3+(s.sp.vial?2:0);
  return s;
}
function refresh(){ST=calcStats();trimAuras();if(P){P.life=Math.min(P.life,ST.maxLife);P.mana=Math.min(P.mana,ST.manaCap);P.flask=Math.min(P.flask,ST.flaskMax);}}
// one honest number for "is this better": damage of the skills you actually use, and how much punishment you take
function rate(s){
  let off=0;const used=Object.values(prog.skills).filter(Boolean);
  for(const id of used){const k=SKILLS[id];let v=s.mult[k.el]*skX(id,s)*(k.cd>2?1.1:1);if(!k.mana)v*=1+s.xproj*k.x;off+=v;}
  off/=Math.max(1,used.length);off*=s.castX*(1+s.crit/100*(s.critX-1))*(1+s.area/160)*(1+Math.min(s.mreg,150)/700)*(1+s.mana/600);
  const def=s.maxLife/(1-s.dr/100)/s.less*(1+s.lok/45);
  return{off,def,all:off*Math.pow(def,.55)*(1+s.move/260)*(1+s.rar/900)*(1+s.quant/500)};
}
function compare(it){const cur=inv.equip[it.slot];const eq={...inv.equip,[it.slot]:it};const a=rate(ST),b=rate(calcStats(eq));return{cur,off:b.off/a.off-1,def:b.def/a.def-1,all:b.all/a.all-1};}
const isUpgrade=it=>inv.equip[it.slot]!==it&&compare(it).all>.015;

// ============================================================ items
const ILVL=()=>G.level+G.mod.ilvl;
const bestT=il=>il>=36?1:il>=22?2:il>=9?3:4;
function tierRange(a,t,mult=1,il=1){il=PW(il);if(a.id==='xproj')return t<=2?[2,2]:[1,1];if(a.id.endsWith('rk')&&a.id.length===3){const f=1+(il-1)/9;return[Math.max(1,Math.round((5.6-t)*f*.8)),Math.max(1,Math.round((6-t)*f))];}
  const sc=(a.cap?1+.03*Math.min(il-1,15):1+.13*(il-1))*mult,top=a.max*1.6,span=top-a.min;return[Math.max(1,Math.round((a.min+span*(5-t)/5)*sc)),Math.max(1,Math.round((a.min+span*(6-t)/5)*sc))];}
function rollTierNum(il){const b=1+.12*(PW(il)-1),bt=bestT(il);return wpick([[1,2*b],[2,6*b],[3,14*b],[4,30],[5,48]].filter(e=>e[0]>=bt));}
function rollMod(a,t,mult,il){const [lo,hi]=tierRange(a,t,mult,il);return{id:a.id,t,lo,hi,v:ri(lo,hi)};}
const modCount=it=>it.affixes.filter(a=>!a.imp&&!a.cor).length;
function rollAffix(it,mult=1,forceT){const av=AFF.filter(a=>!useless(a.id)&&!it.affixes.some(x=>!x.imp&&!x.cor&&x.id===a.id));if(!av.length)return;const a=wpick(av.map(a=>[a,a.w])),il=it.ilvl||1;it.affixes.push(rollMod(a,forceT||rollTierNum(il),mult,il));}
function addImplicit(it){const im=IMPL[it.base];if(!im)return;const sc=AFFBY[im[0]].cap?1:1+.1*(PW(it.ilvl||1)-1),lo=Math.max(1,Math.round(im[1]*sc)),hi=Math.max(lo,Math.round(im[2]*sc));it.affixes.unshift({id:im[0],v:ri(lo,hi),lo,hi,imp:true});}
const rareName=()=>`${pick(RP)} ${pick(RS)}`;
function rerollItem(it){
  it.affixes=it.affixes.filter(a=>a.imp||a.lock);const kept=it.affixes.some(a=>a.lock)?1:0;for(const a of it.affixes)delete a.lock;
  if(it.rarity==='common'){rollAffix(it,.45,5);it.name=it.base;}
  else if(it.rarity==='magic'){const n=ri(1,2);for(let i=kept;i<n;i++)rollAffix(it);it.name=`${it.base} of ${pick(MAGSUF)}`;}
  else{const n=ri(3,5);for(let i=kept;i<n;i++)rollAffix(it);if(!it.name||it.name===it.base)it.name=rareName();}
}
let relicHint=null; // the guardian whose own Relics are dropping right now
function makeItem(rarity,il=ILVL()){
  if(rarity==='relic'||rarity==='star'){const r=rarity==='star'?pick(STARS):relicHint&&Math.random()<.65&&relicPool().some(q=>HOME[q.name]===relicHint)?pick(relicPool().filter(q=>HOME[q.name]===relicHint)):wpick(relicPool().map(q=>[q,q.b===BU().id?2.5:1]));return{id:uid++,ilvl:il,slot:r.slot,base:r.base,name:r.name,rarity,special:r.special,desc:r.desc,
    affixes:r.aff.map(([id,v])=>{id=ownEl(id);const b=v*(AFFBY[id].cap?1:1+.09*(PW(il)-1)),lo=Math.max(1,Math.round(b*.75)),hi=Math.max(1,Math.round(b*1.25));return{id,v:ri(lo,hi),lo,hi};})};}
  const slot=pick(SLOTS),it={id:uid++,ilvl:il,slot,base:pick(slot==='weapon'?CL().weapons:BASES[slot]),rarity,affixes:[]};rerollItem(it);addImplicit(it);return it;
}
// ---- crafting: each returns {ok,msg}
const mastCost=()=>Math.round(30*Math.pow(1.3,inv.mastery)), attCost=()=>Math.round(2*Math.pow(1.45,inv.attune)), gambleCost=()=>25;
const GIFTS=[['xproj',1],['dmg',20],['area',15],['lok',3],['cast',12],['crit',5],['life',40],['dr',4]];
const CRAFT={
  temper:{n:'Reroll the numbers',cur:'glimmer',cost:2,d:'Same stats, new numbers. Can go up or down',can:it=>it.rarity==='star'?'Not for Starforged items':'',
    run(it){for(const a of it.affixes){if(a.lock){delete a.lock;continue;}delete a.z;if(a.imp||!a.t){a.v=ri(a.lo??a.v,a.hi??a.v);continue;}const c=it.rarity==='common';Object.assign(a,rollMod(AFFBY[a.id],c?5:rollTierNum(it.ilvl||1),c?.45:1,it.ilvl||1));}SND.craft('temper');return 'New numbers rolled';}},
  reforge:{n:'Reroll everything',cur:'glimmer',cost:4,d:'All stats are replaced by new ones',can:it=>it.rarity==='magic'||it.rarity==='rare'?'':'Only for magic and rare items',
    run(it){rerollItem(it);SND.craft('reforge');return 'All stats replaced';}},
  exalt:{n:'Add a stat',cur:'prism',cost:1,d:'Up to 6 stats. A magic item becomes rare',can:it=>it.rarity==='magic'||(it.rarity==='rare'&&modCount(it)<6)?'':'Needs a magic item, or a rare with fewer than 6 stats',
    run(it){SND.craft('exalt');if(it.rarity==='magic'){it.rarity='rare';it.name=rareName();while(modCount(it)<3)rollAffix(it);return `It is now a rare: ${it.name}`;}rollAffix(it);const a=it.affixes[it.affixes.length-1];return `Added ${fmtAff(a.id,a.v)}`;}},
  corrupt:{n:'Gamble it',cur:'prism',cost:1,d:'Half the time it gets better, 1 in 10 it breaks. No more changes after',can:()=>'',
    run(it){it.corrupted=true;SND.craft('corrupt');const r=Math.random();
      if(r<.3){const g=pick(GIFTS),v=AFFBY[g[0]].cap||g[0]==='xproj'?g[1]:Math.round(g[1]*(1+.1*(PW(it.ilvl||1)-1)));it.affixes.push({id:g[0],v,lo:v,hi:v,cor:true});SND.later(.65,'drop','relic');return `Void gift: ${fmtAff(g[0],v)}`;}
      if(r<.5){const ms=it.affixes.filter(a=>!a.imp&&!a.cor);if(ms.length){const a=pick(ms);if(a.t){const v0=a.v;Object.assign(a,rollMod(AFFBY[a.id],Math.max(1,a.t-1),1,(it.ilvl||1)+2));a.v=Math.max(a.v,v0+1);a.hi=Math.max(a.hi,a.v);}else{a.v=Math.round(a.v*1.3)+1;a.hi=Math.max(a.hi,a.v);}SND.later(.65,'drop','relic');return `Ascended: ${fmtAff(a.id,a.v)}`;}}
      if(r<.7&&it.rarity!=='relic'&&it.rarity!=='star'){it.rarity='rare';it.affixes=it.affixes.filter(a=>a.imp);const n=ri(4,6);for(let i=0;i<n;i++)rollAffix(it);it.name=rareName();SND.later(.65,'drop','rare');return `Chaos: rerolled with ${n} stats`;}
      if(r<.9){return 'The void stirs, but nothing happens';}
      for(const a of it.affixes)a.v=Math.max(1,Math.round(a.v*.6));it.name='Shattered '+it.name;SND.later(.62,'shatter');return 'Shattered: every value fell by 40%';}},
};
// what Orsa does that nobody else can: bring an item you like up to your own level. Every stat keeps its tier and how well it rolled, so nothing here is luck
const raiseTo=()=>Math.max(1,Math.min(prog.level,G.maxLevel));
const raiseCost=it=>Math.max(3,Math.ceil((raiseTo()-(it.ilvl||1))*(1+raiseTo()/15)*({common:.4,magic:.6,rare:1,relic:1.8,star:3}[it.rarity]||1)));
function raised(it){const from=it.ilvl||1,to=raiseTo(),plain=(id,il,k)=>AFFBY[id].cap?1:1+k*(PW(il)-1);
  return it.affixes.map(a=>{const b={...a},A=AFFBY[a.id];if(!A||to<=from)return b;const at=a.lo!==undefined&&a.hi>a.lo?clamp((a.v-a.lo)/(a.hi-a.lo),0,1):1;
    if(a.t&&!a.imp&&!a.cor)[b.lo,b.hi]=tierRange(A,a.t,it.rarity==='common'?.45:1,to);else{const f=plain(a.id,to,a.imp||a.cor?.1:.09)/plain(a.id,from,a.imp||a.cor?.1:.09);if(a.id==='xproj')return b;b.lo=Math.max(1,Math.round((a.lo??a.v)*f));b.hi=Math.max(b.lo,Math.round((a.hi??a.v)*f));}
    b.v=Math.max(a.v,a.z?Math.round(b.hi*1.15):Math.round(b.lo+(b.hi-b.lo)*at));b.hi=Math.max(b.hi,a.z?b.hi:b.v);return b;});}
const raiseWhy=it=>it.corrupted?'Corrupted items cannot be changed':(it.ilvl||1)>=raiseTo()?`Already level ${it.ilvl||1}. Come back when you are higher`:'';
function raiseItem(it){const no=raiseWhy(it),c=raiseCost(it);if(no||inv.glimmer<c){SND.deny();return{ok:false,msg:no||`Needs ${c} Glimmer`};}inv.glimmer-=c;it.affixes=raised(it);it.ilvl=raiseTo();refresh();SND.craft('exalt');return{ok:true,msg:`${it.name} is now level ${it.ilvl}`};}
function craft(kind,it){const c=CRAFT[kind];if(!it)return{ok:false,msg:'Select an item first'};if(it.corrupted){SND.deny();return{ok:false,msg:'Corrupted items cannot be changed'};}const no=c.can(it);if(no){SND.deny();return{ok:false,msg:no};}
  if(inv[c.cur]<c.cost){SND.deny();return{ok:false,msg:`${c.n} needs ${c.cost} ${c.cur==='glimmer'?'Glimmer':'Void Prism'}`};}inv[c.cur]-=c.cost;const msg=c.run(it);refresh();return{ok:true,msg};}
// what an item is worth in pieces. Deeper gear holds more, and its luck is rolled once, so what the bag shows is exactly what you get
function salvageValue(it){const u=it.luck??(it.luck=Math.random()),k=1+(it.ilvl||1)/30;let g={common:u<.35?1:0,magic:1,rare:2,relic:8,star:40}[it.rarity];for(const a of it.affixes)if(a.t===1)g+=2;else if(a.t===2)g+=1;
  return{g:Math.round(g*k),p:it.rarity==='star'?4:(it.rarity==='rare'&&u<.05)||(it.rarity==='relic'&&u<.5)?1:0};}
function salvage(it){const v=salvageValue(it);inv.glimmer+=v.g;inv.prism+=v.p;return v;}
function gamble(){if(inv.glimmer<gambleCost())return{ok:false,msg:`Gambling costs ${gambleCost()} Glimmer`};if(inv.bag.length>=BAG)return{ok:false,msg:'Your bag is full'};
  inv.glimmer-=gambleCost();const t=wpick([['magic',60],['rare',38.2],['relic',1.7],['star',.05]]),it=makeItem(t,Math.min(G.maxLevel,prog.level+2));inv.bag.push(it);if(t==='relic')G.relicsFound++;if(t==='star'){G.starsFound++;SND.starLand();}else SND.drop(t);return{ok:true,msg:`You got ${it.name}`,it};}

// ============================================================ spawning
function newPlayer(){return{x:0,y:0,vx:0,vy:0,r:12,life:ST.maxLife,mana:ST.manaCap,face:0,cd:{l:0,r:0,e:0,f:0,dash:0},ifr:0,dashT:0,ddx:0,ddy:0,goal:null,hurt:0,moving:false,walk:0,trail:0,flask:3,flaskP:0,heal:0,castT:0,slow:0,buffs:{},thornT:0,darkT:0,dev:0,devT:0,shield:false,shieldT:0,mx:0,my:0};}
function spawnMob(type,x,y,rar='normal',pack=null){
  const t=MT[type],hs=hpScale(G.pw)*G.mod.hp,hm=rar==='magic'?2.4:rar==='rare'?7:1;
  const m={id:uid++,type,x,y,vx:0,vy:0,face:rnd(0,TAU),r:t.r*(rar==='rare'?1.4:rar==='magic'?1.15:1),scale:rar==='rare'?1.4:rar==='magic'?1.15:rnd(.92,1.08),hp:t.hp*hs*hm,sp:t.sp*(rar==='normal'?1:1.1)*rnd(.9,1.1)*G.mod.spd,
    dmg:t.dmg*dmgScale(G.pw)*learn()*G.mod.dmg*(rar==='rare'?1.5:rar==='magic'?1.2:1)*(ST.sp&&ST.sp.gilded?1.4:1),rar,pack,awake:false,flash:0,atk:0,wind:0,cd:rnd(.5,2),chill:0,frz:0,shk:0,ign:0,ignD:0,walk:rnd(0,9),dead:false,mods:[],los:false,losT:rnd(0,.3),ward:0,born:0,lunge:0};
  m.maxhp=m.hp;
  if(rar==='rare'){const ks=Object.keys(ELITE).sort(()=>Math.random()-.5);m.mods=ks.slice(0,G.level<8?1:G.level<25?2:3);m.name=`${pick(RP)}${pick(['maw','claw','gut','spine','fang','hide'])} the ${pick(['Ravenous','Unbroken','Vile','Endless','Bitter','Hollow'])}`;if(m.mods.includes('frenzied'))m.sp*=1.45;}
  mobs.push(m);return m;
}
function spawnPack(x,y,awake,sizeX=1){
  const pack={awake:!!awake},size=Math.round((ri(8,13)+Math.min(7,G.level*.15))*G.mod.size*sizeX*(G.level<4?.55+.15*G.level:1)),mix=Object.entries(G.realm.mix),main=wpick(mix);
  const l=Math.random(),lead=l<Math.min(.5,.13*G.mod.elite)?'rare':l<.42?'magic':'normal',nm=ri(2,4);let c=0;
  for(let i=0;i<size;i++){let type=Math.random()<.68?main:wpick(mix);if((main==='brute'&&i>2)||(main==='hexer'&&i>2)||(main==='bloater'&&i>5))type=Math.random()<.7?'gnasher':'husk';
    let rar='normal';if(lead==='rare'&&i===0){rar='rare';if(type==='bloater')type='husk';}else if(lead==='rare'&&i<3)rar='magic';else if(lead==='magic'&&i<nm)rar='magic';
    let mx=x,my=y;for(let k=0;k<8;k++){const a=rnd(0,TAU),d=rnd(0,45+size*4.5);const tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d;if(isOpen(tx,ty)){mx=tx;my=ty;break;}}
    const m=spawnMob(type,mx,my,rar,pack);if(awake)m.awake=true;collide(m,m.r);c++;}
  return c;
}
function clearLists(){if(!G.leaving)gather(loot);hgrid.clear();boxes=[];storms=[];birds=[];mobs=[];projs=[];shots=[];novas=[];meteors=[];blades=[];wells=[];totems=[];stars=[];balls=[];auras=[];fires=[];booms=[];orbs=[];waves=[];npcs=[];teles=[];loot=[];events=[];timers=[];}
function genRift(L=G.level){G.flash=0;
  const I=levelInfo(L);Object.assign(G,{level:L,pw:PW(L),info:I,realm:I.realm,mode:'level',roam:16,roamN:0,quiet:0});G.run++;clearLists();genMap(L<=2?4:Math.min(8,5+Math.floor(L/9)));refresh();
  P=newPlayer();P.flask=ST.flaskMax;P.x=World.start.x;P.y=World.start.y;P.ifr=2;buildFlow(P.x,P.y);reveal(P.x,P.y);
  // packs, never close to the entrance and never in the guardian's chamber
  const spots=[];for(let i=0;i<GN*GN;i++)if(World.cells[i]===1&&World.flow[i]>17&&World.flow[i]<65535){const x=(i%GN+.5)*CELL,y=(Math.floor(i/GN)+.5)*CELL;if(Math.hypot(x-World.boss.x,y-World.boss.y)>World.boss.r+120)spots.push([x,y]);}
  spots.sort(()=>Math.random()-.5);const used=[];const want=Math.round(World.floorCount/25);
  for(const s of spots){if(used.length>=want)break;if(used.every(u=>Math.hypot(u[0]-s[0],u[1]-s[1])>185)){used.push(s);spawnPack(s[0],s[1],false);}}
  // events
  const evSpot=()=>{for(const s of spots)if(events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>500)&&isOpen(s[0]+40,s[1])&&isOpen(s[0]-40,s[1])&&isOpen(s[0],s[1]+40)&&isOpen(s[0],s[1]-40))return s;return pick(spots);};
  const add=(type,n)=>{for(let i=0;i<n;i++){const s=evSpot();events.push({type,x:s[0],y:s[1],state:'idle',t:0,kind:type==='shrine'?pick(Object.keys(SHRINES)):null,r:0,kills:0,wave:0,mobs:[]});}};
  add('shrine',L<3?1:2);add('fissure',(L>=4&&Math.random()<.6?1:0)+(G.mod.fiss||0)+(L>=15?1:0));add('cache',(L>=3?1:0)+(ST.sp.trove?1:0)+(Math.random()<.35?1:0));
  let B=null;
  if(I.boss){const b=BOSSES[I.boss];B=spawnMob('boss',World.boss.x,World.boss.y,'boss');B.hp=B.maxhp=1.3*MT.boss.hp*(b.hp||1)*Math.pow(1.47,Math.min(G.pw,12)-1)*Math.pow(1.38,Math.max(0,G.pw-12))*G.mod.hp*Math.min(1,.35+L*.065)*ramp(G.pw,.9,2,12);B.def=b;B.name=b.name;B.r=42;B.scale=1;B.atkT=2.2;}
  else{const pack={awake:false},t=wpick(Object.entries(I.realm.mix).filter(e=>!['gnasher','wisp','bloater'].includes(e[0])));const c=spawnMob(t,World.boss.x,World.boss.y,'rare',pack);c.champ=true;c.scale*=1.35;c.r*=1.3;c.hp=c.maxhp*=2.2;G.champ=c;
    for(let i=0;i<10+Math.min(8,L/4);i++){const a=i*2.4,d=50+i*7,x=World.boss.x+Math.cos(a)*d,y=World.boss.y+Math.sin(a)*d;if(isOpen(x,y))collide(spawnMob(wpick(Object.entries(I.realm.mix)),x,y,i<2?'magic':'normal',pack),14);}}
  Object.assign(G,{boss:B,bossAwake:false,cleared:false,portal:null,kills:0,mapTotal:mobs.length-1,combo:0,comboT:0,runTime:0,runDrops:{},slowT:0,timeScale:1,dim:0,hitstop:0,state:'play',skyN:0});
  placeBoxes();FX.newMap();UI.rift();
}

// ============================================================ spatial grid
const HS=64,hgrid=new Map();
function buildGrid(){hgrid.clear();for(const m of mobs){if(m.dead)continue;const k=(Math.floor(m.x/HS)<<9)|Math.floor(m.y/HS);const a=hgrid.get(k);if(a)a.push(m);else hgrid.set(k,[m]);}}
function query(x,y,r,cb){const p=r+46,x0=Math.floor((x-p)/HS),x1=Math.floor((x+p)/HS),y0=Math.floor((y-p)/HS),y1=Math.floor((y+p)/HS);
  for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const c=hgrid.get((a<<9)|b);if(c)for(const m of c){if(m.dead)continue;const dx=m.x-x,dy=m.y-y,rr=r+m.r,d=dx*dx+dy*dy;if(d<rr*rr)cb(m,Math.sqrt(d));}}}
function nearest(x,y,r,skip){let b=null,bd=r;query(x,y,r,(m,d)=>{if(d<bd&&!(skip&&skip.has(m))){bd=d;b=m;}});return b;}

// ============================================================ damage
function hit(m,base,el,kx=0,ky=0,o={}){
  if(m.dead)return;let d=base*ST.mult[el]*rnd(.88,1.12)*heat();
  if(P.buffs.wrath>0)d*=1.6;if(ST.sp.devour&&P.devT>0)d*=1+Math.min(.4,P.dev*.01);if(ST.sp.laststand&&P.life<ST.maxLife*.35)d*=1.5;if(m.shk>0)d*=ST.sp.overcharge?1.35:1.2;if(m.weak>G.t)d*=1.3;d*=moreDmg(m);if(m.ward>0)d*=.6;
  const crit=!o.noCrit&&Math.random()*100<ST.crit;if(crit){d*=ST.critX;if(ST.sp.brittle&&(m.chill>0||m.frz>0))d*=1.4;}
  m.hp-=d;onHit(m,d,el,crit,o);m.flash=1;m.awake=true;if(m.pack)m.pack.awake=true;
  if(m.type!=='boss'){const w=MT[m.type].hp>150?.35:1/(m.scale*m.scale);m.vx+=kx*w;m.vy+=ky*w;}
  const big=m.type==='boss';
  if(el==='fire'){m.ign=2.2;m.ignD=Math.max(m.ignD*(m.ign>0?1:0),d*.28*(ST.sp.kindle?2:1));}
  else if(el==='frost'){m.chill=2;if(!big&&(crit||Math.random()<(ST.sp.winter?.24:.12))&&m.rar!=='rare')m.frz=1.3;}
  else if(el==='bolt'&&(crit||Math.random()<.25))m.shk=2.5;
  FX.hit(m,d,crit,el);SND.hit();
  if(ST.sp.cull&&!big&&m.hp>0&&m.hp<m.maxhp*.15)m.hp=0;
  if(ST.sp.detonate&&crit&&m.ign>0&&!o.noCrit&&booms.length<90)booms.push({x:m.x,y:m.y,d:d*.4,r:70*ST.areaX,t:.05});
  if(m.hp<=0)kill(m,el,kx,ky,d);else hitExtra(m,d,el);
}
function explode(x,y,r,dmg,el,kb=160,o={}){
  if(dmg>0)query(x,y,r,(m,d)=>{if(o.skip&&o.skip.has(m))return;const k=(1-Math.min(1,d/r)*.4)*kb/(d||1);hit(m,dmg*(1-Math.min(1,d/r)*.25),el,(m.x-x)*k,(m.y-y)*k,o);});
  if(dmg>0)smash(x,y,r*.85);if(!o.quiet)FX.blast(x,y,r,el,o.big);
}
let lastDead='';
function kill(m,el,kx=0,ky=0,over=0){
  if(m.dead)return;m.dead=true;frameKills++;lastDead=m.type;G.totalKills++;if(!m.extra)G.kills++;
  FX.death(m,el,kx,ky,over>m.maxhp*.5);
  UI.slain(m);if(ST.sp.devour){P.dev=P.devT>0?Math.min(40,(P.dev||0)+1):1;P.devT=4;}
  if(ST.sp.herald&&(G.herN=(G.herN||0)+1)>=10){G.herN=0;after(.03,()=>{const s=new Set();for(let i=0;i<5;i++){const t=nearest(m.x,m.y,300,s);if(!t)break;s.add(t);FX.bolt(t.x+20,t.y-20,260,t.x,t.y,16);hit(t,45,'bolt',0,0,{noCrit:true});}if(s.size)SND.zap();});}
  G.combo++;G.comboT=3.2;if(G.combo>G.comboBest)G.comboBest=G.combo;const mi=[25,50,100,200,400,800].indexOf(G.combo);if(mi>=0){UI.streak(mi,G.combo);SND.streak(mi);}
  P.life=Math.min(ST.maxLife,P.life+.8+ST.lok);
  P.flaskP+=(m.rar==='rare'?8:m.rar==='magic'?2.5:1)*(ST.sp.vial?2:1);while(P.flaskP>=28){P.flaskP-=28;P.flask=Math.min(ST.flaskMax,P.flask+1);}
  gainXp(MT[m.type].xp*(m.rar==='rare'?9:m.rar==='magic'?2.5:1)*xpX(G.level)*(m.champ?3:1));
  if(ST.sp.corpse&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.12,r:80*ST.areaX,t:rnd(.05,.14)});
  if(ST.sp.zero&&m.frz>0&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.2,r:90*ST.areaX,t:.06,el:'frost'});
  if(ST.sp.pyre&&m.ign>0)query(m.x,m.y,110,o=>{if(o!==m){o.ign=2.2;o.ignD=Math.max(o.ignD,m.ignD*.8);}});
  if(ST.sp.star&&stars.length<30)stars.push({x:m.x,y:m.y,z:380,vx:rnd(-60,60),vy:rnd(-60,60),t:null});
  if(ST.sp.horizon&&Math.random()<.07&&wells.length<4)wells.push({x:m.x,y:m.y,t:0,dur:.9,r:150*ST.areaX,dmg:45});
  if(ST.sp.sky&&++G.skyN>=12){G.skyN=0;const t=nearest(m.x,m.y,420);if(t)meteors.push({x:t.x,y:t.y,t:0,dur:.5,r:160*ST.areaX,dmg:SD('meteor')});}
  if(m.type==='bloater'){after(.05,()=>{const d=MT.bloater.hp*hpScale(G.pw)*G.mod.hp*.9;query(m.x,m.y,85,o=>rawDmg(o,d,'fire'));FX.blast(m.x,m.y,85,'acid');SND.pop();});}
  if(m.mods.includes('molten'))teles.push({k:'c',x:m.x,y:m.y,r:125,t:0,dur:1.1,dmg:m.dmg*1.3,c:0xff6a20});
  if(m.mods.includes('splitter')){for(let i=0;i<6;i++){const a=i/6*TAU,s=spawnMob('gnasher',m.x+Math.cos(a)*18,m.y+Math.sin(a)*18);s.awake=true;s.extra=true;s.vx=Math.cos(a)*330;s.vy=Math.sin(a)*330;collide(s,s.r);}}
  killExtra(m);onKill(m,el);if(m.ev)m.ev.kills++;
  rollLoot(m);if(m.type==='boss')bossDeath(m);else if(m.champ)champDeath(m);
}
function rawDmg(m,d,el){if(m.dead)return;m.hp-=d;m.flash=1;m.awake=true;if(m.hp<=0)kill(m,el);} // already-scaled damage: burns, corpse blasts
function gainXp(x){if(prog.level>=MAXLV)return;x*=Math.pow(.8,Math.max(0,prog.level-G.level-3));prog.xp+=x;while(prog.xp>=xpNeed(prog.level)&&prog.level<MAXLV){prog.xp-=xpNeed(prog.level);prog.level++;refresh();P.life=ST.maxLife;P.mana=ST.manaCap;FX.levelUp();SND.levelUp();UI.levelUp();}}
function hurt(d,x,y){
  if(P.ifr>0||G.state!=='play')return;if(P.shield){P.shield=false;P.ifr=.35;FX.ring(P.x,P.y,70,0x9aecff);SND.shatter();P.shieldT=8;return;}d*=(1-ST.dr/100)*ST.less;if(P.tough>0)d*=.7;if(ST.sp.laststand&&P.life<ST.maxLife*.35)d*=.8;if(ST.sp.stone&&P.life<ST.maxLife*.5)d*=.75;d*=takeLess();if(up('field',1)===1&&inAura('field'))d*=.75;
  onHurt();
  if(P.guard){const g=P.guard,k=Math.min(g.hp,d);g.hp-=k;d-=k;if(g.hp<=0)endGuard();if(d<=0){P.ifr=.06;FX.ring(P.x,P.y,50,0xb85cff);SND.thud();return;}}
  P.life-=d;P.hurt=1;G.trauma=Math.min(1,G.trauma+clamp(d/ST.maxLife*2,.08,.5));SND.hurt(d/ST.maxLife);FX.playerHit(d);
  if(ST.sp.thorn&&P.thornT<=0){P.thornT=1.5;classBurst();}
  if(P.life<=0){
    if(ST.sp.dark&&P.darkT<=0){P.darkT=60;P.life=ST.maxLife*.5;P.ifr=2;explode(P.x,P.y,330,260,'void',700,{big:true});UI.banner('Death denied','Mantle of the First Dark','#d890ff',2.4);SND.boom(1);G.slowT=.8;G.slowTo=.3;return;}
    P.life=0;G.state='dead';FX.playerDeath();SND.death();UI.dead();}
}

// ============================================================ skills
function trySkill(slot){
  const id=prog.skills[slot];if(!id||P.cd[slot]>0||P.dashT>0||P.leap)return;const paid=SKILLS[id].mana>0&&id!=='cyclone',k={...SKILLS[id],dmg:SD(id)*(id===prog.borrow&&ST.sp.hand?1.4:1)*(P.charged&&paid?2:1)};
  const free=P.buffs.flow>0;let cost=free?0:skCost(id);
  if(ST.sp.blood){if(P.life<=cost*.8+1)return;}else if(P.mana<cost){if(slot!=='l')UI.noMana();return;}
  if(DO[id](k)===false)return;onCast(id,k);castAt();if(P.charged&&paid)P.charged=false;
  if(ST.sp.blood)P.life-=cost*.8;else P.mana-=cost;
  const cd=skCd(id)/(P.buffs.haste>0?1.4:1);P.cd[slot]=cd;P.cdMax=P.cdMax||{};P.cdMax[slot]=cd;P.castT=.22;
  if(prog.look==='storm'&&(P.echo=(P.echo||0)+1)>=6){P.echo=0;after(.17,()=>{DO[id](k);onCast(id,k);FX.ring(P.x,P.y,46,0x69d2ff);});}
}
const aim=(max)=>{let dx=pend.ax-P.x,dy=pend.ay-P.y;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d;}return openNear(P.x+dx,P.y+dy,P.x,P.y);};
function doNova(x,y,mult=1,kb=330){novas.push({kb,x,y,r:0,max:200*ST.areaX,t:0,dur:.26,hit:new Set(),dmg:SD('nova')*mult,ice:up('nova',0)===2,fz:up('nova',1)===2});if(ST.sp.glacier&&fires.length<40)fires.push({x,y,r:165*ST.areaX,t:4,tick:.2,dmg:11,el:'frost'});FX.nova(x,y,200*ST.areaX);SND.nova();}
function bolt(m,n,dmg,fromX,fromY,z0,pop){ // chain lightning
  if(n<9&&ST.sp.fork)n+=2;const hitS=new Set();let x=fromX,y=fromY,z=z0;for(let i=0;i<n&&m;i++){FX.bolt(x,y,z,m.x,m.y,16*m.scale);hitS.add(m);const dx=m.x-x,dy=m.y-y,l=Math.hypot(dx,dy)||1;x=m.x;y=m.y;z=16*m.scale;hit(m,dmg*Math.pow(.92,i),'bolt',dx/l*70,dy/l*70);if(pop)explode(x,y,54*ST.areaX,dmg*.2,'bolt',40,{skip:new Set([m]),noCrit:true});m=nearest(x,y,170*ST.areaX*(ST.sp.reach?1.3:1),hitS);}
}
const DO={
  spark(k){const ring=up('spark',0)===1,pw=up('spark',1),n=5+extra('spark')+(ring?4:0)+2*SPN('conduit'),sp=Math.min(1.5,.42+n*.045),cast={n:0};
    for(let i=0;i<n;i++){const a=P.face+(ring?i/n*TAU:(i/(n-1)-.5)*sp)+rnd(-.04,.04),s=rnd(780,900);projs.push({x:P.x+Math.cos(a)*18,y:P.y+Math.sin(a)*18,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.5,.62)*(pw===2?1.4:1),pierce:pw===2?3:1,seek:up('spark',0)===2,over:pw===1,cast,hit:new Set(),split:!!ST.sp.conduit,dmg:k.dmg});}SND.spark();FX.muzzle(EL.bolt.rgb);},
  nova(k){const [x,y]=up('nova',0)===1?aim(520):[P.x,P.y];doNova(x,y,k.dmg/SD('nova'));G.trauma=Math.min(1,G.trauma+.1);if(ST.sp.echo)after(.32,()=>doNova(x,y));if(up('nova',1)===1)after(.45,()=>doNova(x,y,.5,-420));},
  meteor(k){const a0=up('meteor',0),big=up('meteor',1)===2,[x,y]=aim(620);let r=170*ST.areaX*(big?1.3:1);const dur=a0===2?.28:.55,giant=ST.sp.third&&(P.thN=(P.thN||0)+1)%3===0;r*=(ST.sp.skyfall?1.25:1)*(giant?1.5:1);k.dmg*=(big?1.4:1)*(giant?2:1);meteors.push({x,y,t:0,dur,r,dmg:k.dmg,mag:up('meteor',1)===1,main:true});
    if(a0===1)for(let i=0;i<4;i++){const a=i*TAU/4+rnd(-.4,.4),p=openNear(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15,x,y);meteors.push({x:p[0],y:p[1],t:-.12-i*.09,dur,r:r*.5,dmg:k.dmg*.35});}SND.meteorFall();
    if(ST.sp.twin)for(const s of [-1,1]){const a=P.face+Math.PI/2;const p=openNear(x+Math.cos(a)*s*r*1.05,y+Math.sin(a)*s*r*1.05,x,y);meteors.push({x:p[0],y:p[1],t:-.14*(s+1.6),dur:.55,r:r*.7,dmg:k.dmg*.6});}},
  arc(k){let t=nearest(pend.ax,pend.ay,130);if(t&&Math.hypot(t.x-P.x,t.y-P.y)>560)t=null;if(!t){let bd=1e9;query(P.x,P.y,500,(m,d)=>{const da=Math.abs(Math.atan2(Math.sin(Math.atan2(m.y-P.y,m.x-P.x)-P.face),Math.cos(Math.atan2(m.y-P.y,m.x-P.x)-P.face)));if(da<.7&&d*(1+da)<bd&&los(P.x,P.y,m.x,m.y)){bd=d*(1+da);t=m;}});}
    else if(!los(P.x,P.y,t.x,t.y))t=null;
    if(!t){FX.bolt(P.x,P.y,34,P.x+Math.cos(P.face)*200,P.y+Math.sin(P.face)*200,4);SND.arc();return;}const a0=up('arc',0),a1=up('arc',1),n=6+[0,4,-2][a0],d=k.dmg*(a0===2?1.7:1);const t2=a1===2||ST.sp.twin?nearest(P.x,P.y,520,new Set([t])):null;bolt(t,n,d,P.x,P.y,34,a1===1);if(t2&&!t2.dead&&los(P.x,P.y,t2.x,t2.y))bolt(t2,n,d*.6,P.x,P.y,34);SND.arc();},
  cyclone(k){const cur=blades.filter(b=>!b.perm);const more=up('cyclone',0)===1;for(let i=0;i<(more?5:3)+2*SPN('thirteen');i++){if(cur.length>=bladeMax()){const o=cur.shift();o.t=7;cur.push(o);}else{const b={t:7,tick:rnd(0,.1)};blades.push(b);cur.push(b);}}SND.cyclone();},
  well(k){const [x,y]=aim(560);const a0=up('well',0),a1=up('well',1),w={x,y,t:0,dur:a0===1?2.1:1.35,r:(ST.sp.tidal?1.4:1)*(a0===1?1.2:1)*230*ST.areaX,dmg:k.dmg*(ST.sp.hollow?2:1),main:true,twice:a1===1,weak:a1===2};wells.push(w);if(a0===2){const a=P.face+Math.PI/2*(Math.random()<.5?1:-1),p=openNear(x+Math.cos(a)*210,y+Math.sin(a)*210,x,y);wells.push({...w,x:p[0],y:p[1],t:-.15,r:w.r*.8,dmg:w.dmg*.6,main:false});}SND.well();},
  lance(k){const a0=up('lance',0),a1=up('lance',1),w=24*ST.areaX*(a0===2?2:1),A=a0===1?[-.24,0,.24]:[0],D=k.dmg*(a0===1?.55:1);let n=0;
    for(const back of a1===1?[0,Math.PI]:[0])for(const o of A){const a=P.face+o+back,c=Math.cos(a),s=Math.sin(a);let L=0,thru=0,first=null;while(L<680&&isOpen(P.x+c*(L+16),P.y+s*(L+16)))L+=16;
      for(const m of mobs){if(m.dead)continue;const dx=m.x-P.x,dy=m.y-P.y,al=dx*c+dy*s;if(al<0||al>L+m.r)continue;if(Math.abs(dx*s-dy*c)<w+m.r){hit(m,D*(ST.sp.skewer?1+Math.min(.6,thru*.1):1),'void',c*300,s*300);n++;thru++;if(!first||al<first[0])first=[al,m.x,m.y];if(a1===2&&!m.dead&&m.type!=='boss'&&m.hp<m.maxhp*.15)kill(m,'void',c*300,s*300,m.maxhp);}}
      if(ST.sp.edge&&first&&!k.again)smallWell(first[1],first[2],SD('well')*.4);
      FX.lance(P.x,P.y,P.x+c*L,P.y+s*L,w);}
    if(ST.sp.twin&&!k.again){const f=P.face;after(.16,()=>{const o=P.face;P.face=f;DO.lance({...k,again:true});P.face=o;});}SND.lance();G.trauma=Math.min(1,G.trauma+.14);},
  orb(k){const a0=up('orb',0),a1=up('orb',1);for(const o of a1===2?[-.4,.4]:[0]){const a=P.face+o;orbs.push({x:P.x+Math.cos(a)*24,y:P.y+Math.sin(a)*24,vx:Math.cos(a)*175,vy:Math.sin(a)*175,t:2.3,tick:0,a:0,dmg:k.dmg*(ST.sp.hollow?2:1)*(a1===2?.65:1),gap:a0===1?.037:.055,guide:a0===2,o,boom:a1===1});}SND.orb();},
  wave(k){const a0=up('wave',0),a1=up('wave',1);for(const o of a0===1?[0,Math.PI]:[0])waves.push({x:P.x,y:P.y,a:P.face+o,d:20,w:95*ST.areaX*(a0===2?1.5:1),t:0,tick:0,hit:new Set(),dmg:k.dmg*(a1===2?1.35:1),kb:a1===2?700:340,hot:a1===1});if(ST.sp.echo&&!k.again)after(.35,()=>DO.wave({...k,again:true}));SND.wave();G.trauma=Math.min(1,G.trauma+.12);},
  totem(k){const [x,y]=aim(320);while(totems.filter(t=>!t.big).length>=totemMax())totems.splice(totems.findIndex(t=>!t.big),1);totems.push({x:x+(k.again?46:0),y,t:9,tick:.2,dmg:k.dmg,a:rnd(0,TAU)});SND.totem();FX.ring(x,y,50,EL.bolt.rgb);},
};
function drinkFlask(){if(P.flask<=0||P.heal>0||P.life>=ST.maxLife-1){return;}P.flask--;P.heal=ST.maxLife*.55;if(ST.sp.vow&&!P.guard){DO.guard({dmg:SD('guard')});}if(ST.sp.breath)P.mana=Math.min(ST.manaCap,P.mana+ST.maxMana*.5);SND.flask();FX.flask();}
function blink(wx,wy){if(P.cd.dash>0||P.leap)return;const c=(ST.sp.step?.84:1.4)*(ST.sp.quick?.5:1);P.cd.dash=c;P.cdMax=P.cdMax||{};P.cdMax.dash=c;if(!wx&&!wy){wx=Math.cos(P.face);wy=Math.sin(P.face);}P.dashT=.13;P.ddx=wx*1750;P.ddy=wy*1750;P.ifr=Math.max(P.ifr,.28);SND.dash();FX.dash();dashStart();if(ST.sp.step){const el=CL().el;explode(P.x,P.y,95*ST.areaX,45,el,260);after(.14,()=>explode(P.x,P.y,95*ST.areaX,45,el,260));}}

// ============================================================ loot
function lootMult(){return{q:(1+(ST.quant+G.mod.quant)/100)*(P.buffs.greed>0?2:1),r:1+(ST.rar+G.mod.rar)/100};}
function rollRarity(r,b=1){return wpick([['common',20],['magic',26],['rare',4.5*r*b],['glimmer',13],['prism',.29*r*b],['relic',.073*r*b*G.mod.relic]]);}
function rollLoot(m){
  if(m.type==='boss')return;const {q,r}=lootMult();let n=(m.rar==='normal'?.045:m.rar==='magic'?.25:1.6)*q*(m.extra?.5:1);if(m.rar==='rare'&&ST.sp.hunger)n+=3;
  n=Math.floor(n)+(Math.random()<n%1?1:0);for(let i=0;i<n;i++)drop(m.x,m.y,rollRarity(r,m.rar==='rare'?2.5:1));
  if(Math.random()<(m.rar==='normal'?1/110000:m.rar==='magic'?1/35000:1/7500)*r*G.mod.star)drop(m.x,m.y,'star');
  if(m.rar==='rare'&&ST.sp.trophy)drop(m.x,m.y,'rare');
  rollShard(m);
}
function drop(x,y,tier){
  const L={id:uid++,sx:x,sy:y,x,y,z:0,t:0,dur:tier==='star'?1.25:tier==='relic'?.62:tier==='shard'||tier==='prism'?.27:rnd(.5,.65),tier,landed:false,done:false,amt:1};
  let tx=x,ty=y;for(let i=0;i<10;i++){const a=rnd(0,TAU),d=rnd(25,95);if(isOpen(x+Math.cos(a)*d,y+Math.sin(a)*d)){tx=x+Math.cos(a)*d;ty=y+Math.sin(a)*d;break;}}L.tx=tx;L.ty=ty;
  if(tier==='glimmer'){L.amt=ri(2,4)+(ST.sp.keen?1:0);L.name=L.amt>1?`${L.amt} Glimmer Shards`:'Glimmer Shard';}else if(tier==='prism')L.name='Void Prism';else if(tier==='shard'){L.shard=wpick(Object.entries(SHARDS).map(([k,s])=>[k,s.w]));L.name=SHARDS[L.shard].n;}else{L.item=makeItem(tier);L.name=L.item.name;}
  G.runDrops[tier]=(G.runDrops[tier]||0)+1;
  if(tier==='star'){G.slowT=1.7;G.slowTo=.25;G.dim=1;G.starsFound++;SND.starSwell();}else if(tier!=='common')SND.drop(tier);if(tier==='relic'){G.relicsFound++;G.slowT=.5;G.slowTo=.35;G.dim=.8;}
  loot.push(L);
}
// an item you put down yourself. It keeps its sound and its glow, but it is no new find, no filter touches it, and only a click picks it up again
function toss(it){
  if(G.state!=='play')return false;const worn=inv.equip[it.slot]===it;if(!worn&&!inv.bag.includes(it))return false;
  let q=null,far=-1;for(let i=0;i<24;i++){const a=P.face+i*2.4,d=58+i%3*20,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(!isOpen(x,y)||!los(P.x,P.y,x,y))continue;const m=Math.min(60,...loot.filter(l=>!l.done).map(l=>Math.hypot(l.tx-x,l.ty-y)));if(m>far){far=m;q=[x,y];}if(m>=60)break;}
  q=q||[P.x,P.y];if(worn){inv.equip[it.slot]=null;refresh();}else inv.bag=inv.bag.filter(i=>i!==it);const t=it.rarity;
  loot.push({id:uid++,sx:P.x,sy:P.y,x:P.x,y:P.y,z:0,t:0,dur:t==='star'?1.25:t==='relic'?.62:.42,tx:q[0],ty:q[1],tier:t,landed:false,done:false,amt:1,item:it,name:it.name,mine:true});
  G.tossT=2;if(t==='star')SND.starSwell();else if(t==='common')SND.pickup();else SND.drop(t);return true;}
// what you put down is never lost: it is saved as if it lay in your stash, and goes there when you leave the place
const onFloor=()=>[...loot,...(away?away.l.loot:[])].filter(l=>l.mine&&!l.done).map(l=>l.item);
function gather(list){const l=list.filter(q=>q.mine&&!q.done);if(!l.length||G.title)return;for(const q of l){q.done=true;(inv.stash.length<STASH||inv.bag.length>=BAG?inv.stash:inv.bag).push(q.item);}UI.gathered(l.length);}
function forgetLevel(){if(away)gather(away.l.loot);away=null;}
const junk=it=>!!inv.equip[it.slot]&&((opt.filter>=1&&it.rarity==='common')||(opt.filter>=2&&it.rarity==='magic')); // what the loot filter hides. Never while that slot is still empty
function pickup(L){
  if(L.done||!L.landed)return;
  if(L.shard){L.done=true;inv.shards[L.shard]++;SND.coin();UI.shard(L.shard);return;}
  if(!L.item){inv[L.tier]+=L.amt;L.done=true;SND.coin();UI.got(L.name,L.tier);return;}
  const it=L.item;
  if(L.mine){if(inv.bag.length>=BAG){UI.bagFull();return;}L.done=true;inv.bag.push(it);SND.pickup();UI.took(it);return;}
  if(junk(it)){const v=salvage(it);L.done=true;if(v.g){SND.salvage(1);UI.got(`+${v.g} Glimmer`,'glimmer');}return;}
  const cur=inv.equip[it.slot],c=compare(it);
  const wear=!cur||it.rarity==='star'&&cur.rarity!=='star'||(opt.autoEquip&&!cur.special&&c.all>.03);
  if((!wear||cur)&&inv.bag.length>=BAG){UI.bagFull();return;}
  L.done=true;SND.pickup();if(wear)SND.equip(it.slot);
  if(wear){if(cur)inv.bag.push(cur);inv.equip[it.slot]=it;refresh();UI.equipped(it,c);}else{inv.bag.push(it);G.newBag++;}
  UI.got(it.name,it.rarity);
}

// ============================================================ guardian
function bossAwaken(){const b=G.boss;G.bossAwake=true;if(G.portal&&G.portal.town)G.portal=null;b.awake=true;SND.horn();UI.banner(b.name,G.info.rift?'Guardian of the rift':`Guardian of level ${G.level}`,'#ff8ae4',3);G.trauma=.8;FX.bossWake(b);}
const tele=(o)=>{teles.push({t:0,...o});};
const BOSS_ATK={
  slam(b){const n=b.rage?3:1;for(let i=0;i<n;i++)tele({k:'c',x:P.x+(i?rnd(-170,170):0),y:P.y+(i?rnd(-170,170):0),r:150,dur:.95+i*.16,dmg:b.dmg*1.7,c:b.def.glow,big:true});SND.warn();b.cast=.9;},
  ring(b){for(let w=0;w<(b.rage?3:2);w++)after(.35+w*.45,()=>{if(b.dead)return;const n=20;for(let i=0;i<n;i++){const a=i/n*TAU+w*.16;shots.push({x:b.x,y:b.y,vx:Math.cos(a)*235,vy:Math.sin(a)*235,life:4,dmg:b.dmg*.6,big:true,c:b.def.glow});}SND.shot(1);});b.cast=.6;},
  volley(b){for(let w=0;w<5;w++)after(.25+w*.17,()=>{if(b.dead)return;const a=Math.atan2(P.y-b.y,P.x-b.x);for(let i=-1;i<=1;i++)shots.push({x:b.x,y:b.y,vx:Math.cos(a+i*.2)*370,vy:Math.sin(a+i*.2)*370,life:3,dmg:b.dmg*.55,big:true,c:b.def.glow});SND.shot(1);});b.cast=1;},
  spiral(b){const s=Math.random()<.5?1:-1;for(let i=0;i<44;i++)after(.2+i*.045,()=>{if(b.dead)return;for(let k=0;k<(b.rage?3:2);k++){const a=i*.21*s+k*TAU/(b.rage?3:2);shots.push({x:b.x,y:b.y,vx:Math.cos(a)*215,vy:Math.sin(a)*215,life:4,dmg:b.dmg*.5,big:true,c:b.def.glow});}if(i%4===0)SND.shot(.6);});b.cast=2;},
  lines(b){const n=b.rage?6:4,o=rnd(0,TAU);for(let i=0;i<n;i++){const a=o+i*TAU/n;tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*620,y2:b.y+Math.sin(a)*620,w:34,dur:1.05,dmg:b.dmg*1.5,c:b.def.glow});}after(.75,()=>{if(b.dead)return;for(let i=0;i<n;i++){const a=o+(i+.5)*TAU/n;tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*620,y2:b.y+Math.sin(a)*620,w:34,dur:1.05,dmg:b.dmg*1.5,c:b.def.glow});}});SND.warn();b.cast=1.8;},
  charge(b){const a=Math.atan2(P.y-b.y,P.x-b.x),d=Math.min(520,Math.hypot(P.x-b.x,P.y-b.y)+120);tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*d,y2:b.y+Math.sin(a)*d,w:48,dur:.85,dmg:b.dmg*1.9,c:b.def.glow,quiet:true});SND.warn();b.cast=1.1;after(.8,()=>{if(b.dead)return;b.dash={t:.28,vx:Math.cos(a)*d/.28,vy:Math.sin(a)*d/.28};SND.boom(.6);G.trauma=Math.min(1,G.trauma+.4);});},
  rain(b){const n=b.rage?15:9;for(let i=0;i<n;i++)after(i*.13,()=>{if(b.dead)return;const a=rnd(0,TAU),d=i%3===0?rnd(0,30):rnd(40,330);tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:78,dur:1,dmg:b.dmg*1.2,c:0xff7a20,rock:true});});SND.warn();b.cast=.7;},
  web(b){for(let i=0;i<(b.rage?9:6);i++){const a=rnd(0,TAU),d=i?rnd(60,230):0;tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:70,dur:.85+i*.09,dmg:b.dmg*.9,slow:2,c:b.def.glow});}SND.warn();b.cast=.7;},
  quake(b){const n=b.rage?4:3;for(let w=0;w<n;w++)after(w*.42,()=>{if(b.dead)return;const R=95+w*125,k=5+w*4;for(let i=0;i<k;i++){const a=i/k*TAU+w*.4;tele({k:'c',x:b.x+Math.cos(a)*R,y:b.y+Math.sin(a)*R,r:62,dur:.8,dmg:b.dmg*1.5,c:b.def.glow,rockless:true});}SND.thud();});SND.warn();b.cast=1.5;},
  icefall(b){const n=b.rage?16:10;for(let i=0;i<n;i++)after(i*.11,()=>{if(b.dead)return;const a=rnd(0,TAU),d=i%3===0?rnd(0,30):rnd(40,320);tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:70,dur:.95,dmg:b.dmg*1.1,slow:1,c:0x9fe4ff,sky:true});});SND.warn();b.cast=.7;},
  starfall(b){const n=b.rage?4:3;for(let w=0;w<n;w++)after(w*.55,()=>{if(b.dead)return;const a=rnd(0,TAU);for(let i=0;i<5;i++){const q=a+i*TAU/5;tele({k:'c',x:P.x+Math.cos(q)*125,y:P.y+Math.sin(q)*125,r:66,dur:.95,dmg:b.dmg*1.3,c:b.def.glow,sky:true});}if(w===n-1)tele({k:'c',x:P.x,y:P.y,r:110,dur:1.2,dmg:b.dmg*1.7,c:0xffffff,big:true});});SND.warn();b.cast=1.4;},
  summon(b){SND.summon();for(let i=0;i<8+Math.min(6,Math.floor(G.level/6));i++){const a=i*TAU/9,s=spawnMob(Math.random()<.75?'gnasher':'husk',b.x+Math.cos(a)*85,b.y+Math.sin(a)*85);s.awake=true;s.extra=true;collide(s,s.r);FX.ring(s.x,s.y,24,b.def.glow);}b.cast=.6;},
};
function bossAI(b,dt){
  if(!G.bossAwake){if(Math.hypot(P.x-b.x,P.y-b.y)<World.boss.r*.95+60&&los(P.x,P.y,b.x,b.y))bossAwaken();return;}
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;b.cast=(b.cast||0)-dt;
  if(!b.rage&&b.hp<b.maxhp*.5){b.rage=true;b.atkT=.8;UI.banner('Enraged',b.name,'#ff5a5a',1.6);SND.horn();G.trauma=.7;FX.blast(b.x,b.y,200,'void',true);}
  if(b.dash){b.dash.t-=dt;moveBy(b,b.dash.vx*dt,b.dash.vy*dt,b.r*.8);if(b.dash.t<=0){b.dash=null;FX.blast(b.x,b.y,110,'fire',true);}return;}
  b.face=Math.atan2(dy,dx);
  if(b.cast<=0&&d>b.r+P.r+4){const s=b.sp*(b.chill>0?.75:1)*(b.rage?1.25:1);const f=los(b.x,b.y,P.x,P.y)?[dx/d,dy/d]:flowDir(b.x,b.y);moveBy(b,f[0]*s*dt,f[1]*s*dt,b.r*.8);b.walk+=dt*s/40;}
  b.atk-=dt;if(d<b.r+P.r+8&&b.atk<=0){b.atk=1;b.lunge=1;hurt(b.dmg*.8);}
  b.atkT-=dt;if(b.atkT<=0){let k=wpick(b.def.kit);if(k===b.last)k=wpick(b.def.kit);if(k==='summon'&&mobs.length>260)k=b.def.kit[0][0];b.last=k;BOSS_ATK[k](b);b.atkT=(b.rage?1.9:2.7)*rnd(.9,1.15);}
}
const dropOf=(b,t)=>{relicHint=G.info.boss||null;drop(b.x,b.y,t);relicHint=null;};
function hoard(b,n,w){for(let i=0;i<n;i++)after(.35+i*.09,()=>dropOf(b,wpick(w)));}
function areaDone(b,t){ // the way onward opens
  G.cleared=true;const L=G.level,first=L>=G.maxLevel&&L<=LAST;
  if(L<LAST)G.maxLevel=Math.max(G.maxLevel,L+1);else if(L===LAST){G.maxLevel=LAST;if(!G.riftMax)G.riftMax=1;}else G.riftMax=Math.max(G.riftMax,G.info.rift+1);
  const done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal));
  after(t,()=>{G.portal={x:World.boss.x,y:World.boss.y,t:0};G.portalLatch=false; // beside the spoils, never on top of them, so picking up loot does not open it
    for(let i=0,ok=false;i<24&&!ok;i++){const a=-Math.PI/2+(i%2?1:-1)*Math.ceil(i/2)*.26,d=i<12?230:170,x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d;if([[0,0],[40,0],[-40,0],[0,40],[0,-40]].every(([p,q])=>isOpen(x+p,y+q))&&los(b.x,b.y,x,y)){G.portal.x=x;G.portal.y=y;ok=true;}}
    if(!isOpen(G.portal.x,G.portal.y)){G.portal.x=b.x;G.portal.y=b.y;}UI.cleared(first,done);SND.portal();});
}
function bossDeath(b){
  G.boss=null;G.slowT=1.3;G.slowTo=.2;G.trauma=1;G.flash=.7;G.flashC=[1,.6,.95];SND.bossDie();shots=[];teles=[];
  for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  const {q,r}=lootMult(),done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal)); // the hoard grows with how much of the level you cleared
  hoard(b,Math.round((5+7*done)*Math.sqrt(q)),[['magic',38],['rare',26*r],['glimmer',24],['prism',3*r],['relic',.9*r*G.mod.relic]]);
  after(1.4,()=>{drop(b.x,b.y,'rare');if(Math.random()<.35+.3*done)dropShard(b.x,b.y);if(Math.random()<(.06+.16*done)*G.mod.relic)dropOf(b,'relic');if(Math.random()<.004*r*G.mod.star)drop(b.x,b.y,'star');});
  areaDone(b,1.1);
}
function champDeath(b){G.champ=null;G.slowT=.5;G.slowTo=.35;G.trauma=.7;SND.chest();const {q,r}=lootMult(),done=Math.min(1,(G.kills-1)/Math.max(1,G.mapTotal));
  hoard(b,Math.round((2+4*done)*Math.sqrt(q)),[['magic',44],['rare',15*r],['glimmer',34],['prism',1.6*r],['relic',.4*r*G.mod.relic]]);areaDone(b,.9);}

// ============================================================ rift events
function updateEvents(dt){
  for(const e of events){const d=Math.hypot(P.x-e.x,P.y-e.y);e.t+=dt;
    if(e.state==='idle'){if(d>46)continue;e.t=0;
      if(e.type==='shrine'){e.state='done';P.buffs[e.kind]=25;SND.shrine();UI.banner(SHRINES[e.kind].n,SHRINES[e.kind].d+' for 25 seconds','#'+SHRINES[e.kind].c.toString(16).padStart(6,'0'),2.2);FX.ring(e.x,e.y,260,SHRINES[e.kind].c);}
      else if(e.type==='fissure'){e.state='open';e.next=0;SND.fissure();G.trauma=.6;UI.banner('Fissure','Kill what crawls out before it closes','#d890ff',2.2);}
      else{e.state='open';e.wave=0;e.next=.5;SND.horn();UI.banner('Cursed Reliquary','Survive 3 waves to break the seal','#ff8f6a',2.2);}
    }else if(e.state==='open'){
      if(e.type==='fissure'){const grow=5.5;e.r=e.t<grow?60+(e.t/grow)*340:400*Math.max(0,1-(e.t-grow)/4.5);
        if(e.t<grow){e.next-=dt;if(e.next<=0){e.next=.42;for(let k=0,n=0;k<14&&n<4;k++){const a=rnd(0,TAU),r=e.r*rnd(.55,.98),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(!isOpen(x,y)||!los(e.x,e.y,x,y))continue;n++;const m=spawnMob(wpick([['gnasher',50],['husk',28],['spitter',10],['bloater',7],['brute',5]]),x,y,Math.random()<.1?'magic':Math.random()<.02?'rare':'normal');m.awake=true;m.extra=true;m.void=true;m.ev=e;collide(m,m.r);FX.ring(x,y,22,0xb85cff);}}}
        else if(e.r<=2){e.state='done';UI.eventDone('fissure');for(const m of mobs)if(m.ev===e&&!m.dead){m.dead=true;FX.vanish(m);}
          const n=Math.floor(e.kills/11*(G.mod.fiss?2:1)),{r}=lootMult();UI.banner('Fissure closed',`${e.kills} slain`,'#d890ff',2);SND.boom(.7);FX.blast(e.x,e.y,160,'void',true);for(let i=0;i<Math.max(1,n);i++)after(i*.1,()=>drop(e.x,e.y,wpick([['magic',34],['rare',16*r],['glimmer',34],['prism',5*r],['relic',.7*r*G.mod.relic]])));}
      }else{e.mobs=e.mobs.filter(m=>!m.dead);e.next-=dt;if(e.next<=0&&e.mobs.length<4){if(e.wave<3){e.wave++;e.next=1.4;SND.summon();const n0=mobs.length;for(let i=0;i<9+e.wave*3;i++){const a=rnd(0,TAU),r=rnd(110,190),p=openNear(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,e.x,e.y+20);const m=spawnMob(wpick(Object.entries(G.realm.mix)),p[0],p[1],e.wave===3&&i===0?'rare':Math.random()<.16?'magic':'normal');m.awake=true;m.extra=true;collide(m,m.r);FX.ring(m.x,m.y,26,0xff7a50);}e.mobs=mobs.slice(n0);}
          else if(!e.mobs.length){e.state='done';UI.eventDone('cache');SND.chest();FX.blast(e.x,e.y,140,'fire',true);const {q,r}=lootMult(),n=Math.round(ri(5,7)*Math.sqrt(q));for(let i=0;i<n;i++)after(i*.09,()=>drop(e.x,e.y,wpick([['magic',36],['rare',24*r],['glimmer',24],['prism',3.2*r],['relic',1.2*r*G.mod.relic]])));}}}
    }}
}

// ============================================================ step
let flowT=0;
function step(dt){
  G.t+=dt;G.runTime+=dt;
  for(const t of timers)t.t-=dt;if(timers.some(t=>t.t<=0)){const due=timers.filter(t=>t.t<=0);timers=timers.filter(t=>t.t>0);for(const t of due)t.fn();}
  stepPlayer(dt);if(G.state!=='play')return;
  flowT-=dt;if(flowT<=0){flowT=.18;buildFlow(P.x,P.y);reveal(P.x,P.y);}
  buildGrid();if(G.mode==='town'){stepTown(dt);return;}
  stepMobs(dt);stepSpells(dt);updateEvents(dt);stepLoot(dt);roam(dt);
  if(frameKills){SND.kill(frameKills,lastDead);G.trauma=Math.min(1,G.trauma+Math.min(.25,.03*Math.pow(frameKills,.8)));if(frameKills>=9)G.hitstop=Math.max(G.hitstop,.055);frameKills=0;}
  if(mobs.some(m=>m.dead))mobs=mobs.filter(m=>!m.dead);
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0;}
  stepPortal(dt);stepBoxes();
}
// the level never goes quiet: now and then a new pack comes looking for you from out of sight
function roam(dt){if(G.cleared||G.bossAwake||G.roamN>=20)return;G.quiet=mobs.some(m=>m.awake&&Math.abs(m.x-P.x)<560&&Math.abs(m.y-P.y)<560)?0:G.quiet+dt;G.roam-=dt;if(G.roam>0&&G.quiet<2.4)return;G.roam=rnd(13,20);G.quiet=0;if(mobs.length>330)return;
  const C=[];for(let i=0;i<GN*GN;i++){const f=World.flow[i];if(f<8||f>14||World.cells[i]!==1)continue;const x=(i%GN+.5)*CELL,y=(Math.floor(i/GN)+.5)*CELL;if(!los(P.x,P.y,x,y))C.push([x,y]);}
  if(!C.length){G.roam=1;return;}const [x,y]=pick(C),n=mobs.length;G.roamN++;spawnPack(x,y,true,.7);for(let k=n;k<mobs.length;k++)mobs[k].extra=true;}
function stepPlayer(dt){
  for(const k in P.cd)P.cd[k]-=dt;for(const k in P.buffs)P.buffs[k]-=dt;P.ifr-=dt;P.hurt=Math.max(0,P.hurt-dt*5);P.castT-=dt;P.thornT-=dt;P.darkT-=dt;P.slow-=dt;
  let wx=pend.mx,wy=pend.my;const l=Math.hypot(wx,wy);if(l>.01){wx/=l;wy/=l;P.goal=null;}
  else if(P.goal){const L=P.goal;if(L.done)P.goal=null;else{const dx=L.x-P.x,dy=L.y-P.y,d=Math.hypot(dx,dy);if(d<(L.walk?10:L.portal?70:L.npc?72:22)){if(L.walk){}else if(L.portal){if(G.portal)G.portal.enter=true;}else if(L.npc)UI.talk(L);else pickup(L);P.goal=null;}else{wx=dx/d;wy=dy/d;if((G.mode==='town'||L.portal)&&!los(P.x,P.y,L.x,L.y)){[wx,wy]=flowTo(L);if(!wx&&!wy)P.goal=null;}}}}
  stepHero(dt);stepPowers(dt);const sp=ST.speed*(P.fast?1.3:1)*(P.buffs.haste>0?1.4:1)*(P.slow>0?.7:1);
  if(P.leap){P.mx=P.my=0;}else if(P.dashT>0){P.dashT-=dt;moveBy(P,P.ddx*dt,P.ddy*dt,P.r);dashStep();FX.dashTrail();}else{P.mx=lerp(P.mx,wx*sp,Math.min(1,dt*18));P.my=lerp(P.my,wy*sp,Math.min(1,dt*18));moveBy(P,P.mx*dt,P.my*dt,P.r);}
  P.moving=!!(wx||wy);if(P.moving)P.walk+=dt*sp/42;
  P.face=Math.atan2(pend.ay-P.y,pend.ax-P.x);
  P.mana=Math.min(ST.manaCap,P.mana+ST.manaReg*dt);P.devT-=dt;P.shieldT-=dt;P.life=Math.min(ST.maxLife,P.life+ST.maxLife*(G.mode==='town'?.5:.008)*dt);
  if(P.heal>0){const h=Math.min(P.heal,ST.maxLife*.55*dt/.7);P.heal-=h;P.life=Math.min(ST.maxLife,P.life+h);if(P.heal<.01)P.heal=0;}
  if(pend.dash){blink(wx,wy);pend.dash=false;}if(pend.flask){drinkFlask();pend.flask=false;}
  if(G.mode!=='town')for(const s of ['f','e','r','l'])if(pend[s])trySkill(s);
  if(ST.sp.trail&&P.moving){P.trail-=dt;if(P.trail<=0){P.trail=.11;fires.push({x:P.x,y:P.y,r:34*ST.areaX,t:1.6,tick:.1,dmg:7});}}
}
function stepMobs(dt){
  const px=P.x,py=P.y,F=World.flow;
  for(const m of mobs)m.ward-=dt;
  for(const m of mobs){if(m.dead)continue;m.flash=Math.max(0,m.flash-dt*9);m.born+=dt;m.lunge=Math.max(0,m.lunge-dt*4);
    if(m.ign>0){m.ign-=dt;m.hp-=m.ignD*dt/2.2*(m.type==='boss'?.8:1);if(Math.random()<dt*7)FX.ember(m);if(m.hp<=0){kill(m,'fire');continue;}}
    if(m.type==='boss'){m.chill-=dt;m.shk-=dt;bossAI(m,dt);continue;}
    const dx=px-m.x,dy=py-m.y,d=Math.hypot(dx,dy)||1;
    if(!m.awake){if(d<760){m.losT-=dt;if(m.pack&&m.pack.awake)m.awake=true;else if(m.losT<=0){m.losT=.25;const f=F[ci(m.x,m.y)];if(f<11||(d<600&&f<19&&los(m.x,m.y,px,py))){m.awake=true;if(m.pack)m.pack.awake=true;}}}if(!m.awake&&Math.abs(m.vx)+Math.abs(m.vy)<4)continue;}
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
          else tele({k:'c',x:px+P.mx*.45,y:py+P.my*.45,r:66,dur:.95,dmg:m.dmg,c:0xd860ff});}}
        else if(m.cd<=0&&m.los&&d<T.ranged*1.45){m.cd=m.type==='spitter'?rnd(1.9,2.9):m.type==='shaman'?rnd(5,7):rnd(2.6,3.6);m.wind=m.type==='archer'?.7:.35;m.wx=dx;m.wy=dy;m.wl=d;if(m.type==='archer')tele({k:'l',x:m.x,y:m.y,x2:m.x+dx/d*560,y2:m.y+dy/d*560,w:9,dur:.7,dmg:0,c:0xffd890,own:m});}}
      else if(m.leap>0){m.leap-=dt;mx=my=0;moveBy(m,m.lx*dt,m.ly*dt,m.r);m.lunge=1;}
      // small melee monsters crouch, then rush the last stretch, so running straight away is not always enough
      else if(m.rush>0){m.rush-=dt;mx=my=0;m.lunge=1;moveBy(m,m.lx*dt,m.ly*dt,m.r);if(d<m.r+P.r+9){m.rush=0;m.cd=.7;hurt(m.dmg*1.5);}}
      else if(m.rushW>0){m.rushW-=dt;m.wind=.05;if(m.rushW<=0){m.wind=0;m.rush=.36;const tx=px+P.mx*.22-m.x,ty=py+P.my*.22-m.y,l=Math.hypot(tx,ty)||1,v=Math.min(720,l/.3+90);m.lx=tx/l*v;m.ly=ty/l*v;}}
      else if((m.type==='gnasher'||m.type==='husk'||m.type==='wisp')&&m.los&&d>70&&d<270&&m.wind<=0&&(m.rushC=(m.rushC??rnd(0,.35))-dt)<=0){m.rushC=rnd(2.2,3.8);m.rushW=.26;m.wx=dx;m.wy=dy;}
      else if(m.type==='leaper'&&m.los&&d>120&&d<340&&m.cd<=0&&m.wind<=0){m.cd=rnd(2.4,3.6);m.leapW=.42;m.lx=dx/.3;m.ly=dy/.3;tele({k:'c',x:px,y:py,r:46,dur:.72,dmg:m.dmg*1.3,c:0xc88aff,own:m});}
      else if(m.leapW>0){m.leapW-=dt;if(m.leapW<=0)m.leap=.3;}
      else if(m.type==='bloater'){if(m.wind>0){m.wind-=dt;if(m.wind<=0){explodeBloater(m);continue;}}else if(d<62){m.wind=.75;m.wx=dx;m.wy=dy;tele({k:'c',x:m.x,y:m.y,r:92,dur:.75,dmg:0,c:0xc8e040,own:m});SND.fuse();}else{mx=go[0];my=go[1];}}
      else if(m.wind>0){m.wind-=dt;if(m.type!=='brute'&&d>m.r+P.r+3){mx=dx/d*1.35;my=dy/d*1.35;}if(m.wind<=0){m.lunge=1;m.cd=m.type==='brute'?1.5:.75;if(m.type==='brute'){G.trauma=Math.min(1,G.trauma+.12);SND.thud();FX.ring(m.x+Math.cos(m.wa)*42,m.y+Math.sin(m.wa)*42,62,0xffb070);if(Math.hypot(m.x+Math.cos(m.wa)*42-px,m.y+Math.sin(m.wa)*42-py)<64+P.r)hurt(m.dmg);}else if(d<m.r+P.r+T.reach+7)hurt(m.dmg*1.3);}}
      else if(d<m.r+P.r+T.reach+(m.type==='brute'?0:20)&&m.cd<=0){m.wind=T.wind/(m.mods.includes('frenzied')?1.5:1);m.wa=Math.atan2(dy,dx);m.wx=dx;m.wy=dy;if(m.type==='brute')tele({k:'c',x:m.x+Math.cos(m.wa)*42,y:m.y+Math.sin(m.wa)*42,r:62,dur:m.wind,dmg:0,c:0xff8a50,own:m});}
      else if(d>m.r+P.r+3){mx=go[0];my=go[1];if(m.los&&d>110){const a=(m.fl??(m.fl=rnd(-1,1)))*Math.min(1,(d-110)/160),c=Math.cos(a),s=Math.sin(a);mx=go[0]*c-go[1]*s;my=go[0]*s+go[1]*c;}}
      if(m.mods.length)eliteAI(m,d,dt);
    }
    let sx=0,sy=0;query(m.x,m.y,m.r,(o,dd)=>{if(o===m||dd<.01)return;const rr=m.r+o.r,k=(rr-dd)/rr*(o.r>m.r?1.4:.8);sx+=(m.x-o.x)/dd*k;sy+=(m.y-o.y)/dd*k;});
    if(m.type==='wisp'&&(mx||my)){const w=Math.sin(G.t*5+m.id)*.8,ox=mx;mx-=my*w;my+=ox*w;}
    const s=m.sp*slow*(!MT[m.type].ranged&&d>230?1.55:1);m.walk+=dt*(mx||my?s:0)/26;
    moveBy(m,(mx*s+sx*150+m.vx)*dt,(my*s+sy*150+m.vy)*dt,m.r);
    const k=Math.exp(-7*dt);m.vx*=k;m.vy*=k;
  }
}
function explodeBloater(m){m.dead=true;frameKills++;lastDead=m.type;G.kills+=m.extra?0:1;FX.death(m,'acid',0,0,true);FX.blast(m.x,m.y,92,'acid');SND.pop();if(Math.hypot(P.x-m.x,P.y-m.y)<92+P.r)hurt(m.dmg);}
function eliteAI(m,d,dt){
  m.eT=(m.eT||rnd(1,3))-dt;
  if(m.mods.includes('warded')){m.wT=(m.wT||0)-dt;if(m.wT<=0){m.wT=.3;query(m.x,m.y,170,o=>{if(o!==m)o.ward=.45;});}}
  if(m.mods.includes('frost')&&d<150)P.slow=.15;
  if(m.eT<=0){m.eT=rnd(2.8,4);
    if(m.mods.includes('storm')&&m.los)for(let i=0;i<3;i++)tele({k:'c',x:P.x+(i?rnd(-110,110):0),y:P.y+(i?rnd(-110,110):0),r:54,dur:.9+i*.15,dmg:m.dmg*.9,c:0x9fd0ff,sky:true});
    if(m.mods.includes('blink')&&d>130&&d<620){const a=rnd(0,TAU),p=openNear(P.x+Math.cos(a)*75,P.y+Math.sin(a)*75,m.x,m.y);FX.vanish(m);m.x=p[0];m.y=p[1];collide(m,m.r);FX.ring(m.x,m.y,50,0xd080ff);SND.dash();m.cd=.4;}}
}
const bladeEl=()=>({storm:'frost',ember:'fire',void:'void'})[prog.look]||'fire';
const bladeR=()=>88*ST.areaX*(up('cyclone',0)===2?1.6:1);
function stepSpells(dt){
  for(const p of projs){if(p.seek){const m=nearest(p.x,p.y,210,p.hit);if(m){const a=Math.atan2(p.vy,p.vx),b=Math.atan2(m.y-p.y,m.x-p.x),v=Math.hypot(p.vx,p.vy),n=a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-9*dt,9*dt);p.vx=Math.cos(n)*v;p.vy=Math.sin(n)*v;}}p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(!isOpen(p.x,p.y)){p.life=0;p.wall=true;}
    if(p.life>0)query(p.x,p.y,p.flame?20:p.wide?12:7,m=>{if(p.life<=0||p.hit.has(m))return;p.hit.add(m);hit(m,p.dmg,p.el||'bolt',p.vx*.16,p.vy*.16);if(p.cast&&p.cast.n<4){p.cast.n++;P.mana=Math.min(ST.manaCap,P.mana+(p.cast.m||2));}if(p.on)p.on(m,p);if(p.boom){explode(p.x,p.y,p.boom,p.dmg*.6,'fire',120,{skip:new Set([m]),noCrit:true});if(p.coal&&fires.length<40)fires.push({x:p.x,y:p.y,r:36*ST.areaX,t:1.6*(ST.sp.scorch?2:1),tick:.2,dmg:8});}if(!p.el)explode(p.x,p.y,40*ST.areaX,p.dmg*.4,'bolt',60,{skip:p.hit,noCrit:true});if(!p.flame&&!p.hunt)SND.pop();
      if(p.split){p.split=false;const a=Math.atan2(p.vy,p.vx),s=Math.hypot(p.vx,p.vy);for(const o of [-.5,.5])projs.push({x:p.x,y:p.y,vx:Math.cos(a+o)*s,vy:Math.sin(a+o)*s,life:.32,pierce:0,hit:new Set(p.hit),dmg:p.dmg*.75,el:p.el});}
      if(--p.pierce<0)p.life=0;});
    if(p.life<=0&&p.boom&&!p.hit.size){explode(p.x-p.vx*.012,p.y-p.vy*.012,p.boom,p.dmg*.6,'fire',120);SND.pop();}
    if(p.life<=0&&!p.pop&&!p.el){p.pop=true;explode(p.x-p.vx*.012,p.y-p.vy*.012,(p.over?78:40)*ST.areaX,p.dmg*(p.over?.8:.4),'bolt',60,{skip:p.hit,noCrit:true});}}
  projs=projs.filter(p=>p.life>0);
  const kids=[];for(const o of orbs){o.t-=dt;o.tick-=dt;if(o.guide){const dx=pend.ax-o.x,dy=pend.ay-o.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*5);o.vx=lerp(o.vx,dx/d*Math.min(230,d*3),k);o.vy=lerp(o.vy,dy/d*Math.min(230,d*3),k);}const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;if(isOpen(nx,ny)){o.x=nx;o.y=ny;}
    while(o.tick<=0){o.tick+=o.gap/ST.castX;o.a+=2.4;projs.push({x:o.x,y:o.y,vx:Math.cos(o.a)*560,vy:Math.sin(o.a)*560,life:.42*ST.areaX,pierce:1,hit:new Set(),dmg:o.dmg,el:'frost'});}
    if(o.t<=0&&ST.sp.core&&!o.kid)doNova(o.x,o.y,.9);if(o.t<=0&&ST.sp.snow&&!o.kid)for(let i=0;i<3;i++){const a=i/3*TAU+o.a;kids.push({...o,kid:true,vx:Math.cos(a)*190,vy:Math.sin(a)*190,t:1.3,tick:0,dmg:o.dmg*.6,guide:false,boom:false});}
    if(o.t<=0)explode(o.x,o.y,(o.boom?210:120)*ST.areaX,o.dmg*(o.boom?8:2.5),'frost',300,{big:true});}
  orbs=orbs.filter(o=>o.t>0).concat(kids);
  for(const w of waves){w.t+=dt;w.tick-=dt;w.d+=640*dt;const c=Math.cos(w.a),s=Math.sin(w.a),x=w.x+c*w.d,y=w.y+s*w.d;w.w+=70*dt;
    if(w.t>.85||!isOpen(x,y))w.done=true;query(x,y,w.w,m=>{if(w.hit.has(m))return;const al=(m.x-w.x)*c+(m.y-w.y)*s;if(al>w.d+26||al<w.d-60)return;w.hit.add(m);hit(m,w.dmg,'fire',c*w.kb,s*w.kb);});
    if(w.tick<=0&&!w.done){w.tick=.11;fires.push({x,y,r:w.w*.55,t:1.5*(ST.sp.scorch?2:1)*(w.hot?1.7:1),tick:.2,dmg:w.hot?20:8});}}
  waves=waves.filter(w=>!w.done);
  for(const n of novas){n.t+=dt;const k=Math.min(1,n.t/n.dur);n.r=n.max*(1-Math.pow(1-k,2.4));if(!n.end)query(n.x,n.y,n.r,(m,d)=>{if(n.hit.has(m))return;n.hit.add(m);hit(m,n.dmg,'frost',(m.x-n.x)/(d||1)*n.kb,(m.y-n.y)/(d||1)*n.kb);if(m.dead){if(n.ice&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.18,r:85*ST.areaX,t:rnd(.05,.12),el:'frost'});}else if(n.fz&&m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.3)m.frz=2.1;});if(k>=1)n.end=true;}
  novas=novas.filter(n=>n.t<n.dur);
  for(const m of meteors){m.t+=dt;if(m.t>=m.dur){m.done=true;FX.meteorHit(m.x,m.y,m.r);SND.boom(m.r/170*(m.small?.4:1));if(!m.small){G.trauma=Math.min(1,G.trauma+.42);G.hitstop=Math.max(G.hitstop,.05);}explode(m.x,m.y,m.r,m.dmg,'fire',m.small?160:480,{big:!m.small});
    if(m.main&&ST.sp.shower)for(let i=0;i<6;i++){const a=i/6*TAU+.3;projs.push({x:m.x+Math.cos(a)*30,y:m.y+Math.sin(a)*30,vx:Math.cos(a)*430,vy:Math.sin(a)*430,life:.6,pierce:0,hit:new Set(),dmg:m.dmg*.3,el:'fire',boom:58*ST.areaX});}
    if(m.main&&ST.sp.crown){const q={x:m.x,y:m.y,r:m.r*.8,d:m.dmg*.6};after(.75,()=>{explode(q.x,q.y,q.r,q.d,'fire',260,{big:true});SND.boom(.6);});}
    if(!m.small||fires.length<30)fires.push({x:m.x,y:m.y,r:m.r*.62,t:2.4*(ST.sp.scorch?2:1)*(m.mag?2:1),tick:.2,dmg:m.mag?32:12,big:true});}}
  meteors=meteors.filter(m=>!m.done);
  // blades share one slowly turning ring
  if(ST.sp.wheel&&blades.filter(b=>b.perm).length<3)blades.push({perm:true,t:1,tick:0});if(!ST.sp.wheel)blades=blades.filter(b=>!b.perm);
  G.bladeA=(G.bladeA||0)+dt*4.6*(P.buffs.haste>0?1.3:1);blades.forEach((b,i)=>{if(!b.perm&&!ST.sp.dancer)b.t-=dt;const a=G.bladeA+i/blades.length*TAU,R=bladeR()*(i%2&&blades.length>5?.62:1);b.px=b.x;b.py=b.y;b.x=P.x+Math.cos(a)*R;b.y=P.y+Math.sin(a)*R;b.a=a;b.tick-=dt;if(b.tick<=0){b.tick=.13;let any=false;const c1=up('cyclone',1);query(b.x,b.y,(up('cyclone',0)===2?34:24)*(ST.sp.moreblades?1.25:1)*ST.areaX,m=>{any=true;hit(m,SD('cyclone')*(ST.sp.hand&&prog.borrow==='cyclone'?1.4:1)*(ST.sp.dervish&&P.moving?1.6:1),b.perm?bladeEl():'fire',Math.cos(a)*50,Math.sin(a)*50);if(c1===2)P.life=Math.min(ST.maxLife,P.life+ST.maxLife*.0012);});
      if(c1===1&&(b.toss=(b.toss??rnd(0,1.2))-.13)<=0){b.toss=1.2;const m=nearest(b.x,b.y,300);if(m){const l=Math.hypot(m.x-b.x,m.y-b.y)||1;projs.push({x:b.x,y:b.y,vx:(m.x-b.x)/l*640,vy:(m.y-b.y)/l*640,life:.5,pierce:1,hit:new Set(),dmg:SD('cyclone')*2,el:'fire'});}}if(any)FX.slash(b);}});blades=blades.filter(b=>b.t>0);
  for(const w of wells){w.t+=dt*(ST.sp.wander?.6:1);if(w.t<0)continue;if(ST.sp.wander){const q=nearest(w.x,w.y,w.r*2.2,w.seen||(w.seen=new Set()));if(q){const d=Math.hypot(q.x-w.x,q.y-w.y);if(d<w.r*.35)w.seen.add(q);else{const nx=w.x+(q.x-w.x)/d*150*dt,ny=w.y+(q.y-w.y)/d*150*dt;if(isOpen(nx,ny)){w.x=nx;w.y=ny;}}}}const pull=Math.min(1,dt*4.2);query(w.x,w.y,w.r,(m,d)=>{if(m.type==='boss')return;const k=pull*(m.rar==='rare'?.5:1)*(1-.35*d/w.r);if(d>14)moveBy(m,(w.x-m.x)*k,(w.y-m.y)*k,m.r);m.awake=true;if(m.pack)m.pack.awake=true;m.vx*=.7;m.vy*=.7;if(w.weak||ST.sp.crush)m.weak=G.t+4;});if(w.t>=w.dur){w.done=true;explode(w.x,w.y,w.r*.62,w.dmg,'void',w.twice?60:420,{big:w.main});if(w.main&&ST.sp.darkstar)for(let i=0;i<8;i++){const a=i/8*TAU;projs.push({x:w.x+Math.cos(a)*20,y:w.y+Math.sin(a)*20,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:.55,pierce:9,hit:new Set(),dmg:SD('lance')*.6,el:'void',wide:1});}if(w.twice)after(.5,()=>{explode(w.x,w.y,w.r*.75,w.dmg*.7,'void',420,{big:w.main});SND.boom(.5);});if(w.main){SND.implode();G.trauma=Math.min(1,G.trauma+.3);}}}
  wells=wells.filter(w=>!w.done);
  for(const t of totems){if(t.big){stepColossus(t,dt);continue;}t.t-=dt;t.tick-=dt;if(t.tick<=0){t.tick=.5/ST.castX/(up('totem',0)===2?1.6:1)/(ST.sp.overtotem?1.4:1);const s=new Set();for(let i=0;i<3;i++){const m=nearest(t.x,t.y,330*ST.areaX,s);if(m){s.add(m);bolt(m,1+(up('totem',1)===1?2:0),t.dmg,t.x,t.y,58,ST.sp.king);if(ST.sp.icetotem&&!m.dead){m.chill=2;if(m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.22)m.frz=1.2;}}}if(s.size)SND.zap();}}
  for(const t of totems)if(t.t<=0&&!t.big&&up('totem',1)===2){explode(t.x,t.y,190*ST.areaX,t.dmg*9,'bolt',420,{big:true});SND.boom(.7);}
  totems=totems.filter(t=>t.t>0);
  const due=booms.filter(b=>(b.t-=dt)<=0);booms=booms.filter(b=>b.t>0);for(const b of due){query(b.x,b.y,b.r,m=>rawDmg(m,b.d,b.el||'fire'));FX.blast(b.x,b.y,b.r,b.el||'fire');SND.pop();}
  for(const s of stars){if(!s.t||s.t.dead)s.t=nearest(s.x,s.y,430);if(s.t){const dx=s.t.x-s.x,dy=s.t.y-s.y,d=Math.hypot(dx,dy)||1;s.vx+=dx/d*2600*dt;s.vy+=dy/d*2600*dt;}const v=Math.hypot(s.vx,s.vy);if(v>640){s.vx*=640/v;s.vy*=640/v;}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z-=680*dt;if(s.z<=0){s.done=true;explode(s.x,s.y,70*ST.areaX,30,'void',160);SND.pop();}}
  stars=stars.filter(s=>!s.done);
  for(const f of fires){f.t-=dt;f.tick-=dt;if(f.tick<=0){f.tick=.25;query(f.x,f.y,f.r,m=>hit(m,f.dmg,f.el||'fire',0,0,{noCrit:true}));}}fires=fires.filter(f=>f.t>0);
  for(const e of shots){e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt;if(!isOpen(e.x,e.y))e.life=0;else if((e.x-P.x)**2+(e.y-P.y)**2<(P.r+(e.big?9:6))**2){e.life=0;hurt(e.dmg);FX.ring(e.x,e.y,26,e.c);}}shots=shots.filter(e=>e.life>0);
  for(const t of teles){t.t+=dt;if(t.own&&(t.own.dead||t.own.frz>0)){t.done=true;continue;}if(t.t>=t.dur){t.done=true;if(!t.dmg)continue;let inside;if(t.k==='c')inside=Math.hypot(P.x-t.x,P.y-t.y)<t.r+4;else{const dx=t.x2-t.x,dy=t.y2-t.y,L=Math.hypot(dx,dy),al=((P.x-t.x)*dx+(P.y-t.y)*dy)/L;inside=al>0&&al<L&&Math.abs((P.x-t.x)*dy-(P.y-t.y)*dx)/L<t.w+4;}if(inside){hurt(t.dmg);if(t.slow)P.slow=Math.max(P.slow,t.slow);}if(!t.quiet){FX.teleHit(t);if(t.big){SND.boom(.6);G.trauma=Math.min(1,G.trauma+.35);}else SND.thud();}}}teles=teles.filter(t=>!t.done);
}
function stepLoot(dt,own=false){
  for(const L of loot){if(own&&(!L.mine||L.landed))continue;L.t+=(L.tier==='star'||L.tier==='relic')&&!L.landed?dt/Math.max(.2,G.timeScale):dt;
    if(!L.landed){const k=Math.min(1,L.t/L.dur);L.x=lerp(L.sx,L.tx,k);L.y=lerp(L.sy,L.ty,k);L.z=Math.sin(k*Math.PI)*(L.tier==='star'?210:70);if(k>=1){L.landed=true;L.z=0;L.t=0;FX.land(L);if(L.mine){if(L.tier==='star')SND.starLand();G.flash=L.tier==='star'?.5:L.tier==='relic'?.2:0;G.flashC=L.tier==='star'?[1,1,1]:[1,.5,.15];}else if(L.tier==='star'){SND.starLand();G.flash=1;G.flashC=[1,1,1];G.trauma=1;UI.star(L);}else if(L.tier==='relic'){G.flash=.3;G.flashC=[1,.5,.15];G.trauma=Math.max(G.trauma,.6);}}}
    else if(!L.mine){const d=Math.hypot(P.x-L.x,P.y-L.y);if((!L.item||junk(L.item))&&d<150){ // a filtered item lies there as shards, so it comes to you like shards
      const s=Math.min(1,dt*(3+(150-d)/12));L.x=lerp(L.x,P.x,s);L.y=lerp(L.y,P.y,s);}if(d<(L.item?28:22))pickup(L);}}
  if(loot.some(l=>l.done))loot=loot.filter(l=>!l.done);
}
