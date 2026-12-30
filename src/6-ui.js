// ============================================================ interface
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(b,extra='')=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" ${extra}>${b}</svg>`;
const F='fill="currentColor" stroke="none"',S2='fill="currentColor" fill-opacity=".28"';
const ICON={
  weapon:`<path d="M5 27 19 13"/><path d="M8 27l-3-3M15 13l4 4" /><path ${S2} d="M23 3l5 5-4 7-7-7z"/><path ${F} d="M23.5 7l2 2-2 3-2.5-2.5z"/>`,
  helm:`<path ${S2} d="M6 27V16C6 9 10 5 16 5s10 4 10 11v11h-7V17h-6v10z"/><path d="M16 2v9M6 17h7M19 17h7"/>`,
  armor:`<path ${S2} d="M10 5l6 3 6-3 6 6-5 4v12H9V15l-5-4z"/><path d="M16 12v15M9 20h14"/>`,
  gloves:`<path ${S2} d="M10 28V19l-5-6 2.5-2L11 14V7a1.7 1.7 0 0 1 3.4 0V5a1.7 1.7 0 0 1 3.4 0v2a1.7 1.7 0 0 1 3.4 0v3a1.7 1.7 0 0 1 3.3 0v8l-2 4v6z"/><path d="M10 24h12"/>`,
  boots:`<path ${S2} d="M10 4h9v14l8 4v6H10z"/><path d="M10 9h9M10 24h17"/>`,
  ring:`<circle cx="16" cy="20" r="8.5"/><path ${S2} d="M16 2.5l5 4.5-5 6-5-6z"/>`,
  amulet:`<path d="M6 4c0 8 4 12 10 13 6-1 10-5 10-13"/><path ${S2} d="M16 16l5 6-5 7-5-7z"/>`,
  spark:`<path d="M5 27 24 8M5 27l22-6M5 27 11 5"/><circle ${F} cx="25" cy="7" r="2.6"/><circle ${F} cx="27.5" cy="20.5" r="2.2"/><circle ${F} cx="11.5" cy="4.5" r="2.2"/>`,
  nova:`<path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5l-22.6 13M12.5 4.5 16 8l3.5-3.5M12.5 27.5 16 24l3.5 3.5M5 14l4.5-1-1-4.6M27 18l-4.5 1 1 4.6M27 14l-4.5-1 1-4.6M5 18l4.5 1-1 4.6"/>`,
  meteor:`<circle ${S2} cx="11" cy="21" r="7"/><path d="M14 11 24 2M19 14 30 5M21 20l8-6"/><path ${F} d="M9 18l4 1 1 4-4 1-2-3z"/>`,
  arc:`<path ${S2} d="M18 2 7 17h7l-3 13 14-18h-8l4-10z"/>`,
  cyclone:`<path d="M16 5a11 11 0 0 1 10.5 8M26 21a11 11 0 0 1-13 6M6 24A11 11 0 0 1 8 8"/><path ${F} d="M23 14l7-1-2-7zM15 23l-4 5 6 3zM12 9 6 5 5 12z"/><circle ${F} cx="16" cy="16" r="2.5"/>`,
  well:`<path d="M16 16a3 3 0 1 1 3 3c-4 0-7-2-7-6s4-7 8-6 8 5 7 11-7 10-13 9S3 20 4 13"/>`,
  lance:`<path d="M3 29 27 5"/><path ${S2} d="M29 3l-3 9-6-6z"/><path d="M4 21 15 10M11 28l11-11" opacity=".55"/>`,
  totem:`<path ${S2} d="M12 28V14h8v14z"/><path d="M8 28h16M12 19h8M12 24h8"/><path ${S2} d="M16 2l4 5-4 5-4-5z"/><path d="M5 8l3 2M27 8l-3 2M5 15l3-1M27 15l-3-1"/>`,
  flask:`<path d="M12 3h8M13 3v7L7 21c-2 4 0 8 4 8h10c4 0 6-4 4-8l-6-11V3"/><path ${F} d="M9.5 19h13l2 4c1 2 0 4-3 4h-11c-3 0-4-2-3-4z"/>`,
  orb:`<circle ${S2} cx="16" cy="16" r="6"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M22.5 22.5L26 26M26 6l-3.5 3.5M9.5 22.5L6 26"/>`,
  tempest:`<path ${S2} d="M8 15a5 5 0 0 1 1-9.800 7 7 0 0 1 13-.2 5 5 0 0 1 2 10z"/><path ${F} d="M12 16h4l-2 5h3l-6 9 1.500-7H9.500z"/><path d="M21 19l-2 5h3l-3 5M7 19l-1.500 4"/>`,
  cinder:`<circle ${S2} cx="20" cy="12" r="7.500"/><path d="M14 17 4 28M18 19.500 11 29M12.500 13 3 20"/><path ${F} d="M20 6.500c.5 3 4 4 3.500 7.500a3.700 3.700 0 0 1-7.200-.4c0-1.600 1-2.200 1.300-3.600 1 .5 1.500 1 1.700 2 .6-1.700.2-3.700.7-5.500z"/>`,
  combust:`<path ${S2} d="M16 2l3 7 7-4-3 7 7 3-7 3 4 7-7-3-3 8-3-8-8 3 4-7-7-2 7-4-4-7 7 4z"/><circle ${F} cx="16" cy="15.500" r="3.200"/>`,
  phoenix:`<path ${S2} d="M16 27c-1-4-1-6-3-8-4 1-8-1-10-8 4 2 6 1 8 1-1-3 0-6 0-8 3 2 4 5 5 7 1-2 2-5 5-7 0 2 1 5 0 8 2 0 4 1 8-1-2 7-6 9-10 8-2 2-2 4-3 8z"/><path ${F} d="M16 10l2 4-2 4-2-4z"/><path d="M12 28l2-4M20 28l-2-4"/>`,
  cleave:`<path ${S2} d="M4 21C6 9 17 2 29 5 20 8 13 14 11 27c-2-2-4.500-4-7-6z"/><path d="M14 28c2-8 7-14 15-17" opacity=".6"/>`,
  leap:`<path d="M5 22C7 8 17 4 23 13" stroke-dasharray="3.500 3.500"/><path ${S2} d="M24 21l4-9-9 2z"/><path d="M12 28h18M15 24l-4-3M27 24l4-3M21 27v-3"/>`,
  guard:`<path ${S2} d="M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z"/><path d="M16 9c-4 2-5 5-3 7s3 4 0 7M20 11c-2 2-2 4 0 6"/>`,
  harrow:`<path ${S2} d="M3 27l3-11 3 11zM10 27l4-17 4 17zM19 27l5-24 5 24z"/><path d="M2 28h28"/>`,
  wave:`<path ${S2} d="M4 28C5 18 8 20 9 12c3 3 3 6 3 8 2-4 2-9 5-15 1 6 5 9 4 15 1-1 2-3 2-5 3 4 5 8 5 13z"/>`,
  dash:`<path d="M4 9h11M2 16h13M4 23h11"/><path ${S2} d="M17 6l12 10-12 10 4-10z"/>`,
  glimmer:`<path fill="#ecd2a0" stroke="#fff3d6" stroke-width="1.5" d="M16 3l8 12-8 14-8-14z"/>`,
  prism:`<path fill="#d8309e" stroke="#ffb0ee" stroke-width="1.5" d="M16 3l12 21H4z"/><path stroke="#ffd8f6" stroke-width="1.5" d="M16 3v21"/>`,
};
ICON.ring2=ICON.ring;ICON.off='<path stroke-width="2" fill="none" d="M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z"/><circle cx="16" cy="14" r="4"/>';
const icon=(k,x)=>svg(ICON[k],x);
// ---- painted item pictures, one sheet of 8 by 10: bases first, then Relics, Starforged and currency
const PICN={};[...SLOTS.flatMap(k=>BASES[k].filter(b=>!RESITEMS.includes(b)&&!NEWBASE.includes(b))),...RELICS.filter(r=>!['rogue','hunt'].includes(r.cls)&&!r.late).map(r=>r.name),...STARS.map(r=>r.name),'glimmer','prism','flask',...NEWBASES,'sever','anchor','whet','zenith','soul','starsword',...CLASSES.rogue.weapons,...RELICS.filter(r=>r.cls==='rogue'&&!r.late).map(r=>r.name),'stardagger',...NEWLEG.map(r=>r.name),'temper','chaos','seed','twist','crown',...RESITEMS,...ARCHREL.map(r=>r.name),...CLASSES.sun.weapons,...SUNREL.map(r=>r.name),'Hunting Bow','Horn Bow','Star Bow',...BOWREL.map(r=>r.name),...WEAPONS2,...VREL.map(r=>r.name),...WARWEAP,...WARREL.map(r=>r.name),'starwar',...APREL.filter(r=>r.apex!=='sky'&&r.apex!=='snuffer').map(r=>r.name),...TOXREL.map(r=>r.name),'ruin','twin',...Object.keys(APEX).map(coreId).filter(k=>SHARDS[k])].forEach((n,i)=>PICN[n]=i);
NEWPICS.forEach((n,i)=>PICN[n]=208+i);PICN.eternal=239;for(const r of [...CHAINREL,...LOWREL2])PICN[r.name]=PICN[r.base];PICN['Mantle of the Last Dawn']=110;PICN['Band of the Broken Sky']=54;PICN['The First Shard']=29;PICN[TOOTH.name]=PICN['Bone Charm'];PICN['Hands of the Snuffer']=PICN['Hands of the Pyre'];PICN["Wick's End"]=PICN['Eye of the Gale'];PICN['The Caged Flame']=PICN['Heart of the Throne'];PICN['Buckler']=PICN['Round Shield'];PICN['Moon Buckler']=PICN['Knight Shield'];PICN['Spiked Buckler']=PICN['Tower Shield'];PICN['Phantom Dagger']=PICN.Coldlight;PICN['Moon Katana']=PICN['Silent Tide'];PICN['War Glaive']=PICN.Moonrakes;PICN['Storm Sword']=PICN['The Last Thunder'];
const picOf=it=>it.base==='Starforged Rod'&&prog.look==='war'?PICN.starwar:it.base==='Starforged Rod'&&['rogue','hunt'].includes(prog.look)?PICN.stardagger:it.base==='Starforged Rod'&&prog.look==='void'?PICN.starsword:(it.rarity==='relic'||it.rarity==='star'?PICN[it.name]:undefined)??PICN[it.base]??PICN[BASES[it.slot][0]],PICS=new Image();PICS.src='assets/items8.webp';
const paint=i=>`<i class="pic" style="background-position:${i%8/7*100}% ${Math.floor(i/8)/(PICROWS-1)*100}%"></i>`;
const hexs=n=>'#'+n.toString(16).padStart(6,'0'), pct=v=>(v>=0?'+':'−')+Math.abs(v*100).toFixed(Math.abs(v)<.0995?1:0)+'%';
const cost=(n,c)=>`<span class="cost ${c==='glimmer'?'g':'p'}">${n} ${c==='glimmer'?'Glimmer':curName('prism',n===1?1:2)}</span>`;

// ---- item description, shared by the tooltip and the detail pane
const SLOTN={weapon:'Weapon',helm:'Helm',armor:'Body armour',gloves:'Gloves',boots:'Boots',ring:'Ring',amulet:'Amulet',get off(){return usesQuiver()?'Quiver':'Small Shield';},ring2:'Ring'};
const slotNm=it=>it.slot==='off'?isQuiver(it)?'Quiver':'Small Shield':SLOTN[it.slot];
const helps=a=>{if(PEN[a])return `<small>${a==='pda'?'For Void, Poison and Shadow Damage. ':''}${penUse(a)?'For monsters and bosses that resist':'None of your skills'}</small>`;if(a==='dmg')return '<small>All your skills</small>';if(a!=='xproj'&&!ELK[a]&&!TAGS.includes(a))return '';const l=Object.values(prog.skills).filter(k=>k&&boosts(a,k));return `<small>${l.length?l.length===Object.values(prog.skills).filter(Boolean).length?'All your skills':l.map(k=>skName(k)).join(', '):'None of your skills'}</small>`;};
// a set: its pieces, the ones you wear lit up, and what two, three and four of them give
function setBox(S,it){const has=p=>WORN.some(s=>inv.equip[s]&&inv.equip[s].special===p),worn=it&&has(it.special)?0:1,n=setCount(S),row=(k,t)=>`<div class="${n>=k?'on':it&&worn&&n+1>=k?'near':''}"><b>${k}</b><span>${t}</span></div>`;
  return `<div class="setb" style="--c:${EL[BUILDS[S.id].el].c}"><h4>${S.n} <small>${n} worn, for ${BUILDS[S.id].n}</small></h4><p>${S.p.map(p=>`<span class="${has(p)?'on':''}">${setPiece(p).name}</span>`).join(', ')}</p>${row(2,setTxt(S.s2))}${row(3,setTxt(S.s3))}${row(4,S.t4)}</div>`;}
