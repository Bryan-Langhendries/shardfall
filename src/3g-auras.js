// ============================================================ auras: switched on once, they stay on and hold back a part of your mana until you switch them off
const AURALV=10,NEARR=230;
// d gets the strength p: 1 when it is held in the aura page, more when it stands on a button and is raised there
const N1=x=>+x.toFixed(1);
const AURAS={
  fury:   {n:'Fury',      c:'#ff7a5a',use:30,d:p=>`You deal ${N1(15*p)}% more damage`},
  haste:  {n:'Haste',     c:'#ffd860',use:30,d:p=>`+${N1(12*p)}% Attack and Cast Speed, +${N1(8*p)}% Movement Speed`},
  stone:  {n:'Stone Skin',c:'#c0b8a8',use:30,d:p=>`You take ${N1(Math.min(45,12*p))}% less damage`},
  ward:   {n:'Ward',      c:'#9fd0ff',use:30,d:p=>`+${N1(20*p)}% to all Resistances`},
  renew:  {n:'Renewal',   c:'#7fe08a',use:25,d:p=>`Heals ${N1(1.5*p)}% of your Life every second`},
  chill:  {n:'Chill',     c:'#8fe4ff',use:25,far:230,d:p=>`Slows every enemy near you${p>1?` in ${Math.round((p-1)*50)}% more space`:''}`},
  scorch: {n:'Scorch',    c:'#ff9a3a',use:30,far:290,d:p=>`Burns every enemy near you${more1(p)}`},
  fortune:{n:'Fortune',   c:'#e8c878',use:40,d:p=>`+${N1(25*p)}% Item Rarity, +${N1(12*p)}% Item Quantity`},
  // three for each hero alone
  static: {n:'Static',      cls:'storm',c:'#7fd4ff',use:35,d:p=>`Lightning strikes 2 enemies near you, again and again${more1(p)}`},
  clear:  {n:'Clear Mind',  cls:'storm',c:'#6f9cff',use:20,d:p=>`Your mana comes back ${N1(60*p)}% faster`},
  iceskin:{n:'Ice Shell',   cls:'storm',c:'#c4f0ff',use:30,d:p=>`+${shellOf(p)} Energy Shield`},
  heat:   {n:'Heatwave',    cls:'ember',c:'#ffb050',use:30,d:p=>`+${N1(22*p)}% Area of Effect`},
  pyre:   {n:'Funeral Pyre',cls:'ember',c:'#ff6a2a',use:35,d:p=>`Enemies you kill have a ${N1(Math.min(60,22*p))}% chance to explode`},
  rage:   {n:'Burning Rage',cls:'ember',c:'#ff4a4a',use:30,d:p=>`${N1(3*p)}% more damage for each enemy near you, up to 10`},
  iron:   {n:'Iron Will',   cls:'void', c:'#d0b0ff',use:30,d:p=>`+${N1(18*p)}% Life`},
  thirst: {n:'Blood Thirst',cls:'void', c:'#ff5070',use:30,d:p=>`Every kill heals ${N1(.8*p)}% of your Life`},
  pull:   {n:'Gravity',     cls:'void', c:'#b070ff',use:25,far:300,d:p=>`Drags enemies near you closer${more1(p)}`},
  toxic:  {n:'Toxic Air',   cls:'rogue',c:'#9be04a',use:30,far:230,d:p=>`Poisons every enemy near you${more1(p)}`},
  slip:   {n:'Slippery',    cls:'rogue',c:'#7ff0d0',use:30,d:p=>`${N1(Math.min(40,12*p))}% chance to dodge a hit completely`},
  cut:    {n:'Cut Throat',  cls:'rogue',c:'#ff6a6a',use:30,d:p=>`${N1(35*p)}% more damage to enemies below 30% Life`},
  radiant:{n:'Radiance',    cls:'sun',  c:'#ffe08a',use:35,d:p=>`Light bursts on 2 enemies near you, again and again${more1(p)}`},
  shelter:{n:'Shelter',     cls:'sun',  c:'#fff0c0',use:30,d:p=>`+${shellOf(p)} Energy Shield`},
  scent:  {n:'Blood Scent', cls:'war',  c:'#ff6a5a',use:30,d:p=>`Bleeding enemies take ${N1(14*p)}% more damage`},
  spite:  {n:'Spite',       cls:'war',  c:'#ffb070',use:25,d:p=>`What hits you is hit back, together with everything near you${more1(p)}`},
  bastion:{n:'Bastion',     cls:'war',  c:'#c8d4e4',use:35,d:p=>`${N1(Math.min(40,12*p))}% chance to block a hit completely`},
  grim:   {n:'Grim Command',cls:'necro',c:'#9fe6b4',use:30,d:p=>`Your minions deal ${N1(20*p)}% more damage`},
  bonearm:{n:'Bone Armor',  cls:'necro',c:'#e0d8b8',use:30,d:p=>`You take ${N1(2*p)}% less damage for each of your minions, up to 35%`},
  harvest:{n:'Soul Harvest',cls:'necro',c:'#5fd0a8',use:25,d:p=>`Every kill heals you and your minions a little and gives ${N1(.8*p)} mana`},
  judge:  {n:'Judgement',   cls:'sun',  c:'#ffc04a',use:30,far:230,d:p=>`Enemies near you take ${N1(15*p)}% more damage`},
};
const more1=p=>p>1?`, ${Math.round((p-1)*100)}% stronger`:'',shellOf=p=>Math.round((30+3*prog.level)*p);
// ---- an aura can also stand on a button, like any other skill. There it holds back no mana, can be raised, and a press makes it stronger for a moment
const SURGE=5,AID=k=>'a_'+k,auraOk=k=>!!AURAS[k]&&(!AURAS[k].cls||AURAS[k].cls===prog.look||prog.look==='hunt'&&HUNTAURA.includes(k)),auraOf1=id=>id&&SKILLS[id]?SKILLS[id].aura:undefined;
const barAuras=()=>prog.level>=AURALV?Object.values(prog.skills).map(auraOf1).filter(k=>k&&auraOk(k)):[];
const auraUp=(k,n=prog.ranks[AID(k)]||0)=>1+.05*n,surging=k=>!!(P&&P.srg&&P.srg[k]>G.t);
const AP=k=>(barAuras().includes(k)?auraUp(k)*(surging(k)?1.6:1):1)*(hasTal('aura.n')?1.25:1)*(hasTal('aura.K')?1.5:1)*(onPath('high')?1.2:1);
for(const k in AURAS){const A=AURAS[k];SKILLS[AID(k)]={n:A.n,aura:k,get cls(){return A.cls||prog.look;},get el(){return BU().el;},get d(){return A.d(auraUp(k))+'.';},tags:[],mana:0,cd:15,dmg:0};
  DO[AID(k)]=()=>{(P.srg=P.srg||{})[k]=G.t+SURGE;refresh();after(SURGE+.02,()=>refresh());FX.ring(P.x,P.y,120,parseInt(A.c.slice(1),16));FX.ring(P.x,P.y,70,parseInt(A.c.slice(1),16));SND.swap(1);};}
