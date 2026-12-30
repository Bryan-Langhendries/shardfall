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
const head=(n,line)=>`<div class="hd"><div><h2>${n.name}</h2><p>${line}</p></div><div class="rowx num" style="flex:none"><span class="cost g">${inv.glimmer} Glimmer</span><span class="cost p">${inv.prism} ${curName('prism',inv.prism===1?1:2)}</span>${XB}</div></div>`;
let who=null,line='',note='',selL=1;
function openNpc(n){clearFind();who=n;note='';revealed=altIt=altRes=altRun=null;altArm=false;line=LINES[n.id]?pick(LINES[n.id]):'';P.goal=null;SND.talk(n.id);if(n.id==='stash'){syncStash();Cloud.fresh();}
  if(n.id==='way'){openWay();return;}
  if(n.id==='smith'){atSmith=true;fOrdK='';raisedId=0;if(touchOn)fTab='H';msg='';openBook('items',true);
    sel=null;cutting=askSoul=false;renderBook();if(!prog.seen.orsa2)toast('Orsa: Put it on the anvil. Currencies are luck, my bench is not',6000);prog.seen.orsa2=1;prog.seen.orsa=1;save();return;}
  if(n.id==='capt'){fillBounties();const a=clamp(Math.floor((G.maxLevel-1)/10),0,5);if(prog.told!==a){prog.told=a;line=REALMS[a].story;}}
  if(n.id==='lamp')lampOpenNow();openVeil('#vNpc');renderNpc();}
// a list you scrolled stays where it was after every click, as long as you are in the same window
const keepLists=(box,q,f)=>{const at=box.dataset.at,Y=[...box.querySelectorAll(q)].map(e=>e.scrollTop);f();if(box.dataset.at===at)box.querySelectorAll(q).forEach((e,i)=>{if(Y[i])e.scrollTop=Y[i];});};
function renderNpc(){keepTyping(()=>keepLists($('#npc'),'.stash section,.agear',()=>{renderNpc1();applyFind();}));}
function renderNpc1(){hideTip();$('#npc').dataset.at=who.id;$('#npc').innerHTML=head(who,line)+({trade:tradePage,sage:sagePage,capt:captPage,stash:stashPage,light:lightPage,inn:innPage,altar:altarPage,lamp:lampPage}[revealed?'x':who.id]||revealPage)()+(note&&!revealed?`<div class="msg" role="status">${esc(note)}</div>`:'');if(who.id==='lamp')$('#npc').scrollTop=0;}

// ---- trader: stock changes with every level you clear
function offerBtn(o,i){const c=`${o.was?`<s>${o.was}</s> `:''}${cost(o.p,'glimmer')}`,off=inv.glimmer>=o.p?'':'disabled';
  if(o.gem){const no=gemBetter(o.gem,o.v)?'':'Yours is better';return `<button class="good1 gemo" data-buy="${i}" title="${esc(gemSay(o.gem,o.v))}" ${no?'disabled':off} style="--r:${GEMS[o.gem].c}"><span class="cell">${gemPic(o.gem)}</span><span><b>${GEMS[o.gem].n}</b><em>${gemSay(o.gem,o.v)}</em>${no?`<em>${no}</em>`:c}<em>Stays until your next map</em></span></button>`;}
  if(!o.it)return `<button class="good1 r-shard" data-buy="${i}" title="${esc(SHARDS[o.id].d)}" ${off} style="--r:${SHARDS[o.id].c}"><span class="cell">${paint(PICN[o.id])}</span><span><b>${o.n} ${curName(o.id,o.n)}</b><em>${SHARDS[o.id].s}</em>${c}</span></button>`;
  return `<button class="good1 r-${o.it.rarity}" data-buy="${i}" data-shop="${i}" ${off}>${cell(o.it,null,{up:true}).replace(/<(\/?)button/g,'<$1span').replace(/data-item="\d+"/,'')}<span><b>${esc(o.it.name)}</b><em>${o.it.rune?`${o.it.slot==='weapon'?typeTxt(o.it)+', ':''}Rune of ${RUNES[o.it.rune].n}`:o.g==='base'?`${o.it.slot==='weapon'?typeTxt(o.it):SLOTN[o.it.slot]}, 4 free stats`:o.it.slot==='weapon'?typeTxt(o.it):SLOTN[o.it.slot]}</em>${c}</span></button>`;}