const AFFN={arm:'Armour',eva:'Evasion',es:'Energy Shield',wdmg:'Damage'};
const tierTxt=it=>{const t=topTier(it),f=foundLv(it);return `${it.fl&&it.fl<it.ilvl?`Found at level ${f}. `:''}Can hold <b class="t${t}">T${t}</b> stats${t>1?`, T${t-1} from item level ${TIERLV[t-1]}`:', the best there is'}`;};
// what an item is, in a few words: how many hands it takes and what kind it is
const KINDN={wand:'staff',staff:'staff',wand1:'wand',sabre:'sabre',sword:'sword',hammer:'hammer',dagger:'dagger',bow:'bow',shield:'weapon and shield',great:'axe',dual:'axe',any:'weapon'},BASEN={'Soldier Blade':'sword','Moon Katana':'katana','War Glaive':'glaive','Storm Sword':'sword','Serpent Blade':'dagger'};
function typeTxt(it){if(it.slot==='weapon')return handKind(it)==='bow'?`${it.rarity!=='relic'&&BASEN[it.base]||'Bow'}, goes with a quiver`:`${twoH(it)?'Two-handed':'One-handed'} ${it.rarity!=='relic'&&BASEN[it.base]||KINDN[kindOf(it)]||'weapon'}`;if(it.slot==='off')return isQuiver(it)?'Quiver, goes with a bow':'Small shield, left hand';const w=WEIGHTN[weightOf(it)];return SLOTN[it.slot]+(w?', '+w.toLowerCase():'');}
function itemHtml(it,cmp=true){
  const line=a=>{const rng=a.lo!==undefined&&a.lo!==a.hi?`${affV(it,a,a.lo)}–${affV(it,a,a.hi)}`:'';if(a.bd)return `<div class="af base"><span>${AFFN[a.id]} <b>${num(a.v)}</b></span><i>${rng}</i></div>`;return `<div class="af ${a.en?'imp ench':a.imp?'imp':a.cor?'corr':a.dw?'dwn':''} ${['poor','','suit','suit top'][fitOf(a.id)+1]}"><span>${affT(it,a)}${a.en?` <b style="color:${ENG[a.en].c}">${ENG[a.en].n} enchant</b>`:''}${a.id==='mcost'?`<small>At most −${MCOSTMAX} from all your gear</small>`:''}${a.bx?` <b style="color:${APEX[a.bx].c}">${shortBoss(a.bx)}</b>`:a.mk?` <b style="color:${APEX[a.mk].c}">Core</b>`:a.dw?' <b class="dawn">seventh stat</b>':a.fix?' <b class="fixd">locked for good</b>':a.ben?' <b class="ben">bench</b>':a.lock?' <b class="held">held</b>':a.z?' <b class="zen">perfect</b>':''}${helps(a.id)}${spdNote(a.id)}</span><i>${rng}${a.t?` <b class="t${a.t}">T${a.t}</b>`:''}</i></div>`;};
  // the order of the card: name, what it is, what it is made of, a line, what level it has and which tiers it can hold, a line, and then everything it rolled
  const cr=it.rarity==='magic'||it.rarity==='rare',bad=it.slot==='weapon'&&BU().k.some(k=>!canUse(k,it)),t=topTier(it),more=comparing||touchOn;
  const info=[`Item level <b>${it.ilvl||1}</b>${it.fl&&it.fl<it.ilvl?`, found at ${foundLv(it)}`:''}`,cr?`Stats up to <b class="t${t}">T${t}</b>`:'',cr&&more?t>1?`<b class="t${t-1}">T${t-1}</b> from item level <b>${TIERLV[t-1]}</b>`:'The best tier there is':'',dblH(it)?'Both hands: every stat is twice as high':'',it.mist||it.vl?'<b style="color:#cfe6ea">Wrapped in mist</b>. Sister Avenna can lift it':'',it.copy?'Copied, cannot be changed':it.corrupted?'Corrupted, cannot be changed':''].filter(Boolean);
  let h=`<div class="it r-${it.rarity}">${paint(picOf(it))}<h3>${esc(it.name)}</h3><div class="sub kind ${bad?'bad':''}">${typeTxt(it)}</div>${it.affixes.filter(a=>a.imp).map(line).join('')}${bigShield(it)?`<div class="af imp"><span>+${BIGBLOCK}% Chance to Block</span></div>`:''}<div class="iinf">${info.map(x=>`<span>${x}</span>`).join('')}${canWear(it)?'':`<div class="needs">${forMe(it)?`You can wear this at level ${needLv(it)}`:notMine(it)}</div>`}${bad?`<div class="needs">Some of your skills cannot use this weapon</div>`:''}</div>${cr?['P','S'].map(q=>{const l=it.affixes.filter(a=>real(a)&&sideOf(a.id)===q);return l.length?`<div class="sdn">${SIDEN[q]}${l.length>1?'es':''}${it.keep===q?', kept':''}</div>${l.map(line).join('')}`:'';}).join('')+it.affixes.filter(a=>a.dw).map(line).join('')+it.affixes.filter(a=>a.cor).map(line).join(''):it.affixes.filter(a=>!a.imp).map(line).join('')}`;
  for(const m of it.marks||[])h+=`<div class="spec" style="color:${APEX[m].c}"><b>${APEX[m].core[0]}</b><br>${APEX[m].core[1]}</div>`;if(isFine(it))h+='<div class="spec finel">Flawless base: its built-in stat is half again as strong,'+(it.slot==='weapon'?' its damage a quarter higher,':'')+' and it can hold the best tier</div>';if(it.rune)h+=`<div class="spec rn"><b>Rune of ${RUNES[it.rune].n}</b>${RUNES[it.rune].d}. It stays, whatever you craft. Only soul lights leave these behind</div>`;
  if(it.special){const R0=RELICS.find(r=>r.special===it.special);h+=`<div class="spec">${esc(descOf(it))}</div>${it.soul?`<div class="lab">The power of ${esc(it.soul)}</div>`:''}${SETBY[it.special]?setBox(SETBY[it.special],it):R0&&R0.b?`<div class="lab">Made for ${BUILDS[R0.b].n}</div>`:''}`;}if(forMe(it)){const F=it.affixes.map(a=>fitOf(a.id));if(F.includes(2))h+=`<div class="lab suitn"><i class="star"></i>Best for your skills</div>`;else if(F.includes(1))h+=`<div class="lab suitn"><i></i>Suits your skills</div>`;if(F.includes(-1))h+=`<div class="lab poorn">Grey stats hardly help your skills</div>`;}
  if(cmp){const w=spotOf(it);if(w)h+=`<div class="cmp lab">You are wearing this</div>`;else if(!forMe(it));else if(!bestSpot(it))h+=`<div class="cmp lab">Your weapon needs both hands. You can wear this with a one-handed one</div>`;else if(rivals(it).length>1){const l=rivals(it),b=bestSpot(it);h+=`<div class="cmp vs2"><span class="lab">Compared with</span><span class="lab">Damage</span><span class="lab">Toughness</span>${l.map(s=>{const c=compare(it,s),v=x=>`<b class="${x>.0005?'good':x<-.0005?'badc':''}">${pct(x)}</b>`;return `<span class="r-${c.cur.rarity} ${s===b?'best':''}"><em>${esc(c.cur.name)}</em><small>${SPOTN(s)}${s===b?', best to replace':''}</small></span>${v(c.off)}${v(c.def)}`;}).join('')}</div>`;}
  else{const c=compare(it),r=(n,v)=>`<div class="af"><span>${n}</span><b class="${v>.0005?'good':v<-.0005?'badc':''}">${pct(v)}</b></div>`;
    h+=`<div class="cmp">${r('Damage you deal',c.off)}${bySkill(c)}${r('How tough you are',c.def)}<span class="lab">${c.cur?`Compared with ${esc(c.cur.name)}${c.cur.special?', without counting its special power':''}`:'Your '+SLOTN[it.slot].toLowerCase()+' slot is empty'}</span></div>`;}}
  return h+'</div>';
}
// the same difference for each skill, when they do not all gain or lose alike
function bySkill(c){const l=(c.by||[]).filter(q=>Math.abs(q[1])<50);if(l.length<2)return '';const v=l.map(q=>q[1]);if(Math.max(...v)-Math.min(...v)<.05)return '';return `<div class="byk">${l.map(([k,x])=>`<span>${skName(k)} <b class="${x>.0005?'good':x<-.0005?'badc':''}">${pct(x)}</b></span>`).join('')}</div>`;}
const tip=$('#tip');
// the same text again only moves. Built anew only when it says something else
let tipK='',tipN=null,tipW=0,tipH=0,tipX=0,tipY=0;
function tipStays(k,x,y){if(touchOn||k!==tipK||!tipN||tip.firstChild!==tipN||tip.style.display!=='block')return false;if(x!==tipX||y!==tipY){tipX=x;tipY=y;tip.style.left=clamp(x+22+tipW>innerWidth-8?x-tipW-18:x+22,8,Math.max(8,innerWidth-tipW-8))+'px';tip.style.top=clamp(y-30,8,Math.max(8,innerHeight-tipH-8))+'px';}return true;}
function showTip(html,x,y,rar){const k=[rar,innerWidth,innerHeight,find.bag,find.stash,find.tree,html].join('|');if(tipStays(k,x,y))return;tip.className=rar?'r-'+rar:'';tip.style.zoom='';tip.innerHTML=html;markHits(tip);tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;tipK=k;tipN=tip.firstChild;tipW=w;tipH=h;tipX=x;tipY=y;tip.style.left=clamp(x+22+w>innerWidth-8?x-w-18:x+22,8,innerWidth-w-8)+'px';tip.style.top=clamp(y-30,8,Math.max(8,innerHeight-h-8))+'px';}
const hideTip=()=>{tip.style.display='none';};
// hold the compare key: the item, the one you are wearing next to it, and what changes if you swap
let comparing=false;
function setComparing(v){if(v===comparing)return;comparing=v;if(anyOpen())retip();}
// the pieces it could take the place of. Two when both hands or both rings are full, none when a place is free
const rivals=it=>{const l=spotOf(it)?[]:spotsOf(it);return l.length&&l.every(s=>inv.equip[s])?l:l.length?[bestSpot(it)].filter(s=>inv.equip[s]):[];};
const SPOTN=s=>({ring:'First ring',ring2:'Second ring',weapon:'Right hand',off:'Left hand'}[s]||SLOTN[s]);
function showItem(it,x,y,extra=''){const k=['#',G.gear,prog.level,comparing,innerWidth,innerHeight,find.bag,find.stash,extra,JSON.stringify(it)].join('|');if(tipStays(k,x,y))return;showItem1(it,x,y,extra);tipK=k;}
function showItem1(it,x,y,extra){const l=rivals(it),w=spotOf(it)?it:inv.equip[l[0]];
  if(!w||w===it){showTip(itemHtml(it)+extra,x,y,it.rarity);return;}
  if(!comparing){showTip(itemHtml(it)+`<p class="lab" style="margin-top:8px">Hold ${kb('cmp')} to compare, and to see the next tier</p>`+extra,x,y,it.rarity);return;}
  showTip(cmpTable(it,l)+extra,x,y,it.rarity);tip.classList.add('two');if(l.length>1)tip.classList.add('three');tip.style.zoom='';if(tip.offsetHeight>innerHeight-16)tip.style.zoom=Math.max(.7,(innerHeight-16)/tip.offsetHeight);const W=tip.offsetWidth,H=tip.offsetHeight;tipW=W;tipH=H;tip.style.left=clamp(x+22+W>innerWidth-8?x-W-18:x+22,8,Math.max(8,innerWidth-W-8))+'px';tip.style.top=clamp(y-30,8,Math.max(8,innerHeight-H-8))+'px';}

