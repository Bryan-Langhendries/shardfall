// ============================================================ finds made for other heroes. What falls on the ground does not know who you are, so a legendary or a weapon can be meant for somebody else. What you buy, gamble for or earn from a bounty is always yours
const OTHERLEG=.5,OTHERWEP=.35;
const heroN=c=>`${/^[AEIOU]/.test(CLASSES[c].n)?'an':'a'} ${CLASSES[c].n}`,notMine=it=>`Only ${heroN(it.own)} can wear this`;
// makes something exactly as if you were that hero
function asHero(c,f){const o=[prog.look,prog.build,prog.skills,huntSlot,relicHint],b=buildsOf(c)[ri(0,buildsOf(c).length-1)];prog.look=c;prog.build=b.id;prog.skills={l:b.k[0],r:b.k[1],e:b.k[2],f:b.k[3]};relicHint=null;try{return f();}finally{[prog.look,prog.build,prog.skills,huntSlot,relicHint]=o;}}
function groundItem(tier){
  if(tier==='star'||relicForce||huntSlot||dropBx.k)return makeItem(tier);
  const me=prog.look,c=pick(Object.keys(CLASSES).filter(k=>k!==me));
  if(tier==='relic'&&Math.random()<OTHERLEG){const l=RELICS.filter(r=>r.cls===c&&!r.apex&&hereToo(r)&&relFits(r,ILVL()));if(l.length)return asHero(c,()=>{relicForce=pick(l);try{const it=makeItem('relic');it.own=c;return it;}finally{relicForce=null;}});}
  const it=makeItem(tier);if(tier==='relic'||it.slot!=='weapon'||Math.random()>=OTHERWEP)return it;
  return asHero(c,()=>{huntSlot='weapon';const w=makeItem(tier);if(!(WANDS.includes(w.base)&&WANDERS.includes(me)))w.own=c;return w;});}
