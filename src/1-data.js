// ============================================================ helpers
const TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k;
function wpick(list){let s=0;for(const e of list)s+=e[1];let r=Math.random()*s;for(const e of list)if((r-=e[1])<=0)return e[0];return list[0][0];}

// ============================================================ realms
// floor/wall/accent are used by the renderer, bosses and monster weights by the simulation
const REALMS=[
  {name:'Ashen Vault',  floor:0x5d5766,wall:0x453f52,acc:0x9a78ff,fire:0xffa24a,fog:0x0a0712,sky:0x8f86c8,boss:'regent',mid:'gorehide',mix:{gnasher:38,husk:30,spitter:13,brute:11,bloater:4,hexer:4},
    story:'The vault above us cracked open and things crawled out. Fight your way down to the one who calls himself Regent.',
    maps:['The Broken Stair','Hall of Cinders','The Silent Barracks','Ash Garden','The Butcher\'s Den','Gallery of Dust','The Sunken Archive','Watchers\' Walk','The Regent\'s Road','Throne of Ash']},
  {name:'Drowned Nave', floor:0x55646a,wall:0x384a52,acc:0x4fe0ee,fire:0x7fe8ff,fog:0x040c10,sky:0x7fc0d8,boss:'choir',mid:'matriarch',mix:{gnasher:28,husk:20,spitter:22,brute:8,bloater:6,hexer:6,leaper:10},
    story:'Below the vault the sea got in. People say you can hear singing. Do not sing back.',
    maps:['The Flooded Steps','Salt Chapel','Tidewrack Halls','The Leaking Crypt','The Brood Pool','Pilgrims\' Channel','The Low Choir','Pearl Ossuary','Drowned Procession','The Singing Deep']},
  {name:'Ember Ossuary',floor:0x665049,wall:0x4b3630,acc:0xff7a35,fire:0xff8a2a,fog:0x100604,sky:0xe0a080,boss:'maw',mid:'firebelly',mix:{gnasher:24,husk:16,archer:14,brute:14,bloater:16,hexer:6,leaper:10},
    story:'It gets hot from here. Something under the bones is still hungry, and it smells us.',
    maps:['The Warm Dark','Bonefall','Cinder Works','The Charnel Bridge','The Burst Furnace','Slag Hollow','The Marrow Road','Embervein','The Feeding Pit','Maw of the Mountain']},
  {name:'Verdant Crypt',floor:0x5c6153,wall:0x434a3c,acc:0x8dff6e,fire:0xffc468,fog:0x050b05,sky:0xb4c8a4,boss:'weaver',mid:'packmother',mix:{gnasher:34,husk:10,spitter:16,brute:8,bloater:8,shaman:6,leaper:18},
    story:'Life came back down there, but it came back wrong. Mind the webs. They are not all empty.',
    maps:['Rootbreak','The Green Tomb','Mosswater Hall','The Overgrown Court','The Pack Den','Thornway','Silkfall','The Hanging Garden','Nest Road','The Weaver\'s Loom']},
  {name:'Rimefall Hollow',floor:0x68727c,wall:0x4a5664,acc:0x9ae4ff,fire:0x9fd8ff,fog:0x060a10,sky:0xb8d4ec,boss:'colossus',mid:'warlord',mix:{husk:28,gnasher:14,archer:18,brute:14,shaman:6,wisp:20},
    story:'No sun has touched the Hollow since the first star fell. The old army is still standing in the ice. It moves now.',
    maps:['The Cold Gate','Frostbitten March','Hall of Breath','The Pale Armory','The Frozen Legion','Icevein Pass','The Still Lake','White Silence','The Giant\'s Steps','Heart of Winter']},
  {name:'Starless Deep',floor:0x4c4a5e,wall:0x343148,acc:0xc06aff,fire:0xd890ff,fog:0x040208,sky:0x9a88d8,boss:'sovereign',mid:'archon',mix:{gnasher:16,husk:12,archer:14,hexer:12,shaman:7,wisp:22,brute:10,leaper:14},
    story:'This is the bottom. Every star that ever fell came down here, and one thing has been eating them.',
    maps:['The Last Lantern','Where Light Ends','The Hollow Orbit','Shardfield','The Archon\'s Vigil','The Eaten Moon','Gravesky','The Unlit Road','Door of the Sovereign','The Starless Throne']},
];
const TOWN={name:'Lanternrest',floor:0x6e6a64,wall:0x57504a,acc:0xffc070,fire:0xffbe7e,fog:0x0a0808,sky:0xd8b898,town:true};
const LAST=60; // campaign length
// everything about one campaign level. Every fifth level ends with a guardian, the others with a champion
function levelInfo(L){if(L>LAST){const r=REALMS[(L-LAST)%6],n=Math.round((L-LAST)/2);return{L,rift:n,act:-1,realm:r,name:'Endless Rift '+n,boss:r.boss};}
  const act=Math.floor((L-1)/10),i=(L-1)%10,realm=REALMS[act];return{L,act,realm,name:realm.maps[i],boss:i===9?realm.boss:i===4?realm.mid:null};}
