// ============================================================ people and places in town
const LINES={
  smith:['If it bends, I can fix it. If it glows, stand back.','The altar down south? I make things. That thing eats them.','Bring me something rare. My hands are getting bored.'],
  trade:['Everything here fell off a monster. Mostly.','I looked at your gear. Then I went shopping.','No refunds. The last customer exploded.'],
  sage:['You cast like you are angry at the spell. Good. Let us use that.','Practice costs Glimmer. Ignorance costs more.'],
  light:['Come closer to the light. It asks for very little.','The dark is patient. So am I.'],
  inn:['Hunters talk when they drink. I listen for free, you do not.','Sit down, the soup is hot. Or go and get killed, your choice.'],
  altar:['It has no name, and it knows yours.','The stone is warm.','Something under the city is awake, and it is hungry.'],
  capt:['Three jobs on the board. Pick your own order.','You kill them, I pay you. I like simple work.'],
};
const head=(n,line)=>`<div class="hd"><div><h2>${n.name}</h2><p>${line}</p></div><div class="rowx num" style="flex:none"><span class="cost g">${inv.glimmer} Glimmer</span><span class="cost p">${inv.prism} Prism${inv.prism===1?'':'s'}</span><button class="btn" data-close>Leave <span class="kb">Esc</span></button></div></div>`;
let who=null,line='',note='',selL=1;
function openNpc(n){who=n;note='';revealed=altIt=altRes=altRun=null;altArm=false;line=LINES[n.id]?pick(LINES[n.id]):'';P.goal=null;SND.talk(n.id);
  if(n.id==='way'){openWay();return;}
  if(n.id==='smith'){atSmith=true;msg='';openBook('items');
    sel=null;cutting=askSoul=false;renderBook();if(!prog.seen.orsa2)toast('Orsa: Put it on the anvil. Shards are luck, my bench is not',6000);prog.seen.orsa2=1;prog.seen.orsa=1;save();return;}
  if(n.id==='capt'){fillBounties();const a=clamp(Math.floor((G.maxLevel-1)/10),0,5);if(prog.told!==a){prog.told=a;line=REALMS[a].story;}}
  openVeil('#vNpc');renderNpc();}
function renderNpc(){hideTip();$('#npc').dataset.at=who.id;$('#npc').innerHTML=head(who,line)+({trade:tradePage,sage:sagePage,capt:captPage,stash:stashPage,light:lightPage,inn:innPage,altar:altarPage}[revealed?'x':who.id]||revealPage)()+(note&&!revealed?`<div class="msg" role="status">${esc(note)}</div>`:'');}

// ---- trader: stock changes with every level you clear
function offerBtn(o,i){const c=`${o.was?`<s>${o.was}</s> `:''}${cost(o.p,'glimmer')}`,off=inv.glimmer>=o.p?'':'disabled';
  if(!o.it)return `<button class="good1 r-shard" data-buy="${i}" title="${esc(SHARDS[o.id].d)}" ${off} style="--r:${SHARDS[o.id].c}"><span class="cell">${paint(PICN[o.id])}</span><span><b>${o.n} ${SHARDS[o.id].n}${o.n>1?'s':''}</b>${c}</span></button>`;
  return `<button class="good1 r-${o.it.rarity}" data-buy="${i}" data-shop="${i}" ${off}>${cell(o.it,null,{up:true}).replace(/<(\/?)button/g,'<$1span').replace(/data-item="\d+"/,'')}<span><b>${esc(o.it.name)}</b><em>${o.it.rune?`Rune of ${RUNES[o.it.rune].n}`:o.it.rarity==='relic'?SLOTN[o.it.slot]:o.g==='base'?`${SLOTN[o.it.slot]}, 4 free stats`:SLOTN[o.it.slot]}</em>${c}</span></button>`;}
