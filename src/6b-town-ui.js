// ============================================================ people and places in town
const LINES={
  smith:['If it bends, I can fix it. If it glows, stand back.','Corrupting is not a craft, it is a gamble. I will still do it.','Bring me something rare. My hands are getting bored.'],
  trade:['Everything here fell off a monster. Mostly.','New stock every time you clear a level. That is our deal.','No refunds. The last customer exploded.'],
  sage:['You cast like you are angry at the spell. Good. Let us use that.','Practice costs Glimmer. Ignorance costs more.'],
  capt:['Three jobs on the board. Pick your own order.','You kill them, I pay you. I like simple work.'],
};
const head=(n,line)=>`<div class="hd"><div><h2>${n.name}</h2><p>${line}</p></div><div class="rowx num" style="flex:none"><span class="cost g">${inv.glimmer} Glimmer</span><span class="cost p">${inv.prism} Prism${inv.prism===1?'':'s'}</span><button class="btn" data-close>Leave <span class="kb">Esc</span></button></div></div>`;
let who=null,line='',note='',selL=1,sigils=[];
function openNpc(n){who=n;note='';line=LINES[n.id]?pick(LINES[n.id]):'';P.goal=null;SND.talk(n.id);
  if(n.id==='way'){openWay();return;}
  if(n.id==='smith'){atSmith=true;msg='';openBook('items');
    // start on the worn item that has fallen furthest behind
    sel=Object.values(inv.equip).filter(i=>i&&!i.corrupted).sort((a,b)=>(a.ilvl||1)-(b.ilvl||1)||RK[b.rarity]-RK[a.rarity])[0]||null;renderBook();toast(prog.seen.orsa?'Orsa: '+line:'Orsa: Bring me gear you like and I make it as strong as you are. Found a rare crafting shard? Those are below your bag, each changes one stat you choose',prog.seen.orsa?3500:9000);prog.seen.orsa=1;save();return;}
  if(n.id==='capt'){const a=clamp(Math.floor((G.maxLevel-1)/10),0,5);if(prog.told!==a){prog.told=a;line=REALMS[a].story;}}
  openVeil('#vNpc');renderNpc();}
function renderNpc(){hideTip();$('#npc').innerHTML=head(who,line)+{trade:tradePage,sage:sagePage,capt:captPage,stash:stashPage}[who.id]()+(note?`<div class="msg" role="status">${esc(note)}</div>`:'');}

// ---- trader: stock changes with every level you clear
const price=it=>({magic:8,rare:45,relic:380,star:9999}[it.rarity]||4)+it.affixes.filter(a=>a.t===1).length*15+it.affixes.filter(a=>a.t===2).length*6;
function newStock(keep){if(keep&&prog.shop.length)return;prog.shop=Array.from({length:8},()=>{const it=makeItem(wpick([['magic',50],['rare',47],['relic',3]]),Math.min(G.maxLevel,prog.level+2));return{it,p:price(it)};});}
function tradePage(){return `<div class="goods">${prog.shop.map((o,i)=>`<button class="good1 r-${o.it.rarity}" data-buy="${i}" data-shop="${i}" ${inv.glimmer>=o.p?'':'disabled'}>${cell(o.it,null,{up:true}).replace(/<(\/?)button/g,'<$1span').replace(/data-item="\d+"/,'')}<span><b>${esc(o.it.name)}</b>${cost(o.p,'glimmer')}</span></button>`).join('')||'<p class="lab">Sold out. Clear a level and I will have more.</p>'}</div>
  <div class="altar" style="grid-template-columns:1fr 1fr"><button data-t="prism" ${inv.glimmer>=60?'':'disabled'}><b>Void Prism ${cost(60,'glimmer')}</b><span>Adds a stat to an item at Orsa. Also for sigils and Attunement</span></button><button data-t="gamble" ${inv.glimmer>=gambleCost()?'':'disabled'}><b>Mystery bundle ${cost(gambleCost(),'glimmer')}</b><span>A magic item or better. Once in a blue moon, much better</span></button></div>`;}
