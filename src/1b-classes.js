// ============================================================ the heroes. Each has skills nobody else has, a passive and a dash
// st: bonuses from level 1. big: the skill that Starforged powers speed up
const CLASSES={
  storm:{n:'Stormcaller',c:'#69d2ff',rgb:0x69d2ff,el:'bolt',els:['bolt','frost'],role:'Lightning and ice, from far away',
    skills:['spark','arc','strike','tempest','fbolt','nova','orb','blizzard','ball','totem','field','colossus'],start:{l:'spark',r:'arc',e:null},big:'tempest',
    pas:['Echo','Every 6th spell casts twice'],dash:['Blink','Leaves lightning behind'],
    st:{mreg:30,cast:4},stTxt:'More mana',weapons:['Ashwood Staff','Runed Rod','Gloam Scepter'],
    kit:[['weapon','Ashwood Staff','Apprentice Wand',[['dmg',10],['mana',8]]],['ring','Opal Ring','Copperlight Ring',[['mreg',12]]]]},
  ember:{n:'Ember Witch',c:'#ff9050',rgb:0xff9050,el:'fire',els:['fire'],role:'Burns and blows up everything',
    skills:['flame','wave','combust','meteor','cinder','rain','phoenix','slash','cyclone','fjump','inferno'],start:{l:'flame',r:'wave',e:null},big:'meteor',
    pas:['Wildfire','Every kill makes you 1% stronger and faster, up to 25%'],dash:['Flame Dash','Leaves fire behind'],
    st:{cmul:30,area:10,life:-10},stTxt:'Bigger blasts, less Life',weapons:['Charred Branch','Cinder Staff','Sunfire Scepter'],
    kit:[['weapon','Charred Branch','Hearth Branch',[['mdmg',12],['area',5]]],['amulet','Bone Charm','Witch\'s Charm',[['cmul',12]]]]},
  void:{n:'Void Knight',c:'#c67aff',rgb:0xc67aff,el:'void',els:['void'],role:'Tough, and fights up close',
    skills:['cleave','leap','harrow','well','slam','guard','grip','quake','vblades','lance','swarm'],start:{l:'cleave',r:'leap',e:null},big:'well',
    pas:['Blood Debt','Your left click and Leap Slam heal you'],dash:['Shoulder Charge','Knocks enemies aside'],
    st:{life:75,dr:16,lok:1},stTxt:'Much more Life',weapons:['Notched Blade','Gravesteel Sword','Hollow Greatsword'],
    kit:[['weapon','Notched Blade','Squire\'s Blade',[['vdmg',10],['life',10]]],['armor','Scaled Vest','Dented Vest',[['dr',2],['life',12]]]]},
  rogue:{n:'Rogue',c:'#6fe8cc',rgb:0x3fd8b4,el:'shade',els:['shade','poison'],role:'Poison, shadow clones and a blade in every back',
    skills:['fangs','knives','gas','vburst','sslash','clones','smoke','myriad','tknife','flash','srush','frenzy'],start:{l:'fangs',r:'knives',e:null},big:'myriad',
    pas:['Killer Instinct','After a kill your next hit is always critical'],dash:['Shadow Step','Leaves a shadow behind that strikes'],
    st:{crit:5,move:8,dr:10,life:30},stTxt:'Faster, and more critical hits',weapons:['Rusty Dagger','Curved Dagger','Serpent Blade'],
    kit:[['weapon','Rusty Dagger','Cutpurse\'s Dagger',[['dmg',12],['crit',2]]],['boots','Soft Wraps','Quiet Wraps',[['move',4],['life',10]]]]},
  war:{n:'Warrior',c:'#e8604a',rgb:0xe8604a,el:'steel',els:['steel'],role:'Steel and nothing else: two weapons, a shield, or one huge axe',
    skills:[],start:{l:'dstrike',r:'wwind',e:null},big:'cata', // the skills are in src/1j-warrior.js
    pas:['Rage','Hitting and being hit fills your Rage. Full Rage gives 30% more damage'],dash:['Battle Charge','Throws aside and stuns what you run through'],
    st:{life:60,dr:14,mel:10},stTxt:'More Life and armour',weapons:['Hatchet','Soldier Blade','Raider Axe'],
    kit:[['weapon','Hatchet','Old Hatchets',[['dmg',10],['life',10]]],['armor','Scaled Vest','Patched Vest',[['dr',2],['life',12]]]]},
  sun:{n:'Dawn Priest',c:'#ffe08a',rgb:0xffd880,el:'holy',els:['holy'],role:'Heals, shields and burns with light',
    skills:[],start:{l:'smite',r:'hnova',e:null},big:'dawn', // the skills are in src/1h-priest.js
    pas:['Grace','Kills heal you. Healing you do not need bursts out of you as light'],dash:['Step of Light','Heals you and burns what stood near you'],
    st:{es:35,mreg:25,life:10},stTxt:'Energy Shield and healing',weapons:['Birch Crook','Sunlit Staff','Dawn Scepter'],
    kit:[['weapon','Birch Crook','Novice\'s Crook',[['dmg',10],['mana',8]]],['armor','Wayfarer Robe','Plain White Robe',[['es',16],['life',8]]]]},
};
const CL=()=>CLASSES[prog.look]||CLASSES.storm, HEROES=Object.entries(CLASSES).map(([id,c])=>({id,n:c.n,c:c.c}));
Object.assign(IMPL,{'Charred Branch':['dmg',4,10],'Cinder Staff':['area',5,10],'Sunfire Scepter':['crit',2,4],'Notched Blade':['dmg',4,10],'Gravesteel Sword':['life',10,20],'Hollow Greatsword':['crit',2,4],'Rusty Dagger':['dmg',4,10],'Curved Dagger':['cast',4,8],'Serpent Blade':['crit',2,4],'Birch Crook':['dmg',4,10],'Sunlit Staff':['es',10,20],'Dawn Scepter':['heal',6,12]});
const NEWBASES=[...CLASSES.ember.weapons,...CLASSES.void.weapons];
for(const c in CLASSES)for(const k of CLASSES[c].skills)SKILLS[k].cls=c;
// Relic powers that speak about one hero's skills mean something of their own for the others
const POWER={
  ember:{echo:'Fire Wave rolls out a second time',step:'Flame Dash bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of fire, at most every 1.5 seconds',hollow:'Combust deals double damage'},
  void:{echo:'Leap Slam crashes down a second time',twin:'Void Beam strikes twice',step:'Shoulder Charge bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of void, at most every 1.5 seconds',wheel:'Three shadow blades circle you at all times',star:'Every kill calls down a seeking starfall\nBlack Hole recovers 60% faster'},
  rogue:{echo:'Your right click skill happens a second time',twin:'Your third skill happens a second time',hollow:'Your R skill deals double damage',step:'Shadow Step bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of shadow, at most every 1.5 seconds',wheel:'Three shadow knives circle you at all times',star:'Every kill calls down a seeking starfall\nYour R skill recovers 60% faster'},
  sun:{echo:'Your right click skill happens a second time',twin:'Your third skill happens a second time',hollow:'Your R skill deals double damage',step:'Step of Light bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of light, at most every 1.5 seconds',wheel:'Three blades of light circle you at all times',star:'Every kill calls down a seeking starfall\nYour R skill recovers 60% faster'},
  storm:{twin:'Chain Lightning also strikes a second enemy',hollow:'Frost Orb deals double damage',wheel:'Three blades of ice circle you at all times',star:'Every kill calls down a seeking starfall\nThunderstorm recovers 60% faster'},
};
const descOf=r=>r.special?(POWER[prog.look]&&POWER[prog.look][r.special])||([...RELICS,...STARS].find(x=>x.special===r.special)||r).desc:r.desc;
const ELK={sdmg:'bolt',ndmg:'frost',mdmg:'fire',vdmg:'void',tdmg:'poison',hdmg:'shade'},foreign=k=>ELK[k]&&!CL().els.includes(ELK[k]),ownEl=k=>foreign(k)?(k.endsWith('rk')?RKS[CL().el]:EL[CL().el].k):k; // element stats a hero cannot use become their own
// extra ranks and tag damage: gear that speaks the words you see under a spell
const RKS={bolt:'srk',frost:'nrk',fire:'mrk',void:'vrk',poison:'trk',shade:'hrk'},TAGS=['pro','aoe','mel','tot'];for(const e in RKS)ELK[RKS[e]]=e;
AFFBY.dmg.f=v=>`${v}% increased Damage`;
const useless=k=>PEN[k]?!penUse(k):k==='tot'?prog.look!=='storm'&&!totOn():foreign(k)&&!UNI.includes(k)||FITBY[k]&&!FITBY[k].includes(prog.look)&&!(k==='dot'&&(elOn('poison')||elOn('fire')))&&!(k==='cold'&&elOn('frost'))||TAGS.includes(k)&&!CL().skills.some(s=>SKILLS[s].tags.includes(k)); // never rolls on gear this hero finds
// which spells a modifier makes stronger
const boosts=(a,k)=>{const s=SKILLS[k];const tri=isTri(k),to=tri?null:skEl(k);return a===EL[s.el].k&&!(s.el==='steel'&&(tri||steelOff('steel',to)))||(tri?TRI.some(e=>a===EL[e].k):a===EL[to].k)||a===RKS[s.el]||s.tags.includes(a)||a==='xproj'&&(!s.mana||s.px||k==='multi');};