function tradePage(){const part=(g,t,d)=>{const l=prog.shop.map((o,i)=>[o,i]).filter(([o])=>o.g===g);return l.length?`<section><h3>${t}</h3><p class="lab">${d}</p>${l.map(([o,i])=>offerBtn(o,i)).join('')}</section>`:'';};
  // the buttons stand above the shelf, so they never move, whatever is on it
  return `<div class="rowx tbar"><button class="btn" data-t="restock" ${inv.glimmer>=restock()?'':'disabled'}>Show me other things ${cost(restock(),'glimmer')}</button><button class="btn" data-t="prism" ${inv.glimmer>=60?'':'disabled'}>1 Fated Orb ${cost(60,'glimmer')}</button><span class="lab">Everything is new after each map you clear.</span></div><div class="shelf">${part('weap','Weapons','Any kind, for any hero')||'<section></section>'}${part('best','For you',`Picked for ${BU().n}`)}${part('base','To craft on','Two top stats, the rest is up to you')}${part('shard','Orbs','Cheaper than hunting for them')||'<section></section>'}</div>${mysteryRow()}`;}
// ---- teacher: skill ranks and permanent growth
function sagePage(){const m=mastCost(),a=attCost();return `<h3 class="varh" style="margin-top:0">Ready sets of four skills <small>Free, and your skill levels come along. You can always swap single skills in your Spellbook</small></h3>${styleCards()}<div style="height:14px"></div><div class="altar" style="grid-template-columns:1fr 1fr;margin:0 0 14px"><button data-t="mast" ${inv.glimmer>=m?'':'disabled'}><b>Mastery ${inv.mastery} ${cost(m,'glimmer')}</b><span>Forever: 2% more damage with everything, +2 Life. No limit</span></button><button data-t="att" ${inv.prism>=a?'':'disabled'}><b>Attunement ${inv.attune} ${cost(a,'prism')}</b><span>Forever: 4% increased item rarity, 1% increased item quantity</span></button></div>
  <p class="lab" style="margin-bottom:10px">You can also raise skills anywhere, with ${kb('skills')}.</p><div class="four">${fourCards()}</div>`;}
// ---- chapel and tavern: something to spend Glimmer on before you leave
const glyphOf=(k,c)=>`<i class="gly" style="--c:${c};--hi:color-mix(in srgb,${c} 55%,#fff)">${iconSvg(k)}</i>`,slotPic=s=>PICN[(s==='weapon'?weaponPool(1):s==='off'&&usesQuiver()?QUIVERS:BASES[s])[0]];
function blessPage(){const c=boonCost(),b=prog.boon&&prog.boon.n>0?prog.boon:null;return `<p class="lab" style="margin-bottom:12px">One blessing at a time. It stays with you for your next 3 maps.</p><div class="pick2">${Object.entries(BOONS).map(([k,o])=>`<button data-boon="${k}" class="${b&&b.id===k?'on':''}" ${inv.glimmer>=c?'':'disabled'}>${glyphOf(o.p,o.c)}<span><b>${o.n}</b><span>${o.d}</span></span>${b&&b.id===k?`<em>${b.n===1?'1 map':b.n+' maps'} left</em>`:cost(c,'glimmer')}</button>`).join('')}</div>`;}
function innPage(){const c=huntCost();return `<p class="lab" style="margin-bottom:12px">Pick a piece of gear. The next Guardian or champion you kill drops one, always rare and sometimes legendary.</p><div class="pick2 seven">${KINDS().map(s=>`<button data-hunt="${s}" class="${prog.hunt===s?'on':''}" ${inv.glimmer>=c&&prog.hunt!==s?'':'disabled'}>${paint(slotPic(s))}<span><b>${SLOTN[s]}</b></span>${prog.hunt===s?'<em>Your target</em>':cost(c,'glimmer')}</button>`).join('')}</div>`;}
// ---- stash
const STASH=240;
function stashPage(){const srt=l=>[...l].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot));const B=srt(inv.bag),S=srt(inv.stash);
  return findBar('stash',touchOn?'Search your items':'Search, such as extra or fire damage',true)+`<div class="two stash"><section><h3 style="margin-bottom:8px">Your bag, ${B.length} of ${BAG}</h3><div class="grid" data-side="bag">${Array.from({length:Math.max(BAG,B.length)},(_,i)=>cell(B[i])).join('')}</div></section><section><h3 style="margin-bottom:8px">Stash of all heroes, ${S.length} of ${STASH}</h3><div class="grid" data-side="stash">${Array.from({length:Math.max(120,Math.min(STASH,Math.ceil(S.length/10+2)*10),S.length)},(_,i)=>cell(S[i])).join('')}</div></section></div><p class="lab" style="margin-top:10px">Click an item to move it across.</p>`;}

