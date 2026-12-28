// ============================================================ the gear villagers wear, and what it does on the road
// prog.exp.gear: {tobin:{weapon,armor,boots,trinket}}, each a whole item, exactly as you gave it. Any item of any class will do: they are not picky
const OUTKIND=it=>it.slot==='weapon'||isQuiver(it)?'weapon':it.slot==='boots'?'boots':it.slot==='ring'||it.slot==='amulet'?'trinket':'armor';
const OUTS={weapon:{n:'Weapon',i:'weapon'},armor:{n:'Armor',i:'armor',d:'body armor, helm, gloves or shield'},boots:{n:'Boots',i:'boots'},trinket:{n:'Trinket',i:'ring',d:'ring or amulet'}};
const outfitOf=k=>prog.exp.gear[k]||{},crewWorn=()=>Object.values(prog.exp.gear).flatMap(g=>Object.values(g)).filter(Boolean);
// ---- how good a piece is on the road: 1 is a great rare from deep down. Its level, its rarity, and how many good stats it has
const OUTT=[.5,1,.95,.8,.55,.35];
function outPower(it){const q=Math.min(1,it.affixes.filter(real).reduce((s,a)=>s+(OUTT[a.t|0]||.5),0)/6),R={common:.2,magic:.25+.55*q,rare:.45+.55*q,relic:1.1,star:1.35}[it.rarity]||.2;return R*(.4+.6*Math.min(1,(it.ilvl||1)/80));}
// ---- what a piece does for this villager. perk: what only legendaries bring, by slot. free: chance to fight their way home when caught, part: how much of the pack they save when you give it up
function outMods(it,k){const w=OUTKIND(it),p=outPower(it),L=RK[it.rarity]-2,o={safe:0,cap:0,back:0,luck:0,deep:0,free:0,part:0};
  if(w==='weapon'){o.safe=Math.max(1,Math.round(7*p));if(L>0)o.free=[0,35,50][L];}
  else if(w==='armor'){o.safe=Math.max(1,Math.round(8*p));if(L>0)o.part=[0,50,65][L];}
  else if(w==='boots'){o.cap=Math.max(1,Math.round(40*p));if(L>0){if(k==='wenna')o.back=[0,10,15][L];else o.deep=1;}} // Wenna is that fast already, so hers do something else
  else{o.back=Math.max(1,Math.round(15*p));o.luck=L>0?[0,100,150][L]:Math.max(1,Math.round(50*p));}
  return o;}
function outAll(k){const s={safe:0,cap:0,back:0,luck:0,deep:0,free:0,part:0};for(const it of Object.values(outfitOf(k)))if(it){const m=outMods(it,k);for(const i in s)s[i]+=m[i];}return s;}
// safe: points of safety. cap: times the cart holds. back: times the loot. luck: times the chance of the best finds. deep: maps less on a deep trip
const crewMods=k=>{const m=outAll(k);return{safe:m.safe,cap:1+m.cap/100,back:1+m.back/100,luck:1+m.luck/100,deep:m.deep};};
// rolled when they leave, so closing the page changes nothing
const outfitFree=k=>Math.random()*100<outAll(k).free?1:0,outfitPart=k=>(outAll(k).part||35)/100;
// ---- giving and taking back. In town only: at home with an unpacked lantern, or with a pack you still have to take
const outfitCan=k=>{const t=tripOf(k);return !t||t.st==='home';};
function outfitGive(k,it){const i=inv.bag.indexOf(it);if(i<0||!CREW[k]||!outfitCan(k))return false;const g=prog.exp.gear[k]=prog.exp.gear[k]||{},s=OUTKIND(it),old=g[s];if(old)inv.bag.splice(i,1,old);else inv.bag.splice(i,1);delete it.sid;g[s]=it;save();return true;}
function outfitTake(k,s){const g=outfitOf(k),it=g[s];if(!it||!outfitCan(k)||inv.bag.length>=BAG)return false;delete g[s];inv.bag.push(it);save();return true;}
// a fight for this trip was lost: one piece stays down there
function outfitLost(t){const g=outfitOf(t.who),l=Object.keys(g).filter(s=>g[s]);G.lairGear=null;if(!l.length)return;const s=pick(l);G.lairGear={n:g[s].name,r:g[s].rarity};delete g[s];}
// e: the new record, x: the saved one. What does not belong where it lies goes to your bag, never away
function loadOutfit(e,x,d){const src=x&&x.gear;if(!src||typeof src!=='object')return;const ids=new Set([...inv.bag,...Object.values(inv.equip),...e.trips.flatMap(t=>t.loot).map(q=>q.it)].filter(Boolean).map(i=>i.id));
  for(const k in src)for(const s in src[k]||{}){let it=src[k][s];if(!okItem(it))continue;it=fixItem(it,d);it.id=it.id|0;uid=Math.max(uid,it.id+1);if(!it.id||ids.has(it.id))it.id=uid++;ids.add(it.id);
    const w=OUTKIND(it),g=CREW[k]&&(e.gear[k]=e.gear[k]||{});if(g&&w===s&&!g[w])g[w]=it;else inv.bag.push(it);}}