function tradePage(){const part=(g,t,d)=>{const l=prog.shop.map((o,i)=>[o,i]).filter(([o])=>o.g===g);return l.length?`<section><h3>${t}</h3><p class="lab">${d}</p>${l.map(([o,i])=>offerBtn(o,i)).join('')}</section>`:'';};
  return `<div class="shelf">${part('best','Picked for you',`The best I found for ${BU().n}`)}${part('base','To craft on','Two top stats, the rest is up to you')}${part('shard','Shards','Cheaper than hunting for them')||'<section></section>'}</div>
  <div class="rowx" style="margin-top:10px"><button class="btn" data-t="restock" ${inv.glimmer>=restock()?'':'disabled'}>Show me other things ${cost(restock(),'glimmer')}</button><button class="btn" data-t="prism" ${inv.glimmer>=60?'':'disabled'}>1 Void Prism ${cost(60,'glimmer')}</button><span class="lab">Everything is new after each map you clear.</span></div>${mysteryRow()}`;}
// ---- teacher: skill ranks and permanent growth
function sagePage(){const m=mastCost(),a=attCost();return `<h3 class="varh" style="margin-top:0">Ready sets of four skills <small>Free, and your skill levels come along. You can always swap single skills in your Spellbook</small></h3>${styleCards()}<div style="height:14px"></div><div class="altar" style="grid-template-columns:1fr 1fr;margin:0 0 14px"><button data-t="mast" ${inv.glimmer>=m?'':'disabled'}><b>Mastery ${inv.mastery} ${cost(m,'glimmer')}</b><span>Forever: 2% more damage with everything, +2 Life. No limit</span></button><button data-t="att" ${inv.prism>=a?'':'disabled'}><b>Attunement ${inv.attune} ${cost(a,'prism')}</b><span>Forever: +4% item rarity, +1% item quantity</span></button></div>
  <p class="lab" style="margin-bottom:10px">You can also raise skills anywhere, with ${kb('skills')}.</p><div class="four">${fourCards()}</div>`;}
// ---- chapel and tavern: something to spend Glimmer on before you leave
const glyphOf=(k,c)=>`<i class="gly" style="--c:${c};--hi:color-mix(in srgb,${c} 55%,#fff)">${iconSvg(k)}</i>`,slotPic=s=>PICN[(s==='weapon'?weaponPool(1):BASES[s])[0]];
function lightPage(){const c=boonCost(),b=prog.boon&&prog.boon.n>0?prog.boon:null;return `<p class="lab" style="margin-bottom:12px">One blessing at a time. It stays with you for your next 3 maps.</p><div class="pick2">${Object.entries(BOONS).map(([k,o])=>`<button data-boon="${k}" class="${b&&b.id===k?'on':''}" ${inv.glimmer>=c?'':'disabled'}>${glyphOf(o.p,o.c)}<span><b>${o.n}</b><span>${o.d}</span></span>${b&&b.id===k?`<em>${b.n===1?'1 map':b.n+' maps'} left</em>`:cost(c,'glimmer')}</button>`).join('')}</div>`;}
function innPage(){const c=huntCost();return `<p class="lab" style="margin-bottom:12px">Pick a piece of gear. The next Guardian or champion you kill drops one, always rare and sometimes legendary.</p><div class="pick2 seven">${KINDS().map(s=>`<button data-hunt="${s}" class="${prog.hunt===s?'on':''}" ${inv.glimmer>=c&&prog.hunt!==s?'':'disabled'}>${paint(slotPic(s))}<span><b>${SLOTN[s]}</b></span>${prog.hunt===s?'<em>Your target</em>':cost(c,'glimmer')}</button>`).join('')}</div>`;}
// ---- the list of places: one click and you walk there
function drawPlaces(){const e=$('#places');e.hidden=G.title;e.innerHTML=PLACES.map(p=>`<button data-place="${p.id}"><b>${p.n}</b><span>${p.d}</span></button>`).join('');}
// ---- stash
const STASH=120;
function stashPage(){const srt=l=>[...l].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot));const B=srt(inv.bag),S=srt(inv.stash);
  return `<div class="two stash"><section><h3 style="margin-bottom:8px">Your bag, ${B.length} of ${BAG}</h3><div class="grid" data-side="bag">${Array.from({length:BAG},(_,i)=>cell(B[i])).join('')}</div></section><section><h3 style="margin-bottom:8px">Stash, ${S.length} of ${STASH}</h3><div class="grid" data-side="stash">${Array.from({length:Math.max(STASH,S.length)},(_,i)=>cell(S[i])).join('')}</div></section></div><p class="lab" style="margin-top:10px">Click an item to move it across.</p>`;}

