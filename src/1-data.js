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
const TOWN={name:'Lanternrest',floor:0x676870,wall:0x4e4d54,acc:0xffc070,fire:0xffb878,fog:0x07080d,sky:0x8f9cc8,town:true};
const LAST=60; // campaign length
// everything about one campaign level. Every fifth level ends with a guardian, the others with a champion
function levelInfo(L){if(L>LAST){const r=REALMS[(L-LAST)%6],n=Math.round((L-LAST)/2);return{L,rift:n,act:-1,realm:r,name:'Map level '+(LAST+n),boss:r.boss};}
  const act=Math.floor((L-1)/10),i=(L-1)%10,realm=REALMS[act];return{L,act,realm,name:realm.maps[i],boss:i===9?realm.boss:i===4?realm.mid:null};}
const MT={
  dummy:  {hp:200,r:20,sp:0,dmg:0,xp:0,wind:1,reach:0,gib:0xb0904e}, // the straw men in the training yard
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
const BASES={weapon:['Ashwood Staff','Runed Rod','Gloam Scepter'],helm:['Threadbare Hood','Iron Visage','Seer Circlet'],armor:['Wayfarer Robe','Scaled Vest','Warden Plate'],gloves:['Linen Wraps','Studded Grips','Channeler Gloves'],boots:['Soft Wraps','Iron Greaves','Strider Boots'],ring:['Copper Band','Opal Ring','Hollow Loop'],amulet:['Bone Charm','Jade Torc','Moon Pendant']};
const IMPL={'Ashwood Staff':['dmg',4,10],'Runed Rod':['area',5,10],'Gloam Scepter':['crit',2,4],'Threadbare Hood':['es',8,16],'Iron Visage':['life',10,20],'Seer Circlet':['crit',1,3],
  'Wayfarer Robe':['es',15,28],'Scaled Vest':['life',10,20],'Warden Plate':['life',20,35],'Linen Wraps':['es',6,12],'Studded Grips':['life',8,16],'Channeler Gloves':['cast',3,7],
  'Soft Wraps':['mreg',8,15],'Iron Greaves':['life',10,20],'Strider Boots':['move',4,8],'Copper Band':['life',5,12],'Opal Ring':['cast',3,7],'Hollow Loop':['rar',5,12],
  'Bone Charm':['crit',1,3],'Jade Torc':['life',8,16],'Moon Pendant':['quant',2,5]};
const AFF=[
  {id:'dmg',  f:v=>`${v}% increased Spell Damage`,min:8,max:30,w:10},
  {id:'area', f:v=>`${v}% increased Area of Effect`,min:5,max:20,w:7},
  {id:'cast', f:v=>`${v}% increased Cast Speed`,min:4,max:14,w:7},
  {id:'life', f:v=>`+${v} Maximum Life`,min:10,max:45,w:11},
  {id:'es',   f:v=>`+${v} Energy Shield`,min:8,max:34,w:8},
  {id:'move', f:v=>`${v}% increased Movement Speed`,min:3,max:12,w:5,cap:1},
  {id:'crit', f:v=>`+${v}% Critical Strike Chance`,min:2,max:8,w:6,cap:1},
  {id:'cmul', f:v=>`+${v}% Critical Damage`,min:8,max:30,w:5},
  {id:'rar',  f:v=>`${v}% increased Item Rarity`,min:6,max:25,w:5},
  {id:'quant',f:v=>`${v}% increased Item Quantity`,min:3,max:10,w:3},
  {id:'mreg', f:v=>`${v}% increased Mana Regeneration`,min:10,max:40,w:5},
  {id:'mana', f:v=>`+${v} Maximum Mana`,min:5,max:20,w:4},
  {id:'dr',   f:v=>`${v}% Reduced Damage Taken`,min:2,max:5,w:5,cap:1},
  {id:'sdmg', f:v=>`${v}% increased Lightning Damage`,min:10,max:40,w:4},
  {id:'ndmg', f:v=>`${v}% increased Frost Damage`,min:10,max:40,w:4},
  {id:'mdmg', f:v=>`${v}% increased Fire Damage`,min:10,max:40,w:4},
  {id:'vdmg', f:v=>`${v}% increased Void Damage`,min:10,max:40,w:4},
  {id:'tdmg', f:v=>`${v}% increased Poison Damage`,min:10,max:40,w:4},
  {id:'hdmg', f:v=>`${v}% increased Shadow Damage`,min:10,max:40,w:4},
  {id:'lok',  f:v=>`+${v} Life and Mana on Kill`,min:1,max:4,w:4,cap:1},
  {id:'mcost',f:v=>`−${v} Mana Cost of Skills`,min:1,max:3,w:7,cap:1},
  {id:'srk',  f:v=>`+${v} to Lightning Spells`,min:1,max:5,w:4},
  {id:'nrk',  f:v=>`+${v} to Frost Spells`,min:1,max:5,w:4},
  {id:'mrk',  f:v=>`+${v} to Fire Spells`,min:1,max:5,w:4},
  {id:'vrk',  f:v=>`+${v} to Void Spells`,min:1,max:5,w:4},
  {id:'trk',  f:v=>`+${v} to Poison Skills`,min:1,max:5,w:4},
  {id:'hrk',  f:v=>`+${v} to Shadow Skills`,min:1,max:5,w:4},
  {id:'pro',  f:v=>`${v}% increased Projectile Damage`,min:12,max:45,w:3},
  {id:'aoe',  f:v=>`${v}% increased Area Spell Damage`,min:12,max:45,w:3},
  {id:'mel',  f:v=>`${v}% increased Melee Damage`,min:12,max:45,w:3},
  {id:'tot',  f:v=>`${v}% increased Totem Damage`,min:12,max:45,w:3},
  {id:'xproj',f:v=>`+${v} Projectile${v>1?'s':''}`,min:1,max:1,w:2},
];
// rings and necklaces that are made against one kind of magic. The last of each guards against all four and only falls deep down
const RESBASE=[['Ruby','fres'],['Sapphire','nres'],['Topaz','sres'],['Onyx','xres'],['Prism','ares']],RESITEMS=['Ring','Necklace'].flatMap(t=>RESBASE.map(([n])=>`${n} ${t}`)),DEEPBASE=20;
for(const [n,k] of RESBASE){const r=k==='ares'?[5,9]:[14,22];IMPL[n+' Ring']=[k,...r];IMPL[n+' Necklace']=[k,...r];BASES.ring.push(n+' Ring');BASES.amulet.push(n+' Necklace');}
const AFFBY=Object.fromEntries(AFF.map(a=>[a.id,a]));
const fmtAff=(id,v)=>AFFBY[id].f(v).replace('+-','−').replace(/^-/,'−');
const MAGSUF=['the Fox','Embers','the Gale','Sorrow','the Lynx','Frost','Haste','the Owl','Ruin','Plenty','Dusk','the Viper'];
const RP=['Grim','Dusk','Storm','Bitter','Ember','Hollow','Rune','Wraith','Soul','Ash','Gale','Doom','Night','Pyre','Dread','Star','Blood','Rime'];
const RS=['Bane','Coil','Song','Grasp','Veil','Spiral','Mark','Brand','Shroud','Heart','Loop','Ward','Knot','Call','Edge','Whisper','Thorn','Oath'];
const RELICS=[
  {name:'Cinderwake Treads',slot:'boots',base:'Strider Boots',aff:[['move',18],['life',30]],special:'trail',desc:'You leave a trail of burning cinders that scorch enemies'},
  {name:'The Thousandfold Eye',slot:'ring',base:'Opal Ring',aff:[['dmg',20],['cast',10]],special:'sparks',desc:'Your left click fires extra projectiles'},
  {name:"Gravemother's Embrace",slot:'armor',base:'Warden Plate',aff:[['life',60],['area',10]],special:'corpse',desc:'Slain enemies explode for 12% of their Life, in chains'},
  {name:'Echo of the Deep Tide',slot:'weapon',base:'Runed Rod',aff:[['ndmg',35],['area',15]],special:'echo',desc:'Frost Nova repeats a second time'},
  {name:'Crown of Hungering Light',slot:'amulet',base:'Moon Pendant',aff:[['rar',45],['quant',15]],special:'hunger',desc:'Rare monsters you slay drop a shower of extra loot'},
  {name:'Twinned Cataclysm',slot:'weapon',base:'Gloam Scepter',aff:[['mdmg',40],['cast',8]],special:'twin',desc:'Meteor calls down two smaller meteors beside it'},
  {name:'Stormstep Sandals',slot:'boots',base:'Soft Wraps',aff:[['move',14],['sdmg',30]],special:'step',desc:'Blink strikes both ends with lightning and recovers 40% faster'},
  {name:'Briar of the Regent',slot:'armor',base:'Scaled Vest',aff:[['life',70],['dr',6]],special:'thorn',desc:'Being hit releases a free Frost Nova, at most every 1.5 seconds'},
  {name:"The Headsman's Hourglass",slot:'amulet',base:'Bone Charm',aff:[['crit',8],['cmul',35]],special:'cull',desc:'Enemies you hit below 15% Life die instantly. Guardians are immune'},
  {name:'Halo of the Sunwheel',slot:'helm',base:'Seer Circlet',aff:[['mdmg',30],['area',12]],special:'wheel',desc:'Three blades of fire circle you at all times'},
  {name:'Hands of the Hollow Star',slot:'gloves',base:'Channeler Gloves',aff:[['vdmg',35],['cast',10]],special:'hollow',desc:'Black Hole collapses for double damage'},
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
  glyph:{n:'Glyph',c:'#ffcf6e',rgb:0xffcf6e,snd:'glyph',beam:9},
  shard:{n:'Rare shard',c:'#7dffd8',rgb:0x40ffc0,snd:'shard',beam:8},
  relic:{n:'Legendary',c:'#ff9440',rgb:0xff7a1f,snd:'relic',beam:11},
  star:{n:'Starforged',c:'#ffffff',rgb:0xffffff,beam:30},
};

// ============================================================ skills
const EL={bolt:{n:'Lightning',k:'sdmg',c:'#8fd0ff',rgb:0x7cc4ff},frost:{n:'Frost',k:'ndmg',c:'#a8f0ff',rgb:0x9aecff},fire:{n:'Fire',k:'mdmg',c:'#ffa050',rgb:0xff8a30},void:{n:'Void',k:'vdmg',c:'#d890ff',rgb:0xb85cff},
  poison:{n:'Poison',k:'tdmg',c:'#b4e85a',rgb:0xa2e23c},shade:{n:'Shadow',k:'hdmg',c:'#6fe8cc',rgb:0x3fd8b4}};
// tags say what a spell is, and gear speaks about the same tags. x: what one extra projectile is worth, for the free left-click spells
const TAG={pro:'Projectile',aoe:'Area',mel:'Melee',tot:'Totem'};
const SKILLS={
  spark:  {n:'Sparks',          el:'bolt', tags:['pro'],      mana:0, cd:.32,dmg:13, x:.2, d:'Throws a fan of 5 sparks.'},
  arc:    {n:'Chain Lightning', el:'bolt', tags:[],           mana:5, cd:.42,dmg:33, d:'Jumps from enemy to enemy, up to 6 of them.'},
  strike: {n:'Lightning Strike',el:'bolt', tags:['aoe'],      mana:10,cd:.8, dmg:84, d:'One heavy bolt from the sky, right on your cursor.'},
  tempest:{n:'Thunderstorm',    el:'bolt', tags:['aoe'],      mana:24,cd:8,  dmg:62, d:'A storm strikes everything at your cursor for 5 seconds.'},
  fbolt:  {n:'Frost Bolt',      el:'frost',tags:['pro'],      mana:0, cd:.4, dmg:66, x:.45,d:'Shoots a bolt of ice that slows enemies.'},
  nova:   {n:'Frost Nova',      el:'frost',tags:['aoe'],      mana:13,cd:.7, dmg:48, d:'Blasts everything around you with ice. Can freeze.'},
  orb:    {n:'Frost Orb',       el:'frost',tags:['pro'],      mana:18,cd:2.6,dmg:34, d:'A slow orb that sprays ice in every direction.'},
  blizzard:{n:'Blizzard',       el:'frost',tags:['aoe'],      mana:22,cd:7,  dmg:62, d:'Ice rains down on your cursor for 5 seconds.'},
  ball:   {n:'Ball Lightning',  el:'bolt', tags:['pro'],      mana:0, cd:.55,dmg:11, x:.6, d:'A slow ball that zaps everything it floats past.'},
  totem:  {n:'Lightning Totem', el:'bolt', tags:['tot'],      mana:18,cd:3.5,dmg:22, d:'A totem that shoots lightning for you. You can have 2.'},
  field:  {n:'Static Field',    el:'bolt', tags:['aoe'],      mana:16,cd:7,  dmg:24, d:'Lightning crackles around you for 5 seconds.'},
  colossus:{n:'Thunder Totem',  el:'bolt', tags:['tot','aoe'],mana:26,cd:10, dmg:92, d:'A giant totem that shakes the ground with lightning.'},
  flame:  {n:'Flamethrower',    el:'fire', tags:['pro'],      mana:0, cd:.13,dmg:9,  x:.5, d:'Hold to breathe fire. Sets enemies on fire.'},
  wave:   {n:'Fire Wave',       el:'fire', tags:['aoe'],      mana:12,cd:1.3,dmg:44, d:'A wall of fire that rolls through everything.'},
  combust:{n:'Combust',         el:'fire', tags:['aoe'],      mana:15,cd:2.4,dmg:78, d:'Explodes at your cursor. Burning enemies explode too.'},
  meteor: {n:'Meteor',          el:'fire', tags:['aoe'],      mana:20,cd:2.8,dmg:125,d:'Drops a meteor on your cursor.'},
  cinder: {n:'Fireball',        el:'fire', tags:['pro','aoe'],mana:0, cd:.4, dmg:27, x:.34,d:'Throws a ball of fire that explodes.'},
  rain:   {n:'Rain of Fire',    el:'fire', tags:['aoe'],      mana:18,cd:5,  dmg:46, d:'14 burning rocks fall around your cursor.'},
  phoenix:{n:'Phoenix',         el:'fire', tags:['pro'],      mana:20,cd:5,  dmg:120,d:'A bird of fire flies out and comes back.'},
  slash:  {n:'Fire Slash',      el:'fire', tags:['mel'],      mana:0, cd:.38,dmg:50, x:.24,d:'A burning swing at everything in front of you.'},
  cyclone:{n:'Walking Pyre',    el:'fire', tags:['mel','aoe'],mana:14,cd:1.1,dmg:25, d:'A ring of fire goes with you for 12 seconds and burns everything near you. It also burns 2% of your Life every second, and it hits harder the more Life you have.'},
  fjump:  {n:'Fire Jump',       el:'fire', tags:['mel','aoe'],mana:12,cd:3.2,dmg:105, d:'Jump to your cursor and land in an explosion.'},
  inferno:{n:'Inferno',         el:'fire', tags:['aoe'],      mana:24,cd:9,  dmg:75, d:'Everything around you burns for 5 seconds.'},
  cleave: {n:'Void Slash',      el:'void', tags:['mel'],      mana:0, cd:.38,dmg:37, x:.24,d:'A wide swing at everything in front of you. Heals you.'},
  leap:   {n:'Leap Slam',       el:'void', tags:['mel','aoe'],mana:12,cd:2.2,dmg:62, d:'Jump to your cursor and crash down. Heals you.'},
  harrow: {n:'Void Spikes',     el:'void', tags:['aoe'],      mana:18,cd:3.6,dmg:135,d:'Spikes burst out of the ground in a long line.'},
  well:   {n:'Black Hole',      el:'void', tags:['aoe'],      mana:17,cd:4.5,dmg:115,d:'Pulls every enemy to your cursor, then explodes.'},
  slam:   {n:'Ground Slam',     el:'void', tags:['mel','aoe'],mana:0, cd:.55,dmg:56, x:.18,d:'Smashes the ground in front of you. Heals you.'},
  guard:  {n:'Dark Shield',     el:'void', tags:['aoe'],      mana:20,cd:10, dmg:26, d:'A shield soaks up damage and hurts enemies close to you.'},
  grip:   {n:'Dark Grip',       el:'void', tags:['aoe'],      mana:10,cd:4,  dmg:48, d:'Yanks everything around you toward you.'},
  quake:  {n:'Earthquake',      el:'void', tags:['mel','aoe'],mana:20,cd:6,  dmg:88, d:'3 shockwaves roll out, each one wider.'},
  vblades:{n:'Shadow Blades',   el:'void', tags:['pro'],      mana:0, cd:.38,dmg:18, x:.3, d:'Throws 3 blades that cut through enemies.'},
  lance:  {n:'Void Beam',       el:'void', tags:[],           mana:12,cd:1,  dmg:72, d:'A beam that goes through everything.'},
  swarm:  {n:'Blade Swarm',     el:'void', tags:['pro'],      mana:16,cd:5,  dmg:30, d:'8 blades hunt enemies on their own.'},
  fangs:  {n:'Twin Fangs',      el:'poison',tags:['mel'],     mana:0, cd:.3, dmg:40, x:.24,d:'Two quick stabs. Poisons and heals you.'},
  knives: {n:'Knife Ring',      el:'poison',tags:['pro'],     mana:12,cd:1.1,dmg:58, d:'16 poisoned knives fly out in a circle.'},
  gas:    {n:'Poison Cloud',    el:'poison',tags:['aoe'],     mana:16,cd:4.5,dmg:23, d:'A cloud of poison at your cursor for 5 seconds.'},
  vburst: {n:'Venom Burst',     el:'poison',tags:['aoe'],     mana:20,cd:3.4,dmg:70, get d(){return `Pops ${Math.round(popOf()*100)}% of the poison left in every enemy at once, and a part of it splashes on the others. If nothing is poisoned, it poisons what is at your cursor.`;}},
  sslash: {n:'Shadow Slash',    el:'shade', tags:['mel'],     mana:0, cd:.36,dmg:37, x:.24,d:'A wide slash. Your shadow does it again. Heals you.'},
  clones: {n:'Shadow Clones',   el:'shade', tags:['mel','aoe'],mana:15,cd:2.4,dmg:41, d:'4 clones rush into the pack and slash 3 times each.'},
  smoke:  {n:'Smoke Bomb',      el:'shade', tags:['aoe'],     mana:14,cd:7,  dmg:26, d:'Thick smoke for 5 seconds. You take 40% less damage in it.'},
  myriad: {n:'Thousand Shadows',el:'shade', tags:['mel','aoe'],mana:26,cd:9,  dmg:56, d:'24 clones cut through everything around your cursor.'},
  tknife: {n:'Throwing Knives', el:'shade', tags:['pro'],     mana:0, cd:.32,dmg:23, x:.3, d:'Throws 3 fast knives.'},
  flash:  {n:'Flash Strike',    el:'shade', tags:['mel'],     mana:3, cd:.24,dmg:42, d:'Hold to flash from enemy to enemy. Cuts and kills give Life.'},
  srush:  {n:'Shadow Rush',     el:'shade', tags:['mel','aoe'],mana:13,cd:2.2,dmg:112,d:'Dash through a whole line of enemies and cut them all.'},
  frenzy: {n:'Blade Frenzy',    el:'shade', tags:['mel'],     mana:24,cd:9,  dmg:92, d:'You whirl with both blades and cut everything around you 14 times in one second, harder with every cut. Nothing can touch you, and you can still walk.'},
};
// two choices per skill, at rank 3 and rank 8. Each one changes what the skill does, and can be swapped for free
const MODRANK=[3,8,5];
const MODS={
  spark:[[['Full Circle','Sparks 5 → 9, all around you'],['Seeking','Sparks fly to enemies']],[['Bigger Blast','Blast size +95%, double blast damage'],['Pierce','Pierces 1 → 3 enemies']]],
  arc:[[['Long Chain','Jumps 6 → 10'],['Overcharge','Damage +70%, jumps 6 → 4']],[['Static Burst','Every jump explodes'],['Twin Bolt','Bolts 1 → 2']]],
  strike:[[['Double Strike','Strikes 1 → 2'],['Wide Strike','Area +40%']],[['Chain','Jumps on to 4 enemies'],['Heavy Strike','Damage +50%, a bit slower']]],
  tempest:[[['Moving Storm','Follows your cursor'],['Wide Storm','Area +40%']],[['Splash','Every strike explodes'],['Frozen Rain','Strikes slow and freeze']]],
  fbolt:[[['More Bolts','Bolts 1 → 3, 55% damage each'],['Pierce','Pierces 1 → 5 enemies']],[['Shatter','Splits into 3 when it hits'],['Deep Freeze','Freezes far more often']]],
  nova:[[['Far Nova','Bursts at your cursor'],['Shatter','Enemies it kills explode']],[['Aftershock','Novas 1 → 2, and pulls enemies in'],['Deep Freeze','Freezes 3× as often']]],
  orb:[[['Hailstorm','Ice shards +50%'],['Guided Orb','Follows your cursor']],[['Big Finish','Ends in a huge explosion'],['Twin Orbs','Orbs 1 → 2, 65% damage each']]],
  blizzard:[[['Moving Storm','Follows your cursor'],['Wide Storm','Area +40%']],[['Long Winter','Lasts 5 → 8 seconds'],['Deep Freeze','Freezes far more often']]],
  ball:[[['Twin Balls','Balls 1 → 2, 65% damage each'],['More Zaps','Zaps 3 → 5 enemies']],[['Big Finish','Explodes at the end'],['Long Life','Lasts 60% longer']]],
  totem:[[['Third Totem','Totems 2 → 3'],['Fast Totem','Shoots 60% faster']],[['Chain','Shots jump to 2 more enemies'],['Last Word','Explodes at the end']]],
  field:[[['Wide Field','Area +35%'],['Long Field','Lasts 5 → 8 seconds']],[['Safe Field','Take 25% less damage inside'],['Stunning','Sometimes stuns enemies']]],
  colossus:[[['Lasting','Lasts 8 → 12 seconds'],['Wide Quake','Area +30%']],[['Fast','Strikes 40% faster'],['Magnet','Pulls enemies in']]],
  flame:[[['Long Flame','Range +40%'],['Wide Flame','Flames 1 → 3, 50% damage each']],[['Hotter','Damage +35%'],['Burning Ground','Leaves fire on the ground']]],
  wave:[[['Both Ways','Waves 1 → 2, front and back'],['Wide Wave','Width +50%']],[['Hot Ground','The fire it leaves burns far hotter'],['Breaker','Damage +35%, big knockback']]],
  combust:[[['Flash Fire','Every enemy explodes, burning or not'],['Big Blasts','Blast size +35%']],[['Fuel','Every blast gives 3 mana'],['Burn Out','Damage +60%, but puts fires out']]],
  meteor:[[['Cluster','4 small meteors around it'],['Swift Star','Falls 2× faster, ready 35% sooner']],[['Magma','The ground burns longer and hotter'],['Cataclysm','Damage +40%, area +30%, mana +40%']]],
  cinder:[[['Twin Fireballs','Fireballs 1 → 2, 65% damage each'],['Pierce','Goes through 2 enemies']],[['Big Blast','Blast size +45%'],['Burning Ground','Leaves fire on the ground']]],
  rain:[[['More Rocks','Rocks 14 → 20'],['Big Rocks','Rock size +35%']],[['Moving Rain','Follows your cursor'],['Heavy Rocks','Damage +35%']]],
  phoenix:[[['Second Flight','Flies 1 → 2 times'],['Great Wings','Size +50%']],[['Rebirth','Explodes and heals you 10%'],['Burning Trail','Leaves fire behind it']]],
  slash:[[['Full Circle','Hits all around you'],['Long Reach','Range +40%']],[['Fireball','Every 3rd swing throws a fireball'],['Life Fire','Heals you on every hit']]],
  cyclone:[[['White Fire','35% more damage, but it burns 3% of your Life'],['Wide Pyre','Area +35%']],[['Fire Throw','Throws fire at 2 enemies every second'],['Life Fire','Gives back 0.3% Life for every enemy it burns']]],
  fjump:[[['Quick Jump','Ready 35% sooner'],['Big Landing','Area +35%']],[['Burning Ground','Leaves a burning crater'],['Double Blast','Also explodes where you jump off']]],
  inferno:[[['Wide Inferno','Area +30%'],['Long Inferno','Lasts 5 → 8 seconds']],[['Hotter','Damage +40%'],['Life Fire','Heals you while it burns']]],
  cleave:[[['Full Circle','Hits all around you'],['Long Reach','Range +40%']],[['Third Strike','Every 3rd swing hits twice as hard'],['Drain','Heals 2× as much']]],
  leap:[[['Long Leap','Range +50%, ready 25% sooner'],['Big Landing','Area +35%']],[['Dark Landing','Opens a small Black Hole'],['Tough Landing','Take 30% less damage for 3 s']]],
  harrow:[[['Fan','Lines 1 → 3, 55% damage each'],['Long Line','Range +60%']],[['Again','Spikes come up 1 → 2 times'],['Hold','Holds enemies in place']]],
  well:[[['Long Pull','Pulls longer, from further away'],['Twin Holes','Black Holes 1 → 2']],[['Double Blast','Explosions 1 → 2'],['Weaken','Enemies take 30% more damage']]],
  slam:[[['Big Slam','Area +35%'],['Crack','Spikes burst out in front']],[['Third Slam','Every 3rd slam hits twice as hard'],['Stunning','Sometimes stuns enemies']]],
  guard:[[['Thick Shield','Soaks up 60% more'],['Long Shield','Lasts 6 → 10 seconds']],[['Explode','Explodes when it ends'],['Drain','Heals you for every enemy close by']]],
  grip:[[['Long Arms','Range +35%'],['Quick Hands','Ready 35% sooner']],[['Weaken','Enemies take 30% more damage'],['Drain','Heals you for every enemy']]],
  quake:[[['Aftershocks','Shockwaves 3 → 5'],['Wide Quake','Area +25%']],[['Stunning','Stuns enemies'],['Heavy Quake','Damage +40%']]],
  vblades:[[['More Blades','Blades 3 → 5'],['Return','Blades fly back to you']],[['Seeking','Blades fly to enemies'],['Pierce','Pierces 2 → 7 enemies']]],
  lance:[[['Triple Beam','Beams 1 → 3, 55% damage each'],['Wide Beam','Width ×2']],[['Both Ways','Also fires behind you'],['Finisher','Kills anything below 15% Life']]],
  swarm:[[['More Blades','Blades 8 → 12'],['Long Hunt','Lasts 3 → 5 seconds']],[['Drain','Every hit heals you'],['Sharp Blades','Damage +40%']]],
  fangs:[[['Four Fangs','Stabs 2 → 4, 60% damage each'],['Long Fangs','Range +40%']],[['Deep Venom','Poison from it hurts 60% more'],['Drain','Heals 2× as much']]],
  knives:[[['More Knives','Knives 16 → 24'],['Return','Knives fly back to you']],[['Pierce','Pierces 1 → 5 enemies'],['Double Throw','Throws a second, smaller ring']]],
  gas:[[['Drifting Cloud','Follows your cursor'],['Big Cloud','Area +40%']],[['Long Cloud','Lasts 5 → 8 seconds'],['Choking','Enemies inside take 30% more damage']]],
  vburst:[[['Big Burst','Burst size +40%'],['Stay Poisoned','Enemies keep their poison']],[['Fuel','Every burst gives 3 mana'],['Heavy Burst','Pops 20% more of the poison']]],
  sslash:[[['Full Circle','Hits all around you'],['Long Reach','Range +40%']],[['Two Shadows','Shadows 1 → 2'],['Drain','Heals 2× as much']]],
  clones:[[['More Clones','Clones 4 → 6'],['Long Fight','Slashes 3 → 5 times']],[['Last Breath','Clones explode when they vanish'],['Drain','Clones heal you when they hit']]],
  smoke:[[['Big Smoke','Area +40%'],['Long Smoke','Lasts 5 → 8 seconds']],[['Ambush','2 clones step out of the smoke'],['Blind','Enemies in the smoke get stunned']]],
  myriad:[[['More Shadows','Clones 24 → 36'],['Wide','Area +40%']],[['Follow','Follows your cursor'],['Heavy Cuts','Damage +40%']]],
  tknife:[[['More Knives','Knives 3 → 5'],['Return','Knives fly back to you']],[['Bounce','Knives jump on to 2 more enemies'],['Pierce','Pierces 1 → 5 enemies']]],
  flash:[[['Wide Cut','Area +40%'],['Double Cut','Cuts twice, 65% damage each']],[['Drain','Cuts and kills give twice as much Life'],['Killer Step','A kill makes your next Flash Strike free']]],
  srush:[[['Long Rush','Range +50%'],['Quick Rush','Ready 40% sooner']],[['And Back','Your shadow runs the same line again'],['Bleed','Enemies you cut take 30% more damage']]],
  frenzy:[[['Longer Frenzy','Cuts 14 → 22'],['Wide Cuts','Area +40%']],[['Finisher','Ends in an explosion'],['Drain','Every cut gives Life and mana']]],
};
const RANKMAX=20,rankCost=n=>Math.round(12+7*n+.6*n*n); // Glimmer for the next rank, each worth 8% increased damage
const SKILL_SLOTS=[{id:'l'},{id:'r'},{id:'e'},{id:'f'}];

// ============================================================ sigils
const SIGILS=[
  {id:'swarm',name:'Swarming',d:'Packs are 50% larger',b:'25% increased Quantity',cost:1,size:1.5,quant:25},
  {id:'hard',name:'Hardened',d:'Monsters have 70% more Life',b:'20% increased Quantity, 20% increased Rarity',cost:1,hp:1.7,quant:20,rar:20},
  {id:'vicious',name:'Vicious',d:'Monsters deal 50% more damage',b:'35% increased Rarity',cost:1,dmg:1.5,rar:35},
  {id:'haste',name:'Frenzied',d:'Monsters move 30% faster',b:'20% increased Quantity',cost:1,spd:1.3,quant:20},
  {id:'elite',name:'Elite Hosts',d:'Twice as many rare leaders',b:'30% increased Rarity',cost:2,elite:2,rar:30},
  {id:'fracture',name:'Fractured',d:'Two more Fissures tear open',b:'Fissures give twice the reward',cost:2,fiss:2},
  {id:'deep',name:'Deep Void',d:'Monsters have 40% more Life and damage',b:'Drops are +4 item level',cost:3,hp:1.4,dmg:1.4,ilvl:4},
  {id:'fortune',name:'Star-Crossed',d:'Monsters have twice the Life',b:'Legendaries ×2, Starforged ×3',cost:5,hp:2,relic:2,star:3},
];
const SHRINES={haste:{n:'Shrine of Haste',d:'40% increased move, attack and cast speed',c:0x7dffb0},wrath:{n:'Shrine of Wrath',d:'60% more damage',c:0xff5a4a},flow:{n:'Shrine of Flow',d:'Spells are free',c:0x6ab8ff},greed:{n:'Shrine of Greed',d:'Twice the drops',c:0xffd84a}};
