// ============================================================ the five great bosses, and the one who broke the sky. Each hunts with one element, shrugs that element off, fears another, and carries things nobody else drops
// res: what it takes from an element, 1 is all of it. aux: what keeps happening around you while you fight. drop: the chance of each of its three items, then of its Core
const APEX={
  cinder:{n:'The Burning Throne',at:'Heart of the Pyre',c:'#ff7a30',el:'fire',weak:'frost',r:2,model:'maw',name:'Azgoth, the Burning Throne',glow:0xff7a28,aux:'lava',
    kit:[['charge',4],['rain',4],['slam',3],['lines',2],['starfall',2]],marks:[.75,.5,.25],turn:['lava','breath','court'],sig:'breath',core:['Core of Fire','Kills explode for 10% of the Life of what died','dmg',34]},
  tempest:{n:'The Eye of the Storm',at:'The Drowned Spire',c:'#6ec8ff',el:'bolt',weak:'poison',r:1,model:'choir',name:'Eidra, Eye of the Storm',glow:0x66c8ff,aux:'lines',
    kit:[['spiral',4],['volley',3],['ring',3],['starfall',2],['web',2]],marks:[.75,.5,.25],turn:['tide','court','shock'],sig:'tide',core:['Core of Thunder','15% chance that a skill is cast twice','cast',9]},
  rime:{n:'The Frozen Crown',at:'Crownhold Glacier',c:'#a8ecff',el:'frost',weak:'fire',r:4,model:'colossus',name:'Halvgrim, the Frozen Crown',glow:0x9fe8ff,aux:'icefall',
    kit:[['quake',4],['slam',3],['ring',2],['lines',2],['charge',2]],marks:[.75,.5,.25],turn:['shock','guards','tide'],sig:'shock',core:['Core of Winter','Enemies near you are always cold, and cold enemies take 20% more damage','es',34]},
  brood:{n:'The Mother of Swarms',at:'The Deep Nest',c:'#b0e84a',el:'poison',weak:'bolt',r:3,model:'weaver',name:'Nethra, Mother of Swarms',glow:0xa8f048,aux:'web',
    kit:[['web',4],['volley',4],['charge',3],['summon',2],['rain',2]],marks:[.75,.5,.25],turn:['nest','lava','nest'],sig:'pounce',core:['Core of the Swarm','Every hit poisons, and every kill heals 2% of your Life','life',42]},
  nameless:{n:'The Nameless King',at:'The Last Hall',c:'#d2c8dc',el:'steel',weak:'fire',r:5,model:'king',name:'The Nameless King',glow:0xc478ff,aux:'starfall',
    kit:[['spiral',4],['lines',3],['quake',3],['volley',2],['slam',2]],marks:[.8,.6,.4,.2],turn:['court','guards','pull','tide'],sig:'pull',core:['Core of the King','25% more damage to leaders and Guardians','crit',6]},
  // the last one. It opens with one Seal from each of the five, and fights with the power of each of them in turn
  sky:{n:'Breaker of the Sky',at:'Where the Sky Fell',c:'#ff4a55',el:'fire',weak:'frost',r:5,model:'breaker',name:'Morvane, Breaker of the Sky',glow:0xff7a28,aux:'lava',last:1,hp:6,hard:1.75,
    kit:[['charge',4]],marks:[.85,.69,.53,.37,.2],turn:['tide','shock','nest','court','pull'],sig:'breath'},
};
const GREAT=Object.keys(APEX).filter(k=>!APEX[k].last),FORMS=GREAT;
const APODDS=[34,17,2.5],COREODDS=14,KEYNEED=3,SKYODDS=[30,30,12],apOdds=k=>APEX[k].last?SKYODDS:APODDS,shortBoss=k=>APEX[k].name.split(',')[0];
for(const k in APEX){const A=APEX[k];BOSSES[k]={model:A.model,name:A.name,glow:A.glow,scale:A.last?1.35:1.5,hp:A.hp||2.9,kit:A.kit,res:{[A.el]:.55,[A.weak]:1.35},apex:k};}
const APREL=[
  {apex:'cinder',name:'Ashen Diadem',slot:'helm',base:'Seer Circlet',aff:[['area',14],['life',45]],special:'axboom',desc:'Enemies you kill explode for 15% of their Life'},
  {apex:'cinder',name:'Hands of the Pyre',slot:'gloves',base:'Channeler Gloves',aff:[['cast',16],['crit',5]],special:'axfist',desc:'Every 8th hit explodes for 3 times the damage'},
  {apex:'cinder',name:'Heart of the Throne',slot:'amulet',base:'Jade Torc',aff:[['dmg',50],['area',14],['life',50]],special:'axthrone',desc:'7% more damage for every enemy near you, up to 70%. Alone against a boss you get 45%'},
  {apex:'tempest',name:'Stormstep',slot:'boots',base:'Strider Boots',aff:[['move',26],['cast',10]],special:'axstep',desc:'Your dash is ready 60% sooner, and lightning strikes 4 enemies where you land'},
  {apex:'tempest',name:'Eye of the Gale',slot:'ring',base:'Opal Ring',aff:[['cast',12],['crit',5]],special:'axtwice',desc:'20% chance that a skill is cast twice'},
  {apex:'tempest',name:'Voice of Thunder',slot:'amulet',base:'Moon Pendant',aff:[['xproj',2],['cast',16],['crit',8]],special:'axvoice',desc:'Your critical hits strike the enemy with lightning, up to 5 times a second'},
  {apex:'rime',name:'Glacier Mail',slot:'armor',base:'Warden Plate',aff:[['es',70],['dr',8]],special:'axmail',desc:'Once every 5 seconds a hit does nothing to you'},
  {apex:'rime',name:'Crown of Winter',slot:'helm',base:'Iron Visage',aff:[['es',60],['mreg',30]],special:'axcrown',desc:'Enemies near you freeze over and over. Leaders and bosses take 15% more damage instead'},
  {apex:'rime',name:'Stillwater',slot:'ring',base:'Hollow Loop',aff:[['es',80],['mana',40],['cmul',35]],special:'axstill',desc:'1% more damage for every 25 Energy Shield you have right now, up to 90%'},
  {apex:'brood',name:'Venom Glands',slot:'gloves',base:'Linen Wraps',aff:[['cast',12],['dmg',35]],special:'axven',desc:'Every hit poisons, and poison stacks twice as high'},
  {apex:'brood',name:'Webwalkers',slot:'boots',base:'Soft Wraps',aff:[['move',24],['life',45]],special:'axweb',desc:'Enemies that come close to you are stuck for a second'},
  {apex:'brood',name:'Skin of the Mother',slot:'armor',base:'Scaled Vest',aff:[['life',95],['dmg',45],['lok',4]],special:'axbrood',desc:'Every kill sends out 2 stingers that hunt the next enemies'},
  {apex:'nameless',name:'Seal of No Name',slot:'amulet',base:'Bone Charm',aff:[['dmg',45],['ares',10]],special:'axseal',desc:'All your skills count as 4 levels higher'},
  {apex:'nameless',name:'Robe of the Empty Hall',slot:'armor',base:'Wayfarer Robe',aff:[['life',80],['ares',10]],special:'axrobe',desc:'When you fall below 35% Life nothing can hurt you for 3 seconds. Once every 25 seconds'},
  {apex:'nameless',name:'The Nameless Crown',slot:'helm',base:'Iron Visage',aff:[['dmg',60],['crit',8],['cmul',45]],special:'axname',desc:'You deal 45% more damage, and your skills cost nothing'},
  {apex:'sky',name:'Mantle of the Last Dawn',slot:'armor',base:'Warden Plate',aff:[['life',110],['es',60],['ares',12]],special:'axdawn',desc:'A deadly blow leaves you at full Life instead. Once every 90 seconds'},
  {apex:'sky',name:'Band of the Broken Sky',slot:'ring',base:'Copper Band',aff:[['dmg',55],['crit',7],['cmul',40]],special:'axpierce',desc:'Nothing resists your damage any more, and you deal 30% more of it'},
  {apex:'sky',name:'The First Shard',slot:'amulet',base:'Bone Charm',aff:[['dmg',50],['cast',16],['ares',10]],special:'axfirst',desc:'All your skills count as 5 levels higher, and 30% of the time a skill is cast twice'},
];
for(const r of APREL){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap||id==='xproj'?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...APREL);
const apItems=id=>APREL.filter(r=>r.apex===id);
Object.assign(HITEL,{[0xff7a28]:'fire',[0x66c8ff]:'bolt',[0x9fe8ff]:'frost',[0xa8f048]:'dark',[0xc478ff]:'dark'});

