// ============================================================ the three heroes. Each has skills nobody else has, a passive and a dash
// st: bonuses from level 1. big: the skill that Starforged powers speed up
const CLASSES={
  storm:{n:'Stormcaller',c:'#69d2ff',rgb:0x69d2ff,el:'bolt',els:['bolt','frost'],role:'Lightning and ice, from far away',
    skills:['spark','arc','strike','tempest','fbolt','nova','orb','blizzard','ball','totem','field','colossus'],start:{l:'spark',r:'arc',e:null},big:'tempest',
    pas:['Echo','Every 6th spell casts twice'],dash:['Blink','Leaves lightning behind'],
    st:{mreg:30,cast:4},stTxt:'More mana',weapons:['Ashwood Wand','Runed Rod','Gloam Scepter'],
    kit:[['weapon','Ashwood Wand','Apprentice Wand',[['dmg',10],['mana',8]]],['ring','Opal Ring','Copperlight Ring',[['mreg',12]]]]},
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
};
const CL=()=>CLASSES[prog.look]||CLASSES.storm, HEROES=Object.entries(CLASSES).map(([id,c])=>({id,n:c.n,c:c.c}));
Object.assign(IMPL,{'Charred Branch':['dmg',4,10],'Cinder Staff':['area',5,10],'Sunfire Scepter':['crit',2,4],'Notched Blade':['dmg',4,10],'Gravesteel Sword':['life',10,20],'Hollow Greatsword':['crit',2,4]});
const NEWBASES=[...CLASSES.ember.weapons,...CLASSES.void.weapons];
for(const c in CLASSES)for(const k of CLASSES[c].skills)SKILLS[k].cls=c;
// Relic powers that speak about one hero's skills mean something of their own for the others
const POWER={
  ember:{echo:'Fire Wave rolls out a second time',step:'Flame Dash bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of fire, at most every 1.5 seconds',hollow:'Combust deals double damage'},
  void:{echo:'Leap Slam crashes down a second time',twin:'Void Beam strikes twice',step:'Shoulder Charge bursts at both ends and recovers 40% faster',thorn:'Being hit releases a free ring of void, at most every 1.5 seconds',wheel:'Three shadow blades circle you at all times',star:'Every kill calls down a seeking starfall\nBlack Hole recovers 60% faster'},
  storm:{twin:'Chain Lightning also strikes a second enemy',hollow:'Frost Orb deals double damage',wheel:'Three blades of ice circle you at all times',star:'Every kill calls down a seeking starfall\nThunderstorm recovers 60% faster'},
};
const descOf=r=>r.special?(POWER[prog.look]&&POWER[prog.look][r.special])||([...RELICS,...STARS].find(x=>x.special===r.special)||r).desc:r.desc;
const ELK={sdmg:'bolt',ndmg:'frost',mdmg:'fire',vdmg:'void'},foreign=k=>ELK[k]&&!CL().els.includes(ELK[k]),ownEl=k=>foreign(k)?(k.endsWith('rk')?RKS[CL().el]:EL[CL().el].k):k; // element stats a hero cannot use become their own
// extra ranks and tag damage: gear that speaks the words you see under a spell
const RKS={bolt:'srk',frost:'nrk',fire:'mrk',void:'vrk'},TAGS=['pro','aoe','mel','tot'];for(const e in RKS)ELK[RKS[e]]=e;
AFFBY.dmg.f=v=>`+${v}% Damage`;
const useless=k=>foreign(k)||TAGS.includes(k)&&!CL().skills.some(s=>SKILLS[s].tags.includes(k)); // never rolls on gear this hero finds
// which spells a modifier makes stronger
const boosts=(a,k)=>{const s=SKILLS[k];return a===EL[s.el].k||a===RKS[s.el]||s.tags.includes(a)||a==='xproj'&&!s.mana;};
