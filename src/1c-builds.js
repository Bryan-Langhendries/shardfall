// ============================================================ builds: three ready ways to play each hero. A build has its own four skills, one power from the start and five choices that open as you level
// k: left click, right click, E, R. fit: the skill upgrades that suit it. want: what to look for on gear. pow: what the build is, and TIER options [name, text, key(s), stats]
const TIERS=[{lv:5,n:'Attack'},{lv:12,n:'Survive'},{lv:20,n:'Loot'},{lv:30,n:'Stronger'},{lv:42,n:'Final power'}];
const LIVE={
  mirror:['Ice Mirror','Blocks one hit every 8 seconds','mirror'],
  breath:['Second Breath','Your flask also gives mana','breath',{life:25}],
  stone:['Stoneblood','Take 25% less damage below half Life','stone',{dr:3}],
  iron:['Iron Skin','A lot more Life',null,{life:60,dr:6}],
  blood:['Drink Deep','Kills close to you heal you','bloodfire'],
};
const LOOTING=[['Keen Eye','More Glimmer, and 1 more chest per level',['keen','trove'],{rar:15}],['Trophy Hunter','Rare monsters always drop a rare item. 15% less Life','trophy'],['Gilded Curse','50% more and better items. Monsters hit 40% harder','gilded']];
const BUILDS={
  thunder:{cls:'storm',n:'Lightning Mage',el:'bolt',role:'Lightning jumps through the whole pack',play:'Hold right click. Lightning finds enemies on its own.',k:['spark','arc','strike','tempest'],want:['sdmg','srk','cast','crit','cmul'],up:['cast','crit','sdmg'],down:['life','dr'],
    fit:{spark:[2,1],arc:[1,1],strike:[1,1],tempest:[2,1]},pow:['Forked Lightning','Lightning jumps to 2 more enemies','fork'],
    t:[[['Overcharge','You shock more. Shocked enemies take 35% more damage','overcharge'],['Wide Reach','Lightning jumps 30% further','reach',{cast:8}]],[LIVE.mirror,LIVE.breath],LOOTING,[['More Sparks','Sparks 5 → 7, and they split','conduit'],['Storm Herald','Every 10th kill strikes 5 enemies','herald']],[['Gathering Storm','Every 5th Chain Lightning calls a free Thunderstorm','gather'],['Perfect Storm','Critical hits strike twice','rezap']]]},
  frost:{cls:'storm',n:'Frost Mage',el:'frost',role:'Freeze them, then shatter them',play:'Shoot from far away. Frost Nova when they get close.',k:['fbolt','nova','orb','blizzard'],want:['ndmg','nrk','area','life','mreg'],up:['area','life','ndmg'],down:['crit','cmul'],
    fit:{fbolt:[1,1],nova:[2,2],orb:[1,1],blizzard:[2,2]},pow:['Shatter','Frozen enemies explode when they die','zero'],
    t:[[['Deep Winter','You freeze twice as often','winter'],['Brittle','Critical hits on cold enemies deal 40% more','brittle',{crit:4}]],[LIVE.mirror,LIVE.iron],LOOTING,[['Cold Snap','Frost Nova is ready 40% sooner','snap'],['Frozen Core','Frost Orb ends in a Frost Nova','core']],[['Avalanche','Kills sometimes set off a free Frost Nova','aval'],['Absolute Zero','Enemies stay frozen 2× as long and take 40% more','abs']]]},
  totem:{cls:'storm',n:'Totem Shaman',el:'bolt',role:'Your totems do the fighting',play:'Place totems with right click and keep running. They follow you.',k:['ball','totem','field','colossus'],want:['tot','sdmg','srk','dmg','cast','move'],up:['dmg','life','cast'],down:['crit','cmul'],
    fit:{ball:[2,1],totem:[2,1],field:[1,1],colossus:[1,1]},pow:['Walking Totems','Totems follow you. Totems 2 → 3','keeper'],
    t:[[['Frost Totems','Totems slow and freeze','icetotem'],['Fast Totems','Totems shoot 40% faster','overtotem']],[LIVE.breath,LIVE.mirror],LOOTING,[['Live Wire','Lightning runs between you and your totems','wire'],['Choir of Storms','Totems throw Sparks when you left click','choir']],[['Stormwalker','A small Thunderstorm follows you','walker'],['Legion','2 more totems, and you place 2 at once','legion']]]},
  burn:{cls:'ember',n:'Fire Witch',el:'fire',role:'Set them on fire, watch it spread',play:'Hold left click to burn them. Fire Wave for big packs.',k:['flame','wave','combust','meteor'],want:['mdmg','mrk','area','cast','dmg'],up:['area','mdmg'],down:['crit','cmul'],
    fit:{flame:[2,2],wave:[2,1],combust:[1,1],meteor:[1,1]},pow:['Spreading Fire','Fire jumps on when a burning enemy dies','pyre'],
    t:[[['Kindling','Fire burns 2× as hard','kindle'],['Scorched Earth','The ground burns 2× as long','scorch']],[LIVE.breath,LIVE.stone],LOOTING,[['Fuel for the Fire','Burning enemies take 25% more damage','fuel'],['Chain Detonation','Critical hits make burning enemies explode','detonate',{crit:5}]],[['Backdraft','Combust is ready at once if it kills 4','backdraft'],['Rain of Embers','Small meteors keep falling while you kill','firestorm']]]},
  sky:{cls:'ember',n:'Meteor Witch',el:'fire',role:'Drops the sky on their heads',play:'Meteor with right click. Fireballs make it ready sooner.',k:['cinder','meteor','rain','phoenix'],want:['cmul','crit','aoe','mdmg','mrk'],up:['cmul','crit','mdmg'],down:['life','cast'],
    fit:{cinder:[1,1],meteor:[1,2],rain:[1,2],phoenix:[2,1]},pow:['Falling Sky','Bigger Meteors. Critical hits make them ready sooner','skyfall'],
    t:[[['White Heat','Much stronger critical hits',null,{cmul:45,crit:6}],['Rock Shower','Meteors throw out 6 burning rocks','shower']],[LIVE.stone,LIVE.breath],LOOTING,[['First Strike','50% more damage to healthy enemies','opener'],['Second Sun','Kills sometimes drop a free Meteor','sun']],[['Every Third','Every 3rd Meteor is a giant','third'],['Wings of Fire','A free Phoenix every 5 seconds','wings']]]},
  dance:{cls:'ember',n:'Fire Dancer',el:'fire',role:'Fights up close with burning blades',play:'Right click for blades, then run through the pack.',k:['slash','cyclone','fjump','inferno'],want:['mel','mdmg','mrk','life','dr','move'],up:['life','dr','mdmg'],down:['crit','cmul'],
    fit:{slash:[1,2],cyclone:[1,2],fjump:[1,1],inferno:[1,2]},pow:['Endless Dance','Fire Blades never run out. More Life and speed','dancer',{life:70,dr:18,move:8}],
    t:[[['Quickstep','Flame Dash is ready 2× as fast','quick'],['Walking Furnace','Enemies near you catch fire','aura']],[LIVE.blood,LIVE.iron],LOOTING,[['More Blades','4 more blades, and bigger','moreblades'],['Heat Haze','Kills make you take up to 30% less damage','haze']],[['Ring of Fire','Your blades explode every second','whirl'],['Last Stand','Much stronger below 35% Life','laststand']]]},
  reaver:{cls:'void',n:'Blade Knight',el:'void',role:'Swings faster and faster',play:'Jump in with right click and hold left click. Hitting heals you.',k:['cleave','leap','harrow','well'],want:['mel','vdmg','vrk','cast','lok','crit'],up:['cast','crit','vdmg'],down:['area'],
    fit:{cleave:[1,2],leap:[2,1],harrow:[1,1],well:[1,1]},pow:['Bloodlust','Every hit makes you 2% faster, up to 40%','reaver'],
    t:[[['Devourer','Kills give 1% damage, up to 40%','devour'],['Long Blade','Void Slash reaches 30% further','longblade']],[LIVE.stone,LIVE.iron],LOOTING,[['Shadow Twin','Every swing throws a blade','shadow'],['Sunder','Enemies you slash take 30% more damage','sunder']],[['Harvest','Every 8th kill bursts into spikes','harvest'],['Blood Price','40% more damage. Skills cost Life','blood']]]},
  warden:{cls:'void',n:'Shield Knight',el:'void',role:'Let them hit you. They will regret it',play:'Shield up with right click, pull them in with E, smash.',k:['slam','guard','grip','quake'],want:['life','dr','vdmg','vrk','lok'],up:['life','dr'],down:['crit','cmul','cast'],
    fit:{slam:[1,1],guard:[1,1],grip:[2,1],quake:[1,1]},pow:['Dark Reprisal','You explode when you are hit','warden',{life:35}],
    t:[[['Grudge','Every hit you take adds 7% damage, up to 35%','grudge'],['Heavy Hand','Dark Shield hits 2× as hard','heavy']],[LIVE.iron,LIVE.stone],LOOTING,[['Long Night','Dark Shield is ready 40% sooner','longguard'],['Mass','More Life means more damage, up to 60%','mass']],[['Unbroken Dark','Dark Shield stays until it breaks','forever'],['Last Stand','Much stronger below 35% Life','laststand']]]},
  caller:{cls:'void',n:'Shadow Knight',el:'void',role:'Throws blades and pulls them together',play:'Black Hole on the pack, then beam through the pile.',k:['vblades','lance','swarm','well'],want:['pro','vdmg','vrk','area','mana'],up:['area','mana','vdmg'],down:['lok'],
    fit:{vblades:[1,2],lance:[2,1],swarm:[1,1],well:[2,2]},pow:['Event Horizon','Kills sometimes open a small Black Hole','horizon'],
    t:[[['Tidal Pull','Black Holes reach 40% further','tidal'],['Hungering Dark','Every kill gives 3 mana','leech',{mana:15}]],[LIVE.breath,LIVE.iron],LOOTING,[['Crushing Weight','Enemies in a Black Hole take 30% more damage','crush'],['Skewer','Void Beam hits harder the more it goes through','skewer']],[['Dark Star','Black Holes end in a ring of 8 blades','darkstar'],['Wandering Dark','Black Holes last longer and hunt enemies','wander']]]},
  venom:{cls:'rogue',n:'Poison Rogue',el:'poison',role:'Poison the pack, then make it burst',play:'Knife Ring inside the pack, then R makes every poisoned enemy burst.',k:['fangs','knives','gas','vburst'],want:['tdmg','trk','area','aoe','cast','life'],up:['area','life','tdmg'],down:['crit','cmul'],
    fit:{fangs:[1,1],knives:[1,1],gas:[2,2],vburst:[1,1]},pow:['Plague','Poison jumps to 3 more enemies when a poisoned one dies','plague'],
    t:[[['Strong Venom','Poison hurts 50% more','strongv'],['Quick Poison','Poison does its damage 2× as fast','quickp']],[LIVE.iron,LIVE.breath],LOOTING,[['Weakness','Poisoned enemies take 25% more damage','weakp'],['Knife Coat','Knife Ring throws 8 more knives','moreknives']],[['Epidemic','Venom Burst is ready at once if it kills 4','epidemic'],['Living Poison','A small Poison Cloud follows you','miasma']]]},
  shade:{cls:'rogue',n:'Shadow Rogue',el:'shade',role:'Your shadow clones do the killing',play:'Right click sends your clones into the pack. Slash next to them.',k:['sslash','clones','smoke','myriad'],want:['hdmg','hrk','mel','aoe','area','cast'],up:['area','cast','hdmg'],down:['life'],
    fit:{sslash:[1,1],clones:[1,1],smoke:[1,1],myriad:[1,2]},pow:['Second Shadow','Every 3rd Shadow Slash sends out a clone','secshade'],
    t:[[['More Clones','Shadow Clones 4 → 6','moreclones'],['Sharp Shadows','Clones hit 35% harder','sharpsh']],[LIVE.blood,LIVE.stone],LOOTING,[['Shadow Army','Kills sometimes call another clone','army'],['Vanish','Swapping auras makes you untouchable for 1.5 seconds, every 8 seconds','vanish']],[['Dark Ending','Clones explode when they vanish','shboom'],['Never Alone','A clone fights next to you at all times','alone']]]},
  blinker:{cls:'rogue',n:'Flash Rogue',el:'shade',role:'Flashes from enemy to enemy',play:'Hold right click inside a pack. Every cut heals you, but enemies can still hit you.',k:['tknife','flash','srush','frenzy'],want:['crit','cmul','hdmg','hrk','mel','cast'],up:['crit','cast','hdmg'],down:['area','mana'],
    fit:{tknife:[1,1],flash:[1,2],srush:[1,2],frenzy:[1,2]},pow:['Momentum','Every Flash Strike makes you 2% faster, up to 40%','momentum'],
    t:[[['Wide Cuts','Flash Strike hits 30% further around you','widecut'],['Cold Steel','Much stronger critical hits',null,{cmul:40,crit:5}]],[LIVE.blood,LIVE.iron],LOOTING,[['First Strike','50% more damage to healthy enemies','opener'],['Afterimage','Flash Strike leaves a shadow that strikes too','afterimg']],[['Endless Frenzy','Every kill makes Blade Frenzy ready sooner','endfrenzy'],['Execution','Enemies below 15% Life die at once','cull']]]},
};
for(const id in BUILDS)BUILDS[id].id=id;
const buildsOf=c=>Object.values(BUILDS).filter(b=>b.cls===c),BU=()=>{const b=BUILDS[prog.build];return varOf(b&&b.cls===prog.look?b:buildsOf(prog.look)[0]);};
// your build's own skills come first, every other one from level 8
const BORROW=8,KITLV=[1,1,7,3],lvOf=k=>{const i=BU().k.indexOf(k);return i>=0&&!(i===2&&prog.look==='rogue')?KITLV[i]:BORROW;},isFree=k=>!!k&&!SKILLS[k].mana,basic=()=>BU().k[0];
const mySkills=()=>prog.borrow&&prog.level>=BORROW?[...CL().skills,prog.borrow]:CL().skills;
// what a level is worth. A build gets half as much again of what it is good at, and less of what it is not
const GROW={dmg:2,area:.75,cast:.36,crit:.13,cmul:.85,life:3.6,dr:.16,lok:.04,mana:.5,mreg:.3};
function growth(b,lv){const s={},n=lv-1;for(const k in GROW)s[k]=GROW[k]*n*(b.up.includes(k)?1.5:b.down.includes(k)?.5:1);s[EL[b.el].k]=(10+2.1*n)*(b.up.includes(EL[b.el].k)?1.2:1);for(const k in s)s[k]=Math.round(s[k]);return s;}
const pickOf=(b,i)=>{const c=prog.picks[b.id],n=c&&c[i]||0;return b.t[i][n]?n:0;};
// a variant gives one skill away. A power that only spoke about that skill works on the new one instead, so no choice is ever empty
function adapt(o){const b=BU();if(!b.vk)return o;const old=SKILLS[b.base.k[VARS[b.id].at]].n;return o[1].includes(old)?[o[0],`${SKILLS[b.vk].n} hits 30% harder and is ready 25% sooner`,'vboost',o[3]]:o;}
function buildStats(s){const b=BU(),g=growth(b,prog.level),put=o=>{for(const k of [].concat(o[2]||[]))s.sp[k]=true;for(const k in o[3]||{})s[k]+=o[3][k];};for(const k in g)s[k]+=g[k];put(adapt(b.pow));TIERS.forEach((T,i)=>{if(prog.level>=T.lv)put(adapt(b.t[i][pickOf(b,i)]));});}
const suits=id=>BU().want.includes(id),fits=(k,t,i)=>{const f=BU().fit[k];return !!f&&f[t]===i;};
// puts the build's skills on the buttons, as far as you have learned them. A borrowed skill keeps its button
function buildBarFor(b){const old={...prog.skills},at=prog.borrow&&prog.level>=BORROW&&Object.keys(old).find(s=>old[s]===prog.borrow);['l','r','e','f'].forEach((s,i)=>prog.skills[s]=KITLV[i]<=prog.level&&!(i===2&&b.cls==='rogue')?b.k[i]:null);if(at)prog.skills[at]=prog.borrow;}
// what you paid for one kit moves along to the next, so switching never means starting over
function moveRanks(from,to){const rk=k=>prog.ranks[k]||0,olds=from.filter(k=>!to.includes(k)).sort((a,b)=>rk(b)-rk(a));for(const n of to.filter(k=>!from.includes(k)).sort((a,b)=>rk(a)-rk(b))){const o=olds.shift();if(!o)break;if(rk(o)>rk(n)){const t=rk(n);prog.ranks[n]=rk(o);prog.ranks[o]=t;}}}
// for heroes from before builds: the one that uses most of what is on the buttons now
const OLDK={thunder:['arc','spark','tempest','nova'],frost:['nova','orb','spark','arc'],totem:['totem','tempest','spark','nova'],burn:['combust','cinder','wave','meteor'],sky:['meteor','cinder','phoenix','wave'],dance:['cyclone','cinder','wave','phoenix'],reaver:['cleave','leap','harrow','lance'],warden:['guard','cleave','leap','well'],caller:['well','cleave','lance','harrow']};
function guessBuild(){const on=Object.values(prog.skills).filter(Boolean);return buildsOf(prog.look).map(b=>{const o=OLDK[b.id];return[b.id,on.reduce((n,k)=>n+(o[0]===k?2.5:o.includes(k)?1:0)+(o.includes(k)?(prog.ranks[k]||0)*.3:0),0)];}).sort((a,b)=>b[1]-a[1])[0][0];}

