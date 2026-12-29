// ============================================================ the Chain Master, a fourth way to play a Warrior: both weapons hang on long chains. They lash, hook, bind and spin, and what they hit stays chained
Object.assign(SKILLS,{
  clash:  {n:'Chain Lash', el:'steel',tags:['mel'],      mana:0, cd:.5, dmg:50, x:.2,d:'Your weapon flies out on its chain in a wide arc. The far end hits 50% harder.'},
  hookc:  {n:'Hook',       el:'steel',tags:['mel','pro'],mana:10,cd:1.5,dmg:76, d:'Throws a chain. Everything it catches is dragged to you. A leader or Guardian drags you to them.'},
  shackle:{n:'Shackles',   el:'steel',tags:['aoe'],      mana:14,cd:4,  dmg:70, d:'Chains 8 enemies together for 6 seconds. They cannot spread out, and when one is hit, the others take 35% of it.'},
  cstorm: {n:'Iron Storm', el:'steel',tags:['mel','aoe'],mana:18,cd:9,  dmg:62, d:'Both weapons spin around you on long chains for 4 seconds, while you walk and fight on. Then they slam down.'},
  cball:  {n:'Iron Ball',  el:'steel',tags:['mel','aoe'],mana:0, cd:.3, dmg:300,x:.2,wind:.6,one:1,d:'Swings a huge ball down on your cursor. Then you drag it behind you for 4 seconds, over everything in its way.'},
});
Object.assign(MODS,{
  clash:  [[['Long Chain','Reaches 25% further'],['Crossed Chains','Every 3rd lash swings both chains all around you']],[['Barbs','What it hits bleeds 2× as much'],STRONGL]],
  hookc:  [[['Three Hooks','Hooks 1 → 3, 60% damage each'],['Long Chain','Reaches 40% further']],[['Slam Down','What arrives is stunned'],STRONGL]],
  shackle:[[['Chain Gang','Binds 8 → 12 enemies'],['Strong Locks','Lasts 6 → 10 seconds']],[['Shared Pain','They take 55%, not 35%'],['Heavy Irons','Chained enemies are slow']]],
  cstorm: [[['Long Storm','Spins 4 → 6 seconds'],['Wide Storm','Area +40%']],[['Drag','Pulls enemies in while it spins'],STRONGL]],
  cball:  [[['Long Drag','You drag it 4 → 8 seconds'],['Bigger Ball','Area +40%']],HARD_()],
});
const CHAINK=['clash','hookc','shackle','cstorm','cball'];CLASSES.war.skills.splice(14,0,...CHAINK);for(const k of CHAINK){SKILLS[k].cls='war';NEEDS[k]='dual';}
Object.assign(TUNE,{clash:2.1,hookc:1.7,shackle:1.6,cstorm:1.25,cball:.9});
BUILDS.chains={id:'chains',cls:'war',n:'Chain Axes',el:'steel',role:'Nothing gets away: two weapons on long chains',play:'Hook the pack together, shackle it, and hit one to hurt them all. Fight from the end of your chains.',k:['clash','hookc','shackle','cstorm'],want:['mel','area','pdmg','prk','aoe','life','flat'],up:['area','pdmg','life'],down:['crit','mana'],
  fit:{clash:[1,2],hookc:[1,1],shackle:[1,1],cstorm:[1,2]},pow:['Undertow','Enemies that Hook drags to you take 30% more damage for 3 seconds','undertow'],
  t:[[['Heavy Links','More damage and size',null,{pdmg:20,area:10}],['Quick Hands','Faster skills',null,{cast:14}]],[LIVE.iron,LIVE.blood],LOOTING,[['Longer Chains','All your chains reach 20% further','longch'],['Prison Break','A shackled enemy that dies hurts the others for 20% of its Life','pbreak']],[['Iron Weather','Iron Storm spins 2 seconds longer','ironw'],['Rolling Thunder','Kills make Iron Storm ready sooner','rollt']]]};
FIT.chains={n:'Area and Physical Damage',best:{area:1.5,pdmg:1.4},low:['crit','cmul','mana']};
{const b=BUILDS.chains,f=FIT.chains;b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k))];}
BTYPE.chains='dual';
VARS.chains={p:'Nothing but chains',at:2,v:[['hex','Warden','Cursed enemies on your chains hit much weaker'],['trap','Trapper','Drag them over your traps']]};
const CHAINREL=[
  {name:'The Deep Warden',slot:'weapon',base:'Raider Axe',cls:'war',b:'chains',aff:[['pdmg',38],['area',14]],special:'dwarden',desc:'Chain Lash swings a second time with your other hand'},
  {name:'Face of the Jailer',slot:'helm',base:'Iron Visage',cls:'war',b:'chains',aff:[['area',12],['life',50]],special:'jailer',desc:'Shackles binds 4 more enemies and lasts 3 seconds longer'},
  {name:'Mail of a Thousand Links',slot:'armor',base:'Warden Plate',cls:'war',b:'chains',aff:[['life',70],['pdmg',30]],special:'thlinks',desc:'You take 20% less damage while Iron Storm spins'},
  {name:'Fisher of Men',slot:'gloves',base:'Studded Grips',cls:'war',b:'chains',aff:[['pdmg',32],['area',12]],special:'fisher',desc:'Hook throws 2 more hooks'},
];
for(const r of CHAINREL){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){if(id==='cmul'||id==='crit')continue;const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
// the one for heroes who stay close to death on purpose
const LOWREL2=[{name:'Shroud of the Last Breath',slot:'armor',base:'Wayfarer Robe',late:1,aff:[['es',90],['dmg',55],['ares',10]],special:'lowrobe',desc:'Your Life never rises above 35%, and 60% of what is missing becomes Energy Shield. You always count as being below half Life, and you deal 40% more damage'}];
RELICS.push(...CHAINREL,...LOWREL2);HOME['Shroud of the Last Breath']='archon';['colossus','warlord','sovereign','maw'].forEach((g,i)=>{HOME[CHAINREL[i].name]=g;});
SETS.chains={id:'chains',n:'The Drowned Prison',p:['dwarden','jailer','thlinks','fisher'],s2:{area:20},s3:{pdmg:50,lifeP:12},t4:'Two chains whip out at enemies near you every second'};for(const p of SETS.chains.p)SETBY[p]=SETS.chains;
