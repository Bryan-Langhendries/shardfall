// ============================================================ the wonders: what only the Mist Ship can bring
// The Dawn Orb is worth more than anything else out there, because nothing else goes above three prefixes and three suffixes. The stat it gives carries a.dw.
// It counts as built in (see real() in 3e-shards.js): no shard, no bench and no altar can cut, swap or roll it, and it takes no place from the others
const EMBERPIC=240; // the sheet with the painted pictures ends at 239: this one is drawn in style-c.css
SHARDS.ember={n:'Dawn Orb',c:'#ffb347',w:0,s:'A seventh stat',d:"Gives a rare item a seventh stat, above its limit. It always suits your build, at the best tier the item can hold, and nothing can take it away. Once per item. Only the Mist Ship brings them",
  no:it=>it.rarity!=='rare'?'Only for rare items':it.affixes.some(a=>a.dw)?'This item already has a seventh stat':'',
  run(it){return `The seventh stat: ${say(giveDawn(it),it)}`;}};
DEEPONLY.push('ember');inv.shards=noShards();
// one your build lives off counts three times. Two rolls, and the better one stays: this must never be a letdown
function giveDawn(it){const all=AFF.filter(a=>!a.bx&&a.w>0&&!useless(a.id)&&rollsOn(a.id,it)),fresh=all.filter(a=>!it.affixes.some(x=>!x.imp&&x.id===a.id)),l=[fresh.filter(a=>fitOf(a.id)>0),fresh,all].find(q=>q.length)||[AFFBY.life],A=wpick(l.map(a=>[a,fitOf(a.id)>1?3:1]));
  const a=rollMod(A,topTier(it),homeV(A.id,it),it.ilvl||1);a.v=Math.max(a.v,ri(a.lo,a.hi));a.dw=true;it.affixes.push(a);return a;}
// ---- the wonders, and how often each. The last three need Starmetal on board, and that is only in hard maps
const WONDERS=[['ember',56,1],['eternal',22,60],['star',16,45],['twin',6,60]],wonderPool=star=>WONDERS.filter(w=>G.maxLevel>=w[2]&&(star||w[0]==='ember'));
// a loot entry. o: how likely exactly this one was, so the window can tell
function wonder(p,star){const l=wonderPool(star),id=wpick(l),o=p*l.find(q=>q[0]===id)[1]/l.reduce((s,q)=>s+q[1],0);return id==='star'?{k:'item',it:makeItem('star',rewardIl()),won:1,o}:{k:'shard',id,n:1,won:1,o};}
// it comes home in a sealed box, and stays in it until you open it. open: you have seen what is inside
const isJack=q=>!!q.won||q.k==='shard'&&DEEPONLY.includes(q.id),sealed=q=>isJack(q)&&!q.open;
