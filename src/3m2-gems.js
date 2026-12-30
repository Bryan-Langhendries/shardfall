// ============================================================ gems: legendary stones for the sockets of the talent tree. Every area has one socket at the same place, any gem fits in any of them, and the gem alone decides what it does
// r: what it rolls, [least, most]. d: what it says. el: skills without an element shard become that element
const GEMS={
  hush:  {n:'Hushed Choir',   c:'#c8a8ff',r:[[20,30],[6,10]], d:(a,b)=>`+${a}% Aura Efficiency, so your auras reserve less. ${b}% increased damage`},
  choir: {n:'Second Voice',   c:'#ffe08a',r:[[8,15]],         d:a=>`One more of your auras reserves nothing. Your auras are ${a}% weaker`},
  cinder:{n:'Cinderglass',    c:'#ff8a3a',r:[[10,16]],el:'fire',  d:a=>`All your skills without an element shard deal Fire Damage. ${a}% increased damage`},
  rime:  {n:'Rimeglass',      c:'#8fe4ff',r:[[10,16]],el:'frost', d:a=>`All your skills without an element shard deal Frost Damage. ${a}% increased damage`},
  storm: {n:'Stormglass',     c:'#6ea6ff',r:[[10,16]],el:'bolt',  d:a=>`All your skills without an element shard deal Lightning Damage. ${a}% increased damage`},
  toad:  {n:'Toadstone',      c:'#9be04a',r:[[10,16]],el:'poison',d:a=>`All your skills without an element shard deal Poison Damage. ${a}% increased damage`},
  bile:  {n:'Everbile',       c:'#6fd86a',r:[[3,5],[10,20]],  d:(a,b)=>`Poison stacks ${a} more times on an enemy. ${b}% increased Damage over Time`},
  glass: {n:'Brittle Star',   c:'#ff6a8a',r:[[18,26],[10,15]],d:(a,b)=>`${a}% increased damage. -${b}% to all Resistances`},
  frail: {n:'Shared Frailty', c:'#b48aff',r:[[80,100],[15,30]],d:(a,b)=>`Enemies near you become as weak as you are: ${a}% of what your lowest Resistance is below zero is added to all your damage on them, except Physical. −${b}% to all Resistances`},
  root:  {n:'Old Root',       c:'#c0a878',r:[[8,12],[8,12]],  d:(a,b)=>`You take ${a}% less damage. ${b}% increased Life`},
  bead:  {n:"Pilgrim's Bead", c:'#f0dcb0',r:[[60,100]],       d:a=>`The small dots you took in the tree give ${a}% more`},
  dew:   {n:'Morning Dew',    c:'#7fc8ff',r:[[12,20],[20,35]],d:(a,b)=>`Your skills cost ${a}% less mana. ${b}% increased Mana Regeneration`},
  moon:  {n:'Moonwell',       c:'#4f7dff',r:[[30,45],[5,8]],  d:(a,b)=>`${a}% increased mana. ${b}% increased damage`},
  tide:  {n:'Tidestone',      c:'#2fc8c0',r:[[10,15]],      d:a=>`30% of the damage you take comes off your mana first. ${a}% increased mana`},
  prism: {n:'Prism Gem',      c:'#f3e6c4',r:[],w:.4,          d:()=>'One skill of your choice deals Fire, Ice and Lightning Damage at once. Choose it under Skill Shards'},
};
const rollGem=g=>GEMS[g].r.map(([a,b])=>ri(a,b)),gemSay=(g,v=prog.gems[g]||[])=>GEMS[g].d(...v);
// how good a roll is, from 0 to 1
const gemWorth=(g,v)=>{const R=GEMS[g].r;return R.length?R.reduce((s,[a,b],i)=>{const k=((v[i]||0)-a)/(b-a);return s+(g==='choir'||(g==='glass'||g==='frail')&&i?1-k:k);},0)/R.length:1;};
// how much of a hit your mana takes: a talent, a gem and the last step of the Archmage. Only an Archmage can bring it to 100%
const manaSh=()=>Math.min(1,(ST.mom?.4:0)+(gemOn('tide')?.3:0)+(onPath('arch',2)?.3:0)+(ST.sp.pkMind?.25:0));
const gemIn=id=>prog.sock&&prog.sock[id]&&hasTal(id)&&prog.gems&&prog.gems[prog.sock[id]]?prog.sock[id]:null,gemOn=g=>!!prog.gems&&!!prog.gems[g]&&!!prog.sock&&Object.keys(prog.sock).some(n=>prog.sock[n]===g&&hasTal(n)),gemV=(g,i=0)=>gemOn(g)?prog.gems[g][i]||0:0;
// what a skill turns into. With more than one of these gems in the tree, the first one counts
const GEMELS=Object.keys(GEMS).filter(g=>GEMS[g].el);
const gemEl=id=>{if(!prog.sock||!glFits(id))return null;const g=GEMELS.find(gemOn);return g?GEMS[g].el:null;};
function gemStats(s){const add=(k,v)=>s[k]=(s[k]||0)+v;if(gemOn('hush'))add('dmgP',gemV('hush',1));if(gemOn('bile'))add('dot',gemV('bile',1));if(gemOn('glass')){add('dmgP',gemV('glass'));add('ares',-gemV('glass',1));}if(gemOn('frail'))add('ares',-gemV('frail',1));if(gemOn('root')){add('dr',gemV('root'));add('lifeP',gemV('root',1));}if(gemOn('dew')){add('bxcost',gemV('dew'));add('mreg',gemV('dew',1));}if(gemOn('moon'))add('dmgP',gemV('moon',1));
  for(const g of GEMELS)if(gemOn(g))add('dmgP',gemV(g));}