// ============================================================ heads-up display
const FEED=[];let feedDirty=false,bannerT=null,toastT=null,lastMana=0;
const STREAKN=['Slaughter','Massacre','Rampage','Carnage','Cataclysm','Extinction'],STREAKC=['#f3dfb0','#ffd05a','#ffa63d','#ff7a3d','#ff4f6a','#ff7ae6'];
function toast(html,ms=3200){if(touchOn&&ms>=4000){if(!NEWS.test(html)){keepTip(html);return;}ms=2600;}const t=$('#toast');t.innerHTML=html;t.classList.toggle('tip',ms>=4000);t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms);}
function pushFeed(html){FEED.unshift({html,t:4.5});if(FEED.length>7)FEED.pop();feedDirty=true;}
UI={
  rift(){const I=G.info;$('#rName').textContent=I.name;$('#rInfo').textContent=`${I.side&&!I.apex?'Monster level '+mapNo(I.L):`${inAct(I)?'Level':'Map level'} ${mapNo(I.L)}, ${I.realm.name}`}${G.modIds.length?'. '+G.modIds.map(i=>SIGILS.find(s=>s.id===i).name).join(', '):''}${boonText()?'. '+boonText():''}${placeRes(I).length?`. Monsters resist ${placeRes(I).map(k=>RES[k].n).join(' and ')}`:''}`;{const l=placeRes(I).filter(k=>kindEls(k).some(elOn));if(l.length&&!prog.seen.mres){prog.seen.mres=1;const run=G.run;after(9,()=>{if(G.run===run)toast(`Most monsters here resist ${l.map(k=>RES[k].n).join(' and ')}, so your numbers turn grey. Gear and talents that penetrate it, or a second element, help`,8000);});}}
    if(inAct(I)&&I.L%10===1&&!prog.seen['act'+I.act]){prog.seen['act'+I.act]=1;UI.banner(`Act ${ROMAN[I.act]}`,I.realm.name,'#ffdf8a',4);}else UI.banner(I.name,I.boss?`Guarded by ${BOSSES[I.boss].name}`:I.side&&!I.apex?SIDE[I.side].d:SHAPEN[shapeOf(I)],'#ece5d6',2.6);{const w=G.modIds.map(sigBy).find(s=>s&&s.say),run=G.run;if(w)after(2.9,()=>{if(G.run===run)UI.banner(w.name,w.say,'#ffc95a',3.4);});}FEED.length=0;feedDirty=true;buildBar();save();},
  auraOff(a,b){toast(`${a} was switched off, or there would not be enough mana for ${b}`,5000);},
  town(){if(!G.title&&prog.level>=3&&!prog.seen.craft&&inv.glimmer>=4){prog.seen.craft=1;setTimeout(()=>toast('<b>Orsa the Smith</b> can bring gear you like up to your level, so you never have to throw a good item away',8000),2600);}$('#rName').textContent=TOWN.name;$('#rInfo').textContent=away?'The blue portal beside you leads back. Walk in, click it, or press '+keyOf('portal'):boonText();if(!G.title){UI.banner(TOWN.name,'','#ffd9a0',2);if(!prog.seen.city&&G.maxLevel>1){prog.seen.city=1;setTimeout(()=>toast(`Click a person or a place and you walk there. ${kb('map')} opens the Waygate from anywhere in the city`,9000),1500);}}FEED.length=0;feedDirty=true;buildBar();G.nearNpc=null;},
  town1(){if(!away)$('#rInfo').textContent=boonText();},
  resumed(){const I=G.info;UI.rift();$('#rName').textContent=I.name;},
  talk(n){openNpc(n);},
  slain(m){jobSlain(m);},
  eventDone(k){bounty(k);},
  banner(t,sub,color,d=2,minor){const n=performance.now();if(minor&&n<(UI.hold||0))return;UI.hold=minor?0:n+d*900;const b=$('#banner');b.classList.remove('on');b.children[0].textContent=t;b.children[0].style.color=color||'';b.children[1].textContent=sub||'';b.style.setProperty('--d',d+'s');void b.offsetWidth;b.classList.add('on');},
  streak(mi,n){UI.banner(STREAKN[mi],n+' kills in a row',STREAKC[mi],1.5,true);},
  levelUp(){const i=KITLV.indexOf(prog.level),b=BU(),pr=hasPair()&&i===2,un=!pr&&i>=0&&b.k[i];let extra='';if(pr){buildBar();extra=`<br>New: your auras. ${kb('e')} swaps between attack and defence`;}if(un){const s=SLOTORD[i];if(!prog.skills[s]){prog.skills[s]=un;buildBar();}extra=`<br>New spell: <b style="color:${EL[SKILLS[un].el].c}">${skName(un)}</b>, on ${kb(s)}`;G.newSkill=true;}
    if(talPts()>talPts(prog.level-1))extra+=`<br>A new <b>talent point</b>. Press ${kb('build')}`;
    if(rankCap()>rankCap(prog.level-1)&&mySkills().some(k=>(prog.ranks[k]||0)>=rankCap(prog.level-1)))extra+=`<br>Your skills can go up to level ${rankCap()} now`;
    if(ascNow()&&(prog.level===20||prog.level===40))extra+=`<br><b>${ascNow().n}</b>: ${ascNow().t[prog.level===20?1:2]}`;
    if(prog.level===AURALV)extra+=`<br>You can switch on auras now. They stay on and hold back some of your mana. Press ${kb('skills')}`,G.newSkill=true;
    if(prog.level>1&&GLSLOT.includes(prog.level)&&Object.keys(prog.gly||{}).length)extra+=`<br>Each skill has room for <b>${glSlots()} shards</b> now. Look under Skill Shards`;
    if(prog.level===BORROW)extra+=`<br>You can try any spell now, even one from another hero. Press ${kb('skills')}`,G.newSkill=true;
    {const w=[...inv.bag,...inv.stash].filter(i=>needLv(i)===prog.level&&i.req);if(w.length)extra+=`<br>You can wear <b class="r-${w[0].rarity}" style="color:var(--r)">${esc(w[0].name)}</b> now`;}
    {const g=prog.level%LVSTEP===0;UI.banner('Level '+prog.level,g?lvText():'','#ffdf8a',g?3:1.8);};if(extra)toast(extra.replace(/^<br>/,''),9000);save();},
  noMana(){const t=performance.now();if(t-lastMana<450)return;lastMana=t;const o=$('.orb.mana');o.classList.remove('empty');void o.offsetWidth;o.classList.add('empty');SND.deny();},
  resHint(el){toast(`That was ${RES[el].n} damage. ${RES[el].n} Resistance on your gear makes it hurt less`,6000);},
  dead(){save();setTimeout(()=>{if(G.state==='dead')openDead();},1500);},
  cleared(first,done){const s=G.runTime,k=G.info.side||G.level,b=prog.best[k];if(!b||s<b)prog.best[k]=Math.round(s);jobCleared();newStock();
    if(G.level===LAST&&first&&!G.info.side)UI.banner('The last star is safe','You finished the six acts. Maps are open at the Waygate','#ffe9b0',7);else UI.banner(inAct(G.info)?'Level cleared':'Map cleared',first?`${G.riftMax?'Map level':'Level'} ${mapNo(topL())} is open`:'','#8fe0ff',3);toast(`Collect your loot, then take the portal, or the door button ${touchOn?'beside the map':kb('portal')}`,7000);save();},
  // a short breath of dark between two places
  travel(go){if(UI.going)return;UI.going=true;SND.portal();const v=$('#fade');v.classList.add('on');G.paused=true;setTimeout(()=>{UI.going=false;if(G.title){v.classList.remove('on');return;}closeAll(true);go();G.paused=false;setTimeout(()=>v.classList.remove('on'),260);},420);},
  enterPortal(){G.portalLatch=true;openExit();},
  shard(k,n=1){const S=SHARDS[k];UI.got(n>1?`${n} ${curName(k,2)}`:S.n,'shard');if(!prog.seen['sh_'+k]){prog.seen['sh_'+k]=1;toast(`<b style="color:${S.c}">${S.n}</b>. ${S.d}. Orsa the Smith can put it on an item`,6500);}},
  took(it){if(G.mode==='level')foundIt(it.name,it.rarity);pushFeed(`<span class="r-${it.rarity}" style="color:var(--r)">${esc(it.name)}</span>`);save();},
  gathered(n){toast(n>1?`The ${n} items you left on the ground are in your stash`:'The item you left on the ground is in your stash',5000);},
  got(n,t){if((t==='relic'||t==='star'||t==='rare')&&G.mode==='level')foundIt(n,t);pushFeed(`<span class="r-${t}" style="color:var(--r)">${esc(n)}</span>`);if(t==='relic'||t==='star'){prog.codex[n]=(prog.codex[n]||0)+1;save();}},
  bagFull(){if(gate2('full',2500)){toast(`Your bag is full. Press ${kb('bag')} and salvage what you do not need`);SND.deny();}},
  equipped(it,c){pushFeed(`<span class="good">Equipped, ${pct(c.off)} damage, ${pct(c.def)} toughness</span>`);},
  star(L){UI.banner('A star has fallen',L.name,'#ffffff',5);},
};
const gates={};function gate2(k,ms){const t=performance.now();if(t-(gates[k]||-1e9)<ms)return false;gates[k]=t;return true;}
// what your hero's passive is doing right now
// what lies on an enemy: poison stacks, broken armour, fire
const stacksOf=m=>{const l=[];if(m.psnT>0&&m.psnN>0)l.push(['poison',m.psnN,m.psnN>=psnMax()]);if(armN(m)>0)l.push(['weak',armN(m),armN(m)>=ARMMAX]);if(m.ign>0)l.push(['fire',0,false]);return l;},STKC={poison:'#a8e83c',weak:'#ffc98a',fire:'#ff8a30'},STKT={poison:'Poison stacks',weak:'Broken armour',fire:'Burning'};
function drawStacks(c,m,x,y){const l=stacksOf(m);if(!l.length)return;const w=l.reduce((n,s)=>n+(s[1]?32:17),0);let q=x-w/2;c.textAlign='left';for(const [g,n,full] of l){c.strokeStyle=STKC[g];c.save();c.translate(q,y-8);c.scale(.25,.25);const p=glPaths[g]=glPaths[g]||new Path2D(GLYPHS[g].p);c.lineCap=c.lineJoin='round';c.lineWidth=20;c.strokeStyle='#000c';c.stroke(p);c.lineWidth=8;c.strokeStyle=STKC[g];c.stroke(p);c.restore();if(n){c.font=`700 ${full?17:15}px ${FONT}`;c.lineWidth=3;c.strokeStyle='#000c';c.strokeText(n,q+17,y+1);c.fillStyle=full?'#fff':STKC[g];c.fillText(n,q+17,y+1);}q+=n?32:17;}c.textAlign='center';}
function heroBuff(){if(G.mode==='town')return '';const s=(t,on)=>`<span style="--c:${on?CL().c:'#9e9788'}">${t}</span>`;return (prog.look==='storm'?s(`Echo ${P.echo||0} of 6`,P.echo>=5):'')+(P.heat>=1&&ST.sp.wild?s(`Heat ${Math.floor(P.heat)}`,true):'')+(prog.look==='rogue'&&P.mom>0?s(`Momentum ${P.mom} of 20`,P.mom>=20):'')+(prog.look==='rogue'&&P.sure?s('Next hit critical',true):'')+(P.guard?s(`Guard ${Math.ceil(P.guard.hp)}`,true):'')+(P.tough>0?s('Unbroken',true):'')+(prog.look==='sun'?s(`Grace ${Math.round((P.gc||0)*100)}%`,P.gc>=1):'')+(P.ramp>0?s(`Rampage ${Math.ceil(P.ramp)}`,true):'')+(P.wall?s(`Wall ${Math.ceil(P.wall.hp)}`,true):'')+(P.bless>0?s(`Blessing ${Math.ceil(P.bless)}`,true):'')+(P.bar?s(`Barrier ${Math.ceil(P.bar.hp)}`,true):'')+necBuff(s);}
// the pictures on the bar follow the skills: whatever changes a skill or its element ends in refresh(), and that looks here
let barWas='';const barSig=()=>SLOTORD.map(s=>prog.skills[s]?prog.skills[s]+colOf(prog.skills[s]):'').join();
function barFresh(){if(P&&hudC.sk&&barWas!==barSig())buildBar();}
function buildBar(){barWas=barSig();
  $('#bar').innerHTML=SKILL_SLOTS.map(s=>{const id=prog.skills[s.id];return `<div class="sk" data-s="${s.id}" style="--c:${id?colOf(id):'#555146'}"><em data-kb="${s.id}" data-sh="1">${keyOf(s.id,1)}</em>${id?photo(id):s.id==='e'&&hasPair()&&prog.level>=PAIRLV?pairIcon():prog.off[s.id]?'<i class="soon free"></i>':`<i class="soon">Lv ${KITLV[SLOTORD.indexOf(s.id)]}</i>`}<u></u></div>`;}).join('')+`<div class="sk gap" data-s="dash" style="--c:#8fe0ff"><em data-kb="dash">${keyOf('dash')}</em>${icon('dash')}<u></u></div><div class="sk" data-s="flask" style="--c:#ff7a6a"><em data-kb="flask">${keyOf('flask')}</em>${paint(PICN.flask)}<u></u><small class="num"></small></div>`;
  hudC.sk=[...document.querySelectorAll('#bar .sk')];
}
const hudC={},ORBL=$('.orb.life'),ORBM=$('.orb.mana');let hudT=0,popA=null;ORBL.insertAdjacentHTML('afterend','<div id="lowg"></div>'); // the red glow of low life
function set(el,k,v){if(el['_'+k]!==v){el['_'+k]=v;if(k==='t')el.textContent=v;else el.style.transform=v;}}
function updateHud(dt){
  if(!P)return;const lf=ORBL,mn=ORBM,hs=devicePixelRatio>1?448:224,f=(v)=>`scaleY(${+(Math.round(clamp(v,0,1)*hs)/hs).toFixed(4)})`; // half a pixel at a time, nobody sees less
  const hl=ST.ci?0:ST.heldL||0;set(lf.children[0],'s',f(P.life/ST.maxLife*(1-hl)));set($('#rsl'),'s',f(hl));set($('#rslt'),'t',hl>.01?`${Math.round(ST.maxLife/(1-hl)*hl)}${touchOn?'':' reserved'}`:'');set(lf.children[1],'t',String(Math.ceil(P.life)));{const e=lf.children[2],v=ST.maxEs>0;if(e.hidden===v)e.hidden=!v;if(v){set(e.children[0].children[0],'s',f(P.es/ST.maxEs));set(e.children[1],'t',String(Math.ceil(P.es)));}}set(mn.children[0],'s',f(P.mana/ST.maxMana));set(mn.children[1],'t',String(Math.floor(P.mana)));set($('#rsv'),'s',f(ST.sp.blood?0:ST.held));set($('#rsvt'),'t',!ST.sp.blood&&ST.held>.01?`${Math.round(ST.maxMana*ST.held)}${touchOn?'':' reserved'}`:'');const au=liveAuras().join()+prog.look;if(hudC.au!==au){hudC.au=au;const pi=$('#bar .pairi');if(pi)pi.outerHTML=pairIcon();$('#aur').innerHTML=liveAuras().map(k=>`<span style="--c:${AURAS[k].c}">${auraIcon(k)}</span>`).join('');}lf.classList.toggle('low',P.life<ST.maxLife*.3&&G.state==='play');
  for(const el of hudC.sk||[]){const s=el.dataset.s,u=el.querySelector('u');
    if(s==='flask'){set(u,'s',f(P.flask>=ST.flaskMax?0:1-P.flaskP/28));set(el.querySelector('small'),'t',P.flask+'/'+ST.flaskMax);el.classList.toggle('dry',P.flask<=0);continue;}
    const m=(P.cdMax&&P.cdMax[s])||1,c=P.cd[s]||0;set(u,'s',f(c>0?c/m:0));const id=prog.skills[s];if(id)el.classList.toggle('nofit',!canUse(id)),el.classList.toggle('dry',!ST.sp.blood&&!(P.buffs.flow>0)&&P.mana<skCost(id));}
  set($('#xp i'),'s',`scaleX(${prog.level>=MAXLV?1:clamp(prog.xp/xpNeed(prog.level),0,1).toFixed(3)})`);set($('#lvl'),'t','Level '+prog.level);
  const st=$('#streak');st.style.opacity=G.combo>=10?Math.min(1,G.comboT):0;if(G.combo>=10){const mi=[25,50,100,200,400,800].filter(x=>G.combo>=x).length;st.style.setProperty('--c',STREAKC[mi-1]||'#f3dfb0');if(st._n!==G.combo){st._n=G.combo;st.children[0].textContent=G.combo;if(popA){popA.currentTime=0;popA.play();}else popA=st.children[0].animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:220,easing:'ease'});}st.children[1].textContent=mi?STREAKN[mi-1]:'kill streak';}
  const B=G.boss,bb=$('#boss'),on=!!(B&&G.bossAwake);if(bb.hidden===on)bb.hidden=!on;if(on){set(bb.querySelector('h3'),'t',B.name);const v=`scaleX(${clamp(B.hp/B.maxhp,0,1).toFixed(3)})`;set(bb.querySelector('i'),'s',v);set(bb.querySelector('s'),'s',v);const sh=bossSafe(B);if(bb._s!==sh){bb._s=sh;bb.classList.toggle('safe',sh);}const mk=B.x2.marks.join();if(bb._m!==mk){bb._m=mk;bb.querySelector('div').querySelectorAll('u').forEach(e=>e.remove());for(const q of B.x2.marks){const e=document.createElement('u');e.style.left=q*100+'%';bb.querySelector('div').append(e);}}const sk=stacksOf(B).map(s=>s[0]+s[1]).join();if(bb._k!==sk){bb._k=sk;bb.querySelector('p').innerHTML=stacksOf(B).map(([g,n,f])=>`<span class="${f?'full':''}" style="--c:${STKC[g]}" title="${STKT[g]}">${glPic(g)}${n||''}</span>`).join('');}}
  {const c=$('#cmb'),w=isWar()&&canFight(),l=P.cmb||[],fin=P.cmbF>G.t,key=w+l.join()+fin;if(c._k!==key){c._k=key;c.hidden=!w;c.classList.toggle('fin',fin);[...c.children].forEach((e,i)=>{e.innerHTML=l[i]?photo(l[i]):'';e.className=l[i]||fin?'on':'';});}}
  {const r=$('#rage'),w=isWar()&&canFight();if(r.hidden===w)r.hidden=!w;if(w){const v=Math.round(P.rage||0);set(r.children[0],'s',`scaleX(${v/100})`);set(r.children[1],'t',v>=99?'Rage, full':v>=RGCOST?'Rage, ready':'Rage');const f=P.rgX>G.t?2:v>=99?1:0;if(r._f!==f){r._f=f;r.classList.toggle('full',f===1);r.classList.toggle('spent',f===2);}}}
  for(let i=FEED.length-1;i>=0;i--)if((FEED[i].t-=dt)<=0){FEED.splice(i,1);feedDirty=true;}if(feedDirty){feedDirty=false;$('#feed').innerHTML=FEED.map(x=>`<div>${x.html}</div>`).join('');}
  hudT-=dt;if(hudT>0)return;hudT=.2;
  const town=G.mode==='town';hoardHud();calmHud(town);const k=clamp(G.kills/Math.max(1,G.mapTotal),0,1);const lv=town?-1:G.lives;if(hudC.lv!==lv){hudC.lv=lv;$('#lives').innerHTML=town?'':livesHtml(lv);}set($('#clr'),'t',town?'':G.cleared?'Cleared':Math.round(k*100)+'%');
  const bo=trackHtml();if(hudC.bo!==bo)$('#track').innerHTML=hudC.bo=bo;
  const bf=Object.entries(P.buffs).filter(b=>b[1]>0).map(b=>`<span style="--c:${hexs(SHRINES[b[0]].c)}">${SHRINES[b[0]].n.replace('Shrine of ','')}, ${Math.ceil(b[1])} s</span>`).join('')+heroBuff()+twistHud();if(hudC.bf!==bf)$('#buffs').innerHTML=hudC.bf=bf;
  const cu=`<span title="Glimmer">${paint(PICN.glimmer)}${inv.glimmer}</span><span title="Fated Orbs">${paint(PICN.prism)}${inv.prism}</span>`;if(hudC.cu!==cu)$('#cur').innerHTML=hudC.cu=cu;
  const mk=document.querySelectorAll('#menu [data-open] mark'),put=(m,t)=>{m.hidden=!t;if(t)set(m,'t',t);};put(mk[0],G.newBag?String(G.newBag):'');put(mk[1],G.newGl||G.newSkill||upNews().length?'!':'');put(mk[2],talFree()?String(talFree()):G.newPow?'!':'');put($('#burger mark'),[...mk].some(m=>!m.hidden)?'!':'');
}

