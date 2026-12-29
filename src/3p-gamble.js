// ============================================================ gambling with what you earned: the altar in the south square, and Pell's mystery items
// the altar takes any item, a legendary too. It is the last thing that ever happens to that item
const ODDS=[
  {k:'top', w:5, n:'Crowned', d:'A void stat, and every other stat grows by a quarter',c:'#ffc94a'},
  {k:'gift',w:30,n:'Gifted',  d:'A strong extra stat that no craft can give',c:'#ff8a5a'},
  {k:'none',w:35,n:'Silence', d:'Nothing happens',c:'#a49c8c'},
  {k:'less',w:20,n:'Withered',d:'Every stat falls by 30%',c:'#b0705a'},
  {k:'gone',w:10,n:'Devoured',d:'The altar keeps the item. It is gone',c:'#ff4a4a'},
];
const GIFTS=[['xproj',1],['dmg',34],['area',20],['lok',4],['spd',16],['crit',8],['cmul',35],['life',60],['es',45],['dr',6],['ares',12],['move',10],['rar',35]];
const altarCost=it=>({relic:2,star:4}[it.rarity]||1);
const altarWhy=it=>!it?'Pick an item first':it.corrupted?'The altar has already touched this item':inv.prism<altarCost(it)?`Needs ${altarCost(it)} ${curName('prism',altarCost(it))}`:'';
function giftOf(it){const [id,b]=wpick(GIFTS.filter(g=>!useless(g[0])&&rollsOn(g[0],it)).map(g=>[g,(g[0]==='xproj'?.5:fitOf(g[0])>0?2:1)*Math.max(.3,homeK(g[0],it))])),v=AFFBY[id].cap||id==='xproj'?b:Math.round(b*(1+.1*(PW(it.ilvl||1)-1)));const a={id,v,lo:v,hi:v,cor:true};it.affixes.push(a);return a;}
const scaleAll=(it,k)=>{for(const a of it.affixes)if(a.id!=='xproj'&&!(a.fix&&k<1)){a.v=Math.max(1,k>1?Math.ceil(a.v*k):Math.floor(a.v*k));a.hi=Math.max(a.hi??a.v,a.v);a.lo=Math.min(a.lo??a.v,a.v);}};
function offer(it,force){const no=altarWhy(it);if(no){SND.deny();return{ok:false,msg:no};}
  inv.prism-=altarCost(it);const o=force?ODDS.find(q=>q.k===force):wpick(ODDS.map(q=>[q,q.w]));let txt=o.d;it.corrupted=true;delete it.keep;for(const a of it.affixes)delete a.lock;
  if(o.k==='top'){scaleAll(it,1.25);const a=giftOf(it);txt=`${affT(it,a)}, and everything else is stronger`;}
  else if(o.k==='gift'){const a=giftOf(it);txt=affT(it,a);}
  else if(o.k==='less')scaleAll(it,.7);
  else if(o.k==='gone'){inv.bag=inv.bag.filter(q=>q!==it);for(const s of WORN)if(inv.equip[s]===it)inv.equip[s]=null;}
  refresh();return{ok:true,o,txt};}

// ---- mystery items: you pick the kind, luck picks the rest. Every miss makes the next one a little better
const mysteryCost=s=>Math.round((22+G.maxLevel*1.3)*(s==='weapon'||s==='amulet'||s==='ring'?1.3:1));
const relicOdds=()=>Math.min(12,1+.05*(prog.dry||0)); // percent
function mystery(k){const [s,kind]=k.split(':'),c=mysteryCost(s);if(inv.glimmer<c)return{ok:false,msg:`That costs ${c} Glimmer`};if(inv.bag.length>=BAG)return{ok:false,msg:'Your bag is full'};
  inv.glimmer-=c;const r=Math.random()*100,q=relicOdds(),il=Math.min(G.maxLevel,prog.level+2),can=k=>k==='star'?il>=STARFROM&&STARS.some(i=>i.slot===s):relicPool().some(i=>hereToo(i)&&i.slot===s&&relFits(i,il));let t=r<.04&&can('star')?'star':r<q&&can('relic')?'relic':r<q+34?'rare':'magic';
  huntSlot=s;kindForce=kind||null;let it=makeItem(t,il);for(let i=0;i<60&&(it.slot!==s||kind&&![kind,'any'].includes(kindOf(it)));i++)it=makeItem(i<40?t:'rare',il);huntSlot=kindForce=null;t=it.rarity;
  prog.dry=RK[t]>2?0:(prog.dry||0)+1;inv.bag.push(it);G.newBag++;if(t==='relic')G.relicsFound++;if(t==='star')G.starsFound++;return{ok:true,it,t};}

