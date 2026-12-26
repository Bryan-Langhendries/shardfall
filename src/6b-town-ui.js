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
let who=null,line='',note='',selL=1,sigils=[];
function openNpc(n){who=n;note='';revealed=altIt=altRes=altRun=null;altArm=false;line=LINES[n.id]?pick(LINES[n.id]):'';P.goal=null;SND.talk(n.id);
  if(n.id==='way'){openWay();return;}
  if(n.id==='smith'){atSmith=true;msg='';openBook('items');
    armS=null;sel=null;cutting=askSoul=false;renderBook();if(!prog.seen.orsa2)toast('Orsa: Put it on the anvil. Shards are luck, my bench is not',6000);prog.seen.orsa2=1;prog.seen.orsa=1;save();return;}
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
function sagePage(){const m=mastCost(),a=attCost();return `<h3 class="varh" style="margin-top:0">Your play style <small>Switching is free, and your skill levels come along</small></h3>${styleCards()}<div style="height:14px"></div><div class="altar" style="grid-template-columns:1fr 1fr;margin:0 0 14px"><button data-t="mast" ${inv.glimmer>=m?'':'disabled'}><b>Mastery ${inv.mastery} ${cost(m,'glimmer')}</b><span>Forever: 2% more damage with everything, +2 Life. No limit</span></button><button data-t="att" ${inv.prism>=a?'':'disabled'}><b>Attunement ${inv.attune} ${cost(a,'prism')}</b><span>Forever: +4% item rarity, +1% item quantity</span></button></div>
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

// ---- waygate: the whole campaign on one page
let apSel=null;
function apexPick(){const open=G.maxLevel>=APEXLV;return `<h3 class="varh" style="margin:12px 0 6px">Great bosses <small>${open?`${KEYNEED} key pieces open the way. Any Guardian from level 15 can drop one, and the first fight with each is free`:`They wait from level ${APEXLV}`}</small></h3><div class="apexs">${Object.entries(APEX).map(([k,A])=>{const n=keyN(k);return `<button data-apex="${k}" class="${apSel===k?'on':''}" style="--c:${A.c}" ${open?'':'disabled'}><b>${A.n}</b><span class="kp">${[0,1,2].map(i=>`<i class="${n>i?'on':''}"></i>`).join('')}${n>KEYNEED?`<u class="num">${n}</u>`:''}</span></button>`;}).join('')}</div>`;}
function apexCard(k){const A=APEX[k],n=keyN(k),won=prog.apex[k]||0,I=apItems(k);return `<section style="--c:${A.c}"><div class="lab">Monster level ${G.riftMax?LAST:G.maxLevel}, ${A.at}</div><h3 style="font-size:25px;line-height:1.15;color:${A.c}">${BOSSES[k].name}</h3><p style="margin:6px 0 4px">Takes half damage from <b>${EL[A.el].n}</b>, and a third more from <b>${EL[A.weak].n}</b>. You have ${LIVES} lives.</p><p class="lab">${won?`Beaten ${won} time${won>1?'s':''}.`:'The first victory gives a talent point and at least one of its items.'}</p><button class="btn pri" style="width:100%;font-size:20px;padding:12px;margin-top:14px" data-fight="${k}" ${n>=KEYNEED?'':'disabled'}>${n>=KEYNEED?won||prog.keys&&prog.keys[k]!==undefined?`Fight, ${KEYNEED} key pieces`:'Fight, the first time is free':`${n} of ${KEYNEED} key pieces`}</button></section><section><h3 style="font-size:17px;margin-bottom:6px">Only here</h3>${I.map((r,i)=>`<div class="mini">${paint(PICN[r.name])}<span><b>${r.name}</b>${r.desc}. <i>${APODDS[i]}% chance</i></span></div>`).join('')}<div class="mini">${paint(PICN[coreId(k)])}<span><b>${A.core[0]}</b>Turns your weapon into a piece of the boss, up to ${CORES} Cores on one weapon. ${A.core[1]}. <i>${COREODDS}% chance</i></span></div></section>`;}
function openWay(){apSel=null;selL=G.riftMax&&selL>LAST?selL:G.maxLevel;sigils=sigils.filter(i=>SIGILS.some(s=>s.id===i));openVeil('#vDev');renderWay();}
const sigCost=()=>sigils.reduce((s,i)=>s+SIGILS.find(x=>x.id===i).cost,0);
function renderWay(){
  const I=levelInfo(selL),c=sigCost(),b=prog.best[selL],sg=G.maxLevel>=8;
  $('#dev').innerHTML=`<div class="hd" style="margin-bottom:12px"><h2>The Waygate</h2><button class="btn" data-close>Leave <span class="kb">Esc</span></button></div><div class="acts">${REALMS.map((r,a)=>{const off=G.maxLevel<=a*10;return `<div class="act ${off?'off':''}"><div><h3>${off?'Unknown':r.name}</h3><span class="lab">Act ${ROMAN[a]}</span></div><div class="lv num">${Array.from({length:10},(_,i)=>{const L=a*10+i+1,X=levelInfo(L),open=L<=G.maxLevel;return `<button data-lv="${L}" ${open?'':'disabled'} class="${L<G.maxLevel||G.riftMax?'done':open?'now':''} ${X.boss?'bs':''} ${L===selL?'on':''}" title="${open?X.name:'Not open yet'}">${L}</button>`;}).join('')}</div></div>`;}).join('')}
    ${G.riftMax?`<div class="act"><div><h3>Endless Rifts</h3><span class="lab">Best ${G.riftMax}</span></div><div class="rowx"><button class="btn" data-rift="-1" aria-label="Lower rift">−</button><b class="num" style="font:600 24px var(--head);min-width:44px;text-align:center">${selL>LAST?I.rift:G.riftMax}</b><button class="btn" data-rift="1" aria-label="Higher rift">+</button><button class="btn ${selL>LAST?'pri':''}" data-rift="0">Choose</button></div></div>`:''}</div>
  <div class="sidemaps">${Object.entries(SIDE).map(([k,s])=>{const o=G.maxLevel>=s.lv;return `<button data-side="${k}" ${o&&inv.prism>=s.cost?'':'disabled'}><b>${s.n}</b><span>${o?s.d:`Opens at level ${s.lv}`}</span>${o?cost(s.cost,'prism'):''}</button>`;}).join('')}</div>${apexPick()}
  <div class="go">${apSel?apexCard(apSel)+'</div>':`<section><div class="lab">${I.rift?`Monster level ${I.L}`:'Level '+I.L}, ${I.realm.name}</div><h3 style="font-size:25px;line-height:1.15">${I.name}</h3><p style="margin:6px 0 4px">${I.boss?`Guarded by <b style="color:#ff9a8a">${BOSSES[I.boss].name}</b>`:'A champion holds the way out'}. ${SHAPEN[shapeOf(I)]}</p><p class="lab">${b?`Your best time ${mmss(b)}. `:''}${prog.level<I.L-2?`You are level ${prog.level}. This will hurt.`:prog.level>I.L+3&&!I.rift?'You have outgrown this level, so it gives less experience.':'The more you slay, the richer the final hoard.'}</p>${levelEls(I).length?`<p style="margin-top:6px">Expect ${levelEls(I).map(e=>`${resDot(e)} damage. You resist <b class="num">${resAt(e,I)}%</b>`).join(', ')}</p>`:''}
    <button class="btn pri" style="width:100%;font-size:20px;padding:12px;margin-top:14px" data-enter ${c>inv.prism?'disabled':''}>Enter${c?`, ${c} Prism${c>1?'s':''}`:''}</button>${away?'<p class="lab" style="margin-top:6px">This closes the portal to the level you left.</p>':''}</section>
  <section>${sg?`<div class="rowx" style="justify-content:space-between;margin-bottom:6px"><h3 style="font-size:17px">Sigils, up to 3</h3><span class="cost p">${inv.prism} Prism${inv.prism===1?'':'s'}</span></div><div class="sig sm">${SIGILS.map(s=>`<button data-sig="${s.id}" class="${sigils.includes(s.id)?'on':''}"><b>${s.name}<span class="cost p" style="display:inline">${s.cost}</span></b><span>${s.d}</span><span class="bo">${s.b}</span></button>`).join('')}</div>`:'<p class="lab">Reach level 8 to use sigils, which make a level harder and richer.</p>'}</section></div>`}`;
}
function startLevel(L,side=null){const sc=side?SIDE[side].cost:0;if(sc>inv.prism){toast(`${SIDE[side].n} costs ${sc} Prism${sc>1?'s':''}`,2500);SND.deny();return;}const c=sigCost();if(c+sc>inv.prism){sigils=[];return startLevel(L,side);}inv.prism-=c+sc;G.modIds=[...sigils];computeMod();if(sigCost()>inv.prism)sigils=[];forgetLevel();closeAll(true);G.portalLatch=false;genRift(L,side);if(L===1&&prog.level===1)toast('Aim with the mouse and hold its buttons to cast. Kill the champion at the pink star on your map',9000);}
// ---- the portal at the end of a level
function openExit(){const next=G.info.rift?G.level+2:G.level+1,I=G.level===LAST||G.info.side?null:levelInfo(next);openVeil('#vNpc');who=null;$('#npc').dataset.at='';$('#npc').innerHTML=`<div style="text-align:center;padding:10px 0 6px"><h2 style="font-size:30px">${G.info.name} cleared</h2><p class="lab" style="margin:6px 0 20px">${loot.filter(l=>l.landed&&!l.done&&!l.mine&&!hidden(l)&&RARITY[l.tier].beam).length?'There is still good loot on the floor.':'Where to?'}</p><div class="rowx" style="justify-content:center">${I?`<button class="btn pri" style="font-size:19px" data-next="${next}">${I.rift?I.name:`Level ${next}, ${I.name}`}</button>`:''}<button class="btn" style="font-size:19px" data-town>Back to town</button><button class="btn" style="font-size:19px" data-close>Stay a little longer</button></div></div>`;}

// clicks in these windows; returns true when it handled one
function townClick(d,t){
  if(gambleClick(d));
  else if(d.buy){const o=prog.shop[d.buy];if(!o||inv.glimmer<o.p)return true;if(o.it&&inv.bag.length>=BAG){note='Your bag is full';SND.deny();}else{inv.glimmer-=o.p;prog.shop.splice(d.buy,1);SND.buy();if(o.it){inv.bag.push(o.it);G.newBag++;note=`Bought ${o.it.name}`;if(RK[o.it.rarity]>2)UI.got(o.it.name,o.it.rarity);}else{inv.shards[o.id]+=o.n;note=`Bought ${o.n} ${SHARDS[o.id].n}${o.n>1?'s':''}`;}}renderNpc();}
  else if(d.t==='restock'){if(inv.glimmer>=restock()){inv.glimmer-=restock();newStock();SND.lid();note='';}renderNpc();}
  else if(d.t==='prism'){if(inv.glimmer>=60){inv.glimmer-=60;inv.prism++;SND.buy();note='Bought a Void Prism';}renderNpc();}
  else if(d.t==='mast'||d.t==='att'){DOIT[d.t]();note='';renderNpc();}
  else if(d.build){chooseBuild(d.build);renderNpc();}
  else if(d.rank){const n=prog.ranks[d.rank]||0,c=rankCost(n);if(n<rankCap()&&inv.glimmer>=c){inv.glimmer-=c;prog.ranks[d.rank]=n+1;refresh();SND.rank();note=`${SKILLS[d.rank].n} is now level ${n+1}`+(MODRANK.includes(n+1)?'. Pick its new upgrade':'');}if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.mod){pickMod(d.mod);if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.boon){const c=boonCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.boon={id:d.boon,n:3};refresh();SND.shrine();note=`${BOONS[d.boon].n} is with you for 3 maps`;UI.town1();}renderNpc();}
  else if(d.hunt){const c=huntCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.hunt=d.hunt;SND.coin();note=`Good. The next boss carries what you want: ${SLOTN[d.hunt].toLowerCase()}`;UI.town1();}renderNpc();}
  else if(d.place){const n=npcs.find(n=>n.id===d.place);if(n&&P&&G.mode==='town'&&!anyOpen()){P.goal=n;SND.ui();}}
  else if(d.apex){apSel=apSel===d.apex?null:d.apex;SND.ui();renderWay();if(apSel)$('#dev .go').scrollIntoView({block:'end',behavior:'smooth'});}
  else if(d.fight)startApex(d.fight);
  else if(d.lv){apSel=null;selL=+d.lv;SND.ui();renderWay();}
  else if(d.rift){const n=clamp((selL>LAST?levelInfo(selL).rift:G.riftMax)+ +d.rift,1,G.riftMax);selL=LAST+n*2;SND.ui();renderWay();}
  else if(d.sig){if(sigils.includes(d.sig))sigils=sigils.filter(x=>x!==d.sig);else if(sigils.length<3)sigils.push(d.sig);else{SND.deny();return true;}SND.ui();renderWay();}
  else if(d.side){SND.portal();startLevel(G.riftMax?LAST:G.maxLevel,d.side);}
  else if('enter' in d){SND.portal();startLevel(selL);}
  else if(d.next){sigils=[];startLevel(+d.next);}
  else if(d.look){newLook=d.look;newBuild=buildsOf(newLook)[0].id;showTitle();SND.equip(d.look==='void'?'armor':'gloves');}
  else if(d.newbuild){newBuild=d.newbuild;SND.ui();showTitle();}
  else if(d.newhero){pickNew=+d.newhero;pickAuto=false;eraseArm=-1;SND.ui();showTitle();}
  else if(d.hero){eraseArm=-1;playHero(+d.hero);}
  else if(d.erase){const i=+d.erase;if(eraseArm===i){eraseHero(i);eraseArm=-1;}else eraseArm=i;showTitle();}
  else if('unerase' in d){bringBack();showTitle();}
  else return false;
  if(!G.title)save();return true;}
function moveStash(it){const inBag=inv.bag.includes(it),to=inBag?inv.stash:inv.bag,max=inBag?STASH:BAG;if(to.length>=max){note=inBag?'The stash is full':'Your bag is full';SND.deny();}else{const k=inBag?'bag':'stash';inv[k]=inv[k].filter(i=>i!==it);(inBag?inv.stash:inv.bag).push(it);note='';SND.pickup();}save();renderNpc();}
