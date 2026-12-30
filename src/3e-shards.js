// ============================================================ prefixes and suffixes. An item holds up to three of each: the sides follow Path of Exile. Prefixes: Life, Armour, Energy Shield, Mana, damage and skill levels. Suffixes: resistances, speed, crits, more projectiles, damage over time and luck
const SUFFIX=new Set(['cast','aspd','spd','xproj','dot','move','crit','cmul','rar','quant','mreg','dr','lok','mcost','area','fres','nres','sres','xres','ares','heal','block','mlife','bxburn','bxdash','bxskin','bxheal','bxcost','bxall','pfi','pfr','pli','pda']);
const sideOf=id=>SUFFIX.has(id)?'S':'P',SIDEN={P:'Prefix',S:'Suffix'},SIDES=3;
const real=a=>!a.imp&&!a.cor&&!a.dw; // dw: the seventh stat of a Dawn Orb, see 3z97-lantern-jackpot.js
const sideRoom=(it,s)=>{const m=it.rarity==='rare'?SIDES:it.rarity==='relic'||it.rarity==='star'?9:1;return m-it.affixes.filter(a=>real(a)&&sideOf(a.id)===s).length;};
// a stat stays when it is held, or when the bench keeps its whole side for the next shard
const stays=(it,a)=>!real(a)||!!a.lock||!!a.fix||it.keep===sideOf(a.id);
const loose=it=>it.affixes.filter(a=>!stays(it,a));
const spent=it=>{delete it.keep;for(const a of it.affixes)delete a.lock;};
const addOne=(it,t)=>{const n=it.affixes.length;rollAffix(it,1,t);return it.affixes.length>n?it.affixes[it.affixes.length-1]:null;};
const isRM=it=>it.rarity==='rare'||it.rarity==='magic',canAdd=it=>sideRoom(it,'P')>0||sideRoom(it,'S')>0,say=(a,it)=>it?affT(it,a):fmtAff(a.id,a.v);
// the bench can promise a stat your build wants: the next Shattering or Branding Orb brings one of these
const starIds=it=>bestIds().filter(k=>!useless(k)&&rollsOn(k,it)&&atHome(k,it)&&sideRoom(it,sideOf(k))>0&&!it.affixes.some(a=>real(a)&&a.id===k));
function addStar(it){delete it.sure;const ks=starIds(it);if(!ks.length)return null;const k=pick(ks),a=rollMod(AFFBY[k],rollTierNum(foundLv(it)),homeV(k,it),it.ilvl||1);it.affixes.push(a);return a;}
function fullReroll(it,cnt){it.affixes=it.affixes.filter(a=>stays(it,a));const n=cnt||(it.rarity==='magic'?ri(1,2):ri(4,6));
  if(it.sure)addStar(it);
  while(modCount(it)<n&&addOne(it));spent(it);it.name=it.rarity==='magic'?`${it.base} of ${pick(MAGSUF)}`:rareName();}