// ---- teacher: skill ranks and permanent growth
function sagePage(){const m=mastCost(),a=attCost();return `<div class="altar" style="grid-template-columns:1fr 1fr;margin:0 0 14px"><button data-t="mast" ${inv.glimmer>=m?'':'disabled'}><b>Mastery ${inv.mastery} ${cost(m,'glimmer')}</b><span>Forever: +3% damage with everything, +2 Life</span></button><button data-t="att" ${inv.prism>=a?'':'disabled'}><b>Attunement ${inv.attune} ${cost(a,'prism')}</b><span>Forever: +4% item rarity, +1% item quantity</span></button></div>
  <p class="lab" style="margin-bottom:10px">You can also do this anywhere in your spellbook, with ${kb('skills')}.</p><div class="four">${SLOTORD.map((s,i)=>spellCard(prog.skills[s]||BU().k[i],s,prog.skills[s]?0:KITLV[i])).join('')}</div>`;}
// ---- captain: three bounties at a time
const PLUR={gnasher:'Gnashers',husk:'Husks',spitter:'Spitters',brute:'Brutes',bloater:'Bloaters',hexer:'Hexers',leaper:'Leapers',archer:'Bone Archers',shaman:'Shamans',wisp:'Wisps'};
function newBounty(){
  const have=prog.bounties.map(b=>b.k+(b.arg||'')),mix=Object.entries(REALMS[Math.floor((G.maxLevel-1)/10)].mix),t=wpick(mix),w=mix.find(e=>e[0]===t)[1],s=1+G.maxLevel/30;
  const o=pick([{k:'kill',arg:t,n:Math.max(15,Math.round(w*ri(5,8)/5)*5),txt:'Slay '+PLUR[t],g:35},{k:'elite',n:ri(8,14),txt:'Slay rare monsters',g:45},{k:'boss',n:1,txt:'Defeat a Guardian',g:60,p:1},{k:'cache',n:2,txt:'Open Cursed Reliquaries',g:45,p:1},{k:'fissure',n:2,txt:'Close Fissures',g:50,p:1},{k:'clear',n:3,txt:'Clear levels',g:55}].filter(b=>!have.includes(b.k+(b.arg||''))&&!(G.maxLevel<4&&(b.k==='cache'||b.k==='fissure'))));
  o.have=0;o.g=Math.round(o.g*s*rnd(.9,1.2));if(Math.random()<.4)o.item='rare';else if(Math.random()<.3)o.p=(o.p||0)+1;return o;}
function fillBounties(){while(prog.bounties.length<3)prog.bounties.push(newBounty());}
function bounty(k,arg){for(const b of prog.bounties)if(b.k===k&&(!b.arg||b.arg===arg)&&b.have<b.n){b.have++;if(b.have>=b.n){toast(`Bounty done: ${b.txt}. Captain Toll has your reward`,4000);SND.rank();}}}
function captPage(){return `<div class="bn">${prog.bounties.map((b,i)=>{const d=b.have>=b.n;return `<article><div><h3 style="font-size:18px">${b.txt}</h3><span class="lab num">${Math.min(b.have,b.n)} of ${b.n}. Reward: </span>${cost(b.g,'glimmer')}${b.p?' '+cost(b.p,'prism'):''}${b.item?' <span style="color:#ffe066;font-weight:700">and a rare item</span>':''}</div>${d?`<button class="btn pri" data-claim="${i}">Claim reward</button>`:`<button class="btn" data-swap="${i}" ${inv.glimmer>=5?'':'disabled'}>Swap ${cost(5,'glimmer')}</button>`}<div class="bar"><i style="transform:scaleX(${clamp(b.have/b.n,0,1)})"></i></div></article>`;}).join('')}</div>`;}
// ---- stash
const STASH=120;
function stashPage(){const srt=l=>[...l].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot));const B=srt(inv.bag),S=srt(inv.stash);
  return `<div class="two stash"><section><h3 style="margin-bottom:8px">Your bag, ${B.length} of ${BAG}</h3><div class="grid" data-side="bag">${Array.from({length:BAG},(_,i)=>cell(B[i])).join('')}</div></section><section><h3 style="margin-bottom:8px">Stash, ${S.length} of ${STASH}</h3><div class="grid" data-side="stash">${Array.from({length:Math.max(STASH,S.length)},(_,i)=>cell(S[i])).join('')}</div></section></div><p class="lab" style="margin-top:10px">Click an item to move it across.</p>`;}

