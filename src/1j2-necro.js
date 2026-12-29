// ============================================================ the Necromancer: skeletons, mages and a giant of bone that fight for her, and corpses that blow up
CLASSES.necro={n:'Necromancer',c:'#9fe6b4',rgb:0x9fe6b4,el:'bone',els:['bone'],role:'Raises the dead and lets them do the fighting',
  skills:[],start:{l:'bshard',r:'raise',e:null},big:'golem',
  pas:['Restless Dead','Some of what you kill stands up again and fights for you for 10 seconds'],dash:['Grave Step','Leaves bones behind that burst'],
  st:{mreg:20,life:20,dr:4},stTxt:'More mana, and never alone',weapons:['Bone Staff','Grave Staff','Skull Scepter'],
  kit:[['weapon','Bone Staff','Gravedigger\'s Wand',[['dmg',10],['mana',8]]],['ring','Copper Band','Mourning Ring',[['life',14]]]]};
EL.bone={n:'Bone',k:'bdmg',c:'#9fe6b4',rgb:0x9fe6b4};RKS.bone='brk';ELK.bdmg=ELK.brk='bone';
AFF.push({id:'bdmg',f:v=>`${v}% increased Bone Damage`,min:10,max:40,w:4},{id:'brk',f:v=>`+${v} to Bone Skills`,min:1,max:5,w:4});for(const k of ['bdmg','brk'])AFFBY[k]=AFF.find(a=>a.id===k);
FITBY.cln.push('necro');FITBY.mlife=['necro'];AFF.push({id:'mlife',f:v=>`+${v}% Minion Life`,min:5,max:18,w:4});AFFBY.mlife=AFF.find(a=>a.id==='mlife');AFFBY.cln.f=v=>`${v}% increased ${prog.look==='sun'?'Spirit':prog.look==='necro'?'Minion':'Clone'} Damage`;
Object.assign(SKILLS,{
  bshard:{n:'Bone Shards',     el:'bone',tags:['pro'],      mana:0, cd:.4, dmg:23, x:.33,d:'3 sharp shards that go through one enemy. Your minions attack what you hit.'},
  raise: {n:'Raise Skeletons', el:'bone',tags:[],           mana:12,cd:.9, dmg:22, d:'3 skeletons rise and stay with you. You can have more as you raise this skill. Once you have them all, they charge at your cursor.'},
  cexp:  {n:'Corpse Explosion',el:'bone',tags:['aoe'],      mana:11,cd:.85,dmg:60, d:'Blows up 5 corpses near your cursor. Big monsters leave stronger corpses.'},
  golem: {n:'Bone Golem',      el:'bone',tags:[],           mana:18,cd:6,  dmg:54, d:'A giant that enemies attack instead of you. Press again and it leaps to your cursor.'},
  smages:{n:'Skeleton Mages',  el:'bone',tags:['pro'],      mana:15,cd:3,  dmg:30, d:'2 mages that shoot from behind you. Press again for a volley at your cursor.'},
  pact:  {n:'Dark Pact',       el:'bone',tags:[],           mana:8, cd:12, dmg:46, d:'Costs 10% of your Life. For 8 seconds your minions are faster and hit 30% harder. It also heals them.'},
  wither:{n:'Withering',       el:'bone',tags:['aoe'],      mana:11,cd:4.5,dmg:17, d:'For 5 seconds, enemies in this field rot, slow down and take 20% more damage from everything.'},
  bspear:{n:'Bone Spear',      el:'bone',tags:['pro'],      mana:12,cd:.4, dmg:250,wind:.7,d:'One huge spear through everything in a line.'},
});
Object.assign(MODS,{
  bshard:[[['More Bones','Shards 3 → 5'],['Sharp Edge','Every shard goes through 2 more enemies']],[['Marrow','Gives back 2× as much mana, and some Life'],STRONGL]],
  raise: [[['Bigger Army','2 more skeletons'],['Big Bones','They are bigger and hit 35% harder']],[['Fast Hands','They attack 30% faster'],['Thick Skulls','They have 2× the Life, and their hits can stun']]],
  cexp:  [[['Wide Blast','Area +40%'],['More Corpses','Corpses 5 → 8']],[['Feast','Every corpse heals you 0.8% and gives 2 mana'],STRONGL]],
  golem: [[['Wide Fists','Its blows hit everything around it'],['Bone Plates','2× the Life, and it draws enemies from further away']],[['Restless','Ready 40% sooner'],STRONGL]],
  smages:[[['Third Mage','1 more mage'],['Leaping Fire','Their bolts jump on to a second enemy']],[['Cold Fire','Their bolts slow'],STRONGL]],
  pact:  [[['Long Pact','Lasts 8 → 12 seconds'],['Forgiven Debt','Costs no Life']],[['Burst','Bones burst out of every minion'],['Fury','45% more damage, not 30%']]],
  wither:[[['Wide Field','Area +40%'],['Long Field','Lasts 5 → 8 seconds']],[['Deep Rot','It hurts 2× as much'],['Brittle','They take 35% more damage, not 20%']]],
  bspear:[[['Wide Spear','Hits 60% wider'],['Splinters','Breaks into 6 shards where it ends']],HARD_()],
});
const NECK=['bshard','raise','cexp','golem','smages','pact','wither','bspear'];CLASSES.necro.skills=[...NECK,...VSK];for(const k of NECK)SKILLS[k].cls='necro';
Object.assign(BUILDS,{
  army:{id:'army',cls:'necro',n:'Skeleton Army',el:'bone',role:'A whole army, and you stand behind it',play:'Raise skeletons until you have them all, then send them at your cursor with the same button.',k:['bshard','raise','smages','golem'],want:['cln','bdmg','brk','life','mreg','cast'],up:['cln','life','bdmg'],down:['crit','cmul'],
    fit:{bshard:[1,2],raise:[1,1],smages:[1,2],golem:[1,2]},pow:['Bone Legion','2 more skeletons, and a fallen one gets up again after 4 seconds','nk_army'],
    t:[[['Rusty Blades','Your minions make enemies bleed','nk_bleed'],['Command','Minions hit 30% harder on what you hit last','nk_mark']],[LIVE.blood,LIVE.stone],LOOTING,[['Unstable Bones','A skeleton that falls bursts around it','nk_burst'],['No Rest','Your minions run and attack 20% faster','nk_fast']],[['Fourth Mage','1 more mage','nk_mage'],['Grave Call','Twice as many of the dead stand up for you','nk_call']]]},
  grave:{id:'grave',cls:'necro',n:'Corpse Bomber',el:'bone',role:'One kill, then the whole pack blows up',play:'Kill the first few with shards, then right click on their corpses. Withering makes the rest weak.',k:['bshard','cexp','wither','raise'],want:['area','bdmg','brk','aoe','mreg','life'],up:['area','bdmg','mana'],down:['cmul','thorn'],
    fit:{bshard:[2,2],cexp:[1,1],wither:[1,2],raise:[1,2]},pow:['Mass Grave','Corpse Explosion uses 3 more corpses, and they lie there twice as long','nk_chain'],
    t:[[['Plague Pit','Enemies that die in Withering burst','nk_pit'],['Dry Rot','Withering hurts 60% more and pulls enemies in','nk_rot']],[LIVE.blood,LIVE.stone],LOOTING,[['Splinters','Every corpse that blows up throws 3 shards','nk_spl'],['Grave Dust','Corpse Explosion slows, and those it hits take more damage','nk_dust']],[['Fresh Graves','Your shards sometimes tear a corpse out of a living enemy','nk_fresh'],['Echo of Death','Corpse Explosion goes off a second time at 40%','nk_echo']]]},
  binder:{id:'binder',cls:'necro',n:'Golem Master',el:'bone',role:'You and one giant, bound by blood',play:'Let the Golem jump into the pack with right click, and make it stronger with Dark Pact.',k:['bshard','golem','pact','cexp'],want:['life','cln','bdmg','brk','dr','es'],up:['life','cln','dr'],down:['crit','cmul','area'],
    fit:{bshard:[1,2],golem:[1,1],pact:[1,2],cexp:[1,1]},pow:['Giant of Bone','Your Golem is bigger, hits 40% harder and has 50% more Life','nk_big'],
    t:[[['Blood Bond','While Dark Pact lasts, every hit of your minions heals you','nk_bond'],['Double Blow','While Dark Pact lasts, your Golem strikes twice','nk_twice']],[LIVE.iron,LIVE.stone],LOOTING,[['Spiked Ribs','What hits your Golem is hurt','nk_thorn'],['Heavy Steps','Your Golem breaks the ground with every blow','nk_quake']],[['Old Debt','Dark Pact is ready 30% sooner','nk_debt'],['Last Friend','You take 15% less damage while your Golem stands','nk_friend']]]},
});
Object.assign(FIT,{
  army:  {n:'Minion damage and Life',best:{cln:2.2,mlife:1.5,life:1.2}, low:['crit','cmul','flat']},
  grave: {n:'Bone damage and size',  best:{area:1.5,bdmg:1.5},low:['cmul','flat','cln']},
  binder:{n:'Life and minion damage',best:{life:1.25,cln:1.8,mlife:1.6},low:['crit','cmul','area'],by:['life',100,6]},
});
const NECB=['army','grave','binder'];for(const id of NECB){const b=BUILDS[id],f=FIT[id];b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k))];}
WEAP.necro={staff:CLASSES.necro.weapons};for(const w of WEAP.necro.staff)KINDOF[w]='staff';for(const id of NECB)BTYPE[id]='staff';
Object.assign(IMPL,{'Bone Staff':['dmg',4,10],'Grave Staff':['mreg',8,16],'Skull Scepter':['area',6,12]});
Object.assign(VARS,{
  army:  {p:'Nothing but the dead', at:2,v:[['hex','Grave Warlord','Cursed enemies fall much faster to your army'],['serve','Two Armies','Shadows fight beside your skeletons']]},
  grave: {p:'Nothing but corpses',  at:2,v:[['hex','Plague Mother','Curse the pack, then blow it up'],['trap','Grave Keeper','Traps make the first corpses for you']]},
  binder:{p:'Nothing but the Golem',at:3,v:[['bburst','Blood Binder','Pay with Life and win it back in the middle of the pack'],['prey','Giant Killer','Mark the biggest one and send your Golem']]},
});
Object.assign(POWER,{necro:{echo:'Your right click skill happens a second time',twin:'Your third skill happens a second time',hollow:'Your R skill deals double damage',step:'Grave Step bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of bone, at most every 1.5 seconds',wheel:'Three blades circle you at all times',star:'Every kill calls down a seeking starfall\nYour R skill recovers 60% faster'}});
const NECREL=[
  {name:'The Bone Choir',slot:'weapon',base:'Skull Scepter',cls:'necro',b:'army',aff:[['cln',40],['life',45]],special:'nkw1',desc:'You can have 2 more skeletons'},
  {name:'Crown of the Restless',slot:'helm',base:'Threadbare Hood',cls:'necro',b:'army',aff:[['cln',30],['life',45]],special:'nkh1',desc:'Your skeletons hit two enemies at once'},
  {name:'Shroud of the Long Dead',slot:'armor',base:'Wayfarer Robe',cls:'necro',b:'army',aff:[['life',60],['bdmg',25]],special:'nka1',desc:'You take 2% less damage for each minion, up to 20%'},
  {name:'Hands That Dig',slot:'gloves',base:'Linen Wraps',cls:'necro',b:'army',aff:[['cln',35],['cast',10]],special:'nkg1',desc:'Your skeletons attack 25% faster'},
  {name:'The Open Grave',slot:'weapon',base:'Skull Scepter',cls:'necro',b:'grave',aff:[['bdmg',40],['area',14]],special:'nkw2',desc:'Corpse Explosion uses 3 more corpses'},
  {name:'Mask of the Mourner',slot:'helm',base:'Threadbare Hood',cls:'necro',b:'grave',aff:[['bdmg',35],['area',10]],special:'nkh2',desc:'Withered enemies take another 15% more damage'},
  {name:'Robe of Grave Dust',slot:'armor',base:'Wayfarer Robe',cls:'necro',b:'grave',aff:[['life',60],['bdmg',30]],special:'nka2',desc:'Every corpse that blows up heals 1% of your Life'},
  {name:'Rotten Wraps',slot:'gloves',base:'Linen Wraps',cls:'necro',b:'grave',aff:[['bdmg',30],['cast',12]],special:'nkg2',desc:'Corpse Explosion withers what it hits for 3 seconds'},
  {name:'Heart of the Giant',slot:'weapon',base:'Skull Scepter',cls:'necro',b:'binder',aff:[['cln',40],['life',60]],special:'nkw3',desc:'Your Golem hits 50% harder'},
  {name:'Skull of the First King',slot:'helm',base:'Threadbare Hood',cls:'necro',b:'binder',aff:[['life',60],['cln',25]],special:'nkh3',desc:'The blows of your Golem stun'},
  {name:'Ribs of the Colossus',slot:'armor',base:'Wayfarer Robe',cls:'necro',b:'binder',aff:[['life',75],['es',30]],special:'nka3',desc:'Your Golem takes 20% of the damage you take'},
  {name:'Fingers of Debt',slot:'gloves',base:'Linen Wraps',cls:'necro',b:'binder',aff:[['cln',35],['life',45]],special:'nkg3',desc:'Dark Pact lasts 5 seconds longer'},
];
for(const r of NECREL){r.late=1;r.rc='#9fe6b4';r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){if(id==='cmul'||id==='crit')continue;const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...NECREL);['choir','weaver','sovereign','packmother','matriarch','maw','firebelly','archon','colossus','regent','gorehide','warlord'].forEach((g,i)=>{HOME[NECREL[i].name]=g;});
Object.assign(SETS,{
  army:  {id:'army',  n:'The Bone Choir',     p:['nkw1','nkh1','nka1','nkg1'],s2:{cln:60},  s3:{lifeP:15,ares:15},t4:'Bones fly from your skeletons at enemies near them every 2 seconds'},
  grave: {id:'grave', n:'The Open Grave',     p:['nkw2','nkh2','nka2','nkg2'],s2:{area:25}, s3:{bdmg:60,dmgP:10}, t4:'The ground bursts under an enemy near you every second, as if a corpse lay there'},
  binder:{id:'binder',n:'Heart of the Giant', p:['nkw3','nkh3','nka3','nkg3'],s2:{lifeP:20},s3:{cln:60,ares:15},  t4:'Your Golem slams the ground every 3 seconds'},
});
for(const id of NECB)for(const p of SETS[id].p)SETBY[p]=SETS[id];
HEROES.push({id:'necro',n:'Necromancer',c:CLASSES.necro.c});