// ---- waygate: the acts, great bosses and special maps, each on a page of its own. Maps join them once the acts are done
let apSel=null,wayTab='acts',mapDiff=0,selA=1;
const inAct=I=>!I.card&&!I.rift&&!I.side;
const hexc=n=>'#'+n.toString(16).padStart(6,'0'),diffOf=()=>SIGILS.find(s=>s.df===mapDiff)||null,diffCost=()=>mapDiff?diffOf().cost:0;
function openWay(){apSel=apSel||Object.keys(APEX)[0];selL=prog.wl?clamp(prog.wl,LAST,topL()):topL();selA=G.maxLevel;wayTab=G.riftMax?'maps':wayTab==='maps'?'acts':wayTab;while(diffCost()>inv.prism)mapDiff--;openVeil('#vDev');renderWay();showLv();}
// on a phone the level you picked can lie behind the bar at the bottom
const showLv=()=>{const b=touchOn&&wayTab==='acts'&&$('#dev .lv .on'),g=b&&$('#dev .go.one');if(!g)return;const d=b.getBoundingClientRect().bottom+12-g.getBoundingClientRect().top;if(d>0)$('#dev').scrollTop+=d;};
const diffPay=()=>{const c=diffCost();return c?`, ${c} ${curName('prism',c)}`:'';};
// one map on offer: where it is, who waits at the end, and what is different about it
function mapCard(c,i,small){const I=cardInfo(c,selL),R=REALMS[c.r],t=c.tw&&sigBy(c.tw),hunt=I.boss?relicPool().filter(r=>HOME[r.name]===I.boss&&!r.apex):[],miss=hunt.filter(r=>!prog.codex[r.name]);
  return `<button class="mapc" data-card="${i}" style="--c:${hexc(R.acc)};--f:${hexc(R.floor)}"><span class="where">${prog.maps.fav===c.r&&i===0?'★ ':''}${R.name}</span><h3>${I.name}</h3><span class="lab">${SHAPEN[shapeOf(I)]}</span>
  <span class="who ${I.boss?'boss':''}">${I.boss?`Guardian: <b>${BOSSES[I.boss].name}</b>`:'A champion waits at the end'}</span>${levelEls(I).map(e=>`<span class="els">${resDot(e)} damage, you resist ${resAt(e,levelInfo(selL))}%</span>`).join('')}${placeRes(I).length?`<span class="els">${resSay(I)}</span>`:''}
  ${t?`<span class="tw">${t.say?`<strong>${t.name}</strong>`:''}<b>${t.d}</b><em>${t.b}</em></span>`:small?'':'<span class="tw plain">An ordinary map</span>'}${mixHtml(I)}${!small&&hunt.length?`<span class="gives">${hunt.slice(0,5).map(r=>`<i class="${prog.codex[r.name]?'':'no'}" title="${esc(r.name)}">${paint(PICN[r.name])}</i>`).join('')}<small>${miss.length?`${miss.length} legendar${miss.length>1?'ies':'y'} here you never found`:'Its own legendaries'}</small></span>`:''}<u>Start${diffPay()}</u></button>`;}