// ---- waygate: the acts, great bosses and special maps, each on a page of its own. Maps join them once the acts are done
let apSel=null,wayTab='acts',mapDiff=0,selA=1;
const inAct=I=>!I.card&&!I.rift&&!I.side;
function apexPick(){const open=G.maxLevel>=APEXLV;return `<p class="lab" style="margin:0 0 10px">${open?`Every fight needs ${KEYNEED} key pieces. Any Guardian from level 15 can drop one, and your first fight with each great boss is free.`:`They wait from level ${APEXLV}.`}</p><div class="apexs">${Object.entries(APEX).map(([k,A])=>{const n=keyN(k);return `<button data-apex="${k}" class="${apSel===k?'on':''}" style="--c:${A.c}"><b>${A.n}</b><span class="kp" title="Key pieces">${[0,1,2].map(i=>`<i class="${n>i?'on':''}"></i>`).join('')}${n>KEYNEED?`<u class="num">${n}</u>`:''}</span><small>${prog.apex[k]?`Beaten ${prog.apex[k]}×`:'Not beaten yet'}</small></button>`;}).join('')}</div>`;}
function apexCard(k){const A=APEX[k],n=keyN(k),won=prog.apex[k]||0,I=apItems(k),open=G.maxLevel>=APEXLV;return `<section style="--c:${A.c}"><div class="lab">Monster level ${G.riftMax?LAST:G.maxLevel}, ${A.at}</div><h3 style="font-size:25px;line-height:1.15;color:${A.c}">${BOSSES[k].name}</h3><p style="margin:6px 0 4px">Takes half damage from <b>${EL[A.el].n}</b>, and a third more from <b>${EL[A.weak].n}</b>. A long and hard fight. You have ${LIVES} lives.</p><p class="lab">${won?`Beaten ${won} time${won>1?'s':''}.`:'The first victory gives a talent point and at least one of its items.'}</p><button class="btn pri" style="width:100%;font-size:20px;padding:12px;margin-top:14px" data-fight="${k}" ${open&&n>=KEYNEED?'':'disabled'}>${!open?`Opens at level ${APEXLV}`:n>=KEYNEED?won||prog.keys&&prog.keys[k]!==undefined?`Fight, ${KEYNEED} key pieces`:'Fight, the first time is free':`${n} of ${KEYNEED} key pieces`}</button></section><section><h3 style="font-size:17px;margin-bottom:6px">Only here</h3>${I.map((r,i)=>`<div class="mini">${paint(PICN[r.name])}<span><b>${r.name}</b>${r.desc}. <i>${APODDS[i]}% chance</i></span></div>`).join('')}<div class="mini">${paint(PICN[coreId(k)])}<span><b>${A.core[0]}</b>Turns your weapon into a piece of the boss, up to ${CORES} Cores on one weapon. ${A.core[1]}. <i>${COREODDS}% chance</i></span></div></section>`;}
const hexc=n=>'#'+n.toString(16).padStart(6,'0'),diffOf=()=>SIGILS.find(s=>s.df===mapDiff)||null,diffCost=()=>mapDiff?diffOf().cost:0;
function openWay(){apSel=apSel||Object.keys(APEX)[0];selL=topL();selA=G.maxLevel;wayTab=G.riftMax?'maps':wayTab==='maps'?'acts':wayTab;while(diffCost()>inv.prism)mapDiff--;openVeil('#vDev');renderWay();}
// one map on offer: where it is, who waits at the end, and what is different about it
function mapCard(c,i,small){const I=cardInfo(c,selL),R=REALMS[c.r],t=c.tw&&sigBy(c.tw),hunt=I.boss?relicPool().filter(r=>HOME[r.name]===I.boss&&!r.apex):[],miss=hunt.filter(r=>!prog.codex[r.name]);
  return `<button class="mapc" data-card="${i}" style="--c:${hexc(R.acc)};--f:${hexc(R.floor)}"><span class="where">${prog.maps.fav===c.r&&i===0?'★ ':''}${R.name}</span><h3>${I.name}</h3><span class="lab">${SHAPEN[shapeOf(I)]}</span>
  <span class="who ${I.boss?'boss':''}">${I.boss?`Guardian: <b>${BOSSES[I.boss].name}</b>`:'A champion waits at the end'}</span>
  ${t?`<span class="tw"><b>${t.d}</b><em>${t.b}</em></span>`:small?'':'<span class="tw plain">An ordinary map</span>'}${!small&&hunt.length?`<span class="gives">${hunt.slice(0,5).map(r=>`<i class="${prog.codex[r.name]?'':'no'}" title="${esc(r.name)}">${paint(PICN[r.name])}</i>`).join('')}<small>${miss.length?`${miss.length} legendar${miss.length>1?'ies':'y'} here you never found`:'Its own legendaries'}</small></span>`:''}<u>Start</u></button>`;}
