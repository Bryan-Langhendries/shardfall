// ============================================================ the three heroes. Each has six skills nobody else has, a passive, a dash and a starting kit
// st: bonuses from level 1. big: the skill that Starforged powers speed up. x: what one extra shot of the free attack is worth
const CLASSES={
  storm:{n:'Stormcaller',c:'#69d2ff',rgb:0x69d2ff,el:'bolt',els:['bolt','frost'],role:'Lightning and frost from far away',
    skills:['spark','nova','arc','totem','orb','tempest'],start:{l:'spark',r:'nova',e:'arc'},big:'tempest',x:.2,
    pas:['Echoing Sky','Every 6th spell is cast twice, and the second one is free'],dash:['Blink','Slip through enemies. Lightning strikes where you left'],
    st:{mreg:30,cast:4},stTxt:'More mana, faster casting',weapons:['Ashwood Wand','Runed Rod','Gloam Scepter'],
    kit:[['weapon','Ashwood Wand','Apprentice Wand',[['sdmg',10],['mana',8]]],['ring','Opal Ring','Copperlight Ring',[['mreg',12]]]]},
  ember:{n:'Ember Witch',c:'#ff9050',rgb:0xff9050,el:'fire',els:['fire'],role:'Sets packs on fire, then blows them up',
    skills:['cinder','wave','meteor','cyclone','combust','phoenix'],start:{l:'cinder',r:'wave',e:'meteor'},big:'meteor',x:.34,
    pas:['Wildfire','Every kill adds 1 Heat, up to 25. Each gives 1% damage and 1% cast speed until you stop killing for 4 seconds'],dash:['Flame Dash','Slip through enemies and leave the ground burning behind you'],
    st:{cmul:30,area:10,life:-10},stTxt:'Bigger blasts and harder critical hits, less Life',weapons:['Charred Branch','Cinder Staff','Sunfire Scepter'],
    kit:[['weapon','Charred Branch','Hearth Branch',[['mdmg',12],['area',5]]],['amulet','Bone Charm','Witch\'s Charm',[['cmul',12]]]]},
  void:{n:'Void Knight',c:'#c67aff',rgb:0xc67aff,el:'void',els:['void'],role:'Wades into the middle and cuts them down',
    skills:['cleave','leap','lance','well','guard','harrow'],start:{l:'cleave',r:'leap',e:'lance'},big:'harrow',x:.24,
    pas:['Blood Debt','Every enemy that Void Cleave or Rift Leap hits gives back some of your Life'],dash:['Shoulder Charge','Run straight through enemies, hurting them and knocking them aside'],
    st:{life:75,dr:15,lok:1},stTxt:'Much tougher, but has to get close',weapons:['Notched Blade','Gravesteel Sword','Hollow Greatsword'],
    kit:[['weapon','Notched Blade','Squire\'s Blade',[['vdmg',10],['life',10]]],['armor','Scaled Vest','Dented Vest',[['dr',2],['life',12]]]]},
};
const CL=()=>CLASSES[prog.look]||CLASSES.storm, HEROES=Object.entries(CLASSES).map(([id,c])=>({id,n:c.n,c:c.c}));
Object.assign(IMPL,{'Charred Branch':['dmg',4,10],'Cinder Staff':['area',5,10],'Sunfire Scepter':['crit',2,4],'Notched Blade':['dmg',4,10],'Gravesteel Sword':['life',10,20],'Hollow Greatsword':['crit',2,4]});
const NEWBASES=[...CLASSES.ember.weapons,...CLASSES.void.weapons];
Object.assign(SKILLS,{
  tempest:{n:'Tempest',el:'bolt',lv:24,mana:24,cd:8,dmg:62,d:'A thunderstorm gathers at the cursor. For 5 seconds its lightning keeps striking whoever stands under it.'},
  cinder:{n:'Cinder Bolt',el:'fire',lv:1,mana:0,cd:.4,dmg:27,d:'Throw a ball of fire that bursts on the first enemy it meets. Costs nothing, and every enemy hit gives 3 mana back.'},
  combust:{n:'Combust',el:'fire',lv:12,mana:15,cd:2.4,dmg:78,d:'Every burning enemy near the cursor blows up, and sets others on fire. The more that burn, the bigger it gets.'},
  phoenix:{n:'Phoenix',el:'fire',lv:24,mana:20,cd:5,dmg:120,d:'A bird of fire flies out and comes back to you. It burns everything it passes, both ways.'},
  cleave:{n:'Void Cleave',el:'void',lv:1,mana:0,cd:.38,dmg:37,d:'Swing your blade through everything in front of you. Costs nothing, and every enemy hit gives 2 mana back.'},
  leap:{n:'Rift Leap',el:'void',lv:1,mana:12,cd:2.2,dmg:62,d:'Jump to the cursor and crash down on whatever is there. Nothing can hurt you in the air.'},
  guard:{n:'Umbral Guard',el:'void',lv:12,mana:20,cd:10,dmg:26,d:'Shadows close around you for 6 seconds. They soak up damage worth 35% of your Life and tear at everything close.'},
  harrow:{n:'Harrow',el:'void',lv:24,mana:18,cd:3.6,dmg:135,d:'Spikes of void tear through the ground in a long line and throw everything on it into the air.'},
});
for(const [id,o] of Object.entries({arc:{lv:1},totem:{lv:4},orb:{lv:12},wave:{lv:1,mana:12,cd:1.3,dmg:44},cyclone:{lv:4},lance:{lv:1,mana:12,cd:1,dmg:72},well:{lv:4}}))Object.assign(SKILLS[id],o);
for(const c in CLASSES)for(const k of CLASSES[c].skills)SKILLS[k].cls=c;
Object.assign(MODS,{
  tempest:[[['Moving Front','The storm follows your cursor'],['Wide Front','The storm covers 40% more ground']],[['Lightning Rod','Every strike also hurts enemies around it'],['Frozen Rain','Strikes chill, and often freeze']]],
  cinder:[[['Twin Cinders','Throws 2 bolts at 65% damage each'],['Rolling Flame','Goes through 2 enemies and bursts on each one']],[['Flashpoint','The burst is 45% wider'],['Hot Coals','Leaves a small patch of burning ground']]],
  combust:[[['Flash Fire','Enemies that are not burning blow up too, at 60% damage'],['Chain Reaction','Each blast is 35% wider']],[['Fuel','Every blast gives back 3 mana'],['Burn Out','60% more damage, but it puts the fires out']]],
  phoenix:[[['Second Flight','It flies out twice'],['Great Wings','50% wider']],[['Rebirth','Bursts when it comes back, and heals 10% of your Life'],['Trail of Ash','The ground under its path burns']]],
  cleave:[[['Full Circle','Hits everything around you'],['Long Shadow','Reaches 40% further']],[['Third Strike','Every third swing hits twice as hard and throws a shadow blade'],['Drain','Gives back twice as much Life']]],
  leap:[[['Long Leap','Jumps 50% further and recovers 25% faster'],['Crater','The landing hits a 35% wider area']],[['Dark Landing','A small Gravity Well opens where you land'],['Unbroken','Take 30% less damage for 3 seconds after landing']]],
  guard:[[['Heavy Shroud','Soaks up 60% more damage'],['Long Shroud','Lasts 4 seconds longer']],[['Collapse','Blows up when it ends or breaks'],['Thirst','Heals you for every enemy it tears at']]],
  harrow:[[['Fan','Three lines at 55% damage each'],['Far Reach','The line is 60% longer']],[['Second Harvest','The spikes come up again, at 60% damage'],['Grasp','Holds whatever it hits in place for a moment']]],
});
// Relic powers that speak about one hero's skills mean something of their own for the others
const POWER={
  ember:{sparks:'Cinder Bolt throws 2 more bolts',echo:'Pyre Wave rolls out a second time',step:'Flame Dash bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of fire, at most every 1.5 seconds',hollow:'Combust deals double damage'},
  void:{sparks:'Void Cleave throws 3 shadow blades',echo:'Rift Leap crashes down a second time',twin:'Void Lance strikes twice',step:'Shoulder Charge bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of void, at most every 1.5 seconds',wheel:'Three shadow blades circle you at all times',star:'Every kill calls down a seeking starfall\nHarrow recovers 60% faster'},
  storm:{twin:'Storm Arc also strikes a second enemy',hollow:'Glacial Orb deals double damage',wheel:'Three blades of ice circle you at all times',star:'Every kill calls down a seeking starfall\nTempest recovers 60% faster'},
};
const descOf=r=>r.special?(POWER[prog.look]&&POWER[prog.look][r.special])||([...RELICS,...STARS].find(x=>x.special===r.special)||r).desc:r.desc;
const ELK={sdmg:'bolt',ndmg:'frost',mdmg:'fire',vdmg:'void'},foreign=k=>ELK[k]&&!CL().els.includes(ELK[k]),ownEl=k=>foreign(k)?EL[CL().el].k:k; // element stats a hero cannot use become their own
const EXTRA={storm:v=>`Spark Volley fires +${v} Spark${v>1?'s':''}`,ember:v=>`Cinder Bolt throws +${v} bolt${v>1?'s':''}`,void:v=>`Void Cleave throws +${v} shadow blade${v>1?'s':''}`};
AFFBY.xproj.f=v=>EXTRA[prog.look](v);AFFBY.dmg.f=v=>`+${v}% Damage`;