// ---- 2D overlay: loot labels, numbers, name plates
const ov=$('#ov'),octx=ov.getContext('2d');let labels=[],hoverL=null;
const FONT='"Alegreya Sans",sans-serif';
function sizeOverlay(){const d=Math.min(devicePixelRatio||1,1.5);ov.width=innerWidth*d;ov.height=innerHeight*d;octx.setTransform(d,0,0,d,0,0);}
const widths=new Map();function tw(s,f){const k=f+s;let w=widths.get(k);if(w===undefined){octx.font=f;w=octx.measureText(s).width;if(widths.size>900)widths.clear();widths.set(k,w);}return w;}
function drawOverlay(){
  const c=octx;c.clearRect(0,0,innerWidth,innerHeight);labels=[];if(!P||G.state==='title')return;c.textAlign='center';c.textBaseline='middle';
  if(G.mode==='town')for(const q of World.trophies)if(Math.hypot(P.x-q.x,P.y-q.y)<50&&!World.trophies.some(o=>Math.hypot(P.x-o.x,P.y-o.y)<Math.hypot(P.x-q.x,P.y-q.y))){
    const [x,y]=project(q.x,q.y,3.4),b=q.on?BOSSES[REALMS[q.i].boss].name:'Empty',l=q.on?`Act ${ROMAN[q.i]}, beaten`:`Act ${ROMAN[q.i]}, the boss still lives`,f='700 17px '+FONT,g='500 14px '+FONT,w=Math.max(tw(b,f),tw(l,g))+22;c.fillStyle='#0d0c0bdd';c.fillRect(x-w/2,y-42,w,42);c.textAlign='center';c.font=f;c.fillStyle=q.on?'#ffe2ae':'#a8a094';c.fillText(b,x,y-23);c.font=g;c.fillStyle='#bdb5a6';c.fillText(l,x,y-7);}
  if(G.mode==='town')for(const n of npcs){const [x,y]=project(n.x,n.y,n.id==='way'?1.6:n.id==='stash'?2:3.7);n.box=null;if(x<-120||y<-60||x>innerWidth+120||y>innerHeight+60)continue;if(x>innerWidth-190&&y<430)continue;const near=G.nearNpc===n,f=`700 ${near?19:17}px ${FONT}`,w=Math.max(tw(n.name,f),tw(n.role,'500 14px '+FONT))+22;c.fillStyle=near?'#322f28ee':'#0d0c0bb8';c.fillRect(x-w/2,y-42,w,42);if(near){c.strokeStyle='#ffd080';c.lineWidth=1.5;c.strokeRect(x-w/2+.5,y-41.5,w-1,41);}
    c.font=f;c.fillStyle='#ffe2ac';c.fillText(n.name,x,y-28);c.font='500 14px '+FONT;c.fillStyle='#dad3c4';c.fillText(n.role,x,y-11);if(npcCalls(n)){c.font='700 34px '+FONT;c.fillStyle='#ffe066';c.fillText('!',x,y-62);}
    if(near){c.font='700 15px '+FONT;c.fillStyle='#fff';c.fillText('Press '+keyOf('use'),x,y-55);}n.box={x:x-w/2,y:y-42,w,h:110};}
  if(G.mode==='town')drawYard(c);
  G.portalBox=null;if(G.portal&&G.portal.t>(G.portal.town?0:.3)){const p=G.portal,[x0,y0]=project(p.x,p.y,4.6);if(p.town&&(x0<0||y0<0||x0>innerWidth||y0>innerHeight+120))return overMobs(c);const near=G.nearPortal,t=p.mist?'Back to '+(mist?mist.g.info.name:'your map'):p.back?'Back to '+(away?away.g.info.name:'your map'):p.town?'Portal to town':'Portal out',f=`700 ${near?20:18}px ${FONT}`,s=near?`Press ${keyOf('use')} or walk in`:'Click to go there',w=Math.max(tw(t,f),tw(s,'500 14px '+FONT))+26;
    const x=clamp(x0,w/2+14,innerWidth-w/2-(y0<430?250:14)),y=clamp(y0,innerWidth>900?64:110,innerHeight-190),off=Math.hypot(x-x0,y-y0)>40;{ // never leaves the screen, so it can always be clicked
      c.fillStyle=near?'#0f3550f2':'#0a1a2ae0';c.fillRect(x-w/2,y-46,w,46);c.strokeStyle='#8fe0ff';c.lineWidth=near?2.5:1.5;c.strokeRect(x-w/2+.5,y-45.5,w-1,45);c.font=f;c.fillStyle='#d8f4ff';c.fillText(t,x,y-30);c.font='500 14px '+FONT;c.fillStyle='#9fd4ea';c.fillText(s,x,y-12);
      const b=project(p.x,p.y,0);G.portalBox=off?{x:x-w/2,y:y-46,w,h:46}:{x:Math.min(x-w/2,x-60),y:y-46,w:Math.max(w,120),h:b[1]-y+66};}}
  overMobs(c);drawEncText(c);drawFissure(c);}