const cardsNow=()=>mapCards();
const cardRow=small=>`<div class="mapcs">${cardsNow().map((c,i)=>mapCard(c,i,small)).join('')}</div>`;
function mapsPage(){const top=topL(),n=placesOpen(),c=diffCost(),el=[...new Set(cardsNow().flatMap(c=>levelEls(cardInfo(c,selL))))];
  return `<div class="lvrow"><div><span class="lab">Map level</span><div class="stepl"><button class="btn" data-lvstep="-1" aria-label="Lower" ${selL<=LAST?'disabled':''}>−</button><b class="num">${mapNo(selL)}</b><button class="btn" data-lvstep="1" aria-label="Higher" ${selL>=top?'disabled':''}>+</button>${selL<top?'<button class="btn" data-lvstep="top">Highest</button>':''}</div></div>
    <p class="lab">${selL===top?'This is your highest. Clear any map here to open the next level.':'An easier level. Higher ones give better items.'} ${prog.level<selL-20?`<b class="bad">You are level ${prog.level}, so this will hurt.</b>`:''}${el.length?` Expect ${el.map(e=>`${resDot(e)} damage, you resist ${resAt(e,levelInfo(selL))}%`).join('. ')}.`:''}</p>
    <button class="btn pri" data-card="any">Random map</button></div>
  ${cardRow()}<div class="rowx" style="justify-content:space-between;margin:8px 0 16px"><span class="lab">Each map you clear brings three new ones.</span><button class="btn" data-shuffle="1" ${inv.glimmer>=shuffleCost()?'':'disabled'}>Show me other maps ${cost(shuffleCost(),'glimmer')}</button></div>
  ${n>1?`<h3 class="varh">Your preferred place <small>one of the three maps is always there</small></h3><div class="favs">${REALMS.slice(0,n).map((r,i)=>`<button data-fav="${i}" class="${prog.maps.fav===i?'on':''}" style="--c:${hexc(r.acc)}"><b>${r.name}</b><small>${BOSSES[r.mid].name.split(',')[0]} and ${BOSSES[r.boss].name.split(',')[0]}</small></button>`).join('')}</div>`:''}
  ${diffRow()}`;}