const MT={
  gnasher:{hp:27, r:10,sp:228,dmg:5, xp:1,  wind:.24,reach:12,  gib:0x86a83e},
  husk:   {hp:62, r:13,sp:172,dmg:9, xp:1.4,wind:.34,reach:16, gib:0x9a86b0},
  spitter:{hp:42, r:12,sp:96, dmg:9, xp:1.6,ranged:300,       gib:0x45b5a8},
  brute:  {hp:210,r:21,sp:138,dmg:24,xp:4,  wind:.65,reach:34, gib:0xb0604a},
  bloater:{hp:50, r:15,sp:178,dmg:26,xp:2,  gib:0xd8c040},
  hexer:  {hp:78, r:12,sp:88, dmg:15,xp:3,  ranged:350,       gib:0xc05ae0},
  leaper: {hp:46, r:11,sp:205,dmg:10,xp:1.6,wind:.25,reach:10, gib:0x7a5a9a},
  archer: {hp:48, r:12,sp:92, dmg:15,xp:2,  ranged:400,       gib:0xc8bfa6},
  shaman: {hp:95, r:12,sp:84, dmg:8, xp:3.5,ranged:360,       gib:0x6aa84a},
  wisp:   {hp:24, r:9, sp:255,dmg:9, xp:1.2,wind:.18,reach:8,  gib:0x9ad8ff},
  boss:   {hp:6800,r:42,sp:92,dmg:24,xp:70, gib:0xc850ff},
};
const BOSSES={
  regent:{model:'regent',name:'Vorthain, the Hollow Regent',col:0x7a4fa8,glow:0xff4fe0,kit:[['slam',4],['ring',3],['summon',2],['volley',2]]},
  choir: {model:'choir',name:'Ysmere, the Drowned Choir',  col:0x2f7f92,glow:0x5ff0ff,kit:[['spiral',4],['lines',3],['summon',2],['ring',2]]},
  maw:   {model:'maw',name:'Karrugh, Maw of Embers',     col:0x9a3f22,glow:0xffa030,kit:[['charge',4],['rain',4],['slam',2],['ring',1]]},
  weaver:{model:'weaver',name:'Ilsith, the Pale Weaver', glow:0x9dff6a,kit:[['web',4],['volley',3],['summon',2],['charge',2]]},
  colossus:{model:'colossus',name:'Hrum, the Sleeping Mountain',glow:0x8fdcff,hp:1.2,kit:[['quake',4],['slam',3],['icefall',3],['ring',2]]},
  sovereign:{model:'sovereign',name:'Nihal, the Starless Sovereign',glow:0xc070ff,hp:1.1,kit:[['starfall',4],['spiral',3],['lines',3],['quake',2],['summon',1]]},
  // the fifth level of each act: an oversized leader of its kind
  gorehide:{model:'brute',scale:2.1,name:'Gorehide the Butcher',glow:0xff7a4a,hp:.62,kit:[['slam',4],['charge',3]]},
  matriarch:{model:'spitter',scale:3.4,name:'The Brood Matriarch',glow:0xa0ff5a,hp:.66,kit:[['volley',4],['summon',3],['ring',2]]},
  firebelly:{model:'bloater',scale:3.1,name:'Old Firebelly',glow:0xffb030,hp:.7,kit:[['rain',4],['ring',3],['slam',2]]},
  packmother:{model:'leaper',scale:3.2,name:'Skarn, the Packmother',glow:0xc88aff,hp:.7,kit:[['charge',5],['summon',2],['web',2]]},
  warlord:{model:'legion',scale:3,name:'Warlord of the Pale Legion',glow:0x9fe0ff,hp:.75,kit:[['quake',3],['volley',3],['icefall',3]]},
  archon:{model:'hexer',scale:3,name:'The Orbit Archon',glow:0xe070ff,hp:.8,kit:[['spiral',4],['starfall',3],['lines',3]]},
};
const ELITE={
  molten:  {n:'Molten',      c:0xff7a30,d:'Erupts on death'},
  frost:   {n:'Rimebound',   c:0x8fe4ff,d:'Slows you nearby'},
  frenzied:{n:'Frenzied',    c:0xff4d4d,d:'Fast and relentless'},
  warded:  {n:'Warding',     c:0xffe08a,d:'Shields its pack'},
  storm:   {n:'Stormcalling',c:0x9fc8ff,d:'Calls down lightning'},
  splitter:{n:'Broodborn',   c:0xa8e05a,d:'Bursts into a brood'},
  blink:   {n:'Phasing',     c:0xd080ff,d:'Teleports to you'},
};