// the better the loot, the bigger its name. A flawless base gets a step extra, small things shrink when a lot lies around
const NAMEPX={glyph:22,fine:20,common:12,glimmer:13,magic:14,rare:18,prism:21,shard:21,relic:27,star:36};
function namePx(l,tier,crowd){const s=namePx1(l,tier,crowd);return touchOn?Math.min(16,s*.66):s;}
function namePx1(l,tier,crowd){const s=NAMEPX[tier],small=s<16;return l.item&&tier===l.tier&&(isFine(l.item)||hasBx(l.item))?NAMEPX.fine:s-(small&&crowd?2:0);}
// only one leader says who it is: the nearest. It keeps the word for a moment, so names do not flicker
let plateM=null,plateT=0;
function leaderPlate(){let b=null,v=1e9;for(const m of mobs){if(m.dead||!m.awake||m.rar!=='rare'||m.type==='boss')continue;const d=Math.hypot(m.x-P.x,m.y-P.y)-(m===plateM&&G.t-plateT<1.2?160:0);if(d<v&&d<900){v=d;b=m;}}if(b!==plateM){plateM=b;plateT=G.t;}return b;}
function overMobs(c){
  // rare leaders carry their name, magic ones only a bar once hurt
  const plateOf=leaderPlate();for(const m of mobs){if(m.dead||m.type==='boss'||m.rar==='normal')continue;const rare=m.rar==='rare';if(!m.awake||(!rare&&m.hp>=m.maxhp))continue;const [x,y]=project(m.x,m.y,(m.type==='brute'?2.9:m.type==='gnasher'?1.3:2.4)*m.scale);if(x<-80||y<-40||x>innerWidth+80||y>innerHeight+40)continue;
    const w=rare?92:44,k=clamp(m.hp/m.maxhp,0,1);c.fillStyle='#000b';c.fillRect(x-w/2-1,y-4,w+2,rare?7:5);c.fillStyle=rare?'#ffcf4a':'#6d9bff';c.fillRect(x-w/2,y-3,w*k,rare?5:3);
    if(m===plateOf){const [hx,hy]=project(P.x,P.y,2.75),y1=crowdN>.35&&Math.abs(hx-x)<100&&hy-y>-22&&hy-y<40?Math.min(y,hy-14):y;c.font='700 15px '+FONT;c.lineWidth=3;c.strokeStyle='#000c';c.fillStyle='#ffe066';c.strokeText(m.name,x,y1-28);c.fillText(m.name,x,y1-28);c.font='700 13px '+FONT;const s=[...m.mods.map(k=>ELITE[k].n),...(resOn(m).length?['Resists '+resOn(m).join(' and ')]:[])].join('  ');c.strokeText(s,x,y1-13);c.fillStyle='#e9d8b0';c.fillText(s,x,y1-13);}}
  // stacks: over leaders and straw men, and over the one enemy next to your mouse
  {const near=nearest(pend.ax,pend.ay,touchOn?160:90);for(const m of mobs){if(m.dead||m.type==='boss'||!(m.rar==='rare'||m.dummy||m===near)||!(m.psnT>0||m.armT>G.t||m.ign>0))continue;const [x,y]=project(m.x,m.y,(m.type==='brute'?2.9:m.type==='gnasher'?1.3:2.4)*m.scale);if(x>0&&y>0&&x<innerWidth&&y<innerHeight)drawStacks(c,m,x,y+(m.rar==='rare'?14:10));}}
  if(crowdN>.35&&P.life>0&&!P.wind&&G.mode==='level'){const [x,y]=project(P.x,P.y,2.75),s=touchOn?7:9;c.globalAlpha=Math.min(1,(crowdN-.35)*3);c.beginPath();c.moveTo(x-s,y-s*1.25);c.lineTo(x,y-s*.75);c.lineTo(x+s,y-s*1.25);c.lineTo(x,y+s*.55);c.closePath();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#000d';c.stroke();c.fillStyle='#fff';c.fill();c.globalAlpha=1;}
  if(P.wind&&!anyOpen()){const [x,y]=project(P.x,P.y,3),k=Math.min(1,P.wind.t/P.wind.dur);c.fillStyle='#000b';c.fillRect(x-36,y-5,72,8);c.fillStyle=EL[SKILLS[P.wind.id].el].c;c.fillRect(x-35,y-4,70*k,6);}
  // labels: the best loot is placed first, others move out of its way
  const L=[],lie=loot.filter(l=>l.landed&&!hidden(l)),crowd=lie.reduce((n,l)=>n+(Math.abs(l.x-P.x)+Math.abs(l.y-P.y)<800?1:0),0)>14,fight=mobs.some(m=>!m.dead&&m.awake&&Math.abs(m.x-P.x)+Math.abs(m.y-P.y)<480);for(const l of lie){const [x,y]=project(l.x,l.y,.9);if(x<-60||y<-20||x>innerWidth+60||y>innerHeight+20)continue;const gl=asShards(l),tier=gl?'glimmer':l.tier,name=gl?shardName(gl):l.name;const big=namePx(l,tier,crowd),f=`${tier==='common'?500:700} ${big}px ${FONT}`,h=big+9,pi=l.item&&!gl?picOf(l.item):PICN[l.shard||tier],w=tw(name,f)+16+h;L.push({l,tier,name,x:x-w/2,y:y-h-6,w,h,f,pi});}
  const ord={star:0,relic:1,glyph:1.5,shard:2,prism:2,rare:3,magic:4,glimmer:5,common:6};L.sort((a,b)=>ord[a.tier]-ord[b.tier]||b.y-a.y);
  for(const a of L){for(let n=0;n<14;n++){let o=null;for(let i=0;i<labels.length;i++){const b=labels[i];if(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y){o=b;break;}}if(!o)break;a.y=o.y-a.h-2;}labels.push(a);}
  hoverL=null;if(!anyOpen())for(const a of labels)if(mouse.x>a.x&&mouse.x<a.x+a.w&&mouse.y>a.y&&mouse.y<a.y+a.h)hoverL=a;
  for(let i=labels.length-1;i>=0;i--)plate(c,labels[i],labels[i]===hoverL,fight);
  c.globalAlpha=1;for(const t of texts){const [x,y]=project(t.x,t.y,t.h+t.t*2.2);const a=t.t<.5?1:1-(t.t-.5)/.25,s=(t.crit?17+5*Math.max(0,1-t.t*7):13)*(touchOn?.88:1);c.globalAlpha=Math.max(0,a);c.font=`700 ${s.toFixed(0)}px ${FONT}`;c.lineWidth=3;c.strokeStyle='#000b';c.strokeText(t.s,x,y);c.fillStyle=t.c;c.fillText(t.s,x,y);}c.globalAlpha=1;
  // arrows at the screen edge toward loot worth walking back for
  for(const l of loot){if(!l.landed||!(l.tier==='relic'||l.tier==='star'||l.tier==='prism'||l.tier==='shard'||l.gly))continue;const [x,y]=project(l.x,l.y,0);const m=46;if(x>m&&y>m&&x<innerWidth-m&&y<innerHeight-m)continue;const cx=innerWidth/2,cy=innerHeight/2,dx=x-cx,dy=y-cy,k=Math.min((cx-m)/Math.abs(dx||1),(cy-m)/Math.abs(dy||1)),a=Math.atan2(dy,dx);c.save();c.translate(cx+dx*k,cy+dy*k);c.rotate(a);{const K=lootK(l);c.fillStyle='#'+K.beam.toString(16).padStart(6,'0');c.strokeStyle='#fff';c.lineWidth=K.lvl>1?5:2;}c.beginPath();c.moveTo(14,0);c.lineTo(-9,-9);c.lineTo(-4,0);c.lineTo(-9,9);c.closePath();c.stroke();c.fill();c.restore();}
  drawGuide(c);
  if(touchOn){if(tip._loot){tip._loot=0;hideTip();}}else if(hoverL&&hoverL.l.item&&hoverL.tier===hoverL.l.tier)showItem(hoverL.l.item,mouse.x,mouse.y),tip._loot=1;else if(hoverL)showTip(`<div class="it r-${hoverL.tier}"><h3>${hoverL.name}</h3><div>${hoverL.l.shard?SHARDS[hoverL.l.shard].d:hoverL.tier==='glimmer'?'Orsa the Smith uses it to improve your gear. Also pays for skill ranks and Mastery':'Adds a stat to an item at Orsa. Also pays for sigils and Attunement'}</div></div>`,mouse.x,mouse.y,hoverL.tier),tip._loot=1;else if(tip._loot){tip._loot=0;hideTip();}
}
// ---- when nothing is around, an arrow by your feet shows the way along the corridors
const guide={t:0,a:null,txt:''};
function findWay(){guide.a=null;if(G.mode!=='level'||G.state!=='play'||G.bossAwake||G.quiet<1.2&&!G.cleared)return;const F=World.flow;let g=null,b=65535;
  if(G.cleared){if(!G.portal||loot.some(l=>l.landed&&!l.done&&!l.mine&&!hidden(l)&&Math.hypot(l.x-P.x,l.y-P.y)<700))return;g=G.portal;guide.txt='Portal';}
  else{for(const m of mobs){if(m.dead||m.type==='boss'||m.champ||(G.champ&&m.pack===G.champ.pack))continue;const f=F[ci(m.x,m.y)];if(f<b){b=f;g=m;guide.txt='Monsters';}}if(!g||G.kills>=G.mapTotal*.85&&b>30){g=World.boss;guide.txt=G.info.boss?'Guardian':'Champion';}}
  let i=ci(g.x,g.y);if(F[i]===65535||F[i]<7)return;for(let n=0;F[i]>7&&n<400;n++){let k=i;for(const j of [i-1,i+1,i-GN,i+GN])if(F[j]<F[k])k=j;if(k===i)break;i=k;}
  guide.a=[(i%GN+.5)*CELL,(Math.floor(i/GN)+.5)*CELL];}
function drawGuide(c){const n=performance.now();if(n-guide.t>250){guide.t=n;findWay();}if(!guide.a||!P)return;const [px,py]=project(P.x,P.y,0),[x,y]=project(guide.a[0],guide.a[1],0),a=Math.atan2(y-py,x-px),r=118+Math.sin(n/160)*5,X=px+Math.cos(a)*r,Y=py+Math.sin(a)*r*.86;
  c.save();c.translate(X,Y);c.rotate(a);c.fillStyle='#ffd98a';c.strokeStyle='#000c';c.lineWidth=3;c.beginPath();c.moveTo(20,0);c.lineTo(-10,-13);c.lineTo(-4,0);c.lineTo(-10,13);c.closePath();c.stroke();c.fill();c.restore();
  c.font='700 15px '+FONT;c.lineWidth=3;c.strokeStyle='#000c';c.fillStyle='#ffe9bf';const tx=X+Math.cos(a)*4,ty=Y+26;c.strokeText(guide.txt,tx,ty);c.fillText(guide.txt,tx,ty);}
// ---- minimap, turned so that up on the map is up on the screen
const mini=$('#mini'),mctx=mini.getContext('2d'),mapCv=document.createElement('canvas');mapCv.width=mapCv.height=GN*3;let miniT=0;
const bigOn=()=>document.body.classList.contains('mapbig');
// what a map was worth: shown at the door once it is cleared
const foundIt=(n,t)=>{if(!G.find||RK[t]>RK[G.find.t])G.find={n,t};};
function bigMap(on){document.body.classList.toggle('mapbig',on);miniT=0;SND.ui();}
// what is on the picture of the map already. Only ground you have not seen before is added, another map starts it over
const miniS=new Uint8Array(GN*GN),miniC=new Uint8Array(GN*GN);
function drawMini(dt){miniT-=dt;if(miniT>0||!P)return;miniT=.1;
  const m=mapCv.getContext('2d'),W=GN*3;for(let i=0;i<GN*GN;i++)if(World.cells[i]!==miniC[i]||miniS[i]&&!World.seen[i]){m.clearRect(0,0,W,W);miniS.fill(0);miniC.set(World.cells);break;}
  for(let y=1;y<GN-1;y++)for(let x=1;x<GN-1;x++){const i=y*GN+x;if(!World.seen[i]||miniS[i])continue;miniS[i]=1;if(World.cells[i]===1){m.fillStyle='#807969aa';m.fillRect(x*3,y*3,3,3);}else if(World.cells[i-1]===1||World.cells[i+1]===1||World.cells[i-GN]===1||World.cells[i+GN]===1){m.fillStyle='#c9b98d';m.fillRect(x*3,y*3,3,3);}}
  const c=mctx,R=bigOn()?420:210,BG=bigOn(),Z=G.mode==='town'?BG?.34:.16:.112,q=Math.SQRT1_2;c.setTransform(1,0,0,1,0,0);if(mctx.canvas.width!==R*2)mctx.canvas.width=mctx.canvas.height=R*2;c.clearRect(0,0,R*2,R*2);c.save();c.beginPath();c.arc(R,R,R-2,0,TAU);c.clip();c.translate(R,R);const at=(x,y)=>[((x-P.x)-(y-P.y))*q*Z,((x-P.x)+(y-P.y))*q*Z];
  if(BG&&G.mode==='town'){const l=npcs.map(n=>at(n.x,n.y)),mid=i=>(Math.min(...l.map(v=>v[i]))+Math.max(...l.map(v=>v[i])))/2;c.translate(-mid(0),-mid(1));} // the whole town stays in view
  c.save();c.rotate(Math.PI/4);c.scale(Z*CELL/3,Z*CELL/3);c.translate(-P.x/CELL*3,-P.y/CELL*3);c.imageSmoothingEnabled=true;c.drawImage(mapCv,0,0);c.restore();
  const dot=(x,y,r,col)=>{const [a,b]=at(x,y);if(a*a+b*b>R*R)return;c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,TAU);c.fill();},seen=(x,y)=>World.seen[ci(x,y)];
  for(const o of mobs)if(!o.dead&&o.rar==='rare'&&seen(o.x,o.y))dot(o.x,o.y,8,'#ffd34a'); // leaders only, the crowd is on the screen itself
  const gem=(x,y,col,s=10)=>{const [a,b]=at(x,y);c.fillStyle=col;c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(a,b-s);c.lineTo(a+s*.75,b);c.lineTo(a,b+s);c.lineTo(a-s*.75,b);c.closePath();c.fill();c.stroke();};
  // currencies, never items: small gold for Glimmer, an orb for Fated Orbs and shards
  for(const l of loot)if(l.landed&&!l.item){if(l.tier==='glimmer')dot(l.x,l.y,4.5,'#ecd2a0');else gem(l.x,l.y,'#'+lootK(l).beam.toString(16).padStart(6,'0'),13);}
  if(G.tw&&G.tw.hunter&&!G.tw.hunter.dead)dot(G.tw.hunter.x,G.tw.hunter.y,13,'#ff3020');
  for(const e of events)if(e.state!=='done'&&e.state!=='deep'&&(e.type==='hoard'||e.type==='seal'||e.type==='brazier'||e.type==='lights'&&e.state==='open'||e.type==='vein'&&e.ore!=='star'&&digLv('nose')||seen(e.x,e.y))){const [a,b]=at(e.x,e.y),p=e.state==='open'?1.15+.2*Math.sin(G.t*6):1;c.save();c.translate(a,b);c.scale(p,p);c.lineWidth=3;c.strokeStyle='#000';
    if(ENC[e.type]&&XEV[e.type]||e.type==='seal'||e.type==='brazier'){c.restore();gem(e.x,e.y,e.type==='seal'?'#ff4030':e.type==='brazier'?'#ffb040':e.c||ENC[e.type].c,e.state==='open'?19:15);continue;}
    if(e.type==='fissure'){c.fillStyle='#5a1080';c.beginPath();c.arc(0,0,17,0,TAU);c.fill();c.strokeStyle='#e08aff';c.stroke();c.fillStyle='#ffe0ff';c.beginPath();c.moveTo(4,-14);c.lineTo(6,-3);c.lineTo(1,0);c.lineTo(5,5);c.lineTo(-3,14);c.lineTo(-5,3);c.lineTo(0,0);c.lineTo(-5,-5);c.closePath();c.fill();} // a tear
    else if(e.type==='shrine'){c.fillStyle=hexs(SHRINES[e.kind].c);c.beginPath();c.moveTo(0,-17);c.lineTo(12,-4);c.lineTo(8,14);c.lineTo(-8,14);c.lineTo(-12,-4);c.closePath();c.fill();c.stroke();} // a standing stone
    else{c.fillStyle=e.type==='hoard'?'#ffd040':'#ff8a5a';c.fillRect(-15,-11,30,23);c.strokeRect(-15,-11,30,23);c.fillStyle='#3a1208';c.fillRect(-15,-2,30,3);c.fillRect(-4,-5,8,9);} // a chest
    c.restore();}
  if(G.wanted&&G.mode!=='town'&&(G.wanted.dead||!mobs.includes(G.wanted)))G.wanted=null;if(G.mode!=='town'&&G.wanted){let [a,b]=at(G.wanted.x,G.wanted.y);const d=Math.hypot(a,b),mx=R-26;if(d>mx){a*=mx/d;b*=mx/d;}c.save();c.translate(a,b);c.fillStyle='#ff3a30';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(0,-3,14,Math.PI*.85,Math.PI*2.15);c.lineTo(8,8);c.lineTo(8,14);c.lineTo(-8,14);c.lineTo(-8,8);c.closePath();c.stroke();c.fill();c.fillStyle='#1a0504';c.beginPath();c.arc(-5.5,-2,4,0,TAU);c.arc(5.5,-2,4,0,TAU);c.fill();c.fillRect(-1.2,5,2.4,8);c.restore();} // the wanted one
  if(G.mode==='town')for(const n of npcs)townMark(c,n,at,BG);if(BG)mapLegend();
  const g=(G.portal&&!G.portal.town?G.portal:null)||(G.mode==='town'?null:World.boss);if(g){let [a,b]=at(g.x,g.y);const d=Math.hypot(a,b),mx=R-22;if(d>mx){a*=mx/d;b*=mx/d;}c.fillStyle=g===G.portal?'#8fe0ff':G.cleared?'#0000':'#ff5aa8';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();for(let i=0;i<8;i++){const an=i/8*TAU-Math.PI/2,s=i%2?6:15;c.lineTo(a+Math.cos(an)*s,b+Math.sin(an)*s);}c.closePath();c.fill();if(!G.cleared||G.portal)c.stroke();}
  const an=Math.atan2(Math.sin(P.face)+Math.cos(P.face),Math.cos(P.face)-Math.sin(P.face));c.rotate(an);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(14,0);c.lineTo(-9,-9);c.lineTo(-4,0);c.lineTo(-9,9);c.closePath();c.fill();c.stroke();c.restore();
}

