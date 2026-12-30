// ============================================================ variants: every build is a main build, and from level 10 you can bend it. Pure stays with one element, a variant trades one skill for another way to fight
// weapons come in kinds. Spells work with everything, but a skill that swings, shoots or stabs needs the right thing in your hand
const WEAP={storm:{wand:CLASSES.storm.weapons},ember:{staff:CLASSES.ember.weapons,sabre:['Bent Sabre','Cinder Sabre','Sunfire Sabre']},void:{sword:CLASSES.void.weapons,hammer:['Wooden Maul','Iron Warhammer','Gravestone Maul']},rogue:{dagger:CLASSES.rogue.weapons,bow:BOWS},sun:{staff:CLASSES.sun.weapons}};
const WNAME={wand:'Wand',staff:'Staff',sabre:'Sabre',sword:'Sword',hammer:'Hammer',dagger:'Dagger or blade',bow:'Bow',any:'Fits every skill'},WANT1={sabre:'a sabre',sword:'a sword',hammer:'a hammer',dagger:'daggers',bow:'a bow'};
Object.assign(IMPL,{'Bent Sabre':['dmg',4,10],'Cinder Sabre':['life',10,20],'Sunfire Sabre':['crit',2,4],'Wooden Maul':['dmg',4,10],'Iron Warhammer':['life',10,20],'Gravestone Maul':['area',5,10]});
const WEAPONS2=[...WEAP.void.hammer,...WEAP.ember.sabre];
// blades with the shapes of the great ones, for a Rogue who has not found a legendary yet: [name, shape, from which item level]
const BLADES2=[['Phantom Dagger',1,8],['Moon Katana',5,14],['War Glaive',7,22],['Storm Sword',6,30]],BSHAPE=Object.fromEntries(BLADES2);
Object.assign(IMPL,{'Phantom Dagger':['cast',4,8],'Moon Katana':['cmul',15,30],'War Glaive':['area',6,12],'Storm Sword':['dmg',8,16]});
WEAP.rogue.dagger=[...WEAP.rogue.dagger,...BLADES2.map(b=>b[0])];
const NEEDS={slash:'sabre',cleave:'sword',execute:'sword',slam:'hammer',quake:'hammer',sslash:'dagger',flash:'dagger',frenzy:'dagger',assn:'dagger',dcut:'dagger',arrow:'bow',earrow:'bow',sarrow:'bow',multi:'bow',arain:'bow'};
const BTYPE={archer:'bow',warden:'hammer',dance:'sabre'},typeOfB=b=>BTYPE[b.id]||Object.keys(WEAP[b.cls])[0];
const KINDOF={};for(const c in WEAP)for(const t in WEAP[c])for(const w of WEAP[c][t])KINDOF[w]=t;
// legendary weapons made for one hero have the kind of the build they belong to. The ones every hero can find, and the Starforged one, fit every skill
const kindOf=it=>{if(!it||it.slot!=='weapon')return '';if(it.rarity==='star')return 'any';if(it.rarity==='relic'){const r=RELICS.find(r=>r.name===it.name);if(r&&r.kind)return r.kind;return !r||!r.cls?'any':r.b&&BTYPE[r.b]||KINDOF[r.base]||'any';}return KINDOF[it.base]||'any';};
const canUse=(id,w=inv.equip.weapon)=>{const n=NEEDS[id];if(!n||id===prog.borrow)return true;const k=kindOf(w);return k===n||k==='any';};
// what a weapon would leave you unable to use, out of the skills on your buttons
const lostWith=w=>[...new Set(Object.values(prog.skills).filter(k=>k&&!canUse(k,w)).map(k=>NEEDS[k]))];
const heldKind=()=>{const k=kindOf(inv.equip.weapon);return !k||k==='any'?typeOfB(BU()):k;};