const diffRow=()=>G.maxLevel>=8?`<h3 class="varh">How hard? <small>harder runs cost Void Prisms and drop much more. You have ${inv.prism}</small></h3><div class="diffs">${[null,...HARDER.map(sigBy)].map((s,i)=>`<button data-diff="${i}" class="${mapDiff===i?'on':''}" ${s&&s.cost>inv.prism?'disabled':''}><b>${s?s.name:'Normal'}${s?cost(s.cost,'prism'):'<span class="cost">free</span>'}</b><span>${s?s.d:'Nothing special'}</span><em>${s?s.b:'Normal loot'}</em></button>`).join('')}</div>`:'<p class="lab">From level 8 you can make a level harder for much better loot.</p>';
// the six acts, ten levels each, with a boss halfway and one at the end
function actsPage(){const I=levelInfo(selA),b=prog.best[selA],c=diffCost(),el=levelEls(I);
  return `<div class="acts">${REALMS.map((r,a)=>{const off=G.maxLevel<=a*10;return `<div class="act ${off?'off':''}"><div><h3>${off?'Unknown':r.name}</h3><span class="lab">Act ${ROMAN[a]}</span></div><div class="lv num">${Array.from({length:10},(_,i)=>{const L=a*10+i+1,X=levelInfo(L),open=L<=G.maxLevel;return `<button data-lv="${L}" ${open?'':'disabled'} class="${L<G.maxLevel||G.riftMax?'done':open?'now':''} ${X.boss?'bs':''} ${L===selA?'on':''}" title="${open?X.name:'Not open yet'}">${L}</button>`;}).join('')}</div></div>`;}).join('')}</div>
  <div class="go one"><section><div class="lab">Level ${I.L}, ${I.realm.name}</div><h3 style="font-size:25px;line-height:1.15">${I.name}</h3><p style="margin:6px 0 4px">${I.boss?`Guarded by <b style="color:#ff9a8a">${BOSSES[I.boss].name}</b>`:'A champion holds the way out'}. ${SHAPEN[shapeOf(I)]}</p><p class="lab">${b?`Your best time ${mmss(b)}. `:''}${prog.level<I.L-15?`You are level ${prog.level}. This will hurt, so grow a little in the levels before it.`:prog.level>I.L+3?'You have outgrown this level, so it gives less experience.':'The more you slay, the richer the final hoard.'}${el.length?` Expect ${el.map(e=>`${resDot(e)} damage, you resist ${resAt(e,I)}%`).join('. ')}.`:''}</p></section><button class="btn pri" data-enter>Enter${c?`, ${c} Prism${c>1?'s':''}`:''}</button></div>${diffRow()}${G.riftMax?'':'<p class="lab" style="margin-top:12px">Finish all six acts to open maps: endless random places with better and better items.</p>'}`;}
const sidePage=()=>`<p class="lab" style="margin:0 0 10px">Always as hard as your highest level, and paid for with Void Prisms. You have ${inv.prism}.</p><div class="sidemaps">${Object.entries(SIDE).map(([k,s])=>{const o=G.maxLevel>=s.lv;return `<button data-side="${k}" ${o&&inv.prism>=s.cost?'':'disabled'}><b>${s.n}</b><span>${o?s.d:`Opens at level ${s.lv}`}</span>${o?cost(s.cost,'prism'):''}</button>`;}).join('')}</div>`;
function renderWay(){const T={...(G.riftMax?{maps:'Maps'}:{}),acts:'Acts',boss:'Great bosses',side:'Special maps'};if(!T[wayTab])wayTab='acts';
  $('#dev').innerHTML=`<div class="hd wayh"><h2>The Waygate</h2><nav>${Object.entries(T).map(([k,n])=>`<button data-way="${k}" class="${k===wayTab?'on':''}">${n}${k==='boss'&&G.maxLevel>=APEXLV&&Object.keys(APEX).some(k=>keyN(k)>=KEYNEED)?'<i></i>':''}</button>`).join('')}</nav><button class="btn" data-close>Leave <span class="kb">Esc</span></button></div>${away?'<p class="lab" style="margin:-4px 0 10px">This closes the portal to the place you left.</p>':''}${wayTab==='boss'?apexPick()+`<div class="go">${apexCard(apSel)}</div>`:wayTab==='side'?sidePage():wayTab==='acts'?actsPage():mapsPage()}`;}
