// ============================================================ the Toxic Archer: Spore Rain for the pack, Venom Arrow for whoever is still standing
Object.assign(SKILLS,{
  viper:{n:'Venom Arrow',el:'poison',tags:['pro'],mana:0,cd:.36,dmg:47,x:.3,d:'One arrow full of poison. Every dose already in the enemy makes it 8% stronger, so it is made for bosses.'},
  pblades:{n:'Poison Blades',el:'poison',tags:['mel','aoe'],mana:9,cd:.5,dmg:80,get d(){return `Every cast adds 2 blades that circle you for ${PBT} seconds, up to ${pblMax()}. They poison all they touch, and more blades poison harder.`;}},
  pods: {n:'Spore Rain',get d(){return `${podN()} arrows fall around your cursor. Each one leaves a spore that poisons and then bursts. More with + Projectiles.`;},el:'poison',tags:['pro','aoe'],mana:11,cd:.62,dmg:56,px:1,x:.12},
});
Object.assign(MODS,{
  pblades:[[['More Blades','Blades 10 → 14'],['Wide Circle','Area +35%']],[['Strong Venom','Poisons 50% stronger'],['Blade Dance','+1.5% chance to dodge a hit for every blade']]],
  viper:[[['Twin Fangs','Arrows 1 → 2, 65% damage each'],['Deep Bite','Poisons 60% stronger']],[['Hunting','Arrows fly to enemies'],['Big Game','40% more damage to leaders and Guardians']]],
  pods: [[['More Spores','3 more arrows'],['Wide Spores','Area +35%']],[['Sticky','Spores hold enemies in place for a moment'],['Strong Spores','Damage +35%']]],
});
CLASSES.rogue.skills.push('viper','pods');CLASSES.rogue.skills.splice(4,0,'pblades');SKILLS.pblades.cls='rogue';NEEDS.pblades='dagger';
const PBT=6,pblMax=()=>up('pblades',0)===1?14:10;
for(const k of ['viper','pods']){SKILLS[k].cls='rogue';NEEDS[k]='bow';}BTYPE.toxic='bow';
const podN=()=>Math.min(18,5+(up('pods',0)===1?3:0)+(ST&&ST.xproj||0)+(ST&&ST.sp.txhood?4:0));
BUILDS.toxic={id:'toxic',cls:'rogue',n:'Toxic Archer',el:'poison',role:'Spore Rain for the pack, Venom Arrow for the boss',play:'Right click Spore Rain on every pack and keep walking. Against a leader or a boss, hold left click: every arrow makes the next one hit harder.',k:['viper','pods','earrow','vburst'],want:['tdmg','trk','pro','cast','area','life'],up:['cast','tdmg'],down:['crit','cmul'],
  fit:{viper:[2,2],pods:[1,2],earrow:[2,1],vburst:[1,1]},pow:['Deep Rot','Poison hurts 50% more','strongv'],
  t:[[['Steady Hands','Your arrows go through 1 more enemy','steady'],['Quick Draw','Shoot faster',null,{cast:14}]],[LIVE.breath,LIVE.iron],LOOTING,[['Weakness','Poisoned enemies take 25% more damage','weakp'],['Eagle Eye','20% more damage to enemies far away','eagle']],[['Epidemic','Venom Burst is ready at once if it kills 4','epidemic'],['Plague','Poison jumps to 3 more enemies when a poisoned one dies','plague']]]};
FIT.toxic={n:'Poison, and damage over time',best:{dot:2,tdmg:1.4},low:['crit','cmul','mel','cln']};
{const b=BUILDS.toxic,f=FIT.toxic;b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k))];}
VARS.toxic={p:'Nothing but poison and arrows',at:3,v:[['trap','Bog Trapper','Poison traps hold the ground while your arrows rot them'],['prey','Viper Hunter','Mark a leader, and every arrow finds the weak spot']]};
const TOXREL=[
  {name:"Widow's Reach",slot:'weapon',base:'Star Bow',aff:[['tdmg',40],['dot',35],['xproj',2]],special:'txbow',desc:'Venom Arrow shoots a second arrow that hunts another enemy'},
  {name:'Toadstool Hood',slot:'helm',base:'Threadbare Hood',aff:[['tdmg',30],['life',45]],special:'txhood',desc:'Spore Rain drops 4 more arrows'},
  {name:'Gutstring Gloves',slot:'gloves',base:'Linen Wraps',aff:[['dot',30],['cast',12]],special:'txglove',desc:'Your arrows poison 50% stronger'},
  {name:'Bogwalker Coat',slot:'armor',base:'Wayfarer Robe',aff:[['dot',30],['life',60]],special:'txcoat',desc:'Every poisoned enemy that dies heals 2% of your Life and gives 2 mana'},
];
for(const r of TOXREL){r.late=1;r.cls='rogue';r.b='toxic';r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap||id==='xproj'?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){if(FIT.toxic.low.includes(id))continue;const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...TOXREL);['weaver','matriarch','colossus','packmother'].forEach((g,i)=>{HOME[TOXREL[i].name]=g;});
SETS.toxic={id:'toxic',n:'The Marsh Hunt',p:['txbow','txhood','txglove','txcoat'],s2:{dot:60},s3:{tdmg:60,lifeP:12},t4:'Venom Arrow always hits as if the enemy were full of poison'};for(const p of SETS.toxic.p)SETBY[p]=SETS.toxic;

BUILDS.venom.alt=['Another way, the Blade Dancer','Daggers, Poison Blades on right click and as much Evasion as you can find. Take the path of the Plaguebearer: you dodge more while poisoned enemies are near, and every dodge poisons them again. Run through the pack, then pop it with Venom Burst.'];