// ---- the skills of the variants. They take the element of the build they are used in
const VEL=()=>BU().el;
// traps, curses and servants start with the element of your build, and you can pick any other one on their card
const VSEL=['fire','frost','bolt','poison','steel'],velOf=id=>{const e=prog.vel&&prog.vel[id==='setoff'?'trap':id];return VSEL.includes(e)?e:VEL();},VNAME=id=>EL[pEl(velOf(id))].n;
Object.assign(SKILLS,{
  hex:   {get n(){return VNAME('hex')+' Curse';},get el(){return velOf('hex');},tags:['aoe'],mana:15,cd:4,dmg:30,d:'Curses everything around your cursor for 8 seconds. Cursed enemies take 25% more damage and hit 25% weaker.'},
  trap:  {get n(){return VNAME('trap')+' Trap';},get el(){return velOf('trap');},tags:['aoe'],mana:9,cd:.9,dmg:118,get d(){return 'Throws a trap that goes off when an enemy comes close. '+({poison:'Leaves a poison cloud.',fire:'Leaves the ground burning.',frost:'Freezes what it catches.',bolt:'Lightning jumps to 4 enemies.'}[skEl('trap')]||'Throws out 6 blades.')+(trapWait()?' It waits until you use Set Off.':'')+' Up to '+trapMax()+' at once.';}},
  setoff:{n:'Set Off',get el(){return velOf('setoff');},tags:['aoe'],mana:0,cd:.6,dmg:0,d:'All your traps go off, one right after the other. Each one hits 10% harder than the one before, up to twice as hard. With this skill on a button, traps no longer go off by themselves, and you throw them more than twice as fast for half the mana.'},
  serve: {get n(){return VNAME('serve')+' Servants';},get el(){return velOf('serve');},tags:[],mana:18,cd:9,dmg:52,d:'Calls 3 servants that fight for you for 12 seconds.'},
  bburst:{n:'Blood Burst',get el(){return velOf('bburst');},tags:['aoe'],mana:0,cd:2.4,dmg:205,big:1,d:'Pays 10% of your Life for a huge burst around you. Every enemy it hits gives some back.'},
  prey:  {n:"Hunter's Mark",get el(){return velOf('prey');},tags:[],mana:12,cd:5,dmg:70,d:'Marks the strongest enemy near your cursor for 10 seconds. Everything you do to it is a critical hit.'},
});
Object.assign(MODS,{
  hex:   [[['Wide Curse','Area +40%'],['Long Curse','Lasts 8 → 14 seconds']],[['Deep Curse','They take 40% more damage, not 25%'],['Heavy Limbs','Cursed enemies are slow']]],
  trap:  [[['Three Traps','Throws 3 at once, 50% damage each'],['Big Trap','Area +40%']],[['Twice','Every trap goes off a second time'],['Strong Trap','Damage +35%'],['More Traps','You can have 4 more traps out']]],
  setoff:[[['Wide Blast','Area +25%'],['Hard Blast','Damage +30%']],[['Reload','Every trap that goes off gives back 3 mana'],['Shrapnel','Every trap also throws 6 blades']]],
  serve: [[['Two More','Servants 3 → 5'],['Long Service','They stay 12 → 20 seconds']],[['Last Gift','They explode when they leave'],['Strong Servants','Damage +35%']]],
  bburst:[[['Wide Burst','Area +40%'],['Second Burst','Bursts again at half strength']],[['Thirst','Gives back 2× as much Life'],['Strong Burst','Damage +35%']]],
  prey:  [[['Two Marks','Marks 2 enemies'],['Long Hunt','Lasts 10 → 20 seconds']],[['Open Wound','Marked enemies take 20% more damage'],['Trophy','Killing one gives you speed for 5 seconds']]],
});
const VSK=['hex','trap','setoff','serve','bburst','prey'];
for(const c in CLASSES)CLASSES[c].skills.push(...VSK);for(const k of VSK)Object.defineProperty(SKILLS[k],'cls',{get:()=>prog.look,enumerable:true});
// what comes with each kind, on top of its skill
const VKIND={
  pure:  {n:'Pure',t:'12% more damage, and your R skill is ready 25% sooner'},
  hex:   {n:'Curse',t:'When a cursed enemy dies, the curse jumps to 2 others'},
  trap:  {n:'Trap',t:'What a trap hits takes 25% more damage for 4 seconds'},
  serve: {n:'Summon',t:'One servant always fights at your side'},
  bburst:{n:'Blood',t:'The less Life you have, the harder you hit, up to 40%'},
  prey:  {n:'Hunt',t:'20% more damage to leaders and Guardians'},
};
// at: which of the four skills makes room. v: [kind, name, what it plays like]
const VARS={
  thunder:{p:'Nothing but lightning',            at:2,v:[['serve','Storm Caller','Servants of lightning hold them while you strike'],['prey','Storm Hunter','Mark one, and lightning never misses it']]},
  frost:  {p:'Nothing but cold',                 at:2,v:[['trap','Ice Trapper','Lay traps, run, and let them freeze'],['hex','Winter Witch','Curse the pack, then shatter it']]},
  totem:  {p:'Nothing but totems',               at:2,v:[['hex','Curse Shaman','Curse them and let the totems finish it'],['trap','Trap Shaman','Totems in front, traps behind']]},
  burn:   {p:'Nothing but fire',                 at:1,v:[['hex','Curse Witch','Curse the pack, then set it on fire'],['serve','Fire Summoner','Burning servants spread your fire']]},
  sky:    {p:'Nothing but falling rock',         at:2,v:[['prey','Comet Hunter','Mark one, then drop a Meteor that always crits'],['trap','Fire Trapper','Traps hold them where the Meteor lands']]},
  dance:  {p:'Nothing but blades and fire',      at:2,v:[['bburst','Blood Dancer','Dance at the edge of death and burst'],['hex','Cursed Dancer','Curse them, then walk through']]},
  reaver: {p:'Nothing but the sword',            at:2,v:[['bburst','Blood Knight','Pay with Life, and take it back'],['prey','Headhunter','Mark the biggest one and take it down']]},
  warden: {p:'Nothing but shield and hammer',    at:2,v:[['hex','Curse Knight','Cursed enemies hit your shield much weaker'],['bburst','Blood Guard','Life is your weapon, and you have plenty']]},
  caller: {p:'Nothing but the void',             at:2,v:[['serve','Shadow Summoner','Dark servants hold them in the Black Hole'],['hex','Dark Priest','Pull them together, curse them all at once']]},
  venom:  {p:'Nothing but poison',               at:1,v:[['trap','Toxic Trapper','Traps full of poison, then let it all burst'],['hex','Plague Witch','A curse and a plague that both jump on']]},
  shade:  {p:'Nothing but clones',               at:3,v:[['trap','Shadow Trapper','Clones chase them into your traps'],['bburst','Blood Shade','Pay with Life between two clones']]},
  blinker:{p:'Nothing but speed',                at:3,v:[['prey','Assassin','Mark one, flash in, always crit'],['bburst','Blood Flash','Flash in, burst, flash out']]},
  archer: {p:'Nothing but arrows',               at:3,v:[['trap','Poison Trapper','Poison traps on the ground, and every arrow is poison too'],['prey','Sniper','Mark one from far away and never miss a weak spot']]},
  light:  {p:'Nothing but light',                at:2,v:[['hex','Inquisitor','Curse them, then burn them with light'],['serve','Angel Caller','Servants of light at your side']]},
  aegis:  {p:'Nothing but the shield',           at:1,v:[['trap','Light Trapper','Traps guard the ground around your shield'],['bburst','Martyr','Your Life for theirs, your shield for you']]},
  spirit: {p:'Nothing but spirits',              at:2,v:[['hex','Exorcist','Cursed enemies are easy work for spirits'],['prey','Spirit Hunter','Mark one, and all your spirits crit']]},
};
// two new legendary weapons for the new kinds
const VREL=[
  {name:'Gatebreaker',slot:'weapon',base:'Gravestone Maul',cls:'void',b:'warden',late:1,aff:[['vdmg',45],['life',60]],special:'gbreak',desc:'Every 3rd Dark Smash sends spikes out in 6 directions'},
  {name:'The Candle Thief',slot:'weapon',base:'Sunfire Sabre',cls:'ember',b:'dance',late:1,aff:[['mdmg',45],['mel',35]],special:'cthief',desc:'Every 3rd Flame Slash rolls out a wave of fire'},
];
for(const r of VREL){r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE.weapon){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...VREL);HOME['Gatebreaker']='colossus';HOME['The Candle Thief']='firebelly';SETS.warden.p.push('gbreak');SETS.dance.p.push('cthief');SETBY.gbreak=SETS.warden;SETBY.cthief=SETS.dance;