// ============================================================ the captain's board: one wanted monster, one challenge, one ordinary job
const PLUR={gnasher:'Gnashers',husk:'Husks',spitter:'Spitters',brute:'Brutes',bloater:'Bloaters',hexer:'Hexers',leaper:'Leapers',archer:'Bone Archers',shaman:'Shamans',wisp:'Wisps'};
const WANTED=[['Grask','the Flayer'],['Old Mother','Tallow'],['Vorrin','Two-Graves'],['The Bellringer','of Ash'],['Skarn','Lantern-Eater'],['Ulda','the Patient'],['Red Hobb','of the Pits'],['The Tax','Collector'],['Mirrel','Nine-Teeth'],['Dagmar','the Unburied'],['Quiet','Osric'],['The Gilded','Butcher']];
const STAMPS=12; // full card: the captain's chest
const realmNow=()=>REALMS[clamp(Math.floor((G.maxLevel-1)/10),0,REALMS.length-1)];
const rewardIl=()=>Math.min(topL()+1,prog.level+3);
// three rewards, and you take one. They are fixed when the job goes on the board, so you know what you fight for
// once the great bosses are within reach, the two big jobs always offer pieces of a key
const keyDeep=()=>G.riftMax>0&&topL()>=BOSSLV,keyRw=t=>{const l=[...GREAT].sort(()=>Math.random()-.5).sort((a,b)=>Math.min(KEYNEED,keyN(a))-Math.min(KEYNEED,keyN(b)));return{k:'key',id:Math.random()<.6?l[0]:pick(l),n:t-1};};
function rewardsFor(t){
  const s=1+G.maxLevel/30,common=['temper','chaos','sever','seed','twist'],good=['crown','whet','anchor'],top=['zenith','soul'],o=[];
  o.push(Math.random()<.5?{k:'glim',n:Math.round((35+30*t)*s*rnd(.9,1.15)/5)*5}:{k:'prism',n:1+t});
  const g=t===3&&Math.random()<.3?[pick(top),1]:Math.random()<.25+.2*t?[pick(good),t]:[pick(common),G.maxLevel<30?1+t:2+2*t];
  o.push(G.maxLevel>=SHARD_MIN?{k:'shard',id:g[0],n:g[1]}:o[0].k==='prism'?{k:'glim',n:Math.round((35+30*t)*s/5)*5}:{k:'prism',n:1+t});
  o.push(Math.random()<[0,0,.05,.15][t]?{k:'relic'}:{k:'item',slot:pick(SLOTS),b:t});
  return o;}
