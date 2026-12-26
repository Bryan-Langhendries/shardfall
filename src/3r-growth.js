// ============================================================ what a level gives you, and rare items with a power of their own
// ---- perks: every third level you pick one of three. Each can be taken three times
const PERKS={
  life:{n:'Thick Skin',  d:'+7% Life',i:'guard',f:s=>s.lifeP+=7},
  dmg: {n:'Heavy Hand',  d:'+5% damage',i:'slam',f:s=>s.dmgP+=5},
  crit:{n:'Sharp Eye',   d:'+4% critical chance',i:'mark',f:s=>s.crit+=4},
  cmul:{n:'Cruel Streak',d:'+20% critical damage',i:'execute',f:s=>s.cmul+=20},
  cast:{n:'Quick Hands', d:'+6% cast speed',i:'knives',f:s=>s.cast+=6},
  move:{n:'Light Feet',  d:'+5% movement speed',i:'srush',f:s=>s.move+=5},
  area:{n:'Long Reach',  d:'+10% area',i:'nova',f:s=>s.area+=10},
  res: {n:'Weathered',   d:'+7% to all resistances',i:'barrier',f:s=>s.ares+=7},
  dr:  {n:'Stone Bones', d:'3% less damage taken',i:'colossus',f:s=>s.dr+=3},
  mana:{n:'Deep Well',   d:'+15 mana and +15% mana regeneration',i:'orb',f:s=>{s.mana+=15;s.mreg+=15;}},
  kill:{n:'Blood Price', d:'+2 Life and mana for every kill',i:'fangs',f:s=>s.lok+=2},
  flask:{n:'Big Bottle', d:'One more potion',i:'gas',f:s=>s.pkFlask=(s.pkFlask||0)+1},
  rar: {n:'Magpie',      d:'+18% item rarity',i:'halo',f:s=>s.rar+=18},
  quant:{n:'Full Pockets',d:'+7% item quantity',i:'multi',f:s=>s.quant+=7},
  giant:{n:'Giant Slayer',d:'10% more damage to leaders and Guardians',i:'spear',f:s=>s.sp.pkGiant=(s.sp.pkGiant||0)+1},
  end: {n:'Finisher',    d:'10% more damage to enemies below 30% Life',i:'cleave',f:s=>s.sp.pkEnd=(s.sp.pkEnd||0)+1},
  craft:{n:'Scavenger',  d:'Monsters drop 20% more crafting shards',i:'cinder',f:s=>s.sp.pkCraft=(s.sp.pkCraft||0)+1},
  // these change how a build works, so each can be taken once
  blade:{n:'Spellblade', d:'Your Melee or Projectile Damage also counts for skills that are neither',i:'sslash',one:1,f:s=>s.sp.pkBlade=true},
  caster:{n:'Caster',    d:'Skills that cost mana hit 25% harder. Free attacks hit 20% weaker',i:'meteor',one:1,f:s=>s.sp.pkCaster=true},
  fighter:{n:'Fighter',  d:'Free attacks hit 40% harder. Other skills hit 15% weaker',i:'cleave',one:1,f:s=>s.sp.pkFighter=true},
  mind:{n:'Mind Shield', d:'A quarter of the damage you take comes off your mana instead',i:'barrier',one:1,f:s=>s.sp.pkMind=true},
  well:{n:'Living Well', d:'1% more damage for every 5 mana you can use, up to 60%. Reserved mana does not count',i:'orb',one:1,f:s=>s.sp.pkMana=true},
  mirror:{n:'Ice Mirror', d:'Blocks one hit every 8 seconds',i:'guard',one:1,f:s=>s.sp.mirror=true},
  breath:{n:'Second Breath',d:'Your flask also gives mana, and +25 Life',i:'gas',one:1,f:s=>{s.sp.breath=true;s.life+=25;}},
  stone:{n:'Stoneblood', d:'You take 25% less damage below half Life',i:'colossus',one:1,f:s=>{s.sp.stone=true;s.dr+=3;}},
  skin:{n:'Iron Skin',   d:'+60 Life, and 6% less damage taken',i:'swall',one:1,f:s=>{s.life+=60;s.dr+=6;}},
  drink:{n:'Drink Deep', d:'Kills close to you heal you',i:'fangs',one:1,f:s=>s.sp.bloodfire=true},
  keen:{n:'Keen Eye',    d:'More Glimmer, 1 more chest per level, and +15% item rarity',i:'mark',one:1,f:s=>{s.sp.keen=s.sp.trove=true;s.rar+=15;}},
  trophy:{n:'Trophy Hunter',d:'Rare monsters always drop a rare item. 15% less Life',i:'spear',one:1,f:s=>s.sp.trophy=true},
  gilded:{n:'Gilded Curse',d:'50% more and better items. Monsters hit 40% harder',i:'hex',one:1,f:s=>s.sp.gilded=true},
  wild:{n:'Wildfire',    d:'Every kill makes you 1% stronger and faster for a moment, up to 25%',i:'cinder',one:1,f:s=>s.sp.wild=true},
  light:{n:'Light Burden',d:'Your auras reserve 30% less mana',i:'halo',one:1,f:s=>s.sp.pkLight=true},
};
const PERKEV=3,PERKMAX=3,perkMax=k=>PERKS[k].one?1:PERKMAX;
const perkUsed=()=>Object.values(prog.perks||{}).reduce((a,b)=>a+b,0),perkFree=()=>Math.max(0,Math.floor(prog.level/PERKEV)+(prog.pkx||0)-perkUsed());
const perkCost=()=>10+prog.level*5;
// the three on offer stay the same until you pick, so closing the window rolls nothing
function perkOffer(){let o=(prog.offer||[]).filter(k=>PERKS[k]&&(prog.perks[k]||0)<perkMax(k));if(o.length<3){const l=Object.keys(PERKS).filter(k=>(prog.perks[k]||0)<perkMax(k)&&!o.includes(k)&&!(k==='crit'&&BU().fitS.low.includes('crit'))&&!(k==='cmul'&&BU().fitS.low.includes('cmul'))&&!(k==='area'&&BU().fitS.low.includes('area'))&&!(k==='cast'&&BU().fitS.low.includes('cast'))).sort(()=>Math.random()-.5);o=[...o,...l].slice(0,3);}return prog.offer=o;}
function takePerk(k){if(!perkFree()||!perkOffer().includes(k))return false;prog.perks[k]=(prog.perks[k]||0)+1;prog.offer=[];refresh();return true;}
function perkStats(s){for(const k in prog.perks||{})for(let i=0;i<prog.perks[k];i++)PERKS[k].f(s);}