// ============================================================ windows
let page='items',sel=null,msg='';
const XB='<button class="xb" data-close aria-label="Close" title="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
const VEILS=[...document.querySelectorAll('.veil'),$('#title')],anyOpen=()=>VEILS.some(v=>v.classList.contains('on')); // asked many times per picture
function openVeil(id){closeAll(true);if(bigOn())bigMap(false);$(id).classList.add('on');G.paused=id==='#vSet'||id==='#vDead'||touchOn;endDrag();hideTip(); // only the Esc menu stops the world
  for(const k in pend)if(typeof pend[k]==='boolean')pend[k]=false;SND.open();}
function closeAll(quiet){document.querySelectorAll('.veil.on').forEach(v=>v.classList.remove('on'));G.paused=false;hideTip();endDrag();if(!quiet){SND.ui();save();}}
let atSmith=false;const ROMAN=['I','II','III','IV','V','VI'];
// every page starts clean: nothing selected in the bag, and the spells instead of the auras
function freshPage(p){msg='';armId=0;if(p==='items'){sel=null;cutting=askSoul=false;G.newBag=0;}if(p==='tree')G.newPow=false;if(p==='skills'){G.newSkill=false;bookSel=null;swapSlot=null;bookAura=false;modOpen='';}}
function openBook(p,smith=false){atSmith=smith;clearFind();moveAt='';pathOpen=false;if(p==='skills'&&G.newGl)p='glyph';if(p==='glyph')G.newGl=false;if(p==='build')p='tree';page=p;freshPage(p);openVeil('#vBook');renderBook();$('#page').scrollTop=0;}
const owned=it=>inv.bag.includes(it)||Object.values(inv.equip).includes(it);
const PAGES={items:['Bag','I'],skills:['Spellbook','K'],glyph:['Skill Shards','K'],tree:['Talents','P'],codex:['Codex','C']};
// the world goes on behind the bag: your life shows at the top, and what you gain meanwhile appears, but never while the mouse is on an item, so nothing slides under a click
const live=()=>G.state==='play'&&$('#vBook').classList.contains('on')&&!atSmith;
let bookSig='',btnDown=false;const sigOf=()=>[inv.bag.length,inv.glimmer,inv.prism,prog.level,...Object.values(inv.shards),...Object.values(inv.equip).map(i=>i&&i.id)].join();
addEventListener('mousedown',()=>{btnDown=true;},true);addEventListener('mouseup',()=>{btnDown=false;},true);
function stepBook(){
  if(!live())return;
  $('#book').classList.toggle('hurt',P.hurt>.1);if(hoverIt||btnDown||drag||bookSig===sigOf())return;const y=$('#page').scrollTop,q=$('.detail'),z=q?q.scrollTop:0;renderBook();$('#page').scrollTop=y;if(q)$('.detail').scrollTop=z;retip();}
function renderBook(){withCompare(()=>keepTyping(()=>keepLists($('#book'),atSmith?'.fgear,.fbag':'.tside',renderBook0)));}
function renderBook0(){const tm=touchOn&&page==='tree'&&$('.tmap'),tx=tm?[tm.scrollLeft,tm.scrollTop]:null,bg=()=>touchOn&&page==='items'&&!atSmith?$('.items .grid'):null,bs=bg()?bg().parentNode.scrollTop:0;renderBook1();if(bs&&bg())bg().parentNode.scrollTop=bs;if(touchOn&&page==='tree'&&$('.tmap')){const m=$('.tmap');sizeTree();if(tx)[m.scrollLeft,m.scrollTop]=tx;else{m.scrollLeft=(m.scrollWidth-m.clientWidth)/2;m.scrollTop=(m.scrollHeight-m.clientHeight)/2;}markTal();}}
function renderBook1(){if(page==='skills'||page==='glyph')bookSeen();$('#book').dataset.at=page;bookSig=sigOf();const fg=atSmith&&page==='items';$('#book').classList.toggle('forging',fg);
  if(fg){$('#tabs').innerHTML=`<span class="forgetitle">Orsa's forge</span><span class="rowx num"><span class="cost g">${inv.glimmer} Glimmer</span><span class="cost p">${inv.prism} ${curName('prism',inv.prism===1?1:2)}</span></span>${XB}`;$('#page').innerHTML=forgePage();hideTip();return;}
  $('#tabs').innerHTML=Object.entries(PAGES).map(([k,v])=>`<button data-tab="${k}" class="${k===page?'on':''}">${v[0]}</button>`).join('')+XB;
  $('#page').innerHTML={items:itemsPage,skills:skillsPage,tree:treePage,glyph:glyphPage,codex:codexPage}[page]();hideTip();portrait($('#me'),sel&&!spotOf(sel)&&bestSpot(sel)?tryOn(sel,bestSpot(sel)):inv.equip);
  applyFind();if(page==='tree'&&find.tree&&$('#talinfo'))$('#talinfo').innerHTML=talInfo();}
const cell=(it,slot,o={})=>`<button class="cell ${it?'r-'+it.rarity:''} ${it&&it===sel?'sel':''} ${o.go||''}" ${it?`data-item="${it.id}"`:''} ${slot?`data-spot="${slot}"`:''} aria-label="${it?esc(it.name):'Empty'}">${it?paint(picOf(it)):slot?icon(slot,'opacity=".5"'):''}${it&&o.up&&isUpgrade(it)?'<span class="up"></span>':''}${it&&it.corrupted?'<span class="cor"></span>':''}${it&&(it.mist||it.vl)?'<span class="fgd"></span>':''}${it&&it.rune?'<span class="run"></span>':''}${it&&!forMe(it)?`<i class="oth" title="${notMine(it)}" style="background-position:${HEROES.findIndex(h=>h.id===it.own)*100/(HEROES.length-1)}% 0"></i>`:it&&!canWear(it)?`<span class="nlv">${needLv(it)}</span>`:''}${!it&&slot?`<label>${slot==='off'?usesQuiver()?'Quiver':twoH(inv.equip.weapon)?'Both hands':'Left hand':SLOTN[slot]}</label>`:''}</button>`;
const num=v=>v>=1e6?(v/1e6).toFixed(2)+'M':v>=1e4?(v/1e3).toFixed(1)+'k':Math.round(v).toLocaleString('en-US');
// what your numbers are, in three short lists
function statRows(s,r,t){const o=[],p=(k,v)=>o.push([k,String(v).replace(/\d+\.\d+(?=%)/g,x=>Math.floor(+x+1e-6))]),plus=k=>{if(s[k]>0)p(STATN[k],'+'+Math.round(s[k])+'%');};
  if(t==='off'){p('Damage',num(r.off*100));p('Weapon damage',num(s.wdmg));p('Critical chance',s.crit.toFixed(0)+'%');p('Critical damage',(s.critX*100).toFixed(0)+'%');for(const [k,v] of [['aspd',s.atkP],['cast',s.castP]])if(!spdNo(k))p(SPD[k],'+'+Math.round(v)+'%');p('Area','+'+s.area+'%');if(s.xproj)p('Extra projectiles','+'+s.xproj);for(const [e,r] of s.adds||[])p(`Added ${EL[e].n}`,'+'+Math.max(1,Math.round(r*100))+'% of a hit');for(const k in PEN)if(s[k])p(`Penetrates ${PEN[k].n}`,s[k]+'%');if(s.dmg)p('All damage','+'+Math.round(s.dmg)+'%');['sdmg','ndmg','mdmg','vdmg','tdmg','hdmg','pdmg','ldmg','bdmg','cln','pro','aoe','mel','dot','bxburn','bxcold','bxrule'].forEach(plus);if(s.bxlvl)p('All skills','+'+s.bxlvl);}
  else if(t==='def'){p('Toughness',num(r.def));p('Life',num(s.maxLife));if(s.maxEs)p('Energy Shield',num(s.maxEs));if(s.arm)p('Armour',num(s.arm)),p('Less physical damage','−'+Math.round((1-armTake(s,false))*100)+'%'),p('The same from bosses','−'+Math.round(armOf(s)*100)+'%');if(s.eva)p('Evasion',num(s.eva));if(s.eva||s.dg)p('Chance to dodge',Math.round(evaOf(s)*100)+'%');if(s.eva)p('Less damage from hits that land','−'+Math.round(glanceOf(s)*100)+'%');p('Damage taken','−'+Math.round(100-(100-s.dr)*s.less)+'%');if(s.block)p('Chance to block',`${blockOf(s)}%, at most ${blockMax()}%`),p('Blocked from great bosses','half');if(s.lok)p('Life on kill','+'+Math.floor(s.lok+1e-6));if(s.heal)p('Healing','+'+s.heal+'%');if(prog.look==='necro'){if(s.mlife)p('Minion Life','+'+Math.round(s.mlife)+'%');for(const [k,id,n] of [['skel','raise','a skeleton'],['mage','smages','a mage'],['golem','golem','your Golem']])if(Object.values(prog.skills).includes(id))p('Life of '+n,num(minLife(k,s)));}}
  else{p('Mana',s.held&&!s.sp.blood?`${num(s.manaCap)} of ${num(s.maxMana)}`:num(s.maxMana));if(onPath('arch'))p('Damage from mana',`+${Math.round(archX(s.maxMana)*100)}%`);if(manaSh())p('Hits taken by mana',`${Math.round(manaSh()*100)}%`);p('Mana per second',s.manaReg.toFixed(1));if(s.lok||s.mok)p('Mana on kill','+'+num(s.lok*.5+s.mok));if(s.mcost)p('Skill Mana cost',`−${flatLess(s)}${flatLess(s)>=MCOSTMAX?', the most':''}`);if(s.bxcost)p('Skill cost','−'+s.bxcost+'%');p('Movement speed','+'+s.move+'%');p('Item rarity','+'+s.rar+'%');p('Item quantity','+'+s.quant+'%');p('Build',BU().n);}
  return o;}
