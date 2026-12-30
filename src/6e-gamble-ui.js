// ============================================================ the windows of the altar, the mystery items and the captain's board
let armAt=0; // a double click is one click: it never confirms its own question
let altIt=null,altArm=false,altRun=null,altRes=null,revealed=null;
const itemBag=()=>[...inv.bag].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||b.id-a.id);
function altarPage(){const it=altIt,w=altRun,no=it?altarWhy(it):'',R=altRes;
  const c=(i,s)=>small(i,s).replace(/ sel"/,'"').replace('class="cell',`class="cell ${i&&i===it?'sel':''} ${i&&i.corrupted?'spent':''}`);
  const show=w?w.pic:R?R.pic:it?paint(picOf(it)):'',rar=w?w.r:R?R.r:it?it.rarity:'';
  return `<div class="alt ${w?'judge':''} ${R?'done o-'+R.o.k:''}"><section class="agear"><h4>Wearing</h4><div class="fworn">${WORN.map(s=>c(inv.equip[s],s)).join('')}</div><h4>Bag</h4><div class="fbag">${itemBag().map(i=>c(i)).join('')||'<p class="lab">Empty</p>'}</div></section>
  <section class="amid"><div class="apit ${rar?'r-'+rar:''}"><u></u><u></u><u></u>${show?`<div class="aitem">${show}</div>`:'<p>Put an item on the altar</p>'}${R?Array.from({length:22},(_,i)=>`<i style="--a:${i*163%360}deg;--d:${90+i*37%120}px;--t:${.5+i%5*.12}s"></i>`).join(''):''}</div>
   <div class="asay" role="status" style="--c:${R?R.o.c:'#e8dcc8'}">${w?'<p>It is listening</p>':R?`<h3>${R.o.n}</h3><p>${esc(R.txt)}</p>`:it?`<h3 class="r-${it.rarity}" style="color:var(--r)">${esc(it.name)}</h3><p>${no?no+'.':altArm?`There is no way back. 1 in 10 is lost forever.`:'Whatever happens, this item can never be changed again.'}</p>`:'<p>Any item will do, a legendary too. It works once per item.</p>'}</div>
   <div class="abtn">${w?'':R?`${R.o.k!=='gone'&&it&&inv.bag.includes(it)&&!spotOf(it)?'<button class="btn" data-altwear>Wear it</button>':''}<button class="btn pri" data-altnew>Another item</button>`:it?`<button class="btn pri ${altArm?'risk':''}" data-altgo ${no?'disabled':''}>${altArm?'Yes, risk it':'Offer it'} ${cost(altarCost(it),'prism')}</button>${altArm?'<button class="btn" data-altno>Keep it</button>':''}`:''}</div></section>
  <section class="aodds"><h4>What can happen</h4>${ODDS.map(o=>`<div class="${R&&R.o===o?'hit':''}" style="--c:${o.c}"><b class="num">${o.w}%</b><span><b>${o.n}</b>${o.d}</span></div>`).join('')}</section></div>`;}
function altarPick(it){if(altRun||!it)return;altIt=it;altArm=false;altRes=null;SND.ui();renderNpc();}
function altarGo(){const it=altIt,k={pic:paint(picOf(it)),r:it.rarity},r=offer(it);altArm=false;if(!r.ok){note=r.msg;renderNpc();return;}note='';save();Cloud.queue(hid,true);altRun=k;SND.altar();const run=altRun;renderNpc();
  setTimeout(()=>{if(altRun!==run)return;altRun=null;altRes={...k,o:r.o,txt:r.txt};if(r.o.k==='gone')altIt=null;SND.verdict(r.o.k);if(who&&who.id==='altar'&&$('#vNpc').classList.contains('on'))renderNpc();else toast(`The altar: ${r.o.n}. ${r.txt}`,5000);},1750);}

// ---- Pell's mystery shelf. The lid stays shut for a moment, because that moment is the whole point
function mysteryRow(){return `<h3 class="mh">Mystery items <small>You pick the kind. ${relicOdds().toFixed(1)}% legendary, and better with every miss</small></h3><div class="myst">${[...SLOTS,'off'].flatMap(s=>s==='weapon'&&kindsOf().length>1?kindsOf().map(k=>[s,k]):[[s]]).map(([s,k])=>`<button data-myst="${k?s+':'+k:s}" ${inv.glimmer>=mysteryCost(s)?'':'disabled'}>${paint(k?PICN[poolOf(k,1)[0]]:slotPic(s))}<b>${k?WNAME[k]:SLOTN[s]}</b>${cost(mysteryCost(s),'glimmer')}</button>`).join('')}</div>`;}
function revealPage(){const v=revealed,it=v.it,s=it.slot,g=salvageValue(it),mine=inv.bag.includes(it);
  // every button has a place of its own at the bottom and stays there, also while the lid is shut, so you can press Again as fast as you like
  const wear=!v.shut&&mine&&isUpgrade(it),b=(on,h)=>on?h:'<span></span>',box=(h,k)=>`<div class="reveal ${k}">${v.shut?'':'<u></u>'}<div class="rvi">${h}</div><p class="rvn" role="status">${v.note?esc(v.note):''}</p><div class="rvb ${v.again?'':'two'}">${b(wear,'<button class="btn pri" data-mwear>Wear it</button>')}${v.again?b(!v.shut&&mine,`<button class="btn" data-mscrap>Salvage ${cost(g.g,'glimmer')}${g.p?cost(g.p,'prism'):''}</button>`)+`<button class="btn pri" data-myst="${v.k||s}" ${!v.shut&&inv.glimmer>=mysteryCost(s)?'':'disabled'}>Again ${cost(mysteryCost(s),'glimmer')}</button>`:''}<button class="btn" data-mback ${v.shut?'disabled':''}>${v.again?'Back to the shop':'Thank you'}</button></div></div>`;
  return v.shut?box(`${paint(slotPic(s))}<p>${SLOTN[s]}</p>`,'shut'):box(v.gone?'':itemHtml(it),'r-'+(v.gone?'common':it.rarity));}
function unveil(it,again,wait=750){const v=revealed={it,again,shut:true,k:typeof again==='string'?again:''};note='';renderNpc();SND.lid();
  setTimeout(()=>{if(revealed!==v)return;v.shut=false;if(RK[it.rarity]>2)UI.got(it.name,it.rarity);if(it.rarity==='star')SND.starLand();else SND.drop(it.rarity);if($('#vNpc').classList.contains('on'))renderNpc();},wait);}

// ---- the board
const keyPic=k=>`<i class="keyp" style="--c:${APEX[k].c}"><u></u></i>`,rwPic=r=>r.k==='key'?keyPic(r.id):r.k==='glim'?paint(PICN.glimmer):r.k==='prism'?paint(PICN.prism):r.k==='shard'?paint(PICN[r.id]):r.k==='relic'?`<i class="q">?</i>`:paint(slotPic(r.slot));
const JOBN={3:'Wanted',2:'Challenge',1:'Ordinary work'},jobDone=b=>b.have>=b.n;
const JOBI={3:'<path d="M12 3c-5 0-8 3.300-8 7.500 0 2.700 1.200 4.300 3 5.500v3h10v-3c1.800-1.200 3-2.800 3-5.500C20 6.300 17 3 12 3z"/><path d="M10 22v-3M14 22v-3"/><circle class="g" cx="9" cy="11" r="1.900"/><circle class="g" cx="15" cy="11" r="1.900"/>',2:'<circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5M12 2.500v3"/>',1:'<path d="M4 20L17 7l3-4-4 3L3 19zM20 20L7 7M5.500 16.500l3 3M18.500 16.500l-3 3"/>'};
const jobIcon=b=>`<svg class="ji" viewBox="0 0 24 24">${jobDone(b)?'<path d="M4 12.500l5.500 5.500L20 6.500"/>':JOBI[b.t]}</svg>`;
// a job you already worked on asks once before you swap it away
let swapArm=null;
// finished jobs stand first and look like a prize. A job you have not seen yet carries a ribbon
function captPage(){const n=prog.stamps||0,full=n>=STAMPS,L=prog.bounties.map((b,i)=>[b,i]).sort((a,b)=>jobDone(b[0])-jobDone(a[0])),ready=L.filter(([b])=>jobDone(b)).length;
  const rw=(b,i,d)=>b.rw.map((r,k)=>`<${d?`button data-claim="${i}:${k}"`:'div'} class="${r.k==='relic'?'r-relic':r.k==='item'?'r-rare':''}">${rwPic(r)}<span>${rwText(r)}${r.k==='shard'?`<small>${SHARDS[r.id].s}</small>`:''}</span></${d?'button':'div'}>`).join('');
  const out=`<div class="card12 ${full?'full':''}"><div><h3>The captain's chest</h3><p class="lab">All jobs count at once and earn stamps. ${STAMPS} stamps open the chest: a legendary, and ${keyDeep()?'a key piece for a great boss':'rare currencies'}.</p></div><div class="stamps">${Array.from({length:STAMPS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${full?'<button class="btn pri" data-chest>Open the chest</button>':`<b class="num">${n} of ${STAMPS}</b>`}</div>
  ${ready?`<p class="jready">${ready>1?ready+' jobs are':'One job is'} done. Pick your reward</p>`:''}<div class="jobs">${L.map(([b,i])=>{const d=jobDone(b);return d?`<article class="fin"><header>${jobIcon(b)}<span>Done</span><span class="st">${'<i class="on"></i>'.repeat(b.t)}</span></header><h3>${esc(b.k==='wanted'?b.arg:b.txt)}</h3><h4>Pick one</h4><div class="rws">${rw(b,i,1)}</div></article>`:
   `<article class="j${b.t} ${b.nw?'fresh':''}"><header>${jobIcon(b)}<span>${JOBN[b.t]}</span>${b.nw?'<em>New</em>':''}<span class="st">${'<i class="on"></i>'.repeat(b.t)}</span></header><h3>${esc(b.k==='wanted'?b.arg:b.txt)}</h3><p>${b.d}.</p><div class="jb"><div class="bar"><i style="transform:scaleX(${clamp(b.have/b.n,0,1)})"></i></div><b class="num">${b.have} of ${b.n}</b></div><h4>Reward, one of these</h4><div class="rws">${rw(b,i,0)}</div><button class="btn swap ${swapArm===b?'bad':''}" data-swap="${i}" ${inv.glimmer>=5?'':'disabled'}>${swapArm===b?`Lose ${b.have} of ${b.n}?`:'Other job'} ${cost(5,'glimmer')}</button></article>`;}).join('')}</div>`;
  for(const b of prog.bounties)b.nw=0;return out;}
// the same jobs while you play, top left
const trackHtml=()=>prog.bounties.length?`<h4>Bounties</h4>${prog.bounties.map(b=>{const d=jobDone(b);return `<div class="tj ${d?'fin':''}">${jobIcon(b)}<span><b>${esc(b.k==='wanted'?b.arg:b.txt)}</b>${d?`<small>${G.mode==='town'?'Reward at the barracks':'Done'}</small>`:b.n>1?`<u><i style="transform:scaleX(${clamp(b.have/b.n,0,1).toFixed(3)})"></i></u>`:`<small>${b.k==='wanted'&&G.wanted?'Here, see your map':JOBN[b.t]}</small>`}</span>${!d&&b.n>1?`<em class="num">${b.have}/${b.n}</em>`:''}</div>`;}).join('')}`:'';
function gambleClick(d){
  if('altgo' in d){if(altArm){if(!twice(armAt))altarGo();}else{altArm=true;armAt=performance.now();SND.ui();renderNpc();}}
  else if('altno' in d){altArm=false;altIt=null;SND.ui();renderNpc();}
  else if('altnew' in d){altIt=altRes=null;altArm=false;SND.ui();renderNpc();}
  else if('altwear' in d){if(altIt&&inv.bag.includes(altIt)){equip(altIt);altIt=altRes=null;renderNpc();}}
  else if(d.myst){if(revealed&&revealed.shut)return true;const r=mystery(d.myst);if(r.ok)unveil(r.it,d.myst);else{if(revealed)revealed.note=r.msg;else note=r.msg;SND.deny();renderNpc();}}
  else if('mwear' in d){const it=revealed&&revealed.it;if(it&&inv.bag.includes(it)){equip(it);if(!inv.bag.includes(it)){save();if(revealed.again)revealed.note=`You wear ${it.name}`;else{revealed=null;note=`You wear ${it.name}`;}}}renderNpc();}
  else if('mscrap' in d){const it=revealed&&revealed.it;if(it&&inv.bag.includes(it))quickSalvage(it);if(!it||!inv.bag.includes(it)){revealed.gone=true;revealed.note='Salvaged';}renderNpc();}
  else if('mback' in d){revealed=null;note='';SND.ui();renderNpc();}
  else if(d.claim){const [i,k]=d.claim.split(':'),r=claim(prog.bounties[+i],+k);note=r.msg;if(!r.ok)SND.deny();else if(r.it)unveil(r.it,false,500);else{SND.buy();SND.later(.2,'rank');}if(!r.it)renderNpc();}
  else if('chest' in d){const r=openChest();if(r.ok){SND.chest();unveil(r.it,false,1100);}else{note=r.msg;SND.deny();renderNpc();}}
  else if(d.swap){const b=prog.bounties[+d.swap];if(b&&b.have>0&&swapArm!==b){swapArm=b;armAt=performance.now();SND.ui();}else if(b&&b.have>0&&twice(armAt));else if(b&&inv.glimmer>=5){swapArm=null;inv.glimmer-=5;prog.bounties.splice(+d.swap,1);prog.bounties.push(newBounty(b.t));fillBounties();SND.coin();}renderNpc();}
  else return false;
  return true;}