// ---- runes: a rare can carry one power that works for every hero. It stays on the item whatever you craft
const RUNES={
  giant: {n:'Giant',  d:'25% more damage to leaders and Guardians'},
  end:   {n:'Reaper', d:'35% more damage to enemies below 30% Life'},
  streak:{n:'Frenzy', d:'Up to 30% more damage while your kill streak grows'},
  calm:  {n:'Patience',d:'30% more damage if nothing hit you for 4 seconds'},
  bul:   {n:'Bulwark',d:'You take 25% less damage below half Life'},
  blast: {n:'Thunderclap',d:'Every 15th kill sets off a blast'},
  heal:  {n:'Leech',  d:'Every 10th kill heals 8% of your Life'},
  gold:  {n:'Greed',  d:'Monsters drop 40% more crafting shards'},
  pho:   {n:'Phoenix',d:'Once per map you survive a deadly hit with half your Life'},
  thrift:{n:'Thrift', d:'Your skills cost 25% less mana'},
  big:   {n:'Vastness',d:'+25% area'},
  quick: {n:'Wind',   d:'+15% cast speed and +10% movement speed'},
};
const RUNEMIN=8,RUNEP=.06,runeName=it=>it.rune?`${it.name}`:'';
function maybeRune(it,p=RUNEP){if(it.rarity!=='rare'||(it.ilvl||1)<RUNEMIN||Math.random()>=p)return;it.rune=pick(Object.keys(RUNES));}
function runeStats(s){if(s.sp.ru_big)s.area+=25;if(s.sp.ru_quick){s.cast+=15;s.move+=10;}}
function growMore(m){const s=ST.sp,big=m.rar==='rare'||m.type==='boss',low=m.hp<m.maxhp*.3;let k=1;if(s.ru_giant&&big)k*=1.25;if(s.pkGiant&&big)k*=1+.1*s.pkGiant;if(s.ru_end&&low)k*=1.35;if(s.pkEnd&&low)k*=1+.1*s.pkEnd;if(s.ru_streak)k*=1+Math.min(.3,G.combo*.004);if(s.ru_calm&&G.t-(P.lastHurt??-9)>4)k*=1.3;return k;}
function growKill(m){const s=ST.sp;if(s.ru_heal&&(P.rhN=(P.rhN||0)+1)>=10){P.rhN=0;healP(.08);}
  if(s.ru_blast&&(P.rbN=(P.rbN||0)+1)>=15){P.rbN=0;const x=m.x,y=m.y;after(.04,()=>{explode(x,y,150*ST.areaX,120,CL().el,240,{big:true});SND.thud();});}}
const shardLuck=()=>1+(ST.sp.ru_gold?.4:0)+.2*(ST.sp.pkCraft||0);
// how much a rune counts when the game says which item is better
const RUNEW={giant:.1,end:.12,streak:.15,calm:.15,blast:.08,big:.02,quick:.02,thrift:.05},runeWorth=s=>{let k=1;for(const r in RUNEW)if(s.sp['ru_'+r])k*=1+RUNEW[r];return k;};
// ---- some finds are ahead of you: stronger than anything around, but you have to grow into them
// The best stats ask the most. In the acts you may wear what is a bit ahead of you. What you wore before this rule stays yours to wear.
const TIERNEED=[0,81,58,32,14,1],needLv=it=>{const l=it.ilvl||1,t=it.affixes.reduce((n,a)=>Math.max(n,real(a)&&TIERNEED[a.t]||1),1);return Math.min(90,Math.max(it.req||1,t,Math.round(l<=60?l*.72:43+(l-60)*.9)));},canWear=it=>!!it.old||prog.level>=needLv(it);
function maybeAhead(it){if(prog.level<5||prog.level>84||G.level<prog.level-6||it.rarity!=='rare'||Math.random()>=.1)return it;it.req=prog.level+ri(2,4);it.ilvl=it.req+3;it.affixes=[];rerollItem(it);for(let i=0;i<3&&modCount(it)<5;i++)rollAffix(it);addImplicit(it);return it;}
