// ============================================================ the windows of the altar, the mystery items and the captain's board
let altIt=null,altArm=false,altRun=null,altRes=null,revealed=null;
const itemBag=()=>[...inv.bag].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||b.id-a.id);
function altarPage(){const it=altIt,w=altRun,no=it?altarWhy(it):'',R=altRes;
  const c=(i,s)=>small(i,s).replace(/ sel"/,'"').replace('class="cell',`class="cell ${i&&i===it?'sel':''} ${i&&i.corrupted?'spent':''}`);
  const show=w?w.pic:R?R.pic:it?paint(picOf(it)):'',rar=w?w.r:R?R.r:it?it.rarity:'';
  return `<div class="alt ${w?'judge':''} ${R?'done o-'+R.o.k:''}"><section class="agear"><h4>Wearing</h4><div class="fworn">${SLOTS.map(s=>c(inv.equip[s],s)).join('')}</div><h4>Bag</h4><div class="fbag">${itemBag().map(i=>c(i)).join('')||'<p class="lab">Empty</p>'}</div></section>
  <section class="amid"><div class="apit ${rar?'r-'+rar:''}"><u></u><u></u><u></u>${show?`<div class="aitem">${show}</div>`:'<p>Put an item on the altar</p>'}${R?Array.from({length:22},(_,i)=>`<i style="--a:${i*163%360}deg;--d:${90+i*37%120}px;--t:${.5+i%5*.12}s"></i>`).join(''):''}</div>
   <div class="asay" role="status" style="--c:${R?R.o.c:'#e8dcc8'}">${w?'<p>It is listening</p>':R?`<h3>${R.o.n}</h3><p>${esc(R.txt)}</p>`:it?`<h3 class="r-${it.rarity}" style="color:var(--r)">${esc(it.name)}</h3><p>${no?no+'.':altArm?`There is no way back. 1 in 10 is lost forever.`:'Whatever happens, this item can never be changed again.'}</p>`:'<p>Any item will do, a legendary too. It works once per item.</p>'}</div>
   <div class="abtn">${w?'':R?`${R.o.k!=='gone'&&it&&inv.bag.includes(it)&&inv.equip[it.slot]!==it?'<button class="btn" data-altwear>Wear it</button>':''}<button class="btn pri" data-altnew>Another item</button>`:it?`<button class="btn pri ${altArm?'risk':''}" data-altgo ${no?'disabled':''}>${altArm?'Yes, risk it':'Offer it'} ${cost(altarCost(it),'prism')}</button>${altArm?'<button class="btn" data-altno>Keep it</button>':''}`:''}</div></section>
  <section class="aodds"><h4>What can happen</h4>${ODDS.map(o=>`<div class="${R&&R.o===o?'hit':''}" style="--c:${o.c}"><b class="num">${o.w}%</b><span><b>${o.n}</b>${o.d}</span></div>`).join('')}</section></div>`;}
function altarPick(it){if(altRun||!it)return;altIt=it;altArm=false;altRes=null;SND.ui();renderNpc();}
function altarGo(){const it=altIt,k={pic:paint(picOf(it)),r:it.rarity},r=offer(it);altArm=false;if(!r.ok){note=r.msg;renderNpc();return;}note='';save();Cloud.queue(hid,true);altRun=k;SND.altar();const run=altRun;renderNpc();
  setTimeout(()=>{if(altRun!==run)return;altRun=null;altRes={...k,o:r.o,txt:r.txt};if(r.o.k==='gone')altIt=null;SND.verdict(r.o.k);if(who&&who.id==='altar'&&$('#vNpc').classList.contains('on'))renderNpc();else toast(`The altar: ${r.o.n}. ${r.txt}`,5000);},1750);}

// ---- Pell's mystery shelf. The lid stays shut for a moment, because that moment is the whole point
function mysteryRow(){return `<h3 class="mh">Mystery items <small>You pick the kind. ${relicOdds().toFixed(1)}% legendary, and better with every miss</small></h3><div class="myst">${SLOTS.map(s=>`<button data-myst="${s}" ${inv.glimmer>=mysteryCost(s)?'':'disabled'}>${paint(slotPic(s))}<b>${SLOTN[s]}</b>${cost(mysteryCost(s),'glimmer')}</button>`).join('')}</div>`;}
function revealPage(){const v=revealed,it=v.it,s=it.slot,g=salvageValue(it),mine=inv.bag.includes(it);
  return v.shut?`<div class="reveal shut">${paint(slotPic(s))}<p>${SLOTN[s]}</p></div>`:`<div class="reveal r-${it.rarity}"><u></u>${itemHtml(it)}<div class="rowx">${v.again&&mine?`<button class="btn" data-mscrap>Salvage for ${g.g} Glimmer${g.p?`, ${g.p} Prism${g.p>1?'s':''}`:''}</button>`:''}${v.again?`<button class="btn pri" data-myst="${s}" ${inv.glimmer>=mysteryCost(s)?'':'disabled'}>Again ${cost(mysteryCost(s),'glimmer')}</button>`:''}<button class="btn" data-mback>${v.again?'Back to the shop':'Thank you'}</button></div></div>`;}
function unveil(it,again,wait=750){const v=revealed={it,again,shut:true};note='';renderNpc();SND.lid();
  setTimeout(()=>{if(revealed!==v)return;v.shut=false;if(RK[it.rarity]>2)UI.got(it.name,it.rarity);if(it.rarity==='star')SND.starLand();else SND.drop(it.rarity);if($('#vNpc').classList.contains('on'))renderNpc();},wait);}

// ---- the board
const rwPic=r=>r.k==='glim'?paint(PICN.glimmer):r.k==='prism'?paint(PICN.prism):r.k==='shard'?paint(PICN[r.id]):r.k==='relic'?`<i class="q">?</i>`:paint(slotPic(r.slot));
const JOBN={3:'Wanted',2:'Challenge',1:'Ordinary work'};
function captPage(){const n=prog.stamps||0,full=n>=STAMPS;return `<div class="card12 ${full?'full':''}"><div><h3>The captain's chest</h3><p class="lab">Every job earns stamps. ${STAMPS} stamps buy a legendary, no luck needed.</p></div><div class="stamps">${Array.from({length:STAMPS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${full?'<button class="btn pri" data-chest>Open the chest</button>':`<b class="num">${n} of ${STAMPS}</b>`}</div>
  <div class="jobs">${prog.bounties.map((b,i)=>{const d=b.have>=b.n;return `<article class="j${b.t} ${d?'done':''}"><header><span>${JOBN[b.t]}</span><span class="st">${'<i class="on"></i>'.repeat(b.t)}</span></header><h3>${esc(b.k==='wanted'?b.arg:b.txt)}</h3><p>${b.d}.</p>${b.n>1?`<div class="bar"><i style="transform:scaleX(${clamp(b.have/b.n,0,1)})"></i></div><span class="lab num">${b.have} of ${b.n}</span>`:''}<h4>${d?'Pick your reward':'You may pick one'}</h4><div class="rws">${b.rw.map((r,k)=>`<${d?`button data-claim="${i}:${k}"`:'div'} class="${r.k==='relic'?'r-relic':r.k==='item'?'r-rare':''}">${rwPic(r)}<span>${rwText(r)}</span></${d?'button':'div'}>`).join('')}</div>${d?'':`<button class="btn swap" data-swap="${i}" ${inv.glimmer>=5?'':'disabled'}>Other job ${cost(5,'glimmer')}</button>`}</article>`;}).join('')}</div>`;}
function gambleClick(d){
  if('altgo' in d){if(altArm)altarGo();else{altArm=true;SND.ui();renderNpc();}}
  else if('altno' in d){altArm=false;altIt=null;SND.ui();renderNpc();}
  else if('altnew' in d){altIt=altRes=null;altArm=false;SND.ui();renderNpc();}
  else if('altwear' in d){if(altIt&&inv.bag.includes(altIt)){equip(altIt);altIt=altRes=null;renderNpc();}}
  else if(d.myst){if(revealed&&revealed.shut)return true;const r=mystery(d.myst);if(r.ok)unveil(r.it,true);else{revealed=null;note=r.msg;SND.deny();renderNpc();}}
  else if('mscrap' in d){const it=revealed&&revealed.it;revealed=null;if(it&&inv.bag.includes(it)){quickSalvage(it);note='';}renderNpc();}
  else if('mback' in d){revealed=null;note='';SND.ui();renderNpc();}
  else if(d.claim){const [i,k]=d.claim.split(':'),r=claim(prog.bounties[+i],+k);note=r.msg;if(!r.ok)SND.deny();else if(r.it)unveil(r.it,false,500);else{SND.buy();SND.later(.2,'rank');}if(!r.it)renderNpc();}
  else if('chest' in d){const r=openChest();if(r.ok){SND.chest();unveil(r.it,false,1100);}else{note=r.msg;SND.deny();renderNpc();}}
  else if(d.swap){const b=prog.bounties[+d.swap];if(b&&inv.glimmer>=5){inv.glimmer-=5;prog.bounties.splice(+d.swap,1);prog.bounties.push(newBounty(b.t));fillBounties();SND.coin();}renderNpc();}
  else return false;
  return true;}