const cardsNow=()=>mapCards();
// how much stronger the monsters are than on the first map
const mapHard=L=>{const x=v=>v<10?v.toFixed(1).replace('.0',''):Math.round(v),f=(g,m)=>g(PW(L))*m(L)/(g(PW(LAST))*m(LAST));return L>LAST?`Monsters here: Life ×${x(f(hpScale,mapHpAt))}, damage ×${x(f(dmgScale,mapDmgAt))} compared to map ${LAST}. ${mapNo(L)>=MAPHARD-2?`From ${MAPHARD} on they grow much faster.`:''}`:'';};
const cardRow=small=>`<div class="mapcs">${cardsNow().map((c,i)=>mapCard(c,i,small)).join('')}</div>`;
function mapsPage(){const top=topL(),n=placesOpen();
  return `<div class="lvrow"><div><span class="lab">Map level</span><div class="stepl"><button class="btn" data-lvstep="-1" aria-label="Lower" ${selL<=LAST?'disabled':''}>−</button><b class="num">${mapNo(selL)}</b><button class="btn" data-lvstep="1" aria-label="Higher" ${selL>=top?'disabled':''}>+</button>${selL<top?'<button class="btn" data-lvstep="top">Highest</button>':''}</div></div>
    <p class="lab">${selL===top?mapNo(top)>=MAPTOP?`Map ${MAPTOP} is the highest there is.`:'This is your highest. Clear any map here to open the next level.':'An easier level. Higher ones give better items.'} ${mapHard(selL)} ${prog.level<selL-20?`<b class="bad">You are level ${prog.level}, so this will hurt.</b>`:xpFar(selL)<1?`<b class="bad">You are level ${prog.level}. Monsters here give ${Math.round(100*(1-xpFar(selL)))}% less experience.</b>`:''}</p>
    <button class="btn" data-card="any">Random map${diffPay()}</button></div>
  ${diffRow()}${cardRow()}<div class="rowx" style="justify-content:space-between;margin:8px 0 16px"><span class="lab">${bdOf().on.length?'Each map you clear brings three new ones.':'New: the <b>Board</b> above lets you choose what your maps are about.'}</span><button class="btn" data-shuffle="1" ${inv.glimmer>=shuffleCost()?'':'disabled'}>Show me other maps ${cost(shuffleCost(),'glimmer')}</button></div>
  ${n>1?`<h3 class="varh">Your preferred place <small>one of the three maps is always there</small></h3><div class="favs">${REALMS.slice(0,n).map((r,i)=>`<button data-fav="${i}" class="${prog.maps.fav===i?'on':''}" style="--c:${hexc(r.acc)}"><b>${r.name}</b><small>${BOSSES[r.mid].name.split(',')[0]} and ${BOSSES[r.boss].name.split(',')[0]}</small></button>`).join('')}</div>`:''}`;}