// ============================================================ items
const SLOTS=['weapon','helm','armor','gloves','boots','ring','amulet'];
const BASES={weapon:['Ashwood Wand','Runed Rod','Gloam Scepter'],helm:['Threadbare Hood','Iron Visage','Seer Circlet'],armor:['Wayfarer Robe','Scaled Vest','Warden Plate'],gloves:['Linen Wraps','Studded Grips','Channeler Gloves'],boots:['Soft Wraps','Iron Greaves','Strider Boots'],ring:['Copper Band','Opal Ring','Hollow Loop'],amulet:['Bone Charm','Jade Torc','Moon Pendant']};
const IMPL={'Ashwood Wand':['dmg',4,10],'Runed Rod':['area',5,10],'Gloam Scepter':['crit',2,4],'Threadbare Hood':['mana',5,10],'Iron Visage':['life',10,20],'Seer Circlet':['crit',1,3],
  'Wayfarer Robe':['mreg',10,20],'Scaled Vest':['life',10,20],'Warden Plate':['life',20,35],'Linen Wraps':['mreg',8,15],'Studded Grips':['life',8,16],'Channeler Gloves':['cast',3,7],
  'Soft Wraps':['mreg',8,15],'Iron Greaves':['life',10,20],'Strider Boots':['move',4,8],'Copper Band':['life',5,12],'Opal Ring':['cast',3,7],'Hollow Loop':['rar',5,12],
  'Bone Charm':['crit',1,3],'Jade Torc':['life',8,16],'Moon Pendant':['quant',2,5]};