const FRAILR=330,frailX=m=>(m.x-P.x)**2+(m.y-P.y)**2<FRAILR*FRAILR?1+ST.frail/100:1;
const gemNow=g=>g==='frail'&&gemOn('frail')?` <b>Now: your lowest Resistance is ${Math.floor(lowRes())}%, so ${Math.round(ST.frail)}% more damage.</b>`:'';
const sockSay=id=>{const g=gemIn(id);return g?`${GEMS[g].n}: ${gemSay(g)}${gemNow(g)}`:'Holds one legendary gem, and any gem fits. The great bosses drop them, Guardians and leaders very rarely';};
// ---- finding them
const gemLuck=m=>m.type==='boss'?!(m.def&&m.def.apex)&&G.level>=40&&Math.random()<(G.level>=60?.04:.02):m.rar==='rare'&&G.level>=60&&Math.random()<.001;
function dropGem(x,y,g){g=g||wpick(Object.keys(GEMS).map(k=>[k,(GEMS[k].w||1)*(prog.gems[k]?1:2.5)]));const n=loot.length;dropGlyph(x,y,'prism');const L=loot[n];if(L){L.gem=g;L.name=GEMS[g].n;}}
function gotGem(g,v=rollGem(g)){const old=prog.gems[g],better=!old||gemWorth(g,v)>gemWorth(g,old);SND.rank();pushFeed(`<span style="color:${GEMS[g].c}">${GEMS[g].n}</span>`);
  if(better){prog.gems[g]=v;if(g==='prism')prog.gly.prism=1;refresh();toast(old?`${GEMS[g].n}, a better one: ${gemSay(g)}`:`${GEMS[g].n}: ${gemSay(g)}. Put it in a Gem Socket of the talent tree`,7000);}else{inv.glimmer+=80;toast(`Yours is the better ${GEMS[g].n}. This one gave 80 Glimmer`,4000);}save();}
function loadGems(p){prog.gems={};prog.sock={};if(p.gems&&Array.isArray(p.gems.tide)&&p.gems.tide[0]===2)p.gems.tide=[15]; // for a day you could own two Tidestones. The second one became the best roll
  for(const g in p.gems||{})if(GEMS[g]&&Array.isArray(p.gems[g]))prog.gems[g]=GEMS[g].r.map(([a,b],i)=>clamp(+p.gems[g][i]||a,a,b));
  for(const n in p.sock||{})if(NODES[n]&&NODES[n].sock&&prog.gems[p.sock[n]]&&!Object.values(prog.sock).includes(p.sock[n]))prog.sock[n]=p.sock[n];
  if(p.gly&&p.gly.prism&&!prog.gems.prism){prog.gems.prism=[];prog.sock['bolt.G']='prism';}
  if(p.exp&&p.exp.fast)for(const g in GEMS)prog.gems[g]=prog.gems[g]||rollGem(g);} // it had a socket of its own once