function startLevel(L,side=null,card=null){const c=side?SIDE[side].cost:diffCost();if(c>inv.prism){toast(`That costs ${c} Prism${c>1?'s':''}`,2500);SND.deny();return;}
  inv.prism-=c;G.modIds=side?[]:[card&&card.tw,mapDiff&&diffOf().id].filter(Boolean);computeMod();while(diffCost()>inv.prism)mapDiff--;forgetLevel();closeAll(true);G.portalLatch=false;genRift(L,side,card);if(L===1&&prog.level===1)toast('Aim with the mouse and hold its buttons to cast. Kill the champion at the pink star on your map',9000);}
// ---- the portal at the end: the next level of the act, or the next three maps
function openExit(){if(G.info.side)selL=topL();else selL=topL()-G.level<=2?topL():G.level;while(diffCost()>inv.prism)mapDiff--;openVeil('#vNpc');who=null;$('#npc').dataset.at='exit';const left=loot.filter(l=>l.landed&&!l.done&&!l.mine&&!hidden(l)&&RARITY[l.tier].beam).length;
  const last=inAct(G.info)&&G.level===LAST,nx=G.info.side&&!G.riftMax?G.maxLevel:inAct(G.info)&&G.level<LAST?G.level+1:0;
  if(nx){const c=diffCost();$('#npc').innerHTML=`<div style="text-align:center;padding:10px 0 6px"><h2 style="font-size:30px">${G.info.name} cleared</h2><p class="lab" style="margin:6px 0 20px">${left?'There is still good loot on the floor.':'Where to?'}</p><div class="rowx" style="justify-content:center"><button class="btn pri" style="font-size:19px" data-next="${nx}">Level ${nx}, ${levelInfo(nx).name}${c?`, ${diffOf().name}, ${c} Prism${c>1?'s':''}`:''}</button><button class="btn" style="font-size:19px" data-again="${G.info.side?'':1}" ${G.info.side?'hidden':''}>Same level again</button><button class="btn" style="font-size:19px" data-town>Back to town</button><button class="btn" style="font-size:19px" data-close>Stay a little longer</button></div></div>`;return;}
  $('#npc').innerHTML=`<div style="text-align:center;padding:6px 0 4px"><h2 style="font-size:28px">${G.info.name} cleared</h2><p class="lab" style="margin:4px 0 14px">${last?'<b>You finished the six acts. From now on you run maps.</b> ':''}${left?'There is still good loot on the floor.':''} Your next map, level ${mapNo(selL)}${mapDiff?`, ${diffOf().name} for ${diffCost()} Prism${diffCost()>1?'s':''}`:''}:</p>${cardRow(1)}<div class="rowx" style="justify-content:center;margin-top:14px"><button class="btn" style="font-size:18px" data-town>Back to town</button><button class="btn" style="font-size:18px" data-close>Stay a little longer</button></div></div>`;}

