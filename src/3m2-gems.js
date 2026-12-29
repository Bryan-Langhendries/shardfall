// ============================================================ gems: legendary stones for the sockets of the talent tree. Every area has one socket at the same place, any gem fits in any of them, and the gem alone decides what it does
// r: what it rolls, [least, most]. d: what it says. el: skills without an element shard become that element
const GEMS={
  hush:  {n:'Hushed Choir',   c:'#c8a8ff',r:[[20,30],[6,10]], d:(a,b)=>`+${a}% Aura Efficiency, so your auras reserve less. +${b}% damage`},
  choir: {n:'Second Voice',   c:'#ffe08a',r:[[8,15]],         d:a=>`One more of your auras reserves nothing. Your auras are ${a}% weaker`},
  cinder:{n:'Cinderglass',    c:'#ff8a3a',r:[[10,16]],el:'fire',  d:a=>`All your skills without an element shard deal Fire Damage. +${a}% damage`},
  rime:  {n:'Rimeglass',      c:'#8fe4ff',r:[[10,16]],el:'frost', d:a=>`All your skills without an element shard deal Frost Damage. +${a}% damage`},
  storm: {n:'Stormglass',     c:'#6ea6ff',r:[[10,16]],el:'bolt',  d:a=>`All your skills without an element shard deal Lightning Damage. +${a}% damage`},
  toad:  {n:'Toadstone',      c:'#9be04a',r:[[10,16]],el:'poison',d:a=>`All your skills without an element shard deal Poison Damage. +${a}% damage`},
  glass: {n:'Brittle Star',   c:'#ff6a8a',r:[[18,26],[10,15]],d:(a,b)=>`+${a}% damage. -${b}% to all Resistances`},
  root:  {n:'Old Root',       c:'#c0a878',r:[[8,12],[8,12]],  d:(a,b)=>`You take ${a}% less damage. +${b}% Life`},
  bead:  {n:"Pilgrim's Bead", c:'#f0dcb0',r:[[60,100]],       d:a=>`The small dots you took in the tree give ${a}% more`},
  dew:   {n:'Morning Dew',    c:'#7fc8ff',r:[[12,20],[20,35]],d:(a,b)=>`Your skills cost ${a}% less mana. +${b}% Mana Regeneration`},
  prism: {n:'Prism Gem',      c:'#f3e6c4',r:[],w:.4,          d:()=>'One skill of your choice deals Fire, Ice and Lightning Damage at once. Choose it under Skill Shards'},
};
const rollGem=g=>GEMS[g].r.map(([a,b])=>ri(a,b)),gemSay=(g,v=prog.gems[g]||[])=>GEMS[g].d(...v);
// how good a roll is, from 0 to 1
const gemWorth=(g,v)=>{const R=GEMS[g].r;return R.length?R.reduce((s,[a,b],i)=>{const k=((v[i]||0)-a)/(b-a);return s+(g==='choir'||g==='glass'&&i?1-k:k);},0)/R.length:1;};
const gemIn=id=>prog.sock&&prog.sock[id]&&hasTal(id)&&prog.gems&&prog.gems[prog.sock[id]]?prog.sock[id]:null,gemOn=g=>!!prog.gems&&!!prog.gems[g]&&!!prog.sock&&Object.keys(prog.sock).some(n=>prog.sock[n]===g&&hasTal(n)),gemV=(g,i=0)=>gemOn(g)?prog.gems[g][i]||0:0;
// what a skill turns into. With more than one of these gems in the tree, the first one counts
const GEMELS=Object.keys(GEMS).filter(g=>GEMS[g].el);
const gemEl=id=>{if(!prog.sock||!glFits(id))return null;const g=GEMELS.find(gemOn);return g?GEMS[g].el:null;};
function gemStats(s){const add=(k,v)=>s[k]=(s[k]||0)+v;if(gemOn('hush'))add('dmgP',gemV('hush',1));if(gemOn('glass')){add('dmgP',gemV('glass'));add('ares',-gemV('glass',1));}if(gemOn('root')){add('dr',gemV('root'));add('lifeP',gemV('root',1));}if(gemOn('dew')){add('bxcost',gemV('dew'));add('mreg',gemV('dew',1));}
  for(const g of GEMELS)if(gemOn(g))add('dmgP',gemV(g));}
