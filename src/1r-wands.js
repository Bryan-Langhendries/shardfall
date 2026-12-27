// ============================================================ wands: the one-handed sister of the staff. The other hand stays free for a second wand or a small shield, so their stats count once and not twice
const WANDS=['Hazel Wand','Crystal Wand','Star Wand'],WANDLV=[1,12,28],WANDERS=['storm','sun','necro'];
Object.assign(IMPL,{'Hazel Wand':['dmg',6,14],'Crystal Wand':['crit',2,4],'Star Wand':['cast',5,9]});
for(const c of WANDERS)WEAP[c].wand1=WANDS;for(const w of WANDS)KINDOF[w]='wand1';ONEH.add('wand1');
WNAME.wand='Staff';WNAME.wand1='Wand';WANT1.wand1='a wand';
// two staffs used to be called wands
const OLDBASE={'Ashwood Wand':'Ashwood Staff','Bone Wand':'Bone Staff'};
function renameBase(it){const n=OLDBASE[it.base];if(!n)return;it.name=it.name.replace(it.base,n);it.base=n;}

// ============================================================ legendaries for the way up. Simple powers that help while you level. They stop dropping where the great ones begin
const LOWTOP=50;
const LOWREL=[
  {name:'The First Lesson',slot:'weapon',base:'Runed Rod',lv:1,rc:'#ffd98a',aff:[['dmg',18],['life',15]],special:'lvrank',desc:'All your skills count as 2 levels higher'},
  {name:'Splinterwood',slot:'weapon',base:'Hazel Wand',lv:4,rc:'#a6e07a',for:WANDERS,kind:'wand1',aff:[['cast',10],['dmg',14]],special:'lvthrift',desc:'Your skills cost 30% less Mana'},
  {name:'Old Faithful',slot:'weapon',base:'Gloam Scepter',lv:10,rc:'#ff9a5a',aff:[['dmg',22],['crit',4]],special:'lvopen',desc:'The first hit on an enemy deals 50% more damage'},
  {name:"Pilgrim's Hood",slot:'helm',base:'Threadbare Hood',lv:1,rc:'#e8d8a0',aff:[['life',18],['mreg',15]],special:'lvlearn',desc:'You gain 20% more experience'},
  {name:'The Dented Crown',slot:'helm',base:'Iron Visage',lv:12,rc:'#ff6a5a',aff:[['life',30],['dmg',10]],special:'lvstand',desc:'You take 25% less damage while below half your Life'},
  {name:"Shepherd's Coat",slot:'armor',base:'Wayfarer Robe',lv:2,rc:'#9ad0a0',aff:[['life',32],['dr',3]],special:'lvflask',desc:'Your flask holds 2 more charges'},
  {name:'Frostbitten Mail',slot:'armor',base:'Scaled Vest',lv:14,rc:'#8fdcff',aff:[['life',36],['dmg',10]],special:'lvchill',desc:'Whenever something hits you, everything around you is chilled'},
  {name:'Nimble Fingers',slot:'gloves',base:'Linen Wraps',lv:3,rc:'#7fe0c0',aff:[['cast',9],['life',12]],special:'lvdrink',desc:'Every kill gives back 4 Mana'},
  {name:'The Long Road',slot:'boots',base:'Soft Wraps',lv:1,rc:'#d8a870',aff:[['move',14],['life',12]],special:'lvdash',desc:'Your dash is ready 30% sooner'},
  {name:'Lucky Penny',slot:'ring',base:'Copper Band',lv:2,rc:'#ffc040',aff:[['rar',14],['dmg',8]],special:'lvpenny',desc:'Every pile of Glimmer holds 2 more'},
  {name:'The Cracked Signet',slot:'ring',base:'Opal Ring',lv:9,rc:'#ff5a7a',aff:[['dmg',14],['crit',3]],special:'lvrage',desc:'You deal 30% more damage while below half your Life'},
  {name:"Magpie's Eye",slot:'amulet',base:'Moon Pendant',lv:5,rc:'#8aa8ff',aff:[['rar',18],['quant',6]],special:'lvchest',desc:'Chests hold 2 more finds'},
  {name:'The Acorn Charm',slot:'amulet',base:'Bone Charm',lv:11,rc:'#a8d060',aff:[['life',26],['mana',10]],special:'lvregen',desc:'You heal 1% of your Life every second'},
];
for(const r of LOWREL){r.low=1;r.late=1;}RELICS.push(...LOWREL);
// from which level on a legendary can fall: the great ones wait until you are far into the acts, weapons and set pieces longest
const relFrom=r=>r.low?r.lv:r.apex?0:r.slot==='weapon'?50:r.cls||SETBY[r.special]?45:35,relFits=(r,L)=>L>=relFrom(r)&&(!r.low||L<LOWTOP),STARFROM=45;
NEWPICS.push(...WANDS,...LOWREL.map(r=>r.name));