// clicks in these windows; returns true when it handled one
function townClick(d,t){
  if(gambleClick(d));
  else if(d.buy){const o=prog.shop[d.buy];if(!o||inv.glimmer<o.p)return true;if(o.it&&inv.bag.length>=BAG){note='Your bag is full';SND.deny();}else{inv.glimmer-=o.p;prog.shop.splice(d.buy,1);SND.buy();if(o.it){inv.bag.push(o.it);G.newBag++;note=`Bought ${o.it.name}`;if(RK[o.it.rarity]>2)UI.got(o.it.name,o.it.rarity);}else{inv.shards[o.id]+=o.n;note=`Bought ${o.n} ${SHARDS[o.id].n}${o.n>1?'s':''}`;}}renderNpc();}
  else if(d.t==='restock'){if(inv.glimmer>=restock()){inv.glimmer-=restock();newStock();SND.lid();note='';}renderNpc();}
  else if(d.t==='prism'){if(inv.glimmer>=60){inv.glimmer-=60;inv.prism++;SND.buy();note='Bought a Void Prism';}renderNpc();}
  else if(d.t==='mast'||d.t==='att'){DOIT[d.t]();note='';renderNpc();}
  else if(d.build){chooseBuild(d.build);renderNpc();}
  else if(d.rank){const n=prog.ranks[d.rank]||0,c=rankCost(n);if(n<rankCap()&&inv.glimmer>=c){inv.glimmer-=c;prog.ranks[d.rank]=n+1;refresh();SND.rank();note=`${skName(d.rank)} is now level ${n+1}`+(MODRANK.includes(n+1)?'. Pick its new upgrade':'');}if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.mod){pickMod(d.mod);if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.boon){const c=boonCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.boon={id:d.boon,n:3};refresh();SND.shrine();note=`${BOONS[d.boon].n} is with you for 3 maps`;UI.town1();}renderNpc();}
  else if(d.hunt){const c=huntCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.hunt=d.hunt;SND.coin();note=`Good. The next boss carries what you want: ${SLOTN[d.hunt].toLowerCase()}`;UI.town1();}renderNpc();}
  else if(d.place){const n=npcs.find(n=>n.id===d.place);if(n&&P&&G.mode==='town'&&!anyOpen()){P.goal=n;SND.ui();}}
  else if(d.way){wayTab=d.way;SND.ui();renderWay();}
  else if(d.apex){apSel=d.apex;SND.ui();renderWay();}
  else if(d.fight)startApex(d.fight);
  else if(d.lv){selA=+d.lv;SND.ui();renderWay();}
  else if('enter' in d){SND.portal();startLevel(selA);}
  else if(d.next){SND.portal();startLevel(+d.next);}
  else if(d.again){SND.portal();startLevel(G.level);}
  else if(d.lvstep){selL=d.lvstep==='top'?topL():stepL(selL,+d.lvstep);SND.ui();renderWay();}
  else if(d.fav){prog.maps.fav=prog.maps.fav===+d.fav?null:+d.fav;const l=mapCards();if(prog.maps.fav!==null&&!l.some(c=>c.r===prog.maps.fav))l[0]=newCard(prog.maps.fav);SND.ui();renderWay();}
  else if(d.diff){mapDiff=+d.diff;SND.ui();renderWay();}
  else if(d.shuffle){if(inv.glimmer>=shuffleCost()){inv.glimmer-=shuffleCost();mapCards(true);SND.lid();}renderWay();}
  else if(d.card){const l=cardsNow(),c=d.card==='any'?pick(l):l[+d.card];if(c){SND.portal();startLevel(selL,null,c);}}
  else if(d.side){SND.portal();startLevel(G.riftMax?LAST:G.maxLevel,d.side);}
  else if(d.skin!==undefined){newSkin=d.skin||null;showTitle();SND.ui();}
  else if(d.look){newLook=d.look;newBuild=buildsOf(newLook)[0].id;showTitle();SND.equip(d.look==='void'?'armor':'gloves');}
  else if(d.newbuild){newBuild=d.newbuild;SND.ui();showTitle();}
  else if(d.newhero){pickNew=+d.newhero;pickAuto=false;eraseArm=-1;SND.ui();showTitle();}
  else if(d.hero){eraseArm=-1;playHero(+d.hero);}
  else if(d.erase){const i=+d.erase;if(eraseArm===i){eraseHero(i);eraseArm=-1;}else eraseArm=i;showTitle();}
  else if('unerase' in d){bringBack();showTitle();}
  else return false;
  if(!G.title)save();return true;}
function moveStash(it){const inBag=inv.bag.includes(it),to=inBag?inv.stash:inv.bag,max=inBag?STASH:BAG;if(to.length>=max){note=inBag?'The stash is full':'Your bag is full';SND.deny();}else{const k=inBag?'bag':'stash';inv[k]=inv[k].filter(i=>i!==it);(inBag?inv.stash:inv.bag).push(it);note='';SND.pickup();}save();renderNpc();}
