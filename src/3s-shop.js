// ============================================================ Pell's stock. It changes with every map you clear, and everything on it has a reason to be bought
const POWER1=it=>({magic:10,rare:45,relic:260+7*G.maxLevel}[it.rarity]||6)+it.affixes.filter(a=>a.t===1).length*18+it.affixes.filter(a=>a.t===2).length*8+(it.rune?70+3*G.maxLevel:0);
const stockLv=()=>Math.max(1,Math.min(topL(),prog.level+2));
// a clean piece to craft on: two of the best stats its level can hold, and room for four more
function cleanBase(){const it=makeItem('rare',stockLv());delete it.req;it.ilvl=stockLv();it.affixes=[];const w=BU().want.filter(k=>AFFBY[k]&&!useless(k)).sort(()=>Math.random()-.5);
  for(const k of w)if(modCount(it)<2&&sideRoom(it,sideOf(k))>0&&rollsOn(k,it)&&atHome(k,it))it.affixes.push(rollMod(AFFBY[k],Math.min(5,topTier(it)),homeV(k,it),it.ilvl));while(modCount(it)<2&&addOne(it));addImplicit(it);return it;}
// always one for the other hand: a quiver for whoever shoots a bow, a small shield for everyone else
function offPiece(){let b=null,v=-9;huntSlot='off';for(let i=0;i<6;i++){const it=makeItem('rare',stockLv());delete it.req;it.ilvl=stockLv();const x=compare(it).all;if(!b||x>v){b=it;v=x;}}huntSlot=null;return{g:'best',it:b,p:Math.round(POWER1(b))};}
function newStock(keep){if(keep&&prog.shop.some(o=>o.g==='weap')){if(!prog.shop.some(o=>o.it&&o.it.slot==='off'))prog.shop.push(offPiece());return;}const o=[],L=G.maxLevel,add=(g,it,p)=>o.push({g,it,p:Math.round(p)});
  const sl=SLOTS.filter(s=>s!=='weapon').sort(()=>Math.random()-.5);
  // one weapon of the kind you use and three of any other kind
  {const [own,...ks]=kindsOf();for(const k of [own,...ks.sort(()=>Math.random()-.5).slice(0,3)]){huntSlot='weapon';kindForce=k;let it;for(let i=0;i<30;i++){it=makeItem(Math.random()<.5?'rare':'magic',stockLv());if(!o.some(q=>q.it.base===it.base))break;}huntSlot=kindForce=null;delete it.req;it.ilvl=stockLv();add('weap',it,POWER1(it));}}
  o.push(offPiece());
  for(let n=0;n<2;n++){let b=null,v=-1;huntSlot=sl[n];for(let i=0;i<6;i++){const it=makeItem('rare',stockLv());delete it.req;it.ilvl=stockLv();const x=compare(it).all;if(!b||x>v){b=it;v=x;}}huntSlot=null;add('best',b,POWER1(b));}
  if(L>=5&&Math.random()<.4){let r=makeItem('relic',stockLv());for(let i=0;i<12&&!wanted(r);i++)r=makeItem('relic',stockLv());add('best',r,POWER1(r));}
  for(let i=0;i<2;i++){const it=cleanBase();add('base',it,30+1.2*L);}
  const sh=(id,n,p)=>o.push({g:'shard',id,n,p:Math.round(p)});sh('chaos',10,30+L);sh(pick(['twist','seed','temper','sever']),6,22+.7*L);
  if(Math.random()<.5)sh(pick(['whet','crown','anchor']),2,34+L);else if(Math.random()<.25)sh(pick(['zenith','soul']),1,150+5*L);
  const d=pick(o);d.was=d.p;d.p=Math.round(d.p*.6);prog.shop=o;}
const restock=()=>Math.round(15+G.maxLevel*.6);