// how hard: one row of buttons beside the map level, with a line about the one you picked
const diffRow=()=>{if(G.maxLevel<8)return '<p class="lab dsn">From level 8 you can make a level harder for much better loot.</p>';const p=diffOf();return `<div class="dseg"><b>How hard?</b><div>${[null,...HARDER.map(sigBy)].map((s,i)=>`<button data-diff="${i}" class="${mapDiff===i?'on':''}" ${s&&s.cost>inv.prism?'disabled':''}>${s?s.name:'Normal'}<small>${s?`${s.cost} Prism${s.cost>1?'s':''}`:'free'}</small></button>`).join('')}</div><p>${p?`${p.d}. <em>${p.b}</em>`:`Nothing special. Harder runs drop much more. You have ${inv.prism} ${curName('prism',inv.prism===1?1:2)}`}</p></div>`;};
// the six acts, ten levels each, with a boss halfway and one at the end
function actsPage(){const I=levelInfo(selA),b=prog.best[selA],c=diffCost(),el=levelEls(I);
  return `${diffRow()}<div class="acts">${REALMS.map((r,a)=>{const off=G.maxLevel<=a*10;return `<div class="act ${off?'off':''}"><div><h3>${off?'Unknown':r.name}</h3><span class="lab">Act ${ROMAN[a]}</span></div><div class="lv num">${Array.from({length:10},(_,i)=>{const L=a*10+i+1,X=levelInfo(L),open=L<=G.maxLevel;return `<button data-lv="${L}" ${open?'':'disabled'} class="${open&&actTwist(L)?'twl ':''}${L<G.maxLevel||G.riftMax?'done':open?'now':''} ${X.boss?'bs':''} ${L===selA?'on':''}" title="${open?X.name+(actTwist(L)?'. '+sigBy(actTwist(L)).name:''):'Not open yet'}">${L}</button>`;}).join('')}</div></div>`;}).join('')}</div>
  <div class="go one"><section><div class="lab">Level ${I.L}, ${I.realm.name}</div><h3 style="font-size:25px;line-height:1.15">${I.name}</h3><p style="margin:6px 0 4px">${I.boss?`Guarded by <b style="color:#ff9a8a">${BOSSES[I.boss].name}</b>`:'A champion holds the way out'}. ${SHAPEN[shapeOf(I)]}</p>${actTwist(I.L)?`<p style="margin:0 0 4px"><b style="color:#ffc95a">${sigBy(actTwist(I.L)).name}.</b> ${sigBy(actTwist(I.L)).d}</p>`:''}<p style="margin:4px 0">${mixHtml(I)}</p><p class="lab">${b?`Your best time ${mmss(b)}. `:''}${prog.level<I.L-15?`You are level ${prog.level}. This will hurt, so grow a little in the levels before it.`:prog.level>I.L+XPNEAR?`The monsters are more than ${XPNEAR} levels below you, so they give ${Math.round(100*(1-xpFar(I.L)))}% less experience.`:'The more you slay, the richer the final hoard.'}${el.length?` Expect ${el.map(e=>`${resDot(e)} damage, you resist ${resAt(e,I)}%`).join('. ')}.`:''}${placeRes(I).length?` ${resSay(I)}.`:''}</p></section><button class="btn pri" data-enter>Enter${c?`, ${c} ${curName('prism',c)}`:''}</button></div>${G.riftMax?'':'<p class="lab" style="margin-top:12px">Finish all six acts to open maps: endless random places with better and better items.</p>'}`;}
const sidePage=()=>`<p class="lab" style="margin:0 0 10px">Always as hard as your highest level, and paid for with Fated Orbs. You have ${inv.prism}.</p><div class="sidemaps">${Object.entries(SIDE).map(([k,s])=>{const o=G.maxLevel>=s.lv;return `<button data-side="${k}" ${o&&inv.prism>=s.cost?'':'disabled'}><b>${s.n}</b><span>${o?s.d:`Opens at level ${s.lv}`}</span>${o?cost(s.cost,'prism'):''}</button>`;}).join('')}</div>`;
function renderWay(){const D=$('#dev');D.classList.toggle('themed',wayTab==='boss');D.dataset.boss=wayTab==='boss'?apSel:'';D.style.setProperty('--c',APEX[apSel].c);const T={...(G.riftMax?{maps:'Maps',board:'Board'}:{}),acts:'Acts',boss:'Great bosses',side:'Special maps'};if(!T[wayTab])wayTab='acts';
  $('#dev').innerHTML=`<div class="hd wayh"><h2>The Waygate</h2><nav>${Object.entries(T).map(([k,n])=>`<button data-way="${k}" class="${k===wayTab?'on':''}">${n}${k==='boss'&&Object.keys(APEX).some(apReady)||k==='board'&&bdTodo()?'<i></i>':''}</button>`).join('')}</nav>${XB}</div>${away?'<p class="lab" style="margin:-4px 0 10px">This closes the portal to the place you left.</p>':''}${wayTab==='board'?boardPage():wayTab==='boss'?bossPage():wayTab==='side'?sidePage():wayTab==='acts'?actsPage():mapsPage()}`;}
function startLevel(L,side=null,card=null){const c=side?SIDE[side].cost:diffCost();if(c>inv.prism){toast(`That costs ${c} ${curName('prism',c)}`,2500);SND.deny();return;}
  inv.prism-=c;G.modIds=side?[]:[card?card.tw:actTwist(L),mapDiff&&diffOf().id].filter(Boolean);computeMod();while(diffCost()>inv.prism)mapDiff--;forgetLevel();closeAll(true);G.portalLatch=false;genRift(L,side,card);if(L===1&&prog.level===1)toast(`${touchOn?'Hold a skill to attack. It aims by itself, or slide your thumb to aim':'Aim with the mouse and hold its buttons to cast'}. Kill the champion at the pink star on your map`,9000);}