// the Rogue has no auras that hold back mana, but two pairs, one of them always on. The third button swaps them
const PAIRLV=7,PAIRS=[{n:'Attack',c:'#ff7a5a',k:['fury','haste']},{n:'Defend',c:'#8fd8ff',k:['stone','renew'],t:['You take 22% less damage','Heals 2.5% of your Life every second']}];
const hasPair=()=>prog.look==='rogue',heldAuras=()=>hasPair()?prog.level>=PAIRLV?hasTal('aura.L')?PAIRS.flatMap(p=>p.k):PAIRS[prog.pair].k:[]:prog.level>=AURALV?prog.auras:[],liveAuras=()=>[...new Set([...heldAuras(),...barAuras()])],inPair=k=>hasPair()&&heldAuras().includes(k);
function swapPair(i=1-prog.pair){if(!hasPair()||prog.level<PAIRLV||i===prog.pair||P&&P.cd.e>0)return false;prog.pair=i;refresh();if(P){P.cd.e=.8;(P.cdMax=P.cdMax||{}).e=.8;}
  if(P&&G.mode==='level'){FX.ring(P.x,P.y,95,parseInt(PAIRS[i].c.slice(1),16));if(ST.sp.vanish&&!(P.vanT>G.t)){P.vanT=G.t+8;P.ifr=Math.max(P.ifr,1.5);FX.smokeBomb(P.x,P.y,120);SND.smoke();}}SND.swap(i);return true;}