// what the great bosses gave you: their Cores, and the two orbs only they drop
function itemsPage(){
  const s=ST,r=rate(s),bag=[...inv.bag].sort((a,b)=>RK[b.rarity]-RK[a.rarity]||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot)||b.id-a.id);
  const D=[['gloves','helm','amulet'],['weapon','armor','off'],['ring','boots','ring2']].flat();
  const W0=weaker(),J=W0.filter(plain),junk=J.length,weak=W0.length,room=document.body.classList.contains('land')?Math.max(bag.length,Math.min(BAG,Math.ceil(bag.length/7)*7+4)):Math.max(BAG,bag.length); // a phone shows no rows of empty places
  return `<div class="items"><section class="hero">${ME}<div class="doll">${D.map(k=>k?cell(inv.equip[k],k):'<span></span>').join('')}</div></section>
  <section><div class="rowx" style="justify-content:space-between;margin-bottom:8px"><span class="lab">${inv.bag.length} of ${BAG}${touchOn?'. Tap twice to put on':`. Click to inspect, right-click to equip, ${kb('salvage')} to salvage`}</span><span class="rowx num"><span class="cost g">${inv.glimmer} Glimmer</span><span class="cost p">${inv.prism} ${curName('prism',inv.prism===1?1:2)}</span></span></div>
    ${findBar('bag','Search your bag')}<div class="grid">${Array.from({length:room},(_,i)=>cell(bag[i],null,{up:true,go:W0.includes(bag[i])?plain(bag[i])?'gone goj':'gone':''})).join('')}<button class="btn undo" data-do="undo" ${undo.length?'':'disabled'} title="Take back the last salvage"><b>Undo salvage</b>${undo.length?`<span>${undo[undo.length-1].items.length>1?undo[undo.length-1].items.length+' items':esc(undo[undo.length-1].items[0].name)}</span>`:''}</button></div>
    <div class="altar"><button data-do="junk" ${junk?'':'disabled'}><b>Salvage commons and magic</b><span>${junk?`${junk>1?junk+" items give":"1 item gives"} ${worth(J)}. Upgrades are kept`:'None in your bag'}</span></button><button data-do="weak" ${weak?'':'disabled'}><b>Salvage all non-upgrades</b><span>${weak?`${weak>1?weak+" items give":"1 item gives"} ${worth(W0)}. Legendaries are kept${W0.some(i=>!forMe(i))?', gear for other heroes goes too':''}`:'None in your bag'}</span></button>
      <button data-do="scrapAuto"><b>Auto-salvage ${['off','magic','magic and rare'][opt.autoScrap]}</b><span>${opt.autoScrap?'Breaks them as you pick them up. Upgrades are kept':'Click to break magic items as you pick them up'}</span></button></div></section>
  <section class="detail">${sel?detail():statList(s,r)}</section></div>`;
}
// everything you are, in one list
const statList=(s,r)=>`${msg?`<div class="msg" role="status">${esc(msg)}</div>`:''}<dl class="stats">${[['off','Offence'],['def','Defence'],['etc','Other']].map(([k,n])=>`${k==='off'?`<h4 class="resh">${n} <small>“Increased” adds up with its own kind, “more” multiplies everything</small></h4>`:`<h4>${n}</h4>`}${statRows(s,r,k).map(([a,b])=>`<dt>${a}</dt><dd class="num">${b}</dd>`).join('')}${k==='def'?`<div class="full">${resRows()}</div>`:''}`).join('')}${lvRow()}</dl>`;
let armId=0;const undo=[]; // the Relic waiting for a second press, and what can still be taken back
const RK={common:0,magic:1,rare:2,relic:3,star:4};
const plain=i=>RK[i.rarity]<2,weaker=()=>inv.bag.filter(i=>RK[i.rarity]<3&&!i.special&&!i.rune&&(!forMe(i)||canWear(i)&&!isUpgrade(i)));
const ME='<canvas class="me" id="me" width="560" height="760" role="img" aria-label="Your hero in full gear"></canvas>';
const worse=it=>{const c=compare(it);return !!c.cur&&c.all<-.06;}; // clearly weaker than what you wear
let vsOpen=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('vsd'))vsOpen=e.target.open;},true);
function detail(){
  const it=sel;if(!it)return '';
  const worn=!!spotOf(it),two=worn?[]:spotsOf(it).filter(s=>inv.equip[s]),big=RK[it.rarity]>=2;
  const rv=touchOn&&!worn?rivals(it):[];
  // on a phone the comparison comes right under the name, so you see it without scrolling
  const vs=(rv.length?`<details class="vsd" ${vsOpen?'open':''}><summary class="btn">Compare with ${rv.length>1?'both':'yours'}</summary>${rv.map(s=>cmpTable(it,[s])).join('')}</details>`:'');
  const full=itemHtml(it),bare=itemHtml(it,false),card=touchOn&&!worn?bare.replace('</div>',()=>'</div>'+full.slice(bare.length-6,-6)+vs):full;
  return card+`<div class="msg" role="status">${esc(msg)}</div><div class="rowx" style="margin-top:4px">${worn?`<button class="btn" data-do="unequip">Take off</button>`:`${two.length>1?two.map((s,i)=>`<button class="btn pri" data-do="equip${i+1}">${touchOn?'Swap '+SPOTN(s).toLowerCase():'Swap with '+esc(inv.equip[s].name)}</button>`).join(''):!forMe(it)?'':`<button class="btn ${worse(it)?'':'pri'}" data-do="equip">${worse(it)?'Equip anyway':'Equip'}</button>`}<button class="btn ${armId===it.id?'bad':''}" data-do="salvage">${armId===it.id?'Really salvage it?':'Salvage'} ${kb('salvage')}</button>`}<button class="btn" data-do="drop">Drop ${kb('drop')}</button></div>${worn?'':`<p class="lab" style="margin-top:8px">Salvage gives ${worth([it])}</p>`}
  ${atSmith||!forMe(it)?'':`<p class="lab" style="margin-top:14px">Orsa the Smith in ${TOWN.name} can bring this item up to your level.${G.mode==='level'?` Press ${kb('portal')} to open a portal to town.`:''}</p><button class="btn" data-do="mystats" style="margin-top:10px">Show my stats</button>`}`;
}
function equip(it,at){if(!inv.bag.includes(it))return;if(!canWear(it)){msg=forMe(it)?`You need level ${needLv(it)} for this`:notMine(it);toast(msg,2500);SND.deny();return;}const s=at&&spotsOf(it).includes(at)?at:bestSpot(it);if(!s){msg='Your weapon needs both hands';toast(msg,2500);SND.deny();return;}if(!wearAt(it,s)){msg='Make room in your bag first';toast(msg,2500);SND.deny();return;}SND.equip(it.slot);msg='Equipped';}
const worth=l=>{let g=0,p=0;for(const i of l){const v=salvageValue(i);g+=v.g;p+=v.p;}return g||p?`${g?cost(g,'glimmer'):''}${g&&p?' and ':''}${p?cost(p,'prism'):''}`:'nothing';};
function gain(v){return !v.g&&!v.p?'no Glimmer this time':`+${v.g} Glimmer${v.p?`, +${v.p} ${curName('prism',v.p)}`:''}`;}
function bulk(list){let g=0,p=0;for(const it of list){const v=salvage(it);g+=v.g;p+=v.p;}keepUndo(list,{g,p});const S=new Set(list);inv.bag=inv.bag.filter(i=>!S.has(i));if(S.has(sel))sel=null;SND.salvage(g,list.length,Math.max(0,...list.map(i=>RK[i.rarity]-1)));msg=`Salvaged ${list.length}: ${gain({g,p})}`;if(!sel)toast(msg);}
function keepUndo(items,v){undo.push({items:[...items],g:v.g,p:v.p});if(undo.length>25)undo.shift();}
// one item, no questions, except for Relics and Starforged which want a second press
function quickSalvage(it){if(!inv.bag.includes(it))return;const big=it.special||it.rune?Math.max(3,RK[it.rarity]):RK[it.rarity];
  if(big>=3&&armId!==it.id){armId=it.id;msg=`${it.name} is ${big===4?'Starforged':it.soul||it.rune?'carrying a power':'legendary'}. Do it again to salvage it`;SND.deny();toast(msg,2500);return;}
  armId=0;const v=salvage(it);keepUndo([it],v);inv.bag=inv.bag.filter(i=>i!==it);if(sel===it)sel=null;msg=`${it.name}: ${gain(v)}`;SND.salvage(v.g,1,Math.max(0,big-1));}
function letGo(it){if(!it)return;if(G.state!=='play'){msg='You can drop items once you are back on your feet';toast(msg);SND.deny();return;}if(!toss(it))return;if(sel===it)sel=null;armId=0;msg='';if(!prog.seen.toss){prog.seen.toss=1;toast('It lies beside you. Click its name to pick it up again',5000);}}
// drag an item out of the window to drop it, or onto your hero's gear to wear it
let drag=null,dragged=false;
document.addEventListener('mousedown',e=>{dragged=false;const t=!held&&e.button===0&&e.target.closest&&e.target.closest('#vBook [data-item]');drag=t?{it:findItem(t.dataset.item),x:e.clientX,y:e.clientY,el:null}:null;});
document.addEventListener('mousemove',e=>{if(!drag||!drag.it)return;if(!(e.buttons&1)){endDrag();return;}
  if(!drag.el){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;drag.el=document.createElement('div');drag.el.id='drag';drag.el.innerHTML=paint(picOf(drag.it))+'<span>Let go to drop it</span>';document.body.append(drag.el);document.body.classList.add('dragging');}
  drag.el.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;drag.el.classList.toggle('out',!(e.target.closest&&e.target.closest('.win')));});
function endDrag(){if(drag&&drag.el)drag.el.remove();drag=null;document.body.classList.remove('dragging');}
document.addEventListener('mouseup',e=>{const d=drag;endDrag();if(!d||!d.el||!$('#vBook').classList.contains('on'))return;dragged=true;setTimeout(()=>{dragged=false;},0);
  if(!e.target.closest('.win'))letGo(d.it);else if(e.target.closest('.fmid')){sel=d.it;msg='';cutting=askSoul=false;SND.equip(d.it.slot);}else if(e.target.closest('.doll')&&inv.bag.includes(d.it)){const t=e.target.closest('[data-spot]');sel=d.it;equip(d.it,t&&t.dataset.spot);}else return;save();renderBook();});
document.addEventListener('click',e=>{if(dragged){dragged=false;e.stopPropagation();}},true);
const DOIT={
  undo(){const u=undo[undo.length-1];if(!u)return;if(inv.bag.length+u.items.length>BAG){msg='Make room in your bag first';toast(msg);SND.deny();return;}if(inv.glimmer<u.g||inv.prism<u.p){msg='You already spent that Glimmer';toast(msg);SND.deny();return;}undo.pop();inv.glimmer-=u.g;inv.prism-=u.p;inv.bag.push(...u.items);msg=u.items.length>1?`${u.items.length} items are back`:`${u.items[0].name} is back`;SND.pickup();},
  mystats(){sel=null;msg='';},equip(){equip(sel);},equip1(){equip(sel,spotsOf(sel)[0]);},equip2(){equip(sel,spotsOf(sel)[1]);},unequip(){if(inv.bag.length>=BAG){msg='Your bag is full';return;}inv.equip[spotOf(sel)]=null;inv.bag.push(sel);refresh();SND.pickup();msg='';},
  salvage(){quickSalvage(sel);},drop(){letGo(sel);},
  junk(){bulk(weaker().filter(plain));},weak(){bulk(weaker());},
  mast(){const c=mastCost();if(inv.glimmer<c)return;inv.glimmer-=c;inv.mastery++;refresh();SND.keystone();},att(){const c=attCost();if(inv.prism<c)return;inv.prism-=c;inv.attune++;refresh();SND.keystone();},
  scrapAuto(){opt.autoScrap=(opt.autoScrap+1)%3;G.gear++;SND.ui();},
};
// ---- skills
// ---- builds: three cards, then what the chosen one gives you and when
const STATN={mlife:'Minion Life',bxboom:'Kills explode',bxburn:'Damage to burning',bxtwice:'Casts twice',bxdash:'Dash',bxcold:'Damage to cold',bxskin:'More Energy Shield',bxven:'Hits poison',bxheal:'Kills heal',bxrule:'Damage to leaders',bxcost:'Skill cost',bxlvl:'All Skills',bxall:'All Resistances',block:'Chance to Block',dmg:'Damage',area:'Area of Effect',cast:'Cast Speed',aspd:'Attack Speed',spd:'Attack and Cast Speed',life:'Life',arm:'Armour',eva:'Evasion',es:'Energy Shield',move:'Movement Speed',crit:'Critical Chance',cmul:'Critical Damage',mreg:'Mana Regeneration',mana:'Mana',dr:'Damage Reduction',sdmg:'Lightning Damage',ndmg:'Frost Damage',mdmg:'Fire Damage',vdmg:'Void Damage',tdmg:'Poison Damage',hdmg:'Shadow Damage',mok:'Mana on Kill',mcost:'Skill Mana Cost',lok:'Life and Mana on Kill',srk:'Lightning Spells',nrk:'Frost Spells',mrk:'Fire Spells',vrk:'Void Spells',trk:'Poison Skills',pdmg:'Physical Damage',prk:'Physical Skills',hrk:'Shadow Skills',ldmg:'Light Damage',bdmg:'Bone Damage',brk:'Bone Skills',lrk:'Light Skills',heal:'Healing',pro:'Projectile Damage',aoe:'Area Spell Damage',mel:'Melee Damage',tot:'Totem Damage',flat:'Attack',dot:'Damage over Time',cold:'Damage to cold enemies',get cln(){return prog.look==='sun'?'Spirit Damage':prog.look==='necro'?'Minion Damage':'Clone Damage';},thorn:'Spikes',pfi:'Penetrates Fire',pfr:'Penetrates Frost',pli:'Penetrates Lightning',pda:'Penetrates Dark',adf:'Added Fire Damage',adn:'Added Frost Damage',ads:'Added Lightning Damage',adt:'Added Poison Damage',fres:'Fire Resistance',nres:'Frost Resistance',sres:'Lightning Resistance',xres:'Dark Resistance',ares:'all Resistances'};
const statTxt=s=>Object.entries(s).map(([k,v])=>fmtAff(k==='cast'?'spd':k,v)),chips=l=>l.map(k=>`<span class="chip">${STATN[forHand(k)]}</span>`).join('');
function aboutBuild(b){const own=SETS[b.id].p.map(setPiece),f=b===BU()?fitNow():b.fitS;return `<div class="aboutg"><div><h3>How to play</h3><p>${b.play}</p><h3>What makes it strong</h3><p><b>${f.n}</b></p><div class="chips">${Object.keys(f.best).map(k=>`<span class="chip top">★ ${STATN[forHand(k,b)]}</span>`).join('')}${chips(b.want.filter(k=>!f.best[k]&&!f.low.includes(k)))}</div>${b.fitS.by?`<p class="lab">${byTxt(b.fitS)}</p>`:''}<p class="lab">Hardly helps: ${f.low.map(k=>STATN[forHand(k,b)]).join(', ')}</p><h3>What your levels gave you</h3><p>${statTxt(growth(b,prog.level)).join('<br>')||'Nothing yet'}</p></div><div><h3>Its legendary set</h3>${setBox(SETS[b.id])}<h3>Where to find it</h3>${own.map(r=>`<div class="mini">${paint(PICN[r.name])}<span><b>${r.name}</b>${descOf(r)}. <i>${homeTxt(r)}</i></span></div>`).join('')}</div></div>`;}
const styleCards=()=>`<div class="bcards">${startsOf(prog.look).map(x=>buildCard(x,x.k.every((k,i)=>prog.skills[SLOTORD[i]]===k||!prog.skills[SLOTORD[i]]),`data-build="${x.id}"`)).join('')}</div>`;
function chooseBuild(id){const b=BUILDS[id];if(!b||b.cls!==prog.look)return;const was=BU().k;prog.build=id;changeKit(was);}
function changeKit(was){const b=STY();if(P)keepWaits();moveRanks(was,b.k);buildBarFor(b);if(P)backWaits();traps=new Kept();servs=new Kept();const w=fitWeapon(true);blades=new Kept();totems=new Kept();storms=new Kept();balls=new Kept();auras=new Kept();refresh();buildBar();SND.keystone();toast(`You are ${/^[AEIOU]/.test(b.n)?'an':'a'} ${b.n} now${w?`. ${w}`:''}`,w?6000:3500);save();}
// ---- codex: the long hunt
const BOSSCUR=['eternal','twin'],ofBoss=(k,S)=>S.core||BOSSCUR.includes(k),trayOf=()=>Object.entries(SHARDS).filter(([k,S])=>!ofBoss(k,S)),bossTray=()=>Object.entries(SHARDS).filter(([k,S])=>ofBoss(k,S)&&(!S.core||shardN(k)>0));
const homeTxt=r=>{if(r.apex)return `Only from ${BOSSES[r.apex].name}, ${apOdds(r.apex)[apItems(r.apex).indexOf(r)]}%`;if(r.once)return `${BOSSES[r.once].name} drops it, once for every hero`;if(r.low)return `Drops anywhere from level ${r.lv} to ${LOWTOP-1}`;const L=homeLv(r);const i=HOMEB.indexOf(HOME[r.name])>>1;return i<placesOpen()?`Hunt it from ${BOSSES[HOME[r.name]].name}, in the ${REALMS[i].name}, at level ${relFrom(r)} or higher`:`Its guardian lives in a place you have not opened yet`;};
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
// ---- settings and death
function openSet(){openVeil('#vSet');$('#set').classList.remove('wide');renderSet();}
function renderSet(){
  const seg=(k,o)=>`<div class="seg">${o.map(([v,n])=>`<button data-opt="${k}" data-v="${v}" class="${String(opt[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`,rng=(k,n)=>`<label for="o-${k}">${n}</label><input id="o-${k}" type="range" min="0" max="1" step=".05" value="${opt[k]}" data-range="${k}">`;
  $('#set').innerHTML=`<h2 style="font-size:28px">Paused</h2><p class="lab where">${esc($('#rName').textContent)}. ${esc($('#rInfo').textContent)}</p><div class="set"><span>Sound ${kb('mute')}</span>${seg('mute',[[false,'On'],[true,'Off']])}${rng('sfx','Combat volume')}${rng('loot','Loot and crafting volume')}${rng('music','Music volume')}${rng('shake','Screen shake')}${touchOn?`<label for="o-zoom">Camera distance</label><input id="o-zoom" type="range" min="${ZOOM_IN}" max="1" step=".05" value="${opt.zoom||1}" data-range="zoom"><span>Button size</span>${seg('btn',[[0,'Small'],[1,'Normal'],[2,'Big']])}`:''}${PHONE?`<span>Battery saver</span>${seg('saver',[[false,'Off'],[true,'On']])}<span>Movement</span>${seg('fast',[[false,'Cooler phone'],[true,'Smoother']])}`:''}<span>Graphics</span>${seg('quality',[['auto',opt.quality==='auto'?'Auto: '+{high:'High',medium:'Mid',low:'Low',tiny:'Lowest',phone:'High'}[R3.qn]:'Auto'],['low','Low'],['medium','Mid'],['high','High']])}<span>Damage numbers</span>${seg('numbers',[[true,'On'],[false,'Off']])}<span>Speed meter</span>${seg('meter',[[false,'Off'],[true,'On']])}<span>Loot filter ${kb('filter')}</span>${seg('filter',[[0,'All'],[1,'Magic+'],[2,'Rare+']])}</div>
  <p class="lab" style="margin:-8px 0 18px">Filtered items show up as the Glimmer they are worth. Currencies are never hidden.</p><div class="rowx"><button class="btn pri" data-close>Resume</button>${G.mode==='level'&&!G.bossAwake?`<button class="btn" data-leave>Open a portal to town</button>`:''}<button class="btn" data-keys>Controls</button><button class="btn" data-log>Play log</button><button class="btn" data-title>Change hero</button></div><details class="lab" style="margin-top:16px"><summary style="cursor:pointer">Credits</summary><p style="margin-top:6px">Characters, monsters, their animations, scenery and item paintings from the game <a href="https://github.com/flareteam/flare-game">Flare</a> by Clint Bellanger, Justin Jacobs, Justin Nichol, Brandon Morris, Jessica Cox, Sarah Benalene, Stefan Beller and others, used under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, converted, recoloured and relit for this game. Heroes and townspeople built on the character sets and movements by Quaternius, stone giant and werewolf by Grab3D, village and dungeon pieces by Quaternius and KayKit, stone and ground photographs from ambientCG and Poly Haven (all CC0).</p><p style="margin-top:6px">Music and creature, spell and voice recordings from the game Flare: composers Brandon Morris and remaxim, sound Brandon Morris, Justin Jacobs and rubberduck, voices Brandon Morris and Holly Daniel. Used under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, trimmed and balanced for this game. Impact, metal and cloth recordings by <a href="https://kenney.nl">Kenney</a> (CC0). Drums and low hits from SFX Kit by Wyzowl (CC0). Campfire and owls in town from the open source app <a href="https://github.com/remvze/moodist">Moodist</a> (Pixabay licence or CC0).</p></details>`;
}
function openDead(){openVeil('#vDead');if(G.lairLost){const N=CREW[G.lairLost].n;G.lairLost=null;$('#dead').innerHTML=`<h2 style="font-size:34px;color:#ffb24a">The light went out</h2><p style="margin:10px 0 6px">Morrow keeps the cargo. ${N} got away with the ship while he was busy with you.</p><p class="lab" style="margin-bottom:22px">You keep all your items and experience.</p><div class="rowx"><button class="btn pri" data-town>Wake up in town</button></div>`;return;}const I=G.info,n=G.lives,hit=P.hitBy?`<p style="margin:0 0 6px">${resDot(P.hitBy)} damage finished you. You resist <b class="num">${resOf(P.hitBy)}%</b> of it.</p>`:'';
  $('#dead').innerHTML=n>0?`<h2 style="font-size:34px;color:#ffb08a">You fell</h2><div class="lives big">${livesHtml(n)}</div><p style="margin:6px 0">${n===1?'One life left':`${n} lives left`} on this map. The map stays as it is, and you stand up where you fell.</p>${hit}<div class="rowx" style="margin-top:18px"><button class="btn pri" data-rise>Stand up</button><button class="btn" data-open="items">Bag</button><button class="btn" data-town>Give up, back to town</button></div>`
   :`<h2 style="font-size:34px;color:#ff8a7a">You died</h2><p style="margin:10px 0 6px">${I.rift?I.name:`Level ${I.L}, ${I.name}`}. ${G.kills} monsters slain in ${mmss(Math.round(G.runTime))}. That was your last life here.</p>${hit}<p class="lab" style="margin-bottom:22px">You keep your items and experience. Loot left on the floor is gone.${onFloor().length?' What you dropped yourself goes to your stash.':''}</p><div class="rowx">${I.apex==='snuffer'?'':'<button class="btn pri" data-again>Try again</button>'}<button class="btn ${I.apex==='snuffer'?'pri':''}" data-town>Wake up in town</button><button class="btn" data-open="items">Bag</button></div>`;}