// ---- the portal at the end: back to town, or stay for the loot. What comes next is picked at the Waygate
const TOWNI='<svg viewBox="0 0 48 48"><path class="f" d="M6 42V20l5-5 5 5v6h16v-6l5-5 5 5v22z"/><path d="M4 42h40M11 15V7l5 2.500-5 2.500M37 15V7l5 2.500-5 2.500M16 26v-5h4v3h3v-3h3v3h3v-3h3v5"/><path class="g" d="M19 42v-7a5 5 0 0 1 10 0v7z"/></svg>';
function openExit(){openVeil('#vNpc');who=null;$('#npc').dataset.at='exit';const left=goodLeft();
  $('#npc').innerHTML=`<h2>${G.info.name}</h2>${left?'<p>Good loot is still on the floor</p>':''}<div class="exr"><button class="exb" data-town>${TOWNI}<b>To town</b>${kb('use')}</button><button class="exb stay" data-close>${STAYI}<b>Stay a little longer</b></button></div>`;}
const STAYI='<svg viewBox="0 0 64 64"><path class="f" d="M18 10h28v6c0 8-9 11-9 16s9 8 9 16v6H18v-6c0-8 9-11 9-16s-9-8-9-16z"/><path d="M14 10h36M14 54h36"/><path class="g" d="M24 50c1-5 5-6 8-9 3 3 7 4 8 9zM26 21h12c-1 4-5 5-6 9-1-4-5-5-6-9z"/></svg>';
const atExit=()=>$('#vNpc').classList.contains('on')&&$('#npc').dataset.at==='exit';
function toTown(){forgetLevel();closeAll(true);enterTown();save();if((prog.seen.mway|0)<3){prog.seen.mway=(prog.seen.mway|0)+1;setTimeout(()=>toast(`${kb('map')} opens the Waygate. Pick your next ${G.riftMax?'map':'level'} there`,5000),1200);}}