// ---- waygate: the whole campaign on one page
function openWay(){selL=G.riftMax&&selL>LAST?selL:G.maxLevel;sigils=sigils.filter(i=>SIGILS.some(s=>s.id===i));openVeil('#vDev');renderWay();}
const sigCost=()=>sigils.reduce((s,i)=>s+SIGILS.find(x=>x.id===i).cost,0);
function renderWay(){
  const I=levelInfo(selL),c=sigCost(),b=prog.best[selL],sg=G.maxLevel>=8;
  $('#dev').innerHTML=`<div class="hd" style="margin-bottom:12px"><h2>The Waygate</h2><button class="btn" data-close>Leave <span class="kb">Esc</span></button></div><div class="acts">${REALMS.map((r,a)=>{const off=G.maxLevel<=a*10;return `<div class="act ${off?'off':''}"><div><h3>${off?'Unknown':r.name}</h3><span class="lab">Act ${ROMAN[a]}</span></div><div class="lv num">${Array.from({length:10},(_,i)=>{const L=a*10+i+1,X=levelInfo(L),open=L<=G.maxLevel;return `<button data-lv="${L}" ${open?'':'disabled'} class="${L<G.maxLevel||G.riftMax?'done':open?'now':''} ${X.boss?'bs':''} ${L===selL?'on':''}" title="${open?X.name:'Not open yet'}">${L}</button>`;}).join('')}</div></div>`;}).join('')}
    ${G.riftMax?`<div class="act"><div><h3>Endless Rifts</h3><span class="lab">Best ${G.riftMax}</span></div><div class="rowx"><button class="btn" data-rift="-1" aria-label="Lower rift">−</button><b class="num" style="font:600 24px var(--head);min-width:44px;text-align:center">${selL>LAST?I.rift:G.riftMax}</b><button class="btn" data-rift="1" aria-label="Higher rift">+</button><button class="btn ${selL>LAST?'pri':''}" data-rift="0">Choose</button></div></div>`:''}</div>
  <div class="go"><section><div class="lab">${I.rift?`Monster level ${I.L}`:'Level '+I.L}, ${I.realm.name}</div><h3 style="font-size:25px;line-height:1.15">${I.name}</h3><p style="margin:6px 0 4px">${I.boss?`Guarded by <b style="color:#ff9a8a">${BOSSES[I.boss].name}</b>`:'A champion holds the way out'}</p><p class="lab">${b?`Your best time ${mmss(b)}. `:''}${prog.level<I.L-2?`You are level ${prog.level}. This will hurt.`:prog.level>I.L+3&&!I.rift?'You have outgrown this level, so it gives less experience.':'The more you slay, the richer the final hoard.'}</p>
    <button class="btn pri" style="width:100%;font-size:20px;padding:12px;margin-top:14px" data-enter ${c>inv.prism?'disabled':''}>Enter${c?`, ${c} Prism${c>1?'s':''}`:''}</button>${away?'<p class="lab" style="margin-top:6px">This closes the portal to the level you left.</p>':''}</section>
  <section>${sg?`<div class="rowx" style="justify-content:space-between;margin-bottom:6px"><h3 style="font-size:17px">Sigils, up to 3</h3><span class="cost p">${inv.prism} Prism${inv.prism===1?'':'s'}</span></div><div class="sig sm">${SIGILS.map(s=>`<button data-sig="${s.id}" class="${sigils.includes(s.id)?'on':''}"><b>${s.name}<span class="cost p" style="display:inline">${s.cost}</span></b><span>${s.d}</span><span class="bo">${s.b}</span></button>`).join('')}</div>`:'<p class="lab">Reach level 8 to use sigils, which make a level harder and richer.</p>'}</section></div>`;
}
function startLevel(L){const c=sigCost();if(c>inv.prism){sigils=[];return startLevel(L);}inv.prism-=c;G.modIds=[...sigils];computeMod();if(sigCost()>inv.prism)sigils=[];forgetLevel();closeAll(true);G.portalLatch=false;genRift(L);if(L===1&&prog.level===1)toast('Aim with the mouse and hold its buttons to cast. Kill the champion at the pink star on your map',9000);}
// ---- the portal at the end of a level
function openExit(){const next=G.info.rift?G.level+2:G.level+1,I=G.level===LAST?null:levelInfo(next);openVeil('#vNpc');who=null;$('#npc').innerHTML=`<div style="text-align:center;padding:10px 0 6px"><h2 style="font-size:30px">${G.info.name} cleared</h2><p class="lab" style="margin:6px 0 20px">${loot.filter(l=>l.landed&&!l.done&&!l.mine&&!hidden(l)&&RARITY[l.tier].beam).length?'There is still good loot on the floor.':'Where to?'}</p><div class="rowx" style="justify-content:center">${I?`<button class="btn pri" style="font-size:19px" data-next="${next}">${I.rift?I.name:`Level ${next}, ${I.name}`}</button>`:''}<button class="btn" style="font-size:19px" data-town>Back to town</button><button class="btn" style="font-size:19px" data-close>Stay a little longer</button></div></div>`;}

