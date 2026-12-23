// ============================================================ rare shards: each does one exact thing to one item, which the smith cannot. Hard to find, meant for an item worth finishing
const real=a=>!a.imp&&!a.cor;
const SHARDS={
  sever:{n:'Severing Shard',c:'#ff6a6a',w:34,d:'Cuts away one modifier you pick',ask:'Which modifier should go?',ok:(it,a)=>real(a)&&!a.lock&&it.rarity!=='relic'&&it.rarity!=='star',
    run(it,a){it.affixes.splice(it.affixes.indexOf(a),1);return `${fmtAff(a.id,a.v)} is gone. Exalt can fill the gap`;}},
  anchor:{n:'Anchor Shard',c:'#6aa8ff',w:28,d:'Holds one modifier in place through the next Temper or Reforge',ask:'Which modifier should stay?',ok:(it,a)=>real(a)&&!!a.t&&(it.rarity==='rare'||it.rarity==='magic')&&!it.affixes.some(x=>x.lock),
    run(it,a){a.lock=true;return `${fmtAff(a.id,a.v)} will survive the next Temper or Reforge`;}},
  whet:{n:'Whetting Shard',c:'#62e08a',w:28,d:'Raises one modifier you pick by a whole tier',ask:'Which modifier should go up a tier?',ok:(it,a)=>real(a)&&a.t>1&&it.rarity!=='common',
    run(it,a){const v0=a.v,z=rollMod(AFFBY[a.id],a.t-1,1,it.ilvl||1);z.v=Math.max(z.v,v0);z.hi=Math.max(z.hi,z.v);Object.assign(a,z);return `Now tier ${a.t}: ${fmtAff(a.id,a.v)}`;}},
  zenith:{n:'Zenith Shard',c:'#ffc040',w:6.5,d:'Lifts one modifier 15% above its highest possible roll. Once per modifier',ask:'Which modifier should be perfect?',ok:(it,a)=>real(a)&&!a.z&&a.hi!==undefined&&Math.round(a.hi*1.15)>a.v,
    run(it,a){a.v=Math.round(a.hi*1.15);a.z=true;return `Beyond perfect: ${fmtAff(a.id,a.v)}`;}},
  soul:{n:'Soul Shard',c:'#c88aff',w:3.5,d:'Moves the power of a Relic in your bag into a rare item for the same slot. The Relic is lost',ask:'Which Relic should give up its power?',relic:true},
};
const noShards=()=>Object.fromEntries(Object.keys(SHARDS).map(k=>[k,0]));
inv.shards=noShards();
// what a shard can work on: modifiers of this item, or for a Soul Shard the Relics that fit it
function shardPicks(k,it){if(!it||it.corrupted)return[];if(k==='soul')return it.rarity==='rare'&&!it.special?inv.bag.filter(r=>r!==it&&r.rarity==='relic'&&r.slot===it.slot&&r.special):[];return it.affixes.filter(a=>SHARDS[k].ok(it,a));}
function shardWhy(k,it){if(!it)return 'Pick an item first';if(it.corrupted)return 'Corrupted items cannot be changed';if(k==='soul')return it.rarity!=='rare'?'Only a rare item can take in the power of a Relic':it.special?'This item already carries a power':`Needs a Relic for the same slot in your bag`;
  if(k==='whet')return 'Nothing left to raise on this item';if(k==='anchor')return it.affixes.some(a=>a.lock)?'One modifier is already held':'Only magic and rare items can be tempered with one modifier held';if(k==='sever')return 'Nothing to cut away on this item';return 'Every modifier here is already beyond perfect';}
function useShard(k,it,i){const S=SHARDS[k],q=S&&shardPicks(k,it)[i];if(!q||inv.shards[k]<1)return{ok:false,msg:S?shardWhy(k,it):''};inv.shards[k]--;it.sv=null;let msg;
  if(k==='soul'){inv.bag.splice(inv.bag.indexOf(q),1);it.special=q.special;it.desc=q.desc;it.soul=q.name;msg=`${it.name} now carries the power of ${q.name}`;}else msg=S.run(it,q);
  refresh();SND.craft(k==='sever'?'reforge':'exalt');if(k==='zenith'||k==='soul')SND.later(.55,'drop','relic');return{ok:true,msg};}
const SHARD_MIN=5; // no shards in the first levels, there is nothing worth finishing yet
function dropShard(x,y){if(G.level>=SHARD_MIN)drop(x,y,'shard');}
// about two in three levels hold one. Leaders and guardians are the best place to look
function rollShard(m){const r=Math.sqrt(1+(ST.rar+G.mod.rar)/300);if(Math.random()<(m.rar==='normal'?.00035:m.rar==='magic'?.002:.016)*r*(m.extra?.5:1))dropShard(m.x,m.y);}
