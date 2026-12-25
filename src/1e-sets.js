// ============================================================ legendary sets: every build has one. Two pieces and three pieces give stats, four pieces a power that changes how it plays
// a set counts powers and not names, so a power moved into a rare item still counts for its set
const NEWLEG=[
  {name:'Skinwire Robe',slot:'armor',base:'Wayfarer Robe',cls:'storm',b:'thunder',aff:[['sdmg',30],['life',50]],special:'static',desc:'Lightning jumps from you to 3 enemies near you every second'},
  {name:'Hood of First Snow',slot:'helm',base:'Threadbare Hood',cls:'storm',b:'frost',aff:[['ndmg',35],['area',10]],special:'fsnow',desc:'Frozen enemies take 30% more damage'},
  {name:"Carver's Hands",slot:'gloves',base:'Studded Grips',cls:'storm',b:'totem',aff:[['tot',35],['cast',10]],special:'carver',desc:'Your totems attack 30% faster'},
  {name:'Bark of the Old Grove',slot:'armor',base:'Scaled Vest',cls:'storm',b:'totem',aff:[['life',60],['tot',25]],special:'bark',desc:'You take 6% less damage for each of your totems, up to 30%'},
  {name:'Cinder Mitts',slot:'gloves',base:'Channeler Gloves',cls:'ember',b:'burn',aff:[['mdmg',30],['cast',12]],special:'mitts',desc:'Everything you set on fire burns twice as hard'},
  {name:'Stone from the Sky',slot:'amulet',base:'Moon Pendant',cls:'ember',b:'sky',aff:[['cmul',35],['mdmg',30]],special:'stonesky',desc:'Critical hits sometimes call down a small Meteor'},
  {name:"Bladecaller's Wraps",slot:'gloves',base:'Linen Wraps',cls:'ember',b:'dance',aff:[['mel',35],['life',40]],special:'wraps',desc:'You take 2% less damage for each blade around you, up to 30%'},
  {name:'Helm of the Red Moon',slot:'helm',base:'Iron Visage',cls:'void',b:'reaver',aff:[['vdmg',35],['life',40]],special:'redhelm',desc:'Enemies below 30% Life take 40% more damage'},
  {name:"The Butcher's Plate",slot:'armor',base:'Warden Plate',cls:'void',b:'reaver',aff:[['life',65],['cast',10]],special:'butcher',desc:'Every kill makes you take 3% less damage for 4 seconds, up to 30%'},
  {name:'Grasp of the Gate',slot:'gloves',base:'Studded Grips',cls:'void',b:'warden',aff:[['vdmg',35],['life',45]],special:'gate',desc:'You deal 40% more damage while Dark Shield is up'},
  {name:'The Unmoved',slot:'helm',base:'Iron Visage',cls:'void',b:'warden',aff:[['life',70],['dr',5]],special:'unmoved',desc:'You take 25% less damage while you stand still'},
  {name:'Robe of the Empty Sky',slot:'armor',base:'Wayfarer Robe',cls:'void',b:'caller',aff:[['vdmg',35],['life',50]],special:'esky',desc:'Every 10th kill throws 8 dark blades in all directions'},
];
for(const r of NEWLEG){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...NEWLEG);
{const at=['choir','weaver','gorehide','colossus','matriarch','regent','warlord','firebelly','maw','archon','packmother','sovereign'];NEWLEG.forEach((r,i)=>{HOME[r.name]=at[i];});}
// s2, s3: the stats. dmgP and lifeP are percentages of everything you have. t4: what four pieces do, the simulation asks for ST.sp.set4 by the build
const SETS={
  thunder:{n:'Crown of the Storm', p:['coil','eye','step','static'],     s2:{cast:15},s3:{crit:10,dmgP:10},t4:'Critical hits call down lightning that strikes everything around the enemy'},
  frost:  {n:'First Winter',       p:['glacier','snow','echo','fsnow'],  s2:{cold:60},s3:{area:25,ares:15},t4:'Cold enemies burst into ice when they die and chill everything near them'},
  totem:  {n:'The Old Grove',      p:['king','root','carver','bark'],    s2:{tot:60},s3:{flat:15,lifeP:15},t4:'Every totem calls down a heavy strike of lightning every 2 seconds'},
  burn:   {n:'Ashes of Home',      p:['veil','match','trail','mitts'],   s2:{dot:60},s3:{area:25,ares:15},t4:'Burning enemies explode when they die'},
  sky:    {n:'The Fallen Sky',     p:['crown','comet','twin','stonesky'],s2:{cmul:40},s3:{aoe:60,dmgP:10},t4:'A Meteor falls on an enemy near you every 2 seconds'},
  dance:  {n:'The Burning Dance',  p:['thirteen','dervish','wheel','wraps'],s2:{mel:60},s3:{move:15,ares:15},t4:'You throw a ring of fire every second while you fight'},
  reaver: {n:'Red Harvest',        p:['grave','moon','redhelm','butcher'],s2:{flat:15},s3:{cast:15,lifeP:15},t4:'Every kill heals you and sends 2 dark blades at other enemies'},
  warden: {n:'The Last Gate',      p:['shell','vow','gate','unmoved'],   s2:{lifeP:20},s3:{thorn:40,ares:15},t4:'When something hits you, spikes burst out around you and you heal'},
  caller: {n:'Empty Heaven',       p:['edge','loop','hollow','esky'],    s2:{pro:60},s3:{mana:30,dmgP:10},t4:'A Black Hole opens under your enemies every 4 seconds'},
  venom:  {n:'The Plague Hunter',  p:['needle','vcoil','pcoat','beak','nest','fen'],s2:{dot:60},s3:{tdmg:60,lifeP:15},t4:'Poisoned enemies burst when they die and poison everything near them'},
  shade:  {n:'Murder of Ravens',   p:['bmirror','hoodm','hands2','ravens','quiet'],s2:{cln:60},s3:{area:25,ares:15},t4:'4 clones attack the enemies near you every 3 seconds'},
  blinker:{n:'The Swift Blade',    p:['katana','stepless','hbreath','crest','lightf','quickh'],s2:{crit:10},s3:{cmul:40,dmgP:10},t4:'Every Flash Strike cuts everything around you a second time'},
};
const SETBY={};for(const k in SETS){SETS[k].id=k;for(const p of SETS[k].p)SETBY[p]=SETS[k];}
const setPiece=p=>RELICS.find(r=>r.special===p),setCount=(S,eq=inv.equip)=>S.p.filter(p=>SLOTS.some(s=>eq[s]&&eq[s].special===p)).length;
const setsOn=(eq=inv.equip)=>Object.values(SETS).map(S=>[S,setCount(S,eq)]).filter(e=>e[1]>=2);
// the bonuses go into the stats like anything else you wear. A four piece power only works for the build it belongs to
function setStats(s,eq){s.dmgP=s.lifeP=0;s.set4=null;for(const [S,n] of setsOn(eq)){for(const o of [S.s2,n>=3&&S.s3])for(const k in o||{})s[k]=(s[k]||0)+o[k];if(n>=4&&S.id===BU().id)s.set4=S.id;}}
const SETP={dmgP:v=>`${v}% more damage`,lifeP:v=>`${v}% more Life`},setTxt=o=>Object.entries(o).map(([k,v])=>SETP[k]?SETP[k](v):fmtAff(k,v)).join(', ');
