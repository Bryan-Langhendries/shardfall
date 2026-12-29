// ============================================================ the first legendary. The first big boss always drops it, once: it changes how your main skill looks and works, and it needs no shard and no slot for that
const TOOTH={name:"The Butcher's Tooth",slot:'amulet',base:'Bone Charm',lv:5,rc:'#ff9a5a',once:'gorehide',low:1,late:1,aff:[['dmg',12],['life',14]],special:'lvtooth',desc:'Your right or left click skill splits in three, without a shard'};
LOWREL.push(TOOTH);RELICS.push(TOOTH);
// the skill it works on: your right click skill, or the left one if the right one cannot really split or is split, chained or giant already. raw: the shards that are really in it
const toothOn=id=>!!id&&!!ST&&!!ST.sp&&!!ST.sp.lvtooth&&id===toothSk();
function toothSk(){const l=['r','l'].map(s=>prog.skills[s]).filter(k=>k&&glFits(k)&&!(glRaw(k)||[]).some(g=>SPREAD.includes(g)));return l.find(k=>k==='flash'||glCopies(k))||l[0];}
// rares are worth something from the start: few in the first levels, all of them from level 14 on
const rareEarly=()=>clamp(.35+(G.level-1)*.05,.35,1);