// clicks in these windows; returns true when it handled one
function townClick(d,t){
  if(d.buy){const o=prog.shop[d.buy];if(!o||inv.glimmer<o.p)return true;if(inv.bag.length>=BAG){note='Your bag is full';SND.deny();}else{inv.glimmer-=o.p;inv.bag.push(o.it);prog.shop.splice(d.buy,1);G.newBag++;SND.buy();note=`Bought ${o.it.name}`;if(RK[o.it.rarity]>2)UI.got(o.it.name,o.it.rarity);}renderNpc();}
  else if(d.t==='prism'){if(inv.glimmer>=60){inv.glimmer-=60;inv.prism++;SND.buy();note='Bought a Void Prism';}renderNpc();}
  else if(d.t==='gamble'){const r=gamble();note=r.msg;if(r.ok){G.newBag++;if(RK[r.it.rarity]>2)UI.got(r.it.name,r.it.rarity);}renderNpc();}
  else if(d.t==='mast'||d.t==='att'){DOIT[d.t]();note='';renderNpc();}
  else if(d.rank){const n=prog.ranks[d.rank]||0,c=rankCost(n);if(n<RANKMAX&&inv.glimmer>=c){inv.glimmer-=c;prog.ranks[d.rank]=n+1;refresh();SND.rank();note=`${SKILLS[d.rank].n} is now rank ${n+1}`+(MODRANK.includes(n+1)?'. Pick its new upgrade':'');}if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.mod){pickMod(d.mod);if($('#vNpc').classList.contains('on'))renderNpc();else{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}}
  else if(d.claim){const b=prog.bounties[d.claim];if(b&&b.have>=b.n){if(b.item&&inv.bag.length>=BAG){note='Make room in your bag first';SND.deny();}else{inv.glimmer+=b.g;inv.prism+=b.p||0;note=`You got ${b.g} Glimmer${b.p?` and ${b.p} Prism${b.p>1?'s':''}`:''}`;if(b.item){const it=makeItem('rare',Math.min(G.maxLevel+1,prog.level+3));inv.bag.push(it);G.newBag++;note+=`, plus ${it.name}`;}prog.bounties.splice(d.claim,1);fillBounties();SND.buy();SND.later(.2,'rank');}}renderNpc();}
  else if(d.swap){if(inv.glimmer>=5){inv.glimmer-=5;prog.bounties.splice(d.swap,1);fillBounties();SND.coin();}renderNpc();}
  else if(d.lv){selL=+d.lv;SND.ui();renderWay();}
  else if(d.rift){const n=clamp((selL>LAST?levelInfo(selL).rift:G.riftMax)+ +d.rift,1,G.riftMax);selL=LAST+n*2;SND.ui();renderWay();}
  else if(d.sig){if(sigils.includes(d.sig))sigils=sigils.filter(x=>x!==d.sig);else if(sigils.length<3)sigils.push(d.sig);else{SND.deny();return true;}SND.ui();renderWay();}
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