const AFF=[
  {id:'dmg',  f:v=>`+${v}% Spell Damage`,min:8,max:30,w:10},
  {id:'area', f:v=>`+${v}% Area of Effect`,min:5,max:20,w:7},
  {id:'cast', f:v=>`+${v}% Cast Speed`,min:4,max:14,w:7},
  {id:'life', f:v=>`+${v} Maximum Life`,min:10,max:45,w:11},
  {id:'move', f:v=>`+${v}% Movement Speed`,min:3,max:12,w:5,cap:1},
  {id:'crit', f:v=>`+${v}% Critical Strike Chance`,min:2,max:8,w:6,cap:1},
  {id:'cmul', f:v=>`+${v}% Critical Damage`,min:8,max:30,w:5},
  {id:'rar',  f:v=>`+${v}% Item Rarity`,min:6,max:25,w:5},
  {id:'quant',f:v=>`+${v}% Item Quantity`,min:3,max:10,w:3},
  {id:'mreg', f:v=>`+${v}% Mana Regeneration`,min:10,max:40,w:5},
  {id:'mana', f:v=>`+${v} Maximum Mana`,min:5,max:20,w:4},
  {id:'dr',   f:v=>`${v}% Reduced Damage Taken`,min:2,max:5,w:5,cap:1},
  {id:'sdmg', f:v=>`+${v}% Lightning Damage`,min:10,max:40,w:4},
  {id:'ndmg', f:v=>`+${v}% Frost Damage`,min:10,max:40,w:4},
  {id:'mdmg', f:v=>`+${v}% Fire Damage`,min:10,max:40,w:4},
  {id:'vdmg', f:v=>`+${v}% Void Damage`,min:10,max:40,w:4},
  {id:'lok',  f:v=>`+${v} Life gained on Kill`,min:1,max:4,w:4,cap:1},
  {id:'xproj',f:v=>`Spark Volley fires +${v} Spark${v>1?'s':''}`,min:1,max:1,w:2},
];
const AFFBY=Object.fromEntries(AFF.map(a=>[a.id,a]));
const fmtAff=(id,v)=>AFFBY[id].f(v).replace('+-','−').replace(/^-/,'−');
const MAGSUF=['the Fox','Embers','the Gale','Sorrow','the Lynx','Frost','Haste','the Owl','Ruin','Plenty','Dusk','the Viper'];
const RP=['Grim','Dusk','Storm','Bitter','Ember','Hollow','Rune','Wraith','Soul','Ash','Gale','Doom','Night','Pyre','Dread','Star','Blood','Rime'];
const RS=['Bane','Coil','Song','Grasp','Veil','Spiral','Mark','Brand','Shroud','Heart','Loop','Ward','Knot','Call','Edge','Whisper','Thorn','Oath'];
const RELICS=[
  {name:'Cinderwake Treads',slot:'boots',base:'Strider Boots',aff:[['move',18],['life',30]],special:'trail',desc:'You leave a trail of burning cinders that scorch enemies'},
  {name:'The Thousandfold Eye',slot:'ring',base:'Opal Ring',aff:[['dmg',20],['cast',10]],special:'sparks',desc:'Spark Volley fires 4 additional sparks'},
  {name:"Gravemother's Embrace",slot:'armor',base:'Warden Plate',aff:[['life',60],['area',10]],special:'corpse',desc:'Slain enemies explode for 12% of their Life, in chains'},
  {name:'Echo of the Deep Tide',slot:'weapon',base:'Runed Rod',aff:[['ndmg',35],['area',15]],special:'echo',desc:'Frost Nova repeats a second time'},
  {name:'Crown of Hungering Light',slot:'amulet',base:'Moon Pendant',aff:[['rar',45],['quant',15]],special:'hunger',desc:'Rare monsters you slay drop a shower of extra loot'},
  {name:'Twinned Cataclysm',slot:'weapon',base:'Gloam Scepter',aff:[['mdmg',40],['cast',8]],special:'twin',desc:'Meteor calls down two smaller meteors beside it'},
  {name:'Stormstep Sandals',slot:'boots',base:'Soft Wraps',aff:[['move',14],['sdmg',30]],special:'step',desc:'Blink strikes both ends with lightning and recovers 40% faster'},
  {name:'Briar of the Regent',slot:'armor',base:'Scaled Vest',aff:[['life',70],['dr',6]],special:'thorn',desc:'Being hit releases a free Frost Nova, at most every 1.5 seconds'},
  {name:"The Headsman's Hourglass",slot:'amulet',base:'Bone Charm',aff:[['crit',8],['cmul',35]],special:'cull',desc:'Enemies you hit below 15% Life die instantly. Guardians are immune'},
  {name:'Halo of the Sunwheel',slot:'helm',base:'Seer Circlet',aff:[['mdmg',30],['area',12]],special:'wheel',desc:'Three Ember Cyclone blades circle you at all times'},
  {name:'Hands of the Hollow Star',slot:'gloves',base:'Channeler Gloves',aff:[['vdmg',35],['cast',10]],special:'hollow',desc:'Gravity Well collapses for double damage'},
  {name:'The Bottomless Vial',slot:'ring',base:'Hollow Loop',aff:[['life',35],['lok',3]],special:'vial',desc:'Your flask holds 2 more charges and refills twice as fast'},
];
const STARS=[
  {name:'Heart of the Last Star',slot:'amulet',base:'Starforged Core',aff:[['dmg',110],['area',35],['cast',25],['life',80],['rar',60]],special:'star',desc:'Every kill calls down a seeking starfall\nMeteor recovers 60% faster'},
  {name:'The Sky Unmade',slot:'weapon',base:'Starforged Rod',aff:[['dmg',130],['crit',12],['cmul',60],['mana',40]],special:'sky',desc:'Every 12th kill drops a free Meteor on the nearest pack'},
  {name:'Mantle of the First Dark',slot:'armor',base:'Starforged Plate',aff:[['life',150],['dr',12],['dmg',60],['move',15]],special:'dark',desc:'Death cannot take you: once every 60 seconds, a killing blow erupts in a void blast and restores half your Life'},
];
const RARITY={
  common:{n:'Common',c:'#c4c0ba',rgb:0xc4c0ba},
  magic:{n:'Magic',c:'#86aeff',rgb:0x5f8fff,snd:'magic'},
  rare:{n:'Rare',c:'#ffe066',rgb:0xffd840,snd:'rare',beam:3.6},
  glimmer:{n:'Currency',c:'#ecd2a0',rgb:0xe8c888,snd:'glimmer'},
  prism:{n:'Currency',c:'#ff7ae6',rgb:0xff4fd8,snd:'prism',beam:7},
  shard:{n:'Rare shard',c:'#7dffd8',rgb:0x40ffc0,snd:'shard',beam:8},
  relic:{n:'Relic',c:'#ff9440',rgb:0xff7a1f,snd:'relic',beam:11},
  star:{n:'Starforged',c:'#ffffff',rgb:0xffffff,beam:30},
};

