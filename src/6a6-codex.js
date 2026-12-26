// ============================================================ the codex: a book with one page for every build. How to play it, its skills, its stats, its talents and its legendary set
let cxHero=null,cxPage=null,cxFor="";
// the talent plan that fits each build
const CXPLAN={thunder:'Chain caster',frost:'Living shield',totem:'Three elements',burn:'Burning heart',sky:'Chain caster',dance:'Burning heart',reaver:'Blood price',warden:'Burning heart',caller:'Blood price',venom:'Poison hunter',shade:'Berserker',blinker:'Berserker',archer:'Three elements',toxic:'Poison hunter',light:'Living shield',aegis:'Living shield',spirit:'Autopilot',choir:'Autopilot',twin:'Berserker',bulwark:'Burning heart',quaker:'Blood price'};
const cxIs=r=>(prog.codex[r.name]||0)>0,cxCount=l=>`${l.filter(cxIs).length}/${l.length}`,cxSet=id=>SETS[id].p.map(setPiece);
// the legendary items that belong to a build without being part of its set
const cxMore=id=>RELICS.filter(r=>!r.apex&&r.b===id&&!SETS[id].p.includes(r.special));
const CXALL=()=>({all:{n:'For every hero',c:'#ff9440',l:RELICS.filter(r=>!r.apex&&!r.b&&(!r.cls||r.cls===cxHero)),d:'These can drop for every hero and fit many builds.'},
  apex:{n:'Great bosses',c:'#ff6a5a',l:APREL,d:'Only the great bosses drop these.'},star:{n:'Starforged',c:'#fff',l:STARS,d:'The rarest items there are. They only show themselves once you find one.'}});
function cxRow(r){const n=prog.codex[r.name]||0,star=STARS.includes(r),other=r.cls&&r.cls!==prog.look;
  return `<div class="cx r-${star?'star':'relic'} ${n?'':'no'}">${paint(PICN[r.name])}<div><h3>${star&&!n?'An unknown star':r.name}</h3><p>${star&&!n?'Few have ever seen one':esc(descOf(r))}</p><p class="lab">${n?`<b class="cxok">Found${n>1?` ${n} times`:''}.</b> `:''}${star?'':other?`Only drops for ${/^[AEIOU]/.test(CLASSES[r.cls].n)?'an':'a'} ${CLASSES[r.cls].n}`:homeTxt(r)+(!n&&HOME[r.name]&&(HOMEB.indexOf(HOME[r.name])>>1)<placesOpen()?`. Your chance on the next kill there: ${Math.round(100*luckOf(HOME[r.name]))}%`:'')}</p></div></div>`;}
function cxBuild(b){const S=SETS[b.id],pi=PLANS.findIndex(p=>p.n===CXPLAN[b.id]),pl=PLANS[pi],more=cxMore(b.id),me=b.cls===prog.look;
  return `<div class="cxg"><section><h2>${b.n}</h2><p class="cxr">${b.role}</p><p>${b.play}</p>
  <h4>Skills</h4><div class="cxs">${b.k.map(k=>`<div title="${esc(SKILLS[k].d)}">${photo(k)}<span>${SKILLS[k].n}</span></div>`).join('')}</div>
  <h4>Look for these stats</h4><div class="chips">${Object.keys(b.fitS.best).map(k=>`<span class="chip top">★ ${STATN[k]}</span>`).join('')}${chips(b.want.filter(k=>!b.fitS.best[k]).slice(0,5))}</div>
  <h4>Weapon</h4><p>${WNAME[typeOfB(b)]||({dual:'Two one-handed weapons',shield:'Weapon and shield',great:'One huge axe'})[typeOfB(b)]||''}</p>
  ${pl?`<h4>Talents</h4><p><b>${pl.n}.</b> ${pl.d}.</p>${me?`<button class="btn" data-cxplan="${pi}">Show it in the tree</button>`:''}`:''}</section>
  <section><h4>Legendary set, ${cxCount(cxSet(b.id))} found</h4>${setBox(S)}<div class="cxl">${cxSet(b.id).map(cxRow).join('')}</div>${more.length?`<h4>Also made for this build</h4><div class="cxl">${more.map(cxRow).join('')}</div>`:''}</section></div>`;}
function codexPage(){if(cxFor!==hid+BU().id){cxFor=hid+BU().id;cxHero=cxPage=null;}if(!cxHero||!CLASSES[cxHero])cxHero=prog.look;const B=buildsOf(cxHero),X=CXALL();if(!cxPage||!X[cxPage]&&!B.some(b=>b.id===cxPage))cxPage=B.some(b=>b.id===BU().id)?BU().id:B.some(b=>b.id===prog.build)&&cxHero===prog.look?prog.build:B[0].id;
  const tab=(id,n,c,k,own)=>`<button data-cxp="${id}" class="${id===cxPage?'on':''}" style="--c:${c}"><b>${n}</b><span>${own?'You play this. ':''}${k} found</span></button>`,x=X[cxPage],ids=[...B.map(b=>b.id),...Object.keys(X)],at=ids.indexOf(cxPage),nm=i=>BUILDS[i]?BUILDS[i].n:X[i].n;
  return `<div class="cxh">${HEROES.map(h=>`<button data-cxh="${h.id}" class="${h.id===cxHero?'on':''}" style="--c:${h.c}">${h.n}</button>`).join('')}</div><div class="cxb"><nav class="cxn">${B.map(b=>tab(b.id,b.n,EL[b.el].c,cxCount(cxSet(b.id)),b.id===BU().id)).join('')}<hr>${Object.entries(X).map(([k,o])=>tab(k,o.n,o.c,cxCount(o.l))).join('')}</nav>
  <article class="cxp" style="--c:${x?x.c:EL[BUILDS[cxPage].el].c}">${x?`<h2>${x.n}</h2><p class="cxr">${x.d}</p><div class="codex">${x.l.map(cxRow).join('')}</div>`:cxBuild(BUILDS[cxPage])}
  <div class="cxt">${at>0?`<button class="btn" data-cxp="${ids[at-1]}">Previous: ${nm(ids[at-1])}</button>`:'<span></span>'}${at<ids.length-1?`<button class="btn" data-cxp="${ids[at+1]}">Next: ${nm(ids[at+1])}</button>`:'<span></span>'}</div></article></div>
  <p class="lab num" style="margin-top:14px">${G.totalKills.toLocaleString('en-US')} monsters slain. Longest streak ${G.comboBest}. Highest map level ${mapNo(topL())}.</p>`;}
function codexClick(d){if(d.cxh){cxHero=d.cxh;cxPage=null;}else if(d.cxp)cxPage=d.cxp;else if(d.cxplan){planOn=+d.cxplan;page='tree';G.newPow=false;}else return false;SND.ui();renderBook();$('#page').scrollTop=0;return true;}
