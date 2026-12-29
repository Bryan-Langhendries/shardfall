// ============================================================ the Warrior: plain steel. Two weapons and fast, a shield and slow, or one huge axe and the whole ground shakes
EL.steel={n:'Physical',k:'pdmg',c:'#e27a5e',rgb:0xe8a58c};RKS.steel='prk';ELK.pdmg=ELK.prk='steel';
AFF.push({id:'pdmg',f:v=>`${v}% increased Physical Damage`,min:10,max:40,w:4},{id:'prk',f:v=>`+${v} to Physical Skills`,min:1,max:5,w:4});for(const k of ['pdmg','prk'])AFFBY[k]=AFF.find(a=>a.id===k);
FITBY.thorn.push('war');
Object.assign(SKILLS,{
  dstrike: {n:'Twin Strike',   el:'steel',tags:['mel'],      mana:0, cd:.34,dmg:27, x:.24,d:'Two quick cuts, one from each hand.'},
  wwind:   {n:'Whirlwind',     el:'steel',tags:['mel','aoe'],mana:4, cd:.3, dmg:36, d:'Hold it to spin through the pack.'},
  faxes:   {n:'Flying Axes',   el:'steel',tags:['mel','pro'],mana:11,cd:1.3,dmg:64, d:'2 axes cut through everything, then fly back to you.'},
  rampage: {n:'Rampage',       el:'steel',tags:[],           mana:18,cd:14, dmg:0,  d:'8 seconds of faster attacks and 25% more damage. Every kill makes it last longer.'},
  sbash:   {n:'Shield Bash',   el:'steel',tags:['mel'],      mana:0, cd:.6, dmg:84, x:.18,d:'A slow, heavy blow with your shield. Sometimes stuns.'},
  sthrow:  {n:'Shield Throw',  el:'steel',tags:['mel','pro'],mana:12,cd:1.5,dmg:82, d:'Your shield flies from enemy to enemy, 6 in all, and comes back.'},
  swall:   {n:'Shield Wall',   el:'steel',tags:['aoe'],      mana:16,cd:10, dmg:150,d:'Pulls enemies to you and blocks damage for 5 seconds, then hits everything around you.'},
  fslam:   {n:'Titan Slam',    el:'steel',tags:['mel','aoe'],mana:22,cd:7,  dmg:165,d:'Your shield hits the ground and stuns. The more Life you have, the harder it hits.'},
  gcleave: {n:'Great Cleave',  el:'steel',tags:['mel'],      mana:0, cd:.68,dmg:88, x:.2, d:'A huge, slow swing. Every 3rd one slams the ground.'},
  eleap:   {n:'Earth Leap',    el:'steel',tags:['mel','aoe'],mana:13,cd:2.4,dmg:88, d:'Jump to your cursor and land with your whole weight.'},
  fissure: {n:'Fissure',       el:'steel',tags:['aoe'],      mana:17,cd:3.4,dmg:92, d:'Splits the ground in a line. A moment later it breaks open again.'},
  cata:    {n:'Cataclysm',     el:'steel',tags:['mel','aoe'],mana:26,cd:9,  dmg:96, d:'4 waves of breaking ground, each wider than the last.'},
  warcry:  {n:'War Cry',       el:'steel',tags:['aoe'],      mana:10,cd:8,  dmg:20, d:'Fills your Rage. Enemies around you take 20% more damage for 6 seconds.'},
  splitter:{n:'Skull Splitter',el:'steel',tags:['mel'],      mana:0, cd:.3, dmg:440,x:.2,wind:.65,d:'One chop from above that splits whoever stands in front of you. Every chop breaks their armour: they take 8% more Physical Damage, up to 6 times.'},
});
Object.assign(MODS,{
  dstrike: [[['Wide Cuts','Area +40%'],['Cross Cut','Every 3rd strike hits with both at once, 2× as hard']],[['Thirst','Hits heal you 2× as much'],STRONGL]],
  wwind:   [[['Wide Wheel','Area +40%'],['Fast Wheel','You spin 25% faster']],[['Pull','Drags enemies closer'],['Thirst','Every hit heals you a little']]],
  faxes:   [[['Four Axes','Axes 2 → 4, 60% damage each'],['Big Axes','Area +40%']],[['Deep Cuts','What they hit bleeds 2× as much'],STRONGL]],
  rampage: [[['Long Rampage','Lasts 8 → 12 seconds'],['Quick Rampage','Ready 35% sooner']],[['Bloodbath','Every hit heals you a little'],['Fury','40% more damage, not 25%']]],
  sbash:   [[['Wide Bash','Area +40%'],['Shock Wave','The blow rolls on through everything behind it']],[['Daze','Stuns 2× as often'],STRONGL]],
  sthrow:  [[['Far Bounce','Hits 6 → 10 enemies'],['Two Shields','Throws 2, 65% damage each']],[['Daze','Stuns what it hits'],STRONGL]],
  swall:   [[['Thick Wall','Blocks 60% more'],['Long Wall','Lasts 5 → 8 seconds']],[['Rally','Heals you while it is up'],['Break Out','The last hit is 2× as strong']]],
  fslam:   [[['Second Slam','Hits again at half strength'],['Wide Slam','Area +40%']],[['Catch Your Breath','Heals 15% of your Life'],STRONGL]],
  gcleave: [[['Full Circle','Hits all around you'],['Wide Swing','Area +40%']],[['Thirst','Hits heal you 2× as much'],STRONGL]],
  eleap:   [[['Far Leap','Jumps 50% further, ready 25% sooner'],['Big Landing','Area +40%']],[['Broken Ground','Cracks fly out in 5 directions'],STRONGL]],
  fissure: [[['Three Fissures','Lines 1 → 3, 55% damage each'],['Long Fissure','Reaches 50% further']],[['Break Again','The second break is as strong as the first'],['Stagger','Stuns what it hits']]],
  cata:    [[['More Waves','Waves 4 → 6'],['Wide Waves','Area +40%']],[['Daze','Stuns what it hits'],STRONGL]],
  warcry:  [[['Loud','Area +40%'],['Long','Lasts 6 → 10 seconds']],[['Terror','Enemies are slow'],['Second Wind','Heals 10% of your Life']]],
  splitter:[[['Wide Chop','Hits 60% wider'],['Broken Ground','Splits the ground behind them too']],HARD_()],
});
const WARK=['dstrike','wwind','faxes','rampage','sbash','sthrow','swall','fslam','gcleave','eleap','fissure','cata','warcry','splitter'];CLASSES.war.skills.unshift(...WARK);for(const k of WARK)SKILLS[k].cls='war';
Object.assign(BUILDS,{
  twin:{id:'twin',cls:'war',n:'Twin Blades',el:'steel',role:'A weapon in each hand, and never standing still',play:'Hold right click to spin through the pack. The more you hit, the faster you get.',k:['dstrike','wwind','faxes','rampage'],want:['mel','pdmg','prk','cast','flat','lok','life'],up:['cast','life','pdmg'],down:['area','mana'],
    fit:{dstrike:[2,2],wwind:[1,2],faxes:[1,1],rampage:[1,1]},pow:['Battle Fever','Rage also makes you up to 30% faster','fever'],
    t:[[['Open Veins','Bleeding hurts 60% more','openv'],['Quick Hands','Faster skills',null,{cast:14}]],[LIVE.blood,LIVE.stone],LOOTING,[['Steel Storm','Every turn of Whirlwind throws a blade at an enemy','wsteel'],['First Strike','50% more damage to healthy enemies','opener']],[['Never Tired','Kills make Rampage ready sooner','norest'],['Red Mist','Full Rage gives 30% more damage','redmist']]]},
  bulwark:{id:'bulwark',cls:'war',n:'Shield Warrior',el:'steel',role:'Slow, and almost impossible to kill',play:'Walk in, let them hit you, and answer with your shield. Shield Wall pulls them close.',k:['sbash','sthrow','swall','fslam'],want:['life','dr','thorn','pdmg','prk','lok'],up:['life','dr','pdmg'],down:['crit','cmul','cast'],
    fit:{sbash:[1,1],sthrow:[1,2],swall:[1,1],fslam:[2,1]},pow:['Iron Wall','You block every 4th hit and hit back all around you. Much more Life, but slow','iwall',{life:90,move:-10}],
    t:[[['Heavy Shield','Shield Bash is 30% wider and 20% stronger','hshield'],['Spikes','What hits you is hurt and bleeds','spiked']],[LIVE.iron,LIVE.stone],LOOTING,[['Ricochet','Shield Throw hits 4 more enemies','rico'],['Mass','More Life means more damage, up to 60%','mass']],[['Fortress','Stand still to take 30% less damage and deal 30% more','fortr'],['Last Stand','Much stronger below 35% Life','laststand']]]},
  quaker:{id:'quaker',cls:'war',n:'Earthshaker',el:'steel',role:'One huge axe, and the ground does the rest',play:'Leap into the pack with right click, split the ground with E, and swing.',k:['gcleave','eleap','fissure','cata'],want:['mel','area','aoe','pdmg','prk','life'],up:['area','life','pdmg'],down:['cast','crit'],
    fit:{gcleave:[1,2],eleap:[2,1],fissure:[1,1],cata:[1,2]},pow:['Aftershock','Every slam shakes the ground a second time at half strength','aftsh'],
    t:[[['Long Haft','Great Cleave reaches 30% further','bigsw'],['Heavy Head','More damage and size',null,{pdmg:25,area:10}]],[LIVE.iron,LIVE.blood],LOOTING,[['Burning Cracks','Slams leave cracks that keep hurting','cracked'],['Headsman','Enemies below 15% Life die at once','cull']],[['Restless Earth','Every 8th kill makes the ground break around you','equake'],['Giant','40% more damage, but 15% slower attacks','giant',{dmgP:40,cast:-15}]]]},
});
Object.assign(FIT,{
  twin:   {n:'Attack speed and flat attack',best:{cast:1.4,flat:1.6}, low:['area','cmul','aoe']},
  bulwark:{n:'Life and spikes',             best:{life:1.25,thorn:1.6},low:['crit','cmul','cast'],by:['life',100,9]},
  quaker: {n:'Melee damage and size',       best:{mel:1.6,area:1.5},   low:['crit','cast','flat']},
});
const WARB=['twin','bulwark','quaker'];for(const id of WARB){const b=BUILDS[id],f=FIT[id];b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k))];}
// ---- weapons. A shield always comes with something to hit with
WEAP.war={dual:['Hatchet','Soldier Blade','Raider Axe'],shield:['Round Shield','Knight Shield','Tower Shield'],great:['Timber Axe','Battle Axe','Giant Axe']};
Object.assign(WNAME,{dual:'Axe or Sword',shield:'Sword and Shield',great:'Great Axe'});Object.assign(WANT1,{dual:'a one-handed weapon',shield:'a shield',great:'a great axe'});
Object.assign(NEEDS,{dstrike:'dual',faxes:'dual',sbash:'shield',sthrow:'shield',swall:'shield',fslam:'shield',gcleave:'great',splitter:'great'});Object.assign(BTYPE,{twin:'dual',bulwark:'shield',quaker:'great'});
for(const t in WEAP.war)for(const w of WEAP.war[t])KINDOF[w]=t;
Object.assign(IMPL,{'Hatchet':['dmg',4,10],'Soldier Blade':['cast',4,8],'Raider Axe':['crit',2,4],'Round Shield':['life',12,22],'Knight Shield':['thorn',6,12],'Tower Shield':['life',18,32],'Timber Axe':['dmg',5,12],'Battle Axe':['area',6,12],'Giant Axe':['cmul',12,24]});
const WARWEAP=[...WEAP.war.dual,...WEAP.war.shield,...WEAP.war.great];
Object.assign(VARS,{
  twin:   {p:'Nothing but steel',             at:2,v:[['bburst','Blood Berserker','Pay with Life in the middle of the pack, and spin it back'],['prey','Slayer','Mark the biggest one. Every cut is a critical hit']]},
  bulwark:{p:'Nothing but the shield',        at:1,v:[['hex','Warlord','Cursed enemies hit your shield much weaker'],['trap','Siege Guard','Traps around you, and you in the middle']]},
  quaker: {p:'Nothing but the axe',           at:2,v:[['serve','Warchief','Your warriors hold them while you jump in'],['hex','Doom Shaker','Curse the pack, then break the ground under it']]},
});
Object.assign(POWER,{war:{echo:'Your right click skill happens a second time',twin:'Your third skill happens a second time',hollow:'Your R skill deals double damage',step:'Battle Charge bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of steel, at most every 1.5 seconds',wheel:'Three blades circle you at all times',star:'Every kill calls down a seeking starfall\nYour R skill recovers 60% faster'}});
const WARREL=[
  {name:'The Red Hail',slot:'weapon',base:'Raider Axe',cls:'war',b:'twin',aff:[['flat',12],['cast',14]],special:'rhail',desc:'Flying Axes throws 2 more axes'},
  {name:'Crown of the Boar',slot:'helm',base:'Iron Visage',cls:'war',b:'twin',aff:[['pdmg',35],['life',45]],special:'wboar',desc:'Your Rage fills 2× as fast'},
  {name:'Harness of Scars',slot:'armor',base:'Scaled Vest',cls:'war',b:'twin',aff:[['life',60],['cast',10]],special:'scars',desc:'You take up to 25% less damage from Rage'},
  {name:'Bloodied Wraps',slot:'gloves',base:'Studded Grips',cls:'war',b:'twin',aff:[['cast',14],['flat',10]],special:'bwraps',desc:'Twin Strike cuts a third time'},
  {name:'The Mountain Door',slot:'weapon',base:'Tower Shield',cls:'war',b:'bulwark',aff:[['life',60],['thorn',16]],special:'mdoor',desc:'Shield Throw bursts at every enemy it hits'},
  {name:'Face of the Watchman',slot:'helm',base:'Iron Visage',cls:'war',b:'bulwark',aff:[['life',55],['dr',5]],special:'watchm',desc:'You block every 3rd hit, not every 4th'},
  {name:'The Old Rampart',slot:'armor',base:'Warden Plate',cls:'war',b:'bulwark',aff:[['life',75],['thorn',14]],special:'rampart',desc:'Every hit you block heals 8% of your Life'},
  {name:'Iron Promise',slot:'gloves',base:'Studded Grips',cls:'war',b:'bulwark',aff:[['pdmg',35],['life',45]],special:'ipromise',desc:'Shield Bash hits a second time'},
  {name:'Worldsplitter',slot:'weapon',base:'Giant Axe',cls:'war',b:'quaker',aff:[['mel',40],['area',14]],special:'wsplit',desc:'Fissure splits the ground in 2 more lines'},
  {name:'Horns of the Deep Herd',slot:'helm',base:'Iron Visage',cls:'war',b:'quaker',aff:[['mel',30],['life',45]],special:'dherd',desc:'Earth Leap is ready 50% sooner'},
  {name:'Coat of Broken Stone',slot:'armor',base:'Warden Plate',cls:'war',b:'quaker',aff:[['life',70],['area',12]],special:'bstone',desc:'Every slam makes you take 5% less damage for 6 seconds, up to 30%'},
  {name:'Hands of the Quarry',slot:'gloves',base:'Studded Grips',cls:'war',b:'quaker',aff:[['mel',35],['pdmg',25]],special:'quarry',desc:'Your slams stun'},
];
for(const r of WARREL){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){if(id==='cmul'||id==='crit')continue;const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...WARREL);['warlord','packmother','gorehide','firebelly','colossus','regent','sovereign','matriarch','archon','maw','weaver','choir'].forEach((g,i)=>{HOME[WARREL[i].name]=g;});
Object.assign(SETS,{
  twin:   {id:'twin',   n:'The Red Hail',   p:['rhail','wboar','scars','bwraps'],     s2:{flat:15},  s3:{cast:15,lifeP:15}, t4:'Axes fly from you at 2 enemies every second'},
  bulwark:{id:'bulwark',n:'The Long Watch', p:['mdoor','watchm','rampart','ipromise'],s2:{lifeP:20}, s3:{thorn:40,ares:15}, t4:'A shock wave bursts out of your shield every 2 seconds while enemies are near'},
  quaker: {id:'quaker', n:'Bones of the Earth',p:['wsplit','dherd','bstone','quarry'],s2:{area:25},  s3:{mel:60,dmgP:10},   t4:'The ground breaks under an enemy near you every 2 seconds'},
});
for(const id of WARB)for(const p of SETS[id].p)SETBY[p]=SETS[id];