// ============================================================ skills
const EL={bolt:{n:'Lightning',k:'sdmg',c:'#8fd0ff',rgb:0x7cc4ff},frost:{n:'Frost',k:'ndmg',c:'#a8f0ff',rgb:0x9aecff},fire:{n:'Fire',k:'mdmg',c:'#ffa050',rgb:0xff8a30},void:{n:'Void',k:'vdmg',c:'#d890ff',rgb:0xb85cff}};
const SKILLS={
  spark:  {n:'Spark Volley', el:'bolt', lv:1, mana:0, cd:.32,dmg:13, d:'Throw a fan of 5 sparks. Costs nothing, and every enemy hit gives 2 mana back for your bigger spells.'},
  nova:   {n:'Frost Nova',   el:'frost',lv:1, mana:13,cd:.7, dmg:28, d:'Blast everything around you, chill it, and sometimes freeze it solid.'},
  meteor: {n:'Meteor',       el:'fire', lv:1, mana:20,cd:2.8,dmg:125,d:'Call a meteor onto the cursor. The ground keeps burning.'},
  arc:    {n:'Storm Arc',    el:'bolt', lv:3, mana:5, cd:.42,dmg:33, d:'Lightning leaps to the enemy at your cursor, then through 5 more.'},
  cyclone:{n:'Ember Cyclone',el:'fire', lv:6, mana:14,cd:1.1,dmg:15, d:'Three fire blades circle you for 7 seconds. Casts stack up to 9 blades.'},
  well:   {n:'Gravity Well', el:'void', lv:10,mana:17,cd:4.5,dmg:115,d:'Drag every enemy at the cursor into one point, then collapse on them.'},
  lance:  {n:'Void Lance',   el:'void', lv:14,mana:11,cd:.85,dmg:88, d:'A beam that goes through everything until it meets a wall.'},
  orb:    {n:'Glacial Orb',  el:'frost',lv:24,mana:18,cd:2.6,dmg:19, d:'A slow orb that sprays ice shards in every direction as it drifts.'},
  wave:   {n:'Pyre Wave',    el:'fire', lv:30,mana:15,cd:1.7,dmg:92, d:'A wall of fire rolls forward through everything and leaves the ground burning.'},
  totem:  {n:'Storm Totem',  el:'bolt', lv:19,mana:18,cd:3.5,dmg:22, d:'Plant a totem that strikes 3 enemies twice a second for 9 seconds. Up to 2.'},
};
// two choices per skill, at rank 3 and rank 8. Each one changes what the skill does, and can be swapped for free
const MODRANK=[3,8];
const MODS={
  spark:[[['Storm Ring','4 more sparks, thrown in a full circle'],['Seeking Sparks','Sparks turn toward the nearest enemy']],[['Overload','The blast at the end is much larger and deals double damage'],['Skewer','Pierces 2 more enemies and flies further']]],
  nova:[[['Far Frost','Bursts at your cursor instead of around you'],['Shatter','Enemies it kills explode into ice']],[['Aftershock','A second nova follows at half strength and pulls enemies back in'],['Deep Freeze','Freezes three times as often, for longer']]],
  meteor:[[['Cluster','Four small meteors land around the big one'],['Swift Star','Falls twice as fast and recovers 35% faster']],[['Magma','The ground burns twice as long and much hotter'],['Cataclysm','30% larger and 40% more damage, for 40% more mana']]],
  arc:[[['Long Chain','Leaps to 4 more enemies'],['Overcharge','Leaps to 2 fewer enemies for 70% more damage']],[['Static Burst','Every leap pops in a small blast'],['Twin Bolt','A second bolt strikes another enemy at 60% damage']]],
  cyclone:[[['Blade Storm','5 blades per cast, up to 12'],['Wide Orbit','Blades are larger and circle much further out']],[['Ember Toss','Blades hurl fire at enemies nearby'],['Blood Flame','Every blade hit heals you a little']]],
  well:[[['Long Pull','Pulls for longer, from further away'],['Twin Wells','A second, weaker well opens beside it']],[['Double Collapse','Collapses a second time at 70% damage'],['Crushing Dark','Enemies caught in it take 30% more damage for 4 seconds']]],
  lance:[[['Split Lance','Three beams at 55% damage each'],['Wide Lance','The beam is twice as wide']],[['Both Ways','Also fires behind you'],['Executioner','Kills what it leaves below 15% Life. Guardians are immune']]],
  totem:[[['Third Totem','You can have 3 totems at once'],['Rapid Totem','Strikes 60% faster']],[['Conductor','Each strike leaps to 2 more enemies'],['Last Word','Explodes when its time runs out']]],
  orb:[[['Hailstorm','Sprays 50% more shards'],['Guided Orb','Follows your cursor']],[['Shatterstar','Ends in a much larger explosion'],['Twin Orbs','Two orbs at 65% damage each']]],
  wave:[[['Both Ways','A second wave rolls out behind you'],['Wide Wave','The wall of fire is 50% wider']],[['Scorched Earth','The burning ground lasts longer and hurts far more'],['Breaker','35% more damage, and throws enemies twice as far']]],
};
const RANKMAX=20,rankCost=n=>Math.round(12+7*n+.6*n*n); // Glimmer for the next rank, each worth +8% damage
const SKILL_SLOTS=[{id:'l',label:'Left click'},{id:'r',label:'Right click'},{id:'e',label:'E'},{id:'f',label:'R'}];

