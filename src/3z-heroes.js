// ============================================================ the heroes as they are now. The Stormcaller and the Ember Witch became one Wizard with all their spells, and the bow got a hero of its own
Object.assign(CLASSES.storm,{n:'Wizard',els:['bolt','frost','fire'],role:'Lightning, ice and fire from far away',dash:['Blink','Leaves lightning behind, or fire when your left click is a fire skill'],stTxt:'More mana'});
CLASSES.storm.skills=[...new Set([...CLASSES.storm.skills,...CLASSES.ember.skills])];
for(const k of CLASSES.ember.skills)if(!VSK.includes(k))SKILLS[k].cls='storm';
for(const id of ['burn','sky','dance'])BUILDS[id].cls='storm';
Object.assign(WEAP.storm,WEAP.ember);BTYPE.burn=BTYPE.sky='staff';delete WEAP.ember;delete CLASSES.ember;
for(const r of RELICS)if(r.cls==='ember')r.cls='storm';for(const k in AURAS)if(AURAS[k].cls==='ember')AURAS[k].cls='storm';FITBY.dot.push('storm','hunt');
// ---- the Archer: plain arrows that a shard turns into anything
const BOWSK=['arrow','sarrow','earrow','multi','arain','viper','pods'];
CLASSES.hunt={n:'Archer',c:'#a9cf6a',rgb:0xa9cf6a,el:'steel',els:['steel','poison'],role:'Plain arrows that shards turn into fire, ice, lightning or venom',
  skills:[...BOWSK,'vburst','gas','smoke','mark',...VSK],start:{l:'arrow',r:'sarrow',e:null},big:'arain',
  pas:['Steady Aim','15% more damage to enemies far away'],dash:['Tumble','Shoots five arrows where you came from'],
  st:{crit:4,move:6,pro:10,life:15},stTxt:'More projectile damage',weapons:BOWS,
  kit:[['weapon','Hunting Bow','Old Hunting Bow',[['dmg',10],['crit',2]]],['boots','Soft Wraps','Quiet Wraps',[['move',4],['life',10]]]]};
CLASSES.rogue.skills=CLASSES.rogue.skills.filter(k=>!BOWSK.includes(k));for(const k of BOWSK)SKILLS[k].cls='hunt';
for(const id of ['archer','toxic'])BUILDS[id].cls='hunt';
WEAP.hunt={bow:BOWS};delete WEAP.rogue.bow;
for(const r of [...ARCHREL,...BOWREL,...TOXREL])r.cls='hunt';
const HUNTAURA=['toxic','cut'];
Object.assign(HEROES.find(h=>h.id==='storm'),{n:'Wizard'});HEROES.splice(HEROES.findIndex(h=>h.id==='ember'),1);HEROES.splice(HEROES.findIndex(h=>h.id==='rogue')+1,0,{id:'hunt',n:'Archer',c:CLASSES.hunt.c});
// ---- a Priest that casts by herself
BUILDS.choir=Object.assign(Object.create(BUILDS.spirit),{id:'choir',n:'Aura Priest',role:'Her skills cast themselves. You walk, and choose her auras',play:'Just walk through the pack. Everything on your buttons goes off by itself, and your auras hold back half as much mana, so switch on several.',k:['sbolt','halo','hnova','guardian'],auto:1});
Object.defineProperty(SETS,'choir',{get:()=>SETS.spirit});FIT.choir=FIT.spirit;
const selfCast=()=>prog.look==='sun'&&!!prog.auto,halfAuras=()=>hasTal('aura.K')||selfCast();
const BODIES=['storm','ember','void','rogue','sun','war'];
// ---- which body a hero has. The Wizard keeps the choice between the two they came from
const bodyOf=(look=prog.look,skin=prog.skin)=>look==='storm'&&skin==='ember'?'ember':look==='hunt'?'rogue':look;
const isHunt=()=>prog.look==='hunt',fireDash=()=>prog.look==='storm'&&!!prog.skills.l&&!SKILLS[prog.skills.l].aura&&skEl(prog.skills.l)==='fire';
// saves from before: the old name of the hero becomes the new one
function oldHero(p){if(!p)return p;if(p.look==='ember'){p.look='storm';p.skin='ember';p.mig='ember';}else if(p.look==='rogue'&&['archer','toxic'].includes(p.build)){p.look='hunt';p.mig='hunt';}return p;}
// ---- the third choice of every skill is only known once all skills are
for(const k in POW3)if(MODS[k]&&MODS[k].length===2)MODS[k].push(POW3[k].map(o=>[o[0],statLine(o)]));