const auraOn=k=>liveAuras().includes(k);
const holdNow=k=>{if(!hasTal('aura.L')||!prog.auras.includes(k))return holdOf(k);return freeAura()===k?0:holdOf(k);};
// the Priest has room for seven auras and pays for each with mana or with Life. The others have four. War Banner: one more, and the dearest is free
const PAYS=()=>prog.look==='sun'&&!ST.sp.blood,byLife=k=>PAYS()&&!!(prog.alife||{})[k],freeAura=(l=prog.auras)=>hasTal('aura.L')?[...l].sort((a,b)=>holdOf(b)-holdOf(a))[0]:null
;const auraMax=()=>(prog.look==='sun'?7:4)+(hasTal('aura.L')?1:0)+(onPath('high',2)?1:0),auraSum=(l,life=false)=>{const f=freeAura(l);return l.reduce((n,k)=>n+(k===f||byLife(k)!==life?0:holdOf(k)),0);},heldPct=()=>hasPair()||prog.level<AURALV?0:auraSum(prog.auras),lifePct=()=>hasPair()||prog.level<AURALV||!PAYS()?0:auraSum(prog.auras,true),LIFEMOST=70,holdOf=k=>Math.round(AURAS[k].use*(hasTal('aura.s')?.85:1)*(hasTal('aura.m')?.75:1)*(prog.look==='sun'?.8:1)*(onPath('high',1)?.75:1));
function auraStats(s){const on=k=>auraOn(k)?AP(k):0,w=on('ward'),h=on('haste'),f=on('fortune');s.ares+=20*w;s.cast+=12*h;s.move+=8*h;s.rar+=25*f;s.quant+=12*f;
  s.mreg+=60*on('clear');s.area+=22*on('heat');s.lifeP=(s.lifeP||0)+18*on('iron');for(const k of ['iceskin','shelter'])if(on(k))s.es+=shellOf(on(k));}
// the mana that is held back. With a Relic that pays with Life, the auras hold back Life instead
function auraHold(s){s.held=heldPct()/100;if(s.sp.blood){s.maxLife*=1-s.held;s.manaCap=s.maxMana;}else{s.manaCap=s.maxMana*(1-s.held);s.manaReg*=1-s.held*.4;const hl=s.heldL=prog.look==='sun'?lifePct()/100:0;if(hl){if(s.ci)s.maxEs*=1-hl;else s.maxLife*=1-hl;}}s.less=auraOn('stone')?1-Math.min(.45,(inPair('stone')?.22:.12)*AP('stone')):1;s.less*=natureTake(s);}
const dearest=()=>Object.values(prog.skills).filter(Boolean).sort((a,b)=>manaOf(b)-manaOf(a))[0];
// why an aura cannot be switched on right now, in one line. Empty when it can
function auraWhy(k){if(hasPair())return 'Not for a Rogue';if(prog.level<AURALV)return `From level ${AURALV}`;if(barAuras().includes(k))return `Already on ${keyOf(Object.keys(prog.skills).find(s=>prog.skills[s]===AID(k)))}`;if(auraOn(k))return '';if(prog.auras.length>=auraMax())return `${['Four','Five','Six','Seven','Eight','Nine'][auraMax()-4]} at once is the most`;if(PAYS()&&payFor(k))return '';const h=auraSum([...prog.auras,k]);if(h>90||PAYS())return 'Not enough left';const big=dearest();return !ST.sp.blood&&big&&ST.maxMana*(1-h/100)<manaOf(big)+1?`Too little mana left for ${SKILLS[big].n}`:'';}
// takes the last aura off the side that is overfull
function dropOver(){const life=lifePct()>LIFEMOST&&heldPct()<=90,k=[...prog.auras].reverse().find(a=>byLife(a)===life&&holdNow(a))||prog.auras[prog.auras.length-1];prog.auras=prog.auras.filter(a=>a!==k);}
// a Priest pays with mana as long as there is enough for her dearest spell, and after that with Life
function payFor(k){const l=[...prog.auras,k],old=prog.alife||{},big=dearest();for(const life of [false,true]){prog.alife={...old,[k]:life};const m=auraSum(l),b=auraSum(l,true);prog.alife=old;if(m<=90&&b<=LIFEMOST&&(life||!big||ST.maxMana*(1-m/100)>=manaOf(big)+1))return life?'life':'mana';}return '';}
function swapPay(k){if(!PAYS()||!prog.auras.includes(k))return false;const old=prog.alife||{},big=dearest();prog.alife={...old,[k]:!old[k]};if(heldPct()>90||lifePct()>LIFEMOST||big&&!prog.alife[k]&&ST.maxMana*(1-heldPct()/100)<manaOf(big)+1){prog.alife=old;SND.deny();toast(prog.alife[k]?'Not enough mana left for that one':'Not enough Life left for that one',2500);return false;}refresh();SND.keystone();return true;}
function flipAura(k){if(!auraOk(k)||barAuras().includes(k))return false;if(auraOn(k))prog.auras=prog.auras.filter(x=>x!==k);else{if(auraWhy(k)){SND.deny();return false;}if(PAYS())(prog.alife=prog.alife||{})[k]=payFor(k)==='life';prog.auras.push(k);}refresh();SND.keystone();return true;}
// other gear can leave too little mana for your biggest spell: the aura switched on last goes off, and the game says so
function trimAuras(){if(hasPair())return;while(prog.auras.length>auraMax()||prog.auras.length&&(heldPct()>90||lifePct()>LIFEMOST)){dropOver();ST=calcStats();}while(prog.auras.length&&prog.level>=AURALV&&!ST.sp.blood){const big=dearest();if(!big||ST.manaCap>=manaOf(big))return;const k=[...prog.auras].reverse().find(a=>!byLife(a)&&holdNow(a));if(!k)return;prog.auras=prog.auras.filter(a=>a!==k);ST=calcStats();UI.auraOff(AURAS[k].n,SKILLS[big].n);}}
let auraT=0,boltT=0;const SCORCH=65; // one tick, 5 every 2 seconds. The same for every build, so it never hangs on how fast your left click is
function stepAuras(dt){if(!liveAuras().length||G.mode!=='level')return;if(auraOn('renew'))healP((inPair('renew')?.025:.015)*AP('renew')*dt);if(auraOn('pull')){const f=300*(1+(AP('pull')-1)*.5);query(P.x,P.y,f,(m,d)=>{if(m.type==='boss'||m.dummy||d<70)return;const v=70*AP('pull')*dt/d;moveBy(m,(P.x-m.x)*v,(P.y-m.y)*v,m.r);});}
  if((boltT-=dt)<=0){boltT=.8;for(const k of ['static','radiant'])if(auraOn(k)){const S=new Set(),D=SCORCH*3*AP(k)*main1();for(let i=0;i<2;i++){const m=nearest(P.x,P.y,360,S);if(!m)break;S.add(m);if(k==='static'){FX.bolt(P.x,P.y,46,m.x,m.y,16*m.scale);rawDmg(m,D,pEl('bolt'));}else{FX.ring(m.x,m.y,80,0xffe08a);const l=[];query(m.x,m.y,80,q=>l.push(q));for(const q of l)rawDmg(q,D*.75,pEl('light'));}}if(S.size&&k==='static')SND.zap();}}
  auraT-=dt;if(auraT>0)return;auraT=.4;const on=k=>auraOn(k)?AP(k):0,cold=on('chill'),hot=on('scorch'),tox=on('toxic'),jud=on('judge');P.rageN=0;if(on('rage'))query(P.x,P.y,280,()=>P.rageN++);if(!cold&&!hot&&!tox&&!jud)return;
  const l=[];query(P.x,P.y,340,(m,d)=>l.push([m,d]));const d=SCORCH*main1();for(const [m,r0] of l){const r=r0-m.r;if(cold&&r<NEARR*(1+(cold-1)*.5))m.chill=Math.max(m.chill,.7);if(jud&&r<NEARR)m.juT=G.t+.6;if(tox&&r<NEARR){m.psnD=Math.max(m.psnT>0?m.psnD:0,d*2.2*tox);m.psnT=Math.max(m.psnT||0,2);m.psnN=Math.max(m.psnN||0,1);}if(hot&&r<290)rawDmg(m,d*hot,'fire');}}
