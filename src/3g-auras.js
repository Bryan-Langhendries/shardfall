// ============================================================ auras: switched on once, they stay on and hold back a part of your mana until you switch them off
const AURALV=10,NEARR=230;
const AURAS={
  fury:   {n:'Fury',      c:'#ff7a5a',use:30,d:'You deal 15% more damage'},
  haste:  {n:'Haste',     c:'#ffd860',use:30,d:'+12% Cast Speed, +8% Movement Speed'},
  stone:  {n:'Stone Skin',c:'#c0b8a8',use:30,d:'You take 12% less damage'},
  renew:  {n:'Renewal',   c:'#7fe08a',use:25,d:'Heals 1.5% of your Life every second'},
  chill:  {n:'Chill',     c:'#8fe4ff',use:25,d:'Slows every enemy near you'},
  scorch: {n:'Scorch',    c:'#ff9a3a',use:30,d:'Burns every enemy near you'},
  fortune:{n:'Fortune',   c:'#e8c878',use:40,d:'+25% Item Rarity, +12% Item Quantity'},
};
const auraOn=k=>prog.auras.includes(k)&&prog.level>=AURALV;
const heldPct=()=>prog.level<AURALV?0:prog.auras.reduce((n,k)=>n+AURAS[k].use,0);
function auraStats(s){if(auraOn('haste')){s.cast+=12;s.move+=8;}if(auraOn('fortune')){s.rar+=25;s.quant+=12;}}
// the mana that is held back. With a Relic that pays with Life, the auras hold back Life instead
function auraHold(s){s.held=heldPct()/100;if(s.sp.blood){s.maxLife*=1-s.held;s.manaCap=s.maxMana;}else{s.manaCap=s.maxMana*(1-s.held);s.manaReg*=1-s.held*.4;}s.less=auraOn('stone')?.88:1;}
const dearest=()=>Object.values(prog.skills).filter(Boolean).sort((a,b)=>SKILLS[b].mana-SKILLS[a].mana)[0];
// why an aura cannot be switched on right now, in one line. Empty when it can
function auraWhy(k){if(prog.level<AURALV)return `From level ${AURALV}`;if(auraOn(k))return '';const h=heldPct()+AURAS[k].use;if(h>90)return 'Not enough left';const big=dearest();return !ST.sp.blood&&big&&ST.maxMana*(1-h/100)<SKILLS[big].mana+1?`Too little mana left for ${SKILLS[big].n}`:'';}
function flipAura(k){if(!AURAS[k])return false;if(auraOn(k))prog.auras=prog.auras.filter(x=>x!==k);else{if(auraWhy(k)){SND.deny();return false;}prog.auras.push(k);}refresh();SND.keystone();return true;}
// other gear can leave too little mana for your biggest spell: the aura switched on last goes off, and the game says so
function trimAuras(){while(prog.auras.length&&prog.level>=AURALV&&!ST.sp.blood){const big=dearest();if(!big||ST.manaCap>=SKILLS[big].mana)return;const k=prog.auras.pop();ST=calcStats();UI.auraOff(AURAS[k].n,SKILLS[big].n);}}
let auraT=0;
function stepAuras(dt){if(!prog.auras.length||prog.level<AURALV||G.mode!=='level')return;if(auraOn('renew'))healP(.015*dt);
  auraT-=dt;if(auraT>0)return;auraT=.4;const cold=auraOn('chill'),hot=auraOn('scorch');if(!cold&&!hot)return;const l=[];query(P.x,P.y,NEARR,m=>l.push(m));
  const b=BU().k[0],d=PD(b)*ST.mult[SKILLS[b].el]*.3;for(const m of l){if(cold)m.chill=Math.max(m.chill,.7);if(hot)rawDmg(m,d,'fire');}}