// ============================================================ Relics that came with the builds. cls: only this hero finds it. b: the build it was made for
RELICS.push(
  {name:'Tally of the Slain',slot:'amulet',base:'Moon Pendant',aff:[['quant',10],['dmg',20]],special:'tally',desc:'Every 75th kill in one streak drops a rare item'},
  {name:'Boots of the Long Night',slot:'boots',base:'Strider Boots',aff:[['move',20],['life',30]],special:'stride',desc:'You move 30% faster until something hits you. It comes back after 4 seconds'},
  {name:'The Glass Halo',slot:'helm',base:'Seer Circlet',aff:[['crit',6],['cast',10]],special:'glass',desc:'You deal 60% more damage. You take 40% more'},
  {name:'Band of the Patient Star',slot:'ring',base:'Opal Ring',aff:[['mana',20],['dmg',18]],special:'patient',desc:'Every 5 seconds, your next skill that costs mana is free and hits twice as hard'},
  {name:'Kingbreaker Gauntlets',slot:'gloves',base:'Studded Grips',aff:[['life',45],['dmg',20]],special:'breaker',desc:'Killing a rare monster gives you Haste and Wrath for 8 seconds'},
  {name:'Twin Moons',slot:'ring',base:'Hollow Loop',aff:[['dmg',22],['area',10]],special:'moons',desc:'Two moons circle you and shoot at enemies on their own'},
  {name:'The Borrowed Hand',slot:'gloves',base:'Channeler Gloves',aff:[['cast',14],['life',30]],special:'hand',desc:'The skill you borrowed from another hero is free and deals 40% more damage'},
  {name:'Crown of the Long Count',slot:'helm',base:'Iron Visage',aff:[['life',50],['rar',20]],special:'count',desc:'Every 25 kills in one streak add 5% damage, up to 60%'},
  {name:"Conductor's Coil",slot:'gloves',base:'Channeler Gloves',cls:'storm',b:'thunder',aff:[['sdmg',35],['crit',6]],special:'coil',desc:'When Chain Lightning kills, a new bolt leaps from the body'},
  {name:'Eye of the Tempest',slot:'helm',base:'Seer Circlet',cls:'storm',b:'thunder',aff:[['sdmg',30],['cast',10]],special:'eye',desc:'Thunderstorm follows you and lasts twice as long'},
  {name:'Heart of the Glacier',slot:'armor',base:'Warden Plate',cls:'storm',b:'frost',aff:[['ndmg',35],['life',55]],special:'glacier',desc:'Frost Nova leaves a field of ice that keeps cutting and chilling'},
  {name:'Snowblind',slot:'ring',base:'Opal Ring',cls:'storm',b:'frost',aff:[['ndmg',30],['area',12]],special:'snow',desc:'Frost Orb breaks into 3 smaller orbs when it ends'},
  {name:'Seal of the Old King',slot:'amulet',base:'Jade Torc',cls:'storm',b:'totem',aff:[['dmg',28],['life',40]],special:'king',desc:'Every totem strike also hits everything around its target'},
  {name:'Rootbound Staff',slot:'weapon',base:'Runed Rod',cls:'storm',b:'totem',aff:[['dmg',40],['cast',12]],special:'root',desc:'You can have 2 more totems'},
  {name:'Ashen Veil',slot:'armor',base:'Wayfarer Robe',cls:'ember',b:'burn',aff:[['mdmg',35],['mreg',30]],special:'veil',desc:'You take 3% less damage for every burning enemy near you, up to 45%'},
  {name:"The Matchgirl's Ring",slot:'ring',base:'Copper Band',cls:'ember',b:'burn',aff:[['mdmg',35],['area',10]],special:'match',desc:'Combust blows everything up a second time'},
  {name:'The Crater Crown',slot:'helm',base:'Iron Visage',cls:'ember',b:'sky',aff:[['cmul',35],['mdmg',25]],special:'crown',desc:'The crater of a Meteor erupts again a moment later'},
  {name:'Comet Striders',slot:'boots',base:'Strider Boots',cls:'ember',b:'sky',aff:[['move',14],['crit',6]],special:'comet',desc:'Flame Dash calls a small Meteor down where you started'},
  {name:'Sash of Thirteen Blades',slot:'armor',base:'Scaled Vest',cls:'ember',b:'dance',aff:[['life',60],['mdmg',25]],special:'thirteen',desc:'Fire Blades can hold 4 more blades and calls 2 more each time'},
  {name:'Dervish Slippers',slot:'boots',base:'Soft Wraps',cls:'ember',b:'dance',aff:[['move',20],['life',35]],special:'dervish',desc:'Blades that circle you deal 60% more damage while you are moving'},
  {name:'Gravetide',slot:'weapon',base:'Hollow Greatsword',cls:'void',b:'reaver',aff:[['vdmg',45],['cast',10]],special:'grave',desc:'Every 3rd Void Slash sends a line of spikes through the ground'},
  {name:'Bloodmoon Band',slot:'ring',base:'Copper Band',cls:'void',b:'reaver',aff:[['vdmg',30],['lok',3]],special:'moon',desc:'Void Slash hits 50% harder while you are above 80% Life'},
  {name:'Shell of the Abyss',slot:'armor',base:'Warden Plate',cls:'void',b:'warden',aff:[['life',80],['dr',6]],special:'shell',desc:'When Dark Shield ends, it bursts across the whole room'},
  {name:"The Warden's Vow",slot:'amulet',base:'Jade Torc',cls:'void',b:'warden',aff:[['life',55],['vdmg',25]],special:'vow',desc:'Drinking from your flask raises Dark Shield for free'},
  {name:"Horizon's Edge",slot:'weapon',base:'Gravesteel Sword',cls:'void',b:'caller',aff:[['vdmg',40],['area',12]],special:'edge',desc:'Void Beam opens a small Black Hole on the first enemy it hits'},
  {name:'Loop of Nothing',slot:'ring',base:'Hollow Loop',cls:'void',b:'caller',aff:[['vdmg',30],['mana',25]],special:'loop',desc:'Black Hole is ready again twice as fast'},
  // the Rogue's weapons. Each one drops in one place only: at names the guardian, only keeps it out of every other place
  {name:'Coldlight',slot:'weapon',base:'Serpent Blade',cls:'rogue',at:'regent',only:1,aff:[['tdmg',35],['cast',12]],special:'coldl',desc:'Glows cold blue. Everything you hit is chilled, and chilled enemies take 20% more damage'},
  {name:'The Broken Mirror',slot:'weapon',base:'Serpent Blade',cls:'rogue',b:'shade',at:'choir',only:1,aff:[['hdmg',35],['area',12]],special:'bmirror',desc:'Blades of broken glass. Every clone you send out brings a weaker second one along'},
  {name:'Moonrakes',slot:'weapon',base:'Serpent Blade',cls:'rogue',at:'maw',only:1,aff:[['dmg',35],['move',10]],special:'rakes',desc:'Two curved glaives. Every 3rd attack throws one that cuts its way out and back'},
  {name:'Silent Tide',slot:'weapon',base:'Serpent Blade',cls:'rogue',b:'blinker',at:'weaver',only:1,aff:[['crit',8],['cmul',30]],special:'katana',desc:'A long, quiet sword. Every 5th attack is a draw cut that goes through everything in front of you'},
  {name:'The Last Thunder',slot:'weapon',base:'Serpent Blade',cls:'rogue',at:'colossus',only:1,aff:[['dmg',35],['cast',12]],special:'thund',desc:'Your hits sometimes call lightning that jumps through 5 enemies'},
  {name:'Shardfang',slot:'weapon',base:'Serpent Blade',cls:'rogue',at:'sovereign',only:1,aff:[['crit',7],['dmg',30]],special:'gshard',desc:'Blades of raw crystal. Critical hits break off splinters that fly at enemies'},
  {name:'Needle of the Deep',slot:'weapon',base:'Serpent Blade',cls:'rogue',b:'venom',at:'matriarch',only:1,aff:[['tdmg',40],['cmul',25]],special:'needle',desc:'A needle of blue light. Critical hits poison twice as hard'},
  {name:'Viper Coil',slot:'ring',base:'Copper Band',cls:'rogue',b:'venom',aff:[['tdmg',30],['area',12]],special:'vcoil',desc:'Venom Burst leaves far more poison on everything it touches'},
  {name:"Plaguebearer's Coat",slot:'armor',base:'Wayfarer Robe',cls:'rogue',b:'venom',aff:[['tdmg',30],['life',50]],special:'pcoat',desc:'A strong Poison Cloud follows you at all times'},
  {name:'Hood of the Many',slot:'helm',base:'Threadbare Hood',cls:'rogue',b:'shade',aff:[['hdmg',35],['area',10]],special:'hoodm',desc:'Thousand Shadows calls 12 more clones'},
  {name:'Second Hands',slot:'gloves',base:'Channeler Gloves',cls:'rogue',b:'shade',aff:[['hdmg',30],['cast',12]],special:'hands2',desc:'Your shadow repeats Shadow Slash one more time'},
  {name:'Stepless Boots',slot:'boots',base:'Soft Wraps',cls:'rogue',b:'blinker',aff:[['move',18],['hdmg',25]],special:'stepless',desc:'Flash Strike is free and reaches enemies much further away'},
  {name:'The Held Breath',slot:'amulet',base:'Bone Charm',cls:'rogue',b:'blinker',aff:[['crit',7],['cmul',35]],special:'hbreath',desc:'Blade Frenzy flashes 10 more times'},
  // the rest of the three outfits, so each way to play has one from head to toe
  {name:'The Long Beak',slot:'helm',base:'Threadbare Hood',cls:'rogue',b:'venom',aff:[['tdmg',35],['life',40]],special:'beak',desc:'Poisoned enemies close to you take 30% more damage'},
  {name:'Nest of Needles',slot:'gloves',base:'Channeler Gloves',cls:'rogue',b:'venom',aff:[['tdmg',30],['cast',12]],special:'nest',desc:'Knife Ring throws a second ring a moment later'},
  {name:'Fenwalkers',slot:'boots',base:'Strider Boots',cls:'rogue',b:'venom',aff:[['move',16],['tdmg',25]],special:'fen',desc:'You leave a trail of poison wherever you walk'},
  {name:'Cloak of a Thousand Ravens',slot:'armor',base:'Wayfarer Robe',cls:'rogue',b:'shade',aff:[['life',60],['hdmg',25]],special:'ravens',desc:'You take 3% less damage for each of your clones, up to 30%'},
  {name:'Quiet Soles',slot:'boots',base:'Soft Wraps',cls:'rogue',b:'shade',aff:[['move',16],['hdmg',25]],special:'quiet',desc:'Shadow Step sends out 3 clones'},
  {name:'Crescent of the Last Cut',slot:'helm',base:'Iron Visage',cls:'rogue',b:'blinker',aff:[['cmul',35],['hdmg',25]],special:'crest',desc:'Every 4th Flash Strike is always a critical hit'},
  {name:'Lightfall Harness',slot:'armor',base:'Scaled Vest',cls:'rogue',b:'blinker',aff:[['life',55],['hdmg',25]],special:'lightf',desc:'Your dash is ready again twice as fast'},
  {name:'Quickhand Guards',slot:'gloves',base:'Channeler Gloves',cls:'rogue',b:'blinker',aff:[['cast',14],['crit',6]],special:'quickh',desc:'Flash Strike also throws 3 knives'},
);
// a Relic is rare, so its plain stats must hold up against a good rare item too: what it was made with grows, and it gets two more that suit its place
const RELMORE={weapon:[['dmg',55],['cmul',35]],amulet:[['dmg',45],['cmul',30]],ring:[['dmg',40],['crit',6]],gloves:[['dmg',35],['cast',14]],helm:[['dmg',40],['life',45]],armor:[['life',70],['dmg',45]],boots:[['dmg',35],['life',45]]};
for(const r of RELICS){r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
// every guardian keeps a few Relics that it drops far more often than anything else does
const HOME={};(function(){const b=['gorehide','regent','matriarch','choir','firebelly','maw','packmother','weaver','warlord','colossus','archon','sovereign'],n={};RELICS.forEach((r,i)=>{const j=r.cls?(n[r.cls]=(n[r.cls]||0)+1)*2-1:i<12?i%6*2:[1,3,5,7,9,11,0,4][i-12];HOME[r.name]=r.at||b[j%12];});})();
const HOMEB=['gorehide','regent','matriarch','choir','firebelly','maw','packmother','weaver','warlord','colossus','archon','sovereign'],hereToo=r=>!r.only||G.mode!=='town'&&REALMS[HOMEB.indexOf(HOME[r.name])>>1]===G.realm;
const homeLv=r=>{for(let L=5;L<=60;L+=5)if(levelInfo(L).boss===HOME[r.name])return L;return 60;};
const relicPool=()=>RELICS.filter(r=>!r.apex&&(!r.cls||r.cls===prog.look));