function newBounty(t){
  const L=G.maxLevel,have=prog.bounties.map(b=>b.k+(b.arg||''));let o;
  if(t===3){const mods=Object.keys(ELITE).sort(()=>Math.random()-.5).slice(0,2),kind=wpick(Object.entries(realmNow().mix).filter(e=>!['gnasher','wisp','bloater'].includes(e[0]))),free=WANTED.filter(w=>w.join(' ')!==prog.lastW);
    const n=pick(free.length?free:WANTED).join(' ');prog.lastW=n;o={k:'wanted',arg:n,type:kind,mods,n:1,txt:'Wanted: '+n,d:`Hides somewhere in your next map. The red skull on your map shows where. ${mods.map(m=>ELITE[m].d).join('. ')}`};}
  else if(t===2){const sd=Object.entries(SIDE).filter(([,q])=>L>=q.lv),l=[
      {k:'swift',arg:210,n:1,txt:'Clear a map in 3 and a half minutes',d:'The clock starts when you arrive'},
      {k:'dry',n:1,txt:'Clear a map without a potion',d:'Drink nothing until the way out opens'},
      {k:'alive',n:2,txt:'Clear 2 maps in a row without dying',d:'One death and you start again'},
      {k:'streak',arg:clamp(Math.round((G.comboBest||60)*.7/25)*25,50,400),n:1,d:'Keep killing. A pause of 3 seconds ends the streak'},
      {k:'most',n:1,txt:'Slay 95% of a map',d:'Look in every corner'},
      ...L>=8?[{k:'sigil',n:1,txt:'Clear a map on Hard or more',d:'You choose how hard a map is at the Waygate'}]:[],
      ...sd.length?[(([k,q])=>({k:'side',arg:k,n:1,txt:'Clear '+q.n,d:'One of the special maps at the Waygate'}))(pick(sd))]:[]].filter(b=>!have.includes(b.k+(b.arg||'')));
    o=pick(l);if(o.k==='streak')o.txt=`Slay ${o.arg} in one streak`;}
  else{const mix=Object.entries(realmNow().mix),m=wpick(mix),w=mix.find(e=>e[0]===m)[1];
    o=pick([{k:'kill',arg:m,n:Math.max(15,Math.round(w*ri(5,8)/5)*5),txt:'Slay '+PLUR[m]},{k:'elite',n:ri(8,14),txt:'Slay rare monsters'},...L>=5?[{k:'boss',n:1,txt:'Defeat a Guardian'}]:[],{k:'clear',n:3,txt:'Clear maps'},...L>=4?[{k:'cache',n:2,txt:'Open Cursed Reliquaries'},{k:'fissure',n:2,txt:'Close Fissures'}]:[]].filter(b=>!have.includes(b.k+(b.arg||''))));o.d='Counts on every map';}
  return{...o,t,have:0,nw:1,rw:rewardsFor(t)};}
function fillBounties(){prog.bounties=prog.bounties.filter(b=>b.rw&&b.t);for(const t of G.maxLevel>=2?[3,2,1]:[2,1])if(!prog.bounties.some(b=>b.t===t))prog.bounties.push(newBounty(t));for(const b of prog.bounties)if(!(b.have>=b.n)&&b.rw.some(r=>r.k==='key'))b.rw=rewardsFor(b.t); // key pieces are in the chest now. A job that was done already still pays one
  prog.bounties.sort((a,b)=>b.t-a.t);}
function bounty(k,arg,n=1){for(const b of prog.bounties)if(b.k===k&&(!b.arg||b.arg===arg)&&b.have<b.n){b.have=Math.min(b.n,b.have+n);if(b.have>=b.n){toast(`<b>${esc(b.txt)}</b>. Done! Pick your reward from Captain Toll`,5000);SND.rank();}}}
// what the captain watches while you play
function jobSlain(m){bounty('kill',m.type);if(m.rar==='rare')bounty('elite');if(m.type==='boss')bounty('boss');if(m.wanted)wantedDown(m);
  for(const b of prog.bounties)if(b.have<b.n&&b.k==='streak'&&G.combo+1>=b.arg)bounty('streak',b.arg);else if(b.have<b.n&&b.k==='most'&&G.kills>=G.mapTotal*.95)bounty('most');}
function jobCleared(){fillBounties();bounty('clear');if(G.runTime<=210)bounty('swift',210);if(!G.drank)bounty('dry');if(!G.died)bounty('alive');if(G.modIds.some(i=>sigBy(i).df))bounty('sigil');if(G.info.side)bounty('side',G.info.side);}
function jobDied(){G.died=1;for(const b of prog.bounties)if(b.k==='alive'&&b.have<b.n)b.have=0;}
// the wanted monster waits far from the entrance, with guards of its own
function placeWanted(spots){G.died=G.drank=G.pho=0;G.wanted=null;const b=prog.bounties.find(b=>b.k==='wanted'&&b.have<b.n);if(!b||!spots.length||G.level<2)return;
  const far=s=>World.flow[ci(s[0],s[1])],away=q=>spots.filter(s=>events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>q)),L0=away(330),L1=L0.length?L0:away(200),l=[...(L1.length?L1:spots)].sort((a,b)=>far(b)-far(a)),s=pick(l.slice(0,Math.max(1,Math.floor(l.length*.45)))),pack={awake:false};
  const m=spawnMob(MT[b.type]?b.type:'brute',s[0],s[1],'rare',pack);m.name=b.arg;m.wanted=true;m.mods=[...b.mods];m.scale*=1.5;m.r*=1.35;m.hp=m.maxhp*=3.2;m.dmg*=1.25;if(m.mods.includes('frenzied'))m.sp*=1.3;G.wanted=m;
  for(let i=0;i<9;i++){const a=i*2.4,d=45+i*8,x=s[0]+Math.cos(a)*d,y=s[1]+Math.sin(a)*d;if(isOpen(x,y))collide(spawnMob(wpick(Object.entries(G.realm.mix)),x,y,i<3?'magic':'normal',pack),14);}}