// ---- in the talent page: a click on a socket you own opens your gems beside the tree
let gemAt='';
// a socket is a brass setting with six claws around a deep black hole. A gem fills it whole, and every kind has a cut of its own
const polyP=(n,r,t=-90,q=1)=>Array.from({length:n},(_,i)=>{const a=(t+i*360/n)*Math.PI/180;return [Math.cos(a)*r,Math.sin(a)*r*q];}),ptsD=l=>'M'+l.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';
// [corners, turn, width to height]
const CUTS={hush:[5,-90],choir:[10,-90],cinder:[3,-90],rime:[6,-90],storm:[4,-90],toad:[8,-67.5],bile:[7,-90],glass:[5,-90,1,.5],frail:[4,-45],root:[6,-60],bead:[16,-90],dew:[3,90],moon:[12,-90,1,.72],tide:[4,-90,1.25],prism:[8,-90,1,.62]};
function gemCut(g,r){const [n,t,q=1,star]=CUTS[g]||[6,-90],R=n===3?r*1.18:r,off=n===3?(t<0?r*.16:-r*.16):0,O=star?polyP(n*2,R,t).map((p,i)=>i%2?p.map(v=>v*star):p):polyP(n,R,t,q),I=O.map(p=>p.map(v=>v*.5));
  return `<g transform="translate(0 ${off.toFixed(1)})" style="--gc:${GEMS[g].c}"><path class="gem" d="${ptsD(O)}"/>${O.map((p,i)=>{const p2=O[(i+1)%O.length],mx=(p[0]+p2[0])/2,my=(p[1]+p2[1])/2,l=(-mx*.5-my)/(R||1);return `<path class="gfc" d="${ptsD([p,p2,I[(i+1)%O.length],I[i]])}" style="fill:${l>0?'#fff':'#000'};opacity:${(Math.abs(l)*.5).toFixed(2)}"/>`;}).join('')}<path class="gtb" d="${ptsD(I)}"/><path class="gli" d="M${(-R*.34).toFixed(1)} ${(-R*.1).toFixed(1)}L${(-R*.05).toFixed(1)} ${(-R*.38).toFixed(1)}"/></g>`;}
const gemShape=(g,r)=>`<circle class="hit" r="${(r*1.4).toFixed(1)}"/><path class="set" d="${ptsD(polyP(6,r*1.42,-90))}"/><path class="pit" d="${ptsD(polyP(6,r*1.08,-90))}"/>${g?gemCut(g,r*.92):`<path class="hole" d="${ptsD(polyP(6,r*.62,-90))}"/>`}${polyP(6,r*1.2,-90).map(([x,y])=>`<circle class="claw" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.15).toFixed(1)}"/>`).join('')}`;
const gemPic=g=>`<svg class="gemp" viewBox="-20 -20 40 40" aria-hidden="true">${gemCut(g,17)}</svg>`;
function gemBox(){if(!gemAt||!hasTal(gemAt))return'';const cur=gemIn(gemAt),L=Object.keys(GEMS).filter(g=>prog.gems[g]),M=Object.keys(GEMS).filter(g=>!prog.gems[g]);
  return `<div class="gembox"><h3>Gem for ${areaN(NODES[gemAt].area)} <small>any gem fits</small></h3>${backBtn(gemAt)}${L.length?L.map(g=>{const at=Object.keys(prog.sock).find(n=>prog.sock[n]===g&&hasTal(n));return `<button data-gem="${g}" class="${g===cur?'on':''}" style="--c:${GEMS[g].c}">${gemPic(g)}<span><b>${GEMS[g].n}</b>${gemSay(g)}${gemNow(g)}${g===cur?'<u>Take it out</u>':at?`<u>Now in ${areaN(NODES[at].area)}</u>`:''}</span></button>`;}).join(''):'<p>You have no gems yet.</p>'}${M.length?`<h3 class="gmis">Not found yet <small>${M.length} of ${Object.keys(GEMS).length}</small></h3><p>The great bosses drop gems. Guardians from level 40 and leaders in maps do too, very rarely. Now and then Pell sells one.</p>${M.map(g=>`<div class="gno">${gemPic(g)}<span><b>${GEMS[g].n}</b>${GEMS[g].d(...GEMS[g].r.map(([a,b])=>`${a} to ${b}`))}</span></div>`).join('')}`:''}</div>`;}
function gemClick(d){const again=()=>{const y=$('#page').scrollTop;renderBook();$('#page').scrollTop=y;const id=gemAt;if(id)$('#talinfo').innerHTML=talInfo(id);};
  if(d.gem){if(!gemAt||!hasTal(gemAt)||!prog.gems[d.gem])return true;const was=gemIn(gemAt)===d.gem;for(const n in prog.sock)if(prog.sock[n]===d.gem||n===gemAt)delete prog.sock[n];if(!was)prog.sock[gemAt]=d.gem;was?SND.ui():SND.keystone();talDone();again();$('#page').scrollTop=0;const e=$('.tside');if(e)e.scrollTop=0;return true;} // back to the top, where the tree is
  if(d.talback){const id=d.talback;talBack(id,true);again();$('#talinfo').innerHTML=talInfo(id);if(touchOn){talPick=id;markTal();}return true;}
  if(d.tal&&NODES[d.tal].sock&&hasTal(d.tal)){gemAt=d.tal;SND.ui();again();const e=$('.gembox');if(e)e.scrollIntoView({block:'nearest'});return true;}
  if(d.tal){const n=NODES[d.tal];gemAt=n&&n.sock&&talWay(d.tal).length<=talFree()?d.tal:'';}return false;}
