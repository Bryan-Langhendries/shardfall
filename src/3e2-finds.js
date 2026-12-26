// ---- a Core turns a weapon into a piece of the boss: one more built-in stat and a power, up to three on one weapon
const CORES=3,coreId=k=>'core'+k,markN=it=>(it.marks||[]).length;
for(const k in APEX){const A=APEX[k],C=A.core;SHARDS[coreId(k)]={n:C[0],c:A.c,w:0,s:'Boss power',core:k,d:`Turns a weapon into a piece of ${A.n}. ${C[1]}. A weapon can hold up to ${CORES} different Cores, a legendary one too`,
  no:it=>it.slot!=='weapon'?'Only for weapons':(it.marks||[]).includes(k)?'This weapon already holds it':markN(it)>=CORES?`${CORES} Cores is the most a weapon can hold`:'',
  run(it){(it.marks=it.marks||[]).push(k);const [,,id,v]=C,f=AFFBY[id].cap?1:1+.1*(PW(it.ilvl||1)-1),n=ri(Math.round(v*f*.8),Math.round(v*f*1.2));let i=0;while(it.affixes[i]&&it.affixes[i].imp)i++;it.affixes.splice(i,0,{id,v:n,lo:Math.round(v*f*.8),hi:Math.round(v*f*1.2),imp:true,mk:k});return `${it.name} is now a piece of ${A.n}`;}};}
// ---- two finds that come from anywhere, and almost never
SHARDS.ruin={n:'Ruin Shard',c:'#c01830',w:4,s:'Corrupt',any:1,d:'Changes an item in a way nobody can foresee, and then nothing can change it again. Works on legendaries too',no:()=>'',
  run(it){return ruin(it);}};
SHARDS.twin={n:'Twin Glass',c:'#e8f4ff',w:.03,s:'Copy an item',any:1,d:'Makes an exact copy of an item. The copy can never be changed',no:it=>it.copy?'A copy cannot be copied':inv.bag.length>=BAG?'Make room in your bag first':'',
  run(it){const c=JSON.parse(JSON.stringify(it));c.id=uid++;c.copy=true;c.corrupted=true;delete c.keep;for(const a of c.affixes)delete a.lock;inv.bag.push(c);G.newBag++;return `There are two of ${it.name} now`;}};
const RUIN=[['none',24],['gift',26],['wild',24],['new',20],['two',6]];
function ruin(it,force){const o=force||wpick(RUIN);it.corrupted=true;delete it.keep;for(const a of it.affixes)delete a.lock;
  if(o==='gift'){const a=giftOf(it);return `It gained ${fmtAff(a.id,a.v)}`;}
  if(o==='two'){const a=giftOf(it),b=giftOf(it);return `Twice blessed: ${fmtAff(a.id,a.v)} and ${fmtAff(b.id,b.v)}`;}
  if(o==='wild'){let up=0;for(const a of it.affixes)if(a.id!=='xproj'){const k=rnd(.7,1.4);a.v=Math.max(1,Math.round(a.v*k));a.lo=Math.min(a.lo??a.v,a.v);a.hi=Math.max(a.hi??a.v,a.v);up+=k>1.05?1:0;}return `Every number went wild. ${up} of ${it.affixes.length} grew`;}
  if(o==='new'){const was=it.name;if(fixedIt(it)){it.rarity='rare';delete it.special;delete it.desc;delete it.rel;it.affixes=it.affixes.filter(a=>a.imp);}else if(it.rarity!=='rare')it.rarity='rare';it.affixes=it.affixes.filter(a=>a.imp);while(modCount(it)<6&&addOne(it));it.name=rareName();return `${was} became something else: ${it.name}`;}
  return 'Nothing happened, but nothing can change it now';}
SHARDS.crown.d='Turns a common or magic item into a rare one. It keeps its stats and gets more';SHARDS.crown.s='Make it rare';SHARDS.crown.no=it=>it.rarity==='magic'||it.rarity==='common'?'':'Only for common and magic items';
inv.shards=noShards();
// ---- a flawless base: found deep enough to hold the best tier there is, and what it was made with is half again as strong
const FINEP=.05,isFine=it=>!!it.fine&&!fixedIt(it);
function maybeFine(it){if(bestT(it.ilvl||1)>1||Math.random()>=FINEP)return;const l=it.affixes.filter(a=>a.imp&&a.id!=='xproj');if(!l.length)return;it.fine=true;for(const a of l){a.v=Math.round(a.hi*1.5);a.lo=Math.round(a.lo*1.5);a.hi=Math.round(a.hi*1.5);}if(it.rarity!=='rare')it.name='Flawless '+it.name;}