// ============================================================ sigils
const SIGILS=[
  {id:'swarm',name:'Swarming',d:'Packs are 50% larger',b:'+25% Quantity',cost:1,size:1.5,quant:25},
  {id:'hard',name:'Hardened',d:'Monsters have 70% more Life',b:'+20% Quantity, +20% Rarity',cost:1,hp:1.7,quant:20,rar:20},
  {id:'vicious',name:'Vicious',d:'Monsters deal 50% more damage',b:'+35% Rarity',cost:1,dmg:1.5,rar:35},
  {id:'haste',name:'Frenzied',d:'Monsters move 30% faster',b:'+20% Quantity',cost:1,spd:1.3,quant:20},
  {id:'elite',name:'Elite Hosts',d:'Twice as many rare leaders',b:'+30% Rarity',cost:2,elite:2,rar:30},
  {id:'fracture',name:'Fractured',d:'Two more Fissures tear open',b:'Fissures give twice the reward',cost:2,fiss:2},
  {id:'deep',name:'Deep Void',d:'Monsters have 40% more Life and damage',b:'Drops are +4 item level',cost:3,hp:1.4,dmg:1.4,ilvl:4},
  {id:'fortune',name:'Star-Crossed',d:'Monsters have twice the Life',b:'Relics ×2, Starforged ×3',cost:5,hp:2,relic:2,star:3},
];
const SHRINES={haste:{n:'Shrine of Haste',d:'+40% move and cast speed',c:0x7dffb0},wrath:{n:'Shrine of Wrath',d:'+60% damage',c:0xff5a4a},flow:{n:'Shrine of Flow',d:'Spells are free',c:0x6ab8ff},greed:{n:'Shrine of Greed',d:'Twice the drops',c:0xffd84a}};