const main1=()=>{const b=BU().k[0];return rankX(b)*ST.mult[SKILLS[b].el];};
// damage and kills. auraMore sits with the other multipliers in hit()
function auraMore(m){let k=ascMore(m);if(m.juT>G.t)k*=1+.15*AP('judge');if(auraOn('rage'))k*=1+.03*AP('rage')*Math.min(10,P.rageN||0);if(m.hp<m.maxhp*.3&&auraOn('cut'))k*=1+.35*AP('cut');return k;}
function auraKill(m){ascKill(m);if(auraOn('thirst'))healP(.008*AP('thirst'));if(auraOn('pyre')&&!m.pyred&&Math.random()<Math.min(.6,.22*AP('pyre'))){const x=m.x,y=m.y;after(.06,()=>explode(x,y,105*ST.areaX,SCORCH*1.6*rankX(BU().k[0]),'fire',120,{quiet:true,noCrit:true}));}}
// ---- how far a skill can be raised hangs on your own level: 2 at the start, one more every 3 levels, 20 at level 54
const rankCap=(lv=prog.level)=>Math.min(RANKMAX,2+Math.floor(lv/3)),capAt=n=>Math.max(1,(n-2)*3);
function trimRanks(){let back=0;const c=rankCap();for(const id in prog.ranks)while(prog.ranks[id]>c)back+=rankCost(--prog.ranks[id]);inv.glimmer+=back;return back;}
