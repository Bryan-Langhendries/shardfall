// ============================================================ auras: switched on once, they stay on and hold back a part of your mana until you switch them off
const AURALV=10,NEARR=230;
const AURAS={
  fury:   {n:'Fury',      c:'#ff7a5a',use:30,d:'You deal 15% more damage'},
  haste:  {n:'Haste',     c:'#ffd860',use:30,d:'+12% Cast Speed, +8% Movement Speed'},
  stone:  {n:'Stone Skin',c:'#c0b8a8',use:30,d:'You take 12% less damage'},
  ward:   {n:'Ward',      c:'#9fd0ff',use:30,d:'+20% to all Resistances'},
  renew:  {n:'Renewal',   c:'#7fe08a',use:25,d:'Heals 1.5% of your Life every second'},
  chill:  {n:'Chill',     c:'#8fe4ff',use:25,d:'Slows every enemy near you'},
  scorch: {n:'Scorch',    c:'#ff9a3a',use:30,d:'Burns every enemy near you'},
  fortune:{n:'Fortune',   c:'#e8c878',use:40,d:'+25% Item Rarity, +12% Item Quantity'},
};
// the Rogue has no auras that hold back mana, but two pairs, one of them always on. The third button swaps them
const PAIRLV=7,PAIRS=[{n:'Attack',c:'#ff7a5a',k:['fury','haste']},{n:'Defend',c:'#8fd8ff',k:['stone','renew'],t:['You take 22% less damage','Heals 2.5% of your Life every second']}];
const hasPair=()=>prog.look==='rogue',liveAuras=()=>hasPair()?prog.level>=PAIRLV?PAIRS[prog.pair].k:[]:prog.level>=AURALV?prog.auras:[];
function swapPair(i=1-prog.pair){if(!hasPair()||prog.level<PAIRLV||i===prog.pair||P&&P.cd.e>0)return false;prog.pair=i;refresh();if(P){P.cd.e=.8;(P.cdMax=P.cdMax||{}).e=.8;}
  if(P&&G.mode==='level'){FX.ring(P.x,P.y,95,parseInt(PAIRS[i].c.slice(1),16));if(ST.sp.vanish&&!(P.vanT>G.t)){P.vanT=G.t+8;P.ifr=Math.max(P.ifr,1.5);FX.smokeBomb(P.x,P.y,120);SND.smoke();}}SND.swap(i);return true;}
const auraOn=k=>liveAuras().includes(k);
const heldPct=()=>hasPair()||prog.level<AURALV?0:prog.auras.reduce((n,k)=>n+AURAS[k].use,0);
function auraStats(s){if(auraOn('ward'))s.ares+=20;if(auraOn('haste')){s.cast+=12;s.move+=8;}if(auraOn('fortune')){s.rar+=25;s.quant+=12;}}
// the mana that is held back. With a Relic that pays with Life, the auras hold back Life instead
function auraHold(s){s.held=heldPct()/100;if(s.sp.blood){s.maxLife*=1-s.held;s.manaCap=s.maxMana;}else{s.manaCap=s.maxMana*(1-s.held);s.manaReg*=1-s.held*.4;}s.less=auraOn('stone')?hasPair()?.78:.88:1;}
const dearest=()=>Object.values(prog.skills).filter(Boolean).sort((a,b)=>manaOf(b)-manaOf(a))[0];
// why an aura cannot be switched on right now, in one line. Empty when it can
function auraWhy(k){if(hasPair())return 'Not for a Rogue';if(prog.level<AURALV)return `From level ${AURALV}`;if(auraOn(k))return '';const h=heldPct()+AURAS[k].use;if(h>90)return 'Not enough left';const big=dearest();return !ST.sp.blood&&big&&ST.maxMana*(1-h/100)<manaOf(big)+1?`Too little mana left for ${SKILLS[big].n}`:'';}
function flipAura(k){if(!AURAS[k])return false;if(auraOn(k))prog.auras=prog.auras.filter(x=>x!==k);else{if(auraWhy(k)){SND.deny();return false;}prog.auras.push(k);}refresh();SND.keystone();return true;}
// other gear can leave too little mana for your biggest spell: the aura switched on last goes off, and the game says so
function trimAuras(){if(hasPair())return;while(prog.auras.length&&prog.level>=AURALV&&!ST.sp.blood){const big=dearest();if(!big||ST.manaCap>=manaOf(big))return;const k=prog.auras.pop();ST=calcStats();UI.auraOff(AURAS[k].n,SKILLS[big].n);}}
let auraT=0;const SCORCH=65; // one tick, 5 every 2 seconds. The same for every build, so it never hangs on how fast your left click is
function stepAuras(dt){if(!liveAuras().length||G.mode!=='level')return;if(auraOn('renew'))healP((hasPair()?.025:.015)*dt);
  auraT-=dt;if(auraT>0)return;auraT=.4;const cold=auraOn('chill'),hot=auraOn('scorch');if(!cold&&!hot)return;const l=[];query(P.x,P.y,hot?290:NEARR,m=>l.push(m));
  const b=BU().k[0],d=SCORCH*rankX(b)*ST.mult[SKILLS[b].el];for(const m of l){if(cold&&(m.x-P.x)**2+(m.y-P.y)**2<(NEARR+m.r)**2)m.chill=Math.max(m.chill,.7);if(hot)rawDmg(m,d,'fire');}}