const livesHtml=n=>Array.from({length:Math.max(LIVES+(boonOn('life')?1:0),n)},(_,i)=>`<i class="${i<n?'on':''}">${svg('<path fill="currentColor" stroke="none" d="M16 28C6 20 4 14 6 9c2-4 8-4 10 1 2-5 8-5 10-1 2 5 0 11-10 19z"/>')}</i>`).join('');

// ============================================================ clicks inside windows
const findItem=id=>[...inv.bag,...inv.stash,...Object.values(inv.equip),...(who&&who.id==='lamp'?prog.exp.trips.flatMap(t=>t.loot).map(q=>q.it):[])].find(i=>i&&i.id===+id);
let backTo=null;
function closeTop(){ // closing the bag over the death screen goes back there
  if($('#vBook').classList.contains('on')&&backTo){const b=backTo;backTo=null;if(b==='dead')openDead();return;}
  if($('#vDead').classList.contains('on'))return;if(keysOpen()){closeKeys();return;}closeAll();}
document.addEventListener('mousedown',e=>{if(e.target.classList&&e.target.classList.contains('veil')&&e.target.id!=='vDead')closeTop();});
let clickN=1;const twice=at=>{const t=performance.now()-at;return t<450||clickN>1&&t<900;}; // the second half of a double click
addEventListener('click',e=>{clickN=e.detail;if(UI.going){e.stopPropagation();e.preventDefault();}},true); // on the way to another place nothing else can be started
document.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-tal]');
  // a click on nothing puts the open item away, and shows your hero again
  if(!t&&sel&&!atSmith&&page==='items'&&e.target.closest('#vBook .items')&&!e.target.closest('.detail .it,.vsd')){sel=null;msg='';armId=0;SND.ui();const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;return;}
  if(!t)return;const d=t.dataset;initAudio();if(document.activeElement&&t.tagName==='BUTTON')t.blur();
  if(d.unmute)muteAll(false);
  else if(d.open){atSmith=false;backTo=$('#vDead').classList.contains('on')?'dead':null;if(d.open==='set')openSet();else openBook(d.open);}
  else if(d.tab){page=d.tab;pathOpen=false;clearFind();freshPage(page);SND.ui();renderBook();$('#page').scrollTop=0;}
  else if('close' in d)closeTop();
  else if(d.item&&$('#vNpc').classList.contains('on')){if(who&&who.id==='altar')altarPick(findItem(d.item));else if(who&&who.id==='stash')moveStash(findItem(d.item));}
  else if(d.item){const it=findItem(d.item);if(e.ctrlKey&&inv.bag.includes(it)){quickSalvage(it);save();}else{sel=it===sel&&!atSmith?null:it;msg='';armId=0;cutting=askSoul=false;SND.ui();}renderBook();if(!atSmith)retip();}
  else if(d.do&&DOIT[d.do]){DOIT[d.do]();if(d.do!=='salvage')armId=0;if(/^equip/.test(d.do)&&!atSmith&&!inv.bag.includes(sel))sel=null;save();renderBook();}
  else if(d.forge||d.soul||d.bench||d.cut||d.addst||d.ftab||d.fsrc){forgeClick(d);}
  else if(d.jump){const q=$('#'+d.jump);if(q)q.scrollIntoView({block:'start'});}
  else if(d.mv){moveAt=moveAt===d.mv?'':d.mv;SND.ui();renderBook();}
  else if(d.mvto){moveSkill(...d.mvto.split(':'));renderBook();}
  else if(d.takeoff)takeOff(d.takeoff);
  else if(d.swapslot!==undefined){moveAt='';find.skill='';swapSlot=d.swapslot||null;bookSel=null;bookAura=false;SND.ui();renderBook();$('#page').scrollTop=0;}
  else if(d.bookaura){bookAura=!bookAura;SND.ui();renderBook();$('#page').scrollTop=0;}
  else if(d.modre){modOpen=d.modre;SND.ui();const y=$('#page').scrollTop;if($('#vNpc').classList.contains('on'))renderNpc();else renderBook();$('#page').scrollTop=y;}
  else if(d.pair){if(P)P.cd.e=0;if(swapPair(+d.pair)){save();renderBook();}}
  else if(d.aura){if(flipAura(d.aura)){save();renderBook();}}
  else if(d.raise){const r=raiseItem(sel);if(r.ok)raisedId=sel.id;msg=r.msg;if(r.ok)strike();armId=0;save();renderBook();}
  else if(d.bind){const [s,i]=d.bind.split(':');bindSkill(s,i);swapSlot=null;renderBook();$('#page').scrollTop=0;}
  else if(treeClick(d)||glyphClick(d)||codexClick(d)){}
  else if(d.spell){bookSel=bookSel===d.spell?null:d.spell;SND.ui();const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;}
  else if(d.catch){catching=d.catch;$('#set').innerHTML=keysPage();}
  else if('log' in d){SND.ui();openLog();}else if('setback' in d){SND.ui();openSet();}else if('logcopy' in d)copyLog();
  else if('keysdone' in d){SND.ui();closeKeys();}else if('keysreset' in d){resetKeys();openKeys();}else if('keys' in d)openKeys();
  else if(townClick(d,t)){}
  else if('rise' in d){if(riseAgain()){closeAll(true);}}
  else if('again' in d)G.info.apex?startApex(G.info.apex):startLevel(G.level,G.info.side,G.info.card);
  else if('town' in d)toTown();
  else if('leave' in d){closeAll(true);if($('#vNpc').contains(t))UI.travel(()=>{leaveLevel();save();});else openTown();}
  else if('title' in d){closeAll(true);save();showTitle();}
  else if(d.pad!==undefined){opt.pad=!!d.pad;mapKeys();SND.ui();$('#set').innerHTML=keysPage();LS.set('shardfall-pad',opt.pad?'1':'');if(!G.title)save();}
  else if(d.opt){opt[d.opt]=d.v==='true'?true:d.v==='false'?false:isNaN(d.v)?d.v:+d.v;if(d.opt==='btn')sizeTouch();if(d.opt==='mute')muteAll(opt.mute);if(d.opt==='quality'){LS.set(QKEY,'');resetAuto();applyQuality();}if(d.opt==='saver')applyQuality();SND.ui();renderSet();save();}
});
document.addEventListener('input',e=>{const k=e.target.dataset.range;if(k){opt[k]=+e.target.value;initAudio();setVolumes();if(k==='sfx')SND.coin();}});
document.addEventListener('change',e=>{if(e.target.dataset.range)save();});
document.addEventListener('contextmenu',e=>{e.preventDefault();if(touchOn)return;const t=e.target.closest('[data-item]');if(t){const it=findItem(t.dataset.item);if(inv.bag.includes(it)&&$('#vBook').classList.contains('on')){sel=it;armId=0;equip(it);if(!atSmith&&!inv.bag.includes(it))sel=null;save();renderBook();retip();}}});
// after the bag changes, the next item slides under the pointer, so its tooltip has to follow
const ptr={x:0,y:0};let hoverIt=null;
function retip(){const t=document.elementFromPoint(ptr.x,ptr.y);if(t)t.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:ptr.x,clientY:ptr.y}));else hideTip();}
document.addEventListener('mousemove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;hoverIt=null;if(!anyOpen()||touchOn)return;if(drag&&drag.el){hideTip();return;}const t=e.target.closest&&e.target.closest('[data-item],[data-spell],[data-shop]');if(!t){hideTip();return;}
  if(t.dataset.shop){const o=prog.shop[t.dataset.shop];if(o)showItem(o.it,e.clientX,e.clientY);return;}
  if(t.dataset.item){const it=findItem(t.dataset.item);hoverIt=it&&inv.bag.includes(it)?it:null;if(it&&(it!==sel||comparing))showItem(it,e.clientX,e.clientY,(hoverIt&&$('#vBook').classList.contains('on')?`<p class="lab" style="margin-top:8px">${armId===it.id?'<b style="color:#ff8a7a">Once more to salvage it</b><br>':''}${kb('drop')} to drop, right-click to equip</p>`:''));else hideTip();}else{const k=SKILLS[t.dataset.spell];showTip(`<h3 style="color:${EL[k.el].c};font-size:18px">${k.n}</h3><p>${k.d}</p>${tagRow(t.dataset.spell)}`,e.clientX,e.clientY);}});

