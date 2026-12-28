// ============================================================ finds made for other heroes. What falls on the ground does not know who you are, so a legendary can be meant for somebody else. Weapons are for everybody, whatever hero they were made for
const OTHERLEG=.5;
const heroN=c=>`${/^[AEIOU]/.test(CLASSES[c].n)?'an':'a'} ${CLASSES[c].n}`,notMine=it=>`Only ${heroN(it.own)} can wear this`;
// makes something exactly as if you were that hero
function asHero(c,f){const o=[prog.look,prog.build,prog.skills,huntSlot,relicHint],b=buildsOf(c)[ri(0,buildsOf(c).length-1)];prog.look=c;prog.build=b.id;prog.skills={l:b.k[0],r:b.k[1],e:b.k[2],f:b.k[3]};relicHint=null;try{return f();}finally{[prog.look,prog.build,prog.skills,huntSlot,relicHint]=o;}}
function groundItem(tier){
  if(tier==='star'||relicForce||huntSlot||dropBx.k)return makeItem(tier);
  const c=pick(Object.keys(CLASSES).filter(k=>k!==prog.look));
  if(tier==='relic'&&Math.random()<OTHERLEG){const l=RELICS.filter(r=>r.cls===c&&!r.apex&&hereToo(r)&&relFits(r,ILVL()));if(l.length)return asHero(c,()=>{relicForce=pick(l);try{const it=makeItem('relic');it.own=c;return it;}finally{relicForce=null;}});}
  return makeItem(tier);}
