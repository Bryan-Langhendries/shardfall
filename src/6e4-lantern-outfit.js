// ============================================================ Hessa's window: what a villager wears. Tap a thing in your bag, see what it does for them, give it
let outPick=0,outOnly=''; // the item you look at, and the one kind of gear the bag shows
const outLines=(m,k)=>[m.safe&&`${m.safe}% safer`,m.cap&&`Carries ${m.cap}% more`,m.back&&`Brings back ${m.back}% more`,m.luck&&m.luck<100&&`${m.luck}% better chance of the best finds`].filter(Boolean);
const outPerks=(m,k)=>[m.luck>=100&&(m.luck===100?'Twice the chance of the best finds':`${1+m.luck/100} times the chance of the best finds`),m.fast&&`Trips take ${m.fast}% less time`,m.free&&`If caught, ${m.free}% chance to fight free with everything`,m.part&&`Saves ${m.part}% of a pack you give up, not a third`].filter(Boolean);
const outList=(m,k)=>[...outLines(m,k).map(s=>`<span>${s}</span>`),...outPerks(m,k).map(s=>`<span class="perk">${s}</span>`)].join('');
// the button on every villager: four marks, one for each piece, in the color of what they wear
const outfitBtn=k=>{const g=outfitOf(k);return `<button class="ogo ${lampView==='outfit'&&lampWho===k?'on':''}" data-ogear="${k}" aria-label="Gear of ${CREW[k].n}">Gear<i>${Object.keys(OUTS).map(s=>`<u class="${g[s]?'r-'+g[s].rarity:''}"></u>`).join('')}</i></button>`;};
const outfitNote=k=>{const f=outAll(k).free;return f?`<small class="ofree">If caught, ${f}% chance to fight free</small>`:'';};
function outfitPage(k){const g=outfitOf(k),N=CREW[k].n,can=outfitCan(k),m=outAll(k),all=outList(m,k),it=[...inv.bag,...Object.values(g)].find(i=>i&&i.id===outPick)||null,worn=it&&!inv.bag.includes(it),on=it?OUTKIND(it):outOnly;
  const B=can?itemBag().filter(i=>!outOnly||OUTKIND(i)===outOnly):[];if(outOnly)B.sort((a,b)=>outPower(b)-outPower(a));
  const cellOf=i=>{const w=g[OUTKIND(i)];return small(i).replace('class="cell',`class="cell ${i===it?'fed':''}`).replace('</button>',`${w&&outPower(i)>outPower(w)+.01?'<i class="up"></i>':''}</button>`);};
  return `<div class="outf ${can?'':'shut'}">${can?`<section class="lbag"><h4>${outOnly?`${OUTS[outOnly].n} in your bag`:'Your bag'}</h4>${outOnly?'<div class="lbtn"><button class="btn" data-oslot="">Show everything</button></div>':''}<div class="fbag">${B.map(cellOf).join('')||`<p class="lab">${outOnly?'Nothing of this kind':'Your bag is empty'}</p>`}</div></section>`:''}
  <section class="oman"><div class="ohd"><h3>What ${N} wears</h3><button class="btn" data-oback>Back to the trip</button></div>
  <div class="osl">${Object.entries(OUTS).map(([s,O])=>{const w=g[s];return `<button data-oslot="${s}" ${w?`data-item="${w.id}"`:''} class="${on===s?'on':''} ${w?'r-'+w.rarity:''}"><span class="cell">${w?paint(picOf(w)):icon(O.i,'opacity=".5"')}</span><b>${O.n}</b><small>${w?outLines(outMods(w,k),k)[0]:'Empty'}</small></button>`;}).join('')}</div>
  ${outCard(k,it,worn,can)}
  <div class="osum"><b>All together</b>${all||'<span class="lab">Nothing yet. Good gear makes them safer, lets them carry more and find better things.</span>'}</div>
  <p class="lab orule">${can?`${N} keeps it until you take it back.`:`You can change this when ${N} is back in town.`} Only if you fight for ${N} and fall, one piece is lost for good.</p></section></div>`;}
// what you look at now, and the one button for it
function outCard(k,it,worn,can){const N=CREW[k].n;if(!it)return !can?'':`<div class="ocard none"><p>${outOnly?`${OUTS[outOnly].n}${OUTS[outOnly].d?`: ${OUTS[outOnly].d}`:''}. `:''}Click something in your bag to see what it does for ${N}.</p></div>`;
  const s=OUTKIND(it),old=outfitOf(k)[s],m=outMods(it,k),full=worn&&inv.bag.length>=BAG;
  return `<div class="ocard r-${it.rarity}"><span class="cell" data-item="${it.id}">${paint(picOf(it))}</span><div><h4>${esc(it.name)}</h4><div class="olist">${outList(m,k)}</div>${!worn&&old?`<p class="lab">Now: ${[...outLines(outMods(old,k),k),...outPerks(outMods(old,k),k)].join(', ')}. ${esc(old.name)} goes back to your bag.</p>`:touchOn?'<p class="lab">Click it once more to read all its stats.</p>':''}</div>
  ${can?`<button class="btn ${worn?'':'pri'}" ${worn?'data-otake':'data-ogive'} ${full?'disabled':''}>${full?'Your bag is full':worn?'Take it back':old?'Swap':`Give to ${N}`}</button>`:''}</div>`;}
// a click on any item while this page is open. The second one on a phone shows its card, there is no pointer to hover with
function outfitPick(it){if(!it)return;if(it.id===outPick&&touchOn){tapTip('o'+it.id,()=>showItem(it,0,0),innerWidth);return;}const w=!inv.bag.includes(it);outPick=it.id===outPick?0:it.id;if(w&&outfitCan(lampWho))outOnly=OUTKIND(it);SND.ui();renderLamp();}
// another villager is chosen at the top: their gear if they are in town, or else their trip
const outfitTurn=k=>{outPick=0;if(tripOf(k))lampView='';};
function outfitClick(d){
  if(d.ogear){const same=lampView==='outfit'&&lampWho===d.ogear;lampSure=false;clearTimeout(lampTimer);lampShown=99;outPick=0;outOnly='';note='';lampWho=d.ogear;lampView=same?'':'outfit';SND.ui();renderLamp();$('#npc').scrollTop=0;}
  else if('oback' in d){lampView='';outPick=0;SND.ui();renderLamp();}
  else if(d.oslot!==undefined){outOnly=outOnly===d.oslot?'':d.oslot;outPick=0;SND.ui();renderLamp();}
  else if('ogive' in d){const it=inv.bag.find(i=>i.id===outPick);if(outfitGive(lampWho,it)){lampLoad.items=lampLoad.items.filter(id=>id!==it.id);outPick=0;SND.equip(it.slot);}else SND.deny();renderLamp();}
  else if('otake' in d){const it=Object.values(outfitOf(lampWho)).find(i=>i&&i.id===outPick);if(it&&outfitTake(lampWho,OUTKIND(it))){outPick=0;SND.equip(it.slot);}else SND.deny();renderLamp();}
  else return false;return true;}