// ============================================================ the orbs. What they do is clear, what you get is luck. The bench of the smith is where you buy certainty
// some orbs have one place they come from, and drop nowhere else. The dealer, the bounties and the expedition can still have a few
const FROM={prism:'Only fissures drop it',zenith:'Only the treasure carrier drops it',soul:"Only a champion's grave drops it",ruin:'Only blood circles drop it',eternal:'Only great bosses drop it',twin:'Only great bosses drop it'};
const SHARDS={
  temper:{n:'Restless Orb',c:'#c8d2dc',w:30,s:'New numbers',d:'Rolls every number on the item again, up or down. Each stat keeps its tier',no:it=>loose(it).length?'':'No stat here can change',
    run(it){for(const a of loose(it)){delete a.z;if(!a.t){a.v=ri(a.lo??a.v,a.hi??a.v);continue;}const c=it.rarity==='common';Object.assign(a,rollMod(AFFBY[a.id],a.t,(c?.45:1)*homeV(a.id,it),it.ilvl||1));}spent(it);return 'New numbers rolled';}},
  chaos:{n:'Shattering Orb',c:'#4fc3ff',w:46,s:'Full reroll',d:'Throws away every stat and rolls new ones. Keep going until you like it',no:it=>isRM(it)?'':'Only for magic and rare items',run(it){fullReroll(it);return 'Everything is new';}},
  prism:{n:'Fated Orb',c:'#ff7ae6',w:0,s:'Lucky reroll',d:'A full reroll with 5 or 6 stats. Every stat rolls three times and keeps the best tier. '+FROM.prism,no:it=>it.rarity==='rare'?'':'Only for rare items',run(it){luckyRoll=true;try{fullReroll(it,ri(5,6));}finally{luckyRoll=false;}return 'Everything is new, and lucky';}},
  sever:{n:'Severing Orb',c:'#ff6a6a',w:22,s:'Remove a stat',d:'Cuts away one random stat',no:it=>loose(it).length?'':'No stat here can be cut away',
    run(it){const a=pick(loose(it));it.affixes.splice(it.affixes.indexOf(a),1);spent(it);return `${say(a,it)} is gone`;}},
  seed:{n:'Branding Orb',c:'#ff8a2c',w:20,s:'Add a stat',d:'Burns in one random stat. An item holds 3 prefixes and 3 suffixes',no:it=>!isRM(it)?'Only for magic and rare items':canAdd(it)?it.sure&&!starIds(it).length?'This item is guided, but no ★ stat fits in the free places':'':it.rarity==='magic'?'A magic item holds one prefix and one suffix':'This item is full',
    run(it){const a=it.sure?addStar(it):addOne(it);return a?`Added ${say(a,it)}`:'Nothing took hold';}},
  twist:{n:'Trickster Orb',c:'#7be08a',w:20,s:'Swap a stat',d:'Takes one random stat away and puts another in its place',no:it=>!isRM(it)?'Only for magic and rare items':loose(it).length?'':'No stat here can change',
    run(it){const o=pick(loose(it));it.affixes.splice(it.affixes.indexOf(o),1);const a=addOne(it);spent(it);return a?`${say(o,it)} became ${say(a,it)}`:`${say(o,it)} is gone`;}},
  crown:{n:'Rising Orb',c:'#ffe066',w:12,s:'Magic to rare',d:'Turns a magic item into a rare one. It keeps its stats and gets more',no:it=>it.rarity==='magic'?'':'Only for magic items',
    run(it){it.rarity='rare';it.name=rareName();const n=ri(3,5);while(modCount(it)<n&&addOne(it));return `It is now a rare: ${it.name}`;}},
  whet:{n:'Forging Orb',c:'#46d67c',w:11,s:'Raise a stat',d:'Raises one random stat by a whole tier. Never a bench stat',no:it=>it.rarity!=='common'&&it.affixes.some(a=>real(a)&&!a.ben&&a.t>topTier(it))?'':`An item found at level ${foundLv(it)} cannot hold a better tier`,
    run(it){const a=pick(it.affixes.filter(a=>real(a)&&!a.ben&&a.t>topTier(it))),v0=a.v,z=rollMod(AFFBY[a.id],a.t-1,homeV(a.id,it),it.ilvl||1);z.v=Math.max(z.v,v0);z.hi=Math.max(z.hi,z.v);Object.assign(a,z);return `Now tier ${a.t}: ${say(a,it)}`;}},
  anchor:{n:"Warden's Orb",c:'#6aa8ff',w:11,s:'Hold a stat',d:'Holds one random stat. The next currency that changes the item leaves it alone',no:it=>!isRM(it)?'Only for magic and rare items':it.affixes.some(a=>a.lock)?'One stat is already held':it.affixes.some(a=>real(a)&&!a.fix)?'':'There is no stat to hold',
    run(it){const a=pick(it.affixes.filter(a=>real(a)&&!a.fix));a.lock=true;return `${say(a,it)} is held`;}},
  zenith:{n:'Flawless Orb',c:'#ffc040',w:0,s:'Perfect a stat',d:'Lifts one random stat 15% above its highest roll. Once per stat. '+FROM.zenith,no:it=>it.affixes.some(a=>SHARDS.zenith.ok(a))?'':'Every stat here is already beyond perfect',ok:a=>real(a)&&!a.ben&&!a.z&&a.hi!==undefined&&Math.round(a.hi*1.15)>a.v,
    run(it){const a=pick(it.affixes.filter(SHARDS.zenith.ok));a.v=Math.round(a.hi*1.15);a.z=true;return `Beyond perfect: ${say(a,it)}`;}},
  soul:{n:"Reaper's Orb",c:'#c88aff',w:0,s:'Move a power',d:'Moves the power of a legendary in your bag into a rare item for the same slot. The legendary is lost. '+FROM.soul,ask:'Which legendary should give up its power?'},
};
// their names, one or many
const curName=(k,n=1)=>SHARDS[k].n+(n>1?'s':'');
const noShards=()=>Object.fromEntries(Object.keys(SHARDS).map(k=>[k,0]));
inv.shards=noShards();
// the legendaries a Reaper's Orb can take from
const soulPicks=it=>!it||it.corrupted||it.rarity!=='rare'||it.special?[]:inv.bag.filter(r=>r!==it&&r.rarity==='relic'&&r.slot===it.slot&&r.special&&forMe(r));
// why a shard cannot be used on an item, or nothing when it can
function shardWhy(k,it){if(!it)return 'Pick an item first';if(it.corrupted&&k!=='twin')return it.copy?'A copy cannot be changed':'Corrupted items cannot be changed';if(!forMe(it))return 'Made for another hero';if(fixedIt(it)&&!SHARDS[k].any&&!SHARDS[k].core)return FIXED;if(k==='soul')return it.rarity!=='rare'?'Only a rare item can take in the power of a legendary':it.special?'This item already carries a power':soulPicks(it).length?'':'Needs a legendary for the same slot in your bag';return SHARDS[k].no(it);}
const shardN=k=>k==='prism'?inv.prism:inv.shards[k];
// how good the item is in its slot, compared with what you wear there, or with itself before the shard when you wear it
const worthOf=(it,base)=>{const s=spotOf(it)||bestSpot(it),w=s&&inv.equip[s];return !s||base&&w&&w!==it?rate(ST).all:rate(calcStats(tryOn(it,s))).all;};
let rollGood=null; // the last roll was better than what you had: the next shard asks first
const RISKY=['temper','chaos','prism','twist','sever','ruin'];
function judge(it,was,k,say2){rollGood=null;const w=inv.equip[spotOf(it)||bestSpot(it)];if(!w&&k!=='x')return;const g=worthOf(it)/was-1;if(g>.015){say2(`. ${Math.round(g*100)}% better than ${w===it?'before':'what you wear'}`);if(RISKY.includes(k))rollGood={it,asked:false};}}
function askFirst(k,it){if(!rollGood||rollGood.it!==it||rollGood.asked||!RISKY.includes(k))return false;rollGood.asked=true;return true;}
function useShard(k,it,i=0){const S=SHARDS[k],no=S?shardN(k)<1?'You have none of these':shardWhy(k,it):'?';if(no){SND.deny();return{ok:false,msg:no};}if(askFirst(k,it)){SND.deny();return{ok:false,msg:'This one is better than yours. Once more to roll on'};}let q=null;if(k==='soul'&&!(q=soulPicks(it)[i]))return{ok:false,msg:''};if(k==='prism')inv.prism--;else inv.shards[k]--;let msg;const was=k==='soul'?0:worthOf(it,1);
  if(k==='soul'){inv.bag.splice(inv.bag.indexOf(q),1);it.special=q.special;it.desc=q.desc;it.soul=q.name;msg=`${it.name} now carries the power of ${q.name}`;}else{msg=S.run(it);if(it.rarity==='rare')judge(it,was,k,r=>msg+=r);}
  refresh();SND.craft({temper:'temper',chaos:'reforge',sever:'reforge',twist:'reforge',anchor:'temper'}[k]||'exalt');if(k==='zenith'||k==='soul'||S.core&&coreId.top||k==='twin'||k==='eternal'||k==='ember'||k==='ruin')SND.later(.55,'drop','relic');return{ok:true,msg};}
const SHARD_MIN=2;
// the general halving counts for shards only late: early on they are already cut to a third, and both together were far too much
const shardLess=()=>clamp(1-(G.level-25)/70,.5,1);
// a third of the crafting shards at the start, and all of them again from level 60 on: every piece you craft should feel like a step
const scarce=()=>clamp(1/3+(G.level-15)/45*2/3,1/3,1);
function dropShard(x,y){if(G.level>=SHARD_MIN&&Math.random()<scarce())drop(x,y,'shard');}
// a good handful in every level, so that you can keep rolling. Leaders and guardians are the best place to look
function rollShard(m){const r=Math.sqrt(1+(ST.rar+G.mod.rar)/300);if(Math.random()<(m.rar==='normal'?.0055:m.rar==='magic'?.028:.24)*r*shardLuck()*(m.extra?.5:1)*shardLess())dropShard(m.x,m.y);}
