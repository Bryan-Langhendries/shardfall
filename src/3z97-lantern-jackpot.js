// ============================================================ the jackpot: what only the road can bring, once in a very long while
// The Dawn Orb is worth more than anything else out there, because nothing else goes above three prefixes and three suffixes. The stat it gives carries a.dw.
// It counts as built in (see real() in 3e-shards.js): no shard, no bench and no altar can cut, swap or roll it, and it takes no place from the others
const EMBERPIC=240; // the sheet with the painted pictures ends at 239: this one is drawn in style-c.css
SHARDS.ember={n:'Dawn Orb',c:'#ffb347',w:0,s:'A seventh stat',d:"Gives a rare item a seventh stat, above its limit. It always suits your build, at the best tier the item can hold, and nothing can take it away. Once per item. Only Hessa's villagers find them",
  no:it=>it.rarity!=='rare'?'Only for rare items':it.affixes.some(a=>a.dw)?'This item already has a seventh stat':'',
  run(it){return `The seventh stat: ${say(giveDawn(it),it)}`;}};
DEEPONLY.push('ember');inv.shards=noShards();
// one your build lives off counts three times. Two rolls, and the better one stays: this must never be a letdown
function giveDawn(it){const all=AFF.filter(a=>!a.bx&&a.w>0&&!useless(a.id)&&rollsOn(a.id,it)),fresh=all.filter(a=>!it.affixes.some(x=>!x.imp&&x.id===a.id)),l=[fresh.filter(a=>fitOf(a.id)>0),fresh,all].find(q=>q.length)||[AFFBY.life],A=wpick(l.map(a=>[a,fitOf(a.id)>1?3:1]));
  const a=rollMod(A,topTier(it),homeV(A.id,it),it.ilvl||1);a.v=Math.max(a.v,ri(a.lo,a.hi));a.dw=true;it.affixes.push(a);return a;}
// ---- how rare. V is what the pack is worth, and a long trip finds it far more often: up to 4%, before luck. All real, and shown before you send
const JACKFROM=20,JACKS=[['ember',82],['eternal',17],['twin',1]];
const jackOdds=(who,place,far,V)=>G.maxLevel<JACKFROM||!(V>0)?0:Math.min(.25,Math.min(.04,.01*Math.pow(V/5000,.54)*[.15,.6,2][far])*crewMods(who).luck); // chance from 0 to 1
const jackPool=()=>G.maxLevel<60?JACKS.slice(0,1):JACKS; // the other two exist only from level 60 on, everywhere
// a loot entry or null. o: how likely exactly this one was, so the window can tell
function jackRoll(who,place,far,V){const p=jackOdds(who,place,far,V);if(Math.random()>=p)return null;const l=jackPool(),id=wpick(l);return{k:'shard',id,n:1,o:p*l.find(q=>q[0]===id)[1]/l.reduce((s,q)=>s+q[1],0)};}
// it comes home in a sealed box, and stays in it until you open it. open: you have seen what is inside
const isJack=q=>q.k==='shard'&&DEEPONLY.includes(q.id),sealed=q=>isJack(q)&&!q.open;