let buyAt=-1e9; // the next offer slides under the pointer, and a double click must not buy that one too
// clicks in these windows; returns true when it handled one
function townClick(d,t){
  if(mistClick(d));
  else if(gambleClick(d));
  else if(lampClick(d));
  else if(d.buy){const o=prog.shop[d.buy],now=performance.now();if(!o||inv.glimmer<o.p||twice(buyAt)||o.gem&&!gemBetter(o.gem,o.v))return true;buyAt=now;if(o.it&&inv.bag.length>=BAG){note='Your bag is full';SND.deny();}else{inv.glimmer-=o.p;prog.shop.splice(d.buy,1);SND.buy();if(o.it){inv.bag.push(o.it);G.newBag++;note=`Bought ${o.it.name}`;if(RK[o.it.rarity]>2)UI.got(o.it.name,o.it.rarity);}else if(o.gem){gotGem(o.gem,o.v);note=`Bought ${GEMS[o.gem].n}. Put it in a Gem Socket of the talent tree`;}else{inv.shards[o.id]+=o.n;note=`Bought ${o.n} ${curName(o.id,o.n)}`;}}renderNpc();}
  else if(d.t==='restock'){if(inv.glimmer>=restock()){inv.glimmer-=restock();const g=rollStock();if(g)SND.starLand();else SND.lid();note='';}renderNpc();}
  else if(d.t==='prism'){if(inv.glimmer>=60){inv.glimmer-=60;inv.prism++;SND.buy();note='Bought a Fated Orb';}renderNpc();}
  else if(d.t==='mast'||d.t==='att'){DOIT[d.t]();note='';renderNpc();}
  else if(d.build){chooseBuild(d.build);renderNpc();}
  else if(d.rank){const n=prog.ranks[d.rank]||0,c=rankCost(n);if(n<rankCap()&&inv.glimmer>=c){inv.glimmer-=c;prog.ranks[d.rank]=n+1;refresh();SND.rank();note=`${skName(d.rank)} is now level ${n+1}`+(MODRANK.includes(n+1)?'. Pick its new upgrade':'');}if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.mod){pickMod(d.mod);if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.boon){const c=boonCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.boon={id:d.boon,n:3};refresh();SND.shrine();note=`${BOONS[d.boon].n} is with you for 3 maps`;UI.town1();}renderNpc();}
  else if(d.hunt){const c=huntCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.hunt=d.hunt;SND.coin();note=`Good. The next boss carries what you want: ${SLOTN[d.hunt].toLowerCase()}`;UI.town1();}renderNpc();}
  else if(d.place){const n=npcs.find(n=>n.id===d.place);if(n&&P&&G.mode==='town'&&!anyOpen()){P.goal=n;SND.ui();}}
  else if(boardClick(d)){}
  else if(d.way){wayTab=d.way;SND.ui();renderWay();showLv();}
  else if(d.apex){apSel=d.apex;SND.ui();renderWay();}
  else if(d.fight)startApex(d.fight);
  else if(d.lv){selA=+d.lv;SND.ui();renderWay();}
  else if('enter' in d){SND.portal();startLevel(selA);}
  else if(d.again){SND.portal();startLevel(G.level);}
  else if(d.lvstep){selL=d.lvstep==='top'?topL():stepL(selL,+d.lvstep);prog.wl=selL===topL()?0:selL;SND.ui();renderWay();}
  else if(d.fav){prog.maps.fav=prog.maps.fav===+d.fav?null:+d.fav;const l=mapCards();if(prog.maps.fav!==null&&!l.some(c=>c.r===prog.maps.fav))l[0]=newCard(prog.maps.fav);SND.ui();renderWay();}
  else if(d.diff){mapDiff=+d.diff;SND.ui();renderWay();}
  else if(d.shuffle){if(inv.glimmer>=shuffleCost()){inv.glimmer-=shuffleCost();mapCards(true);SND.lid();}renderWay();}
  else if(d.card){const l=cardsNow(),c=d.card==='any'?pick(l):l[+d.card];if(c){SND.portal();startLevel(selL,null,c);}}
  else if(d.side){SND.portal();startLevel(G.riftMax?LAST:G.maxLevel,d.side);}
  else if(d.skin!==undefined){newSkin=d.skin||null;showTitle();SND.ui();}
  else if(d.look){newLook=d.look;newAsc=ascsOf(newLook)[0];newBuild=ASC[newAsc].b;showTitle();SND.equip(d.look==='void'?'armor':'gloves');}
  else if(d.newasc){newAsc=d.newasc;newBuild=ASC[newAsc].b;SND.ui();showTitle();}
  else if(d.newhero){pickNew=+d.newhero;pickAuto=false;eraseArm=-1;SND.ui();showTitle();}
  else if(d.hero){eraseArm=-1;const i=+d.hero;if(sameHero(i))startHero(i);else if(pickNew===i&&!titleIds[i]){pickNew=freeSlot();showTitle();if(pickNew>=0)startHero(pickNew);}else showTitle();}
  else if(d.erase){const i=+d.erase;titleSay='';if(!sameHero(i))eraseArm=-1;else if(eraseArm===i){if(!eraseHero(i))titleSay='This browser has no room left, so nothing was erased.';eraseArm=-1;}else eraseArm=i;showTitle();}
  else if('unerase' in d){titleSay=bringBack()?'':'This browser has no room left to bring a hero back.';showTitle();}
  else return false;
  if(!G.title)save();return true;}
function moveStash(it){syncStash();if(!inv.bag.includes(it)&&!inv.stash.includes(it)){note='That item is not in the stash any more';SND.deny();renderNpc();return;}const inBag=inv.bag.includes(it),to=inBag?inv.stash:inv.bag,max=inBag?STASH:BAG;if(to.length>=max){note=inBag?'The stash is full':'Your bag is full';SND.deny();}else{const k=inBag?'bag':'stash';inv[k]=inv[k].filter(i=>i!==it);it.id=uid++;(inBag?inv.stash:inv.bag).push(it);note='';SND.pickup();}save();renderNpc();}
