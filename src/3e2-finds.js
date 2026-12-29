// ---- a Core turns a weapon into a piece of the boss: one more built-in stat and a power, up to three on one weapon
const CORES=3,CORETOP=20,coreId=k=>'core'+k,heldBy2=it=>[...new Set(it.affixes.filter(a=>a.mk).map(a=>a.mk))],markN=it=>heldBy2(it).length;
// what a Core gives is luck: one time in five its great power, otherwise one of three plain stats. Another Core of the same boss rolls it again
const COREALT={cinder:[['dmg',22],['area',11],['fres',20]],tempest:[['spd',7],['crit',3],['sres',20]],rime:[['es',26],['mana',20],['nres',20]],brood:[['life',32],['lok',2],['xres',20]],nameless:[['crit',4],['cmul',22],['rar',15]]};
for(const k of GREAT){const A=APEX[k],C=A.core;SHARDS[coreId(k)]={n:C[0],c:A.c,w:0,s:k==='nameless'?'Nameless King':`${shortBoss(k)}'s power`,core:k,get d(){return `Puts a piece of ${shortBoss(k)} into a weapon, a legendary one too. ${CORETOP}% chance for its great power: ${C[1]}. Otherwise one plain stat: ${COREALT[k].map(a=>STATN[a[0]]).join(', ')}. Another ${C[0]} rolls it again. A weapon holds up to ${CORES} different Cores`;},
  no:it=>it.slot!=='weapon'?'Only for weapons':(it.marks||[]).includes(k)?'This weapon already has its great power':!heldBy2(it).includes(k)&&markN(it)>=CORES?`${CORES} Cores is the most a weapon can hold`:'',
  run(it,force){const top=coreId.top=force||Math.random()*100<CORETOP,again=heldBy2(it).includes(k);it.affixes=it.affixes.filter(a=>a.mk!==k);if(top)(it.marks=it.marks||[]).push(k);const [id,v]=top?[C[2],C[3]]:pick(COREALT[k]),f=AFFBY[id].cap?1:1+.1*(PW(it.ilvl||1)-1),lo=Math.max(1,Math.round(v*f*.8)),hi=Math.max(lo,Math.round(v*f*1.2)),n=ri(lo,hi);let i=0;while(it.affixes[i]&&it.affixes[i].imp)i++;it.affixes.splice(i,0,{id,v:n,lo,hi,imp:true,mk:k});
    return top?`The great power of ${shortBoss(k)}: ${C[1]}`:`${again?'Rolled again':'Only a plain stat'}: ${fmtAff(id,dblH(it)?n*2:n)}. Another ${C[0]} rolls it again`;}};}
// ---- two finds that come from anywhere, and almost never
SHARDS.ruin={n:'Damned Orb',c:'#e02a3a',w:0,s:'Corrupt',any:1,d:'Changes an item in a way nobody can foresee, and then nothing can change it again. Works on legendaries too. '+FROM.ruin,no:()=>'',
  run(it){return ruin(it);}};
SHARDS.twin={n:'Twinning Orb',c:'#e8f4ff',w:0,s:'Copy an item',any:1,d:'Makes an exact copy of an item. The copy can never be changed. The rarest find there is. '+FROM.twin,no:it=>it.copy?'A copy cannot be copied':inv.bag.length>=BAG?'Make room in your bag first':'',
  run(it){const c=JSON.parse(JSON.stringify(it));c.id=uid++;c.copy=true;c.corrupted=true;delete c.keep;for(const a of c.affixes)delete a.lock;inv.bag.push(c);G.newBag++;return `There are two of ${it.name} now`;}};
// the lock never comes off: one stat of a weapon that no shard, no bench and no altar can roll again. It can still be raised
SHARDS.eternal={n:'Shackled Orb',c:'#5dfac8',w:0,s:'Lock a stat for good',d:'Locks one random stat on a weapon for good. Nothing can ever reroll or remove it, but it can still be raised. A weapon holds one lock. '+FROM.eternal,no:it=>it.slot!=='weapon'?'Only for weapons':!isRM(it)?'Only for magic and rare items':it.affixes.some(a=>a.fix)?'This weapon already has a locked stat':it.affixes.some(real)?'':'There is no stat to lock',
  run(it){const a=pick(it.affixes.filter(real));a.fix=true;delete a.lock;return `${say(a,it)} is locked for good`;}};
const DEEPONLY=['twin','eternal'];
const RUIN=[['none',24],['gift',26],['wild',24],['new',20],['two',6]];
function ruin(it,force){const o=force||wpick(RUIN);it.corrupted=true;delete it.keep;for(const a of it.affixes)delete a.lock;
  if(o==='gift'){const a=giftOf(it);return `It gained ${affT(it,a)}`;}
  if(o==='two'){const a=giftOf(it),b=giftOf(it);return `Twice blessed: ${affT(it,a)} and ${affT(it,b)}`;}
  if(o==='wild'){let up=0;for(const a of it.affixes)if(a.id!=='xproj'&&!a.fix){const k=rnd(.7,1.4);a.v=Math.max(1,Math.round(a.v*k));a.lo=Math.min(a.lo??a.v,a.v);a.hi=Math.max(a.hi??a.v,a.v);up+=k>1.05?1:0;}return `Every number went wild. ${up} of ${it.affixes.length} grew`;}
  if(o==='new'){const was=it.name;if(fixedIt(it)){it.rarity='rare';delete it.special;delete it.desc;delete it.rel;it.affixes=it.affixes.filter(a=>a.imp);}else if(it.rarity!=='rare')it.rarity='rare';it.affixes=it.affixes.filter(a=>a.imp||a.fix||a.dw);while(modCount(it)<6&&addOne(it));it.name=rareName();return `${was} became something else: ${it.name}`;}
  return 'Nothing happened, but nothing can change it now';}
SHARDS.crown.d='Turns a common or magic item into a rare one. It keeps its stats and gets more';SHARDS.crown.s='Make it rare';SHARDS.crown.no=it=>it.rarity==='magic'||it.rarity==='common'?'':'Only for common and magic items';
inv.shards=noShards();
// ---- a flawless base: found deep enough to hold the best tier there is, and what it was made with is half again as strong
const FINEP=.05,isFine=it=>!!it.fine&&!fixedIt(it);
function maybeFine(it){if(bestT(it.ilvl||1)>1||Math.random()>=FINEP)return;const l=it.affixes.filter(a=>a.imp&&a.id!=='xproj'&&a.id!=='wdmg');if(!l.length)return;it.fine=true;{const w=it.affixes.find(a=>a.id==='wdmg');if(w){[w.lo,w.hi]=wpnRange(it);w.v=w.hi;}}for(const a of l){a.v=Math.round(a.hi*1.5);a.lo=Math.round(a.lo*1.5);a.hi=Math.round(a.hi*1.5);}if(it.rarity!=='rare')it.name='Flawless '+it.name;}