// ---- what only they can put on a rare item: one prefix and one suffix each. They can be crafted around, but never rolled
const BX={cinder:['bxboom','bxburn'],tempest:['bxtwice','bxdash'],rime:['bxcold','bxskin'],brood:['bxven','bxheal'],nameless:['bxrule','bxcost'],sky:['bxlvl','bxall']};
const BXR={bxboom:[4,8],bxburn:[12,22],bxtwice:[6,12],bxdash:[18,30],bxcold:[12,22],bxskin:[14,26],bxven:[15,30],bxheal:[1,2],bxrule:[12,20],bxcost:[12,22],bxlvl:[1,3],bxall:[9,15]};
AFF.push(...[['bxboom',v=>`Enemies you kill explode for ${v}% of their Life`],['bxburn',v=>`${v}% more damage to burning enemies`],['bxtwice',v=>`${v}% chance that a skill is cast twice`],['bxdash',v=>`Your dash is ready ${v}% sooner`],
  ['bxcold',v=>`${v}% more damage to cold enemies`],['bxskin',v=>`${v}% more Energy Shield`],['bxven',v=>`Hits also poison for ${v}% of their damage`],['bxheal',v=>`Kills heal ${v}% of your Life`],
  ['bxrule',v=>`${v}% more damage to leaders and Guardians`],['bxcost',v=>`Your skills cost ${v}% less mana`],['bxlvl',v=>`+${v} to all Skills`],['bxall',v=>`+${v}% to all Resistances, from beyond the sky`]].map(([id,f])=>({id,f,min:1,max:1,w:0,cap:1,bx:1})));
for(const a of AFF)if(a.bx)AFFBY[a.id]=a;
const hasBx=it=>it.affixes.some(a=>a.bx);