const sockSay=id=>{const g=gemIn(id);return g?`${GEMS[g].n}: ${gemSay(g)}`:'Holds one legendary gem, and any gem fits. The great bosses drop them, Guardians and leaders very rarely';};
// ---- finding them
const gemLuck=m=>m.type==='boss'?!(m.def&&m.def.apex)&&G.level>=40&&Math.random()<(G.level>=60?.04:.02):m.rar==='rare'&&G.level>=60&&Math.random()<.001;
function dropGem(x,y,g){g=g||wpick(Object.keys(GEMS).map(k=>[k,(GEMS[k].w||1)*(prog.gems[k]?1:2.5)]));const n=loot.length;dropGlyph(x,y,'prism');const L=loot[n];if(L){L.gem=g;L.name=GEMS[g].n;}}
function gotGem(g){const v=rollGem(g),old=prog.gems[g],better=!old||gemWorth(g,v)>gemWorth(g,old);SND.rank();pushFeed(`<span style="color:${GEMS[g].c}">${GEMS[g].n}</span>`);
  if(better){prog.gems[g]=v;if(g==='prism')prog.gly.prism=1;refresh();toast(old?`${GEMS[g].n}, a better one: ${gemSay(g)}`:`${GEMS[g].n}: ${gemSay(g)}. Put it in a Gem Socket of the talent tree`,7000);}else{inv.glimmer+=80;toast(`Yours is the better ${GEMS[g].n}. This one gave 80 Glimmer`,4000);}save();}
function loadGems(p){prog.gems={};prog.sock={};for(const g in p.gems||{})if(GEMS[g]&&Array.isArray(p.gems[g]))prog.gems[g]=GEMS[g].r.map(([a,b],i)=>clamp(+p.gems[g][i]||a,a,b));
  for(const n in p.sock||{})if(NODES[n]&&NODES[n].sock&&prog.gems[p.sock[n]]&&!Object.values(prog.sock).includes(p.sock[n]))prog.sock[n]=p.sock[n];
  if(p.gly&&p.gly.prism&&!prog.gems.prism){prog.gems.prism=[];prog.sock['bolt.G']='prism';}
  if(!p.gems&&prog.exp&&prog.exp.fast)for(const g in GEMS)prog.gems[g]=prog.gems[g]||rollGem(g);} // it had a socket of its own once
// ---- in the talent page: a click on a socket you own opens your gems beside the tree
let gemAt='';
const gemShape=(g,r)=>`<circle r="${r}"/>${g?`<path class="gem" style="--gc:${GEMS[g].c}" d="M0 ${-r*.72}L${r*.62} ${-r*.3}V${r*.3}L0 ${r*.72}L${-r*.62} ${r*.3}V${-r*.3}Z"/><path class="gemf" d="M0 ${-r*.36}L${r*.31} ${-r*.15}V${r*.15}L0 ${r*.36}L${-r*.31} ${r*.15}V${-r*.15}Z"/>`:`<path class="hole" d="M0 ${-r*.55}L${r*.48} ${-r*.24}V${r*.24}L0 ${r*.55}L${-r*.48} ${r*.24}V${-r*.24}Z"/>`}`;
const gemPic=g=>`<svg class="gemp" viewBox="-20 -20 40 40" aria-hidden="true">${gemShape(g,20)}</svg>`;
function gemBox(){if(!gemAt||!hasTal(gemAt))return'';const cur=gemIn(gemAt),L=Object.keys(GEMS).filter(g=>prog.gems[g]);
  return `<div class="gembox"><h3>Gem for ${areaN(NODES[gemAt].area)} <small>any gem fits</small></h3>${L.length?L.map(g=>{const at=Object.keys(prog.sock).find(n=>prog.sock[n]===g&&hasTal(n));return `<button data-gem="${g}" class="${g===cur?'on':''}" style="--c:${GEMS[g].c}">${gemPic(g)}<span><b>${GEMS[g].n}</b>${gemSay(g)}${g===cur?'<u>Take it out</u>':at?`<u>Now in ${areaN(NODES[at].area)}</u>`:''}</span></button>`;}).join(''):'<p>You have no gems yet. The great bosses drop them. Guardians from level 40 and leaders in maps do too, very rarely.</p>'}${talLoose(gemAt)?'<button class="lnk" data-gemback="1" style="float:none">Take this point back</button>':''}</div>`;}
function gemClick(d){const again=()=>{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;const id=gemAt;if(id)$('#talinfo').innerHTML=talInfo(id);};
  if(d.gem){if(!gemAt||!hasTal(gemAt)||!prog.gems[d.gem])return true;const was=gemIn(gemAt)===d.gem;for(const n in prog.sock)if(prog.sock[n]===d.gem||n===gemAt)delete prog.sock[n];if(!was)prog.sock[gemAt]=d.gem;was?SND.ui():SND.keystone();talDone();again();return true;}
  if(d.gemback){const id=gemAt;gemAt='';delete prog.sock[id];takeTal(id);again();return true;}
  if(d.tal&&NODES[d.tal].sock&&hasTal(d.tal)){gemAt=d.tal;SND.ui();again();const e=$('.gembox');if(e)e.scrollIntoView({block:'nearest'});return true;}
  if(d.tal){const n=NODES[d.tal];gemAt=n&&n.sock&&talWay(d.tal).length<=talFree()?d.tal:'';}return false;}