function wantedDown(m){G.wanted=null;const {q,r}=lootMult();G.slowT=.5;G.slowTo=.35;SND.chest();UI.banner(m.name,'will bother nobody again','#ff6a5a',2.8);
  for(let i=0,n=Math.max(2,few(5*Math.sqrt(q)));i<n;i++)after(.3+i*.09,()=>drop(m.x,m.y,wpick([['magic',30],['rare',30*r],['glimmer',28],['prism',4*r],['relic',.6*r*G.mod.relic]])));after(.9,()=>{dropShard(m.x,m.y);drop(m.x,m.y,'rare');});bounty('wanted',m.name);}
const rwText=r=>r.k==='key'?`${r.n} key piece${r.n>1?'s':''} for ${shortBoss(r.id)}`:r.k==='glim'?`${r.n} Glimmer`:r.k==='prism'?`${r.n} ${curName('prism',r.n)}`:r.k==='shard'?`${r.n>1?r.n+' ':''}${curName(r.id,r.n)}`:r.k==='relic'?'A legendary':`Rare ${SLOTN[r.slot].toLowerCase()}`;
// the captain looks through a pile of rares and hands you the best one for your build
function bestRare(slot,n){huntSlot=slot;let b=null,v=-1;for(let i=0;i<n;i++){const it=makeItem('rare',rewardIl()),x=compare(it).all;if(!b||x>v){b=it;v=x;}}huntSlot=null;return b;}
function claim(b,i){const r=b&&b.have>=b.n&&b.rw[i];if(!r)return{ok:false,msg:''};if((r.k==='item'||r.k==='relic')&&inv.bag.length>=BAG)return{ok:false,msg:'Make room in your bag first'};
  let it=null;if(r.k==='key'){prog.keys=prog.keys||{};prog.keys[r.id]=keyN(r.id)+r.n;}else if(r.k==='glim')inv.glimmer+=r.n;else if(r.k==='prism')inv.prism+=r.n;else if(r.k==='shard')inv.shards[r.id]+=r.n;else{it=r.k==='relic'?makeItem('relic',rewardIl()):bestRare(r.slot,4+4*r.b);inv.bag.push(it);G.newBag++;if(r.k==='relic')G.relicsFound++;}
  prog.stamps=(prog.stamps||0)+b.t;prog.bounties.splice(prog.bounties.indexOf(b),1);fillBounties();return{ok:true,it,msg:`You got ${it?it.name:rwText(r)}, and ${b.t} stamp${b.t>1?'s':''}`};}
// the chest also holds a piece of a key, or shards as long as the great bosses still sleep
function chestExtra(){if(keyDeep()){const k=keyRw(1).id;prog.keys=prog.keys||{};prog.keys[k]=keyN(k)+1;later(2.2,()=>toast(`The chest also held a key piece for <b>${APEX[k].name}</b>`,6000));}else{const a=pick(['crown','whet','anchor']),b=pick(['zenith','soul']);const n3=G.maxLevel<30?1:3;inv.shards[a]+=n3;inv.shards[b]++;later(2.2,()=>toast(`The chest also held ${n3} ${curName(a,n3)} and a ${SHARDS[b].n}`,6000));}}
function openChest(){if((prog.stamps||0)<STAMPS)return{ok:false,msg:''};if(inv.bag.length>=BAG)return{ok:false,msg:'Make room in your bag first'};prog.stamps-=STAMPS;chestExtra();const it=makeItem('relic',rewardIl());inv.bag.push(it);G.newBag++;G.relicsFound++;return{ok:true,it,msg:''};}
