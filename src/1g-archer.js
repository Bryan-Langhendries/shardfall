// ============================================================ the Archer: a fourth way to play the Rogue. The big arrow takes on the element of the talent path you walk
const ARROWN={none:['Burst Arrow','Bursts where it lands.'],bolt:['Lightning Arrow','Lightning jumps from it to 5 enemies.'],poison:['Toxic Arrow','Bursts into a cloud of poison.'],fire:['Fire Arrow','Explodes and leaves the ground burning.'],frost:['Ice Arrow','Breaks into 8 shards of ice and freezes.'],steel:['Steel Arrow','3 heavy arrows that go through everything.']},arrowEl=()=>shardEl('earrow')||'none';
Object.assign(SKILLS,{
  arrow:  {n:'Arrow',   el:'steel',tags:['pro'],      mana:0, cd:.32,dmg:33, x:.3, d:'Shoots 2 fast arrows.'},
  earrow: {get n(){return ARROWN[arrowEl()][0];},get d(){return ARROWN[arrowEl()][1]+(arrowEl()==='none'?' An element shard changes it.':'');},el:'steel',tags:['pro','aoe'],mana:9,cd:.6,dmg:82},
  sarrow: {n:'Splitting Arrow',get d(){return `Flies to your cursor and splits into ${splitN()} arrows. More with skill level and + Projectiles. One enemy takes 4 of them in full, the rest hit it softly.`;},el:'steel',tags:['pro'],mana:10,cd:.55,dmg:62,px:1,x:.1},
  multi:  {n:'Arrow Fan',    el:'steel',tags:['pro'],      mana:12,cd:1.2,dmg:52, d:'9 arrows in a wide fan.'},
  arain:  {n:'Arrow Rain',   el:'steel',tags:['pro','aoe'],mana:24,cd:8,  dmg:66, d:'45 arrows fall around your cursor.'},
});
Object.assign(MODS,{
  arrow: [[['Third Arrow','Arrows 2 → 3'],['Pierce','Pierces 1 → 4 enemies']],[['Seeking','Arrows fly to enemies'],['Strong Bow','Damage +30%']]],
  earrow:[[['Two Arrows','Arrows 1 → 2, 65% damage each'],['Bigger Burst','Area +35%']],[['Light Draw','Costs half the mana'],['Strong Bow','Damage +35%']]],
  sarrow:[[['More Splits','Splits into 3 more arrows'],['Split Again','Every arrow splits in 2 when it hits']],[['Seeking','The split arrows fly to enemies'],['Strong Bow','Damage +35%']]],
  multi: [[['More Arrows','Arrows 9 → 13'],['Full Circle','All around you']],[['Return','Arrows fly back to you'],['Strong Bow','Damage +35%']]],
  arain: [[['Long Rain','Arrows 45 → 65'],['Wide Rain','Area +35%']],[['Moving Rain','Follows your cursor'],['Heavy Arrows','Damage +35%']]],
});
{const K=['arrow','sarrow','earrow','multi','arain'];CLASSES.rogue.skills.push(...K);for(const k of K)SKILLS[k].cls='rogue';}
BUILDS.archer={id:'archer',cls:'rogue',n:'Archer',el:'steel',role:'One arrow becomes many. A shard changes the arrows',play:'Hold left click, and right click in the middle of the pack. Look for a bow with + Projectiles.',k:['arrow','sarrow','earrow','arain'],want:['pro','crit','cast','pdmg','prk','cmul'],up:['cast','crit','pdmg'],down:['life','area'],
  fit:{sarrow:[1,2],arrow:[2,1],earrow:[1,2],multi:[1,1],arain:[1,1]},pow:['Eagle Eye','20% more damage to enemies far away','eagle'],
  t:[[['Steady Hands','Your arrows go through 1 more enemy','steady'],['Quick Draw','Shoot faster',null,{cast:14}]],[LIVE.breath,LIVE.iron],LOOTING,[['Forked Arrows','Arrow arrows split when they hit','splitar'],['First Strike','50% more damage to healthy enemies','opener']],[['Storm of Arrows','Every 5th Arrow is also an Arrow Fan','stormar'],['Hawk','Arrow Rain is ready sooner with every kill','hawk']]]};
FIT.archer={n:'Projectile damage and speed',best:{pro:1.7,cast:1.4},low:['area','dot','cln','mel']};
{const b=BUILDS.archer,f=FIT.archer;b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k)&&k!=='dmg')];}
const ARCHREL=[
  {name:'The Long Quiet',slot:'weapon',base:'Serpent Blade',cls:'rogue',b:'archer',aff:[['pro',40],['cast',14]],special:'longq',desc:'A tall pale bow. Your big arrow and your Splitting Arrow fly a second time a moment later'},
  {name:'Hood of the Far Watch',slot:'helm',base:'Threadbare Hood',cls:'rogue',b:'archer',aff:[['crit',7],['life',40]],special:'fwatch',desc:'You deal 35% more damage to enemies far away'},
  {name:"Fletcher's Wraps",slot:'gloves',base:'Linen Wraps',cls:'rogue',b:'archer',aff:[['pro',30],['cast',12]],special:'fletch',desc:'Arrow shoots 2 more arrows'},
  {name:'Coat of Grey Feathers',slot:'armor',base:'Wayfarer Robe',cls:'rogue',b:'archer',aff:[['pro',30],['life',55]],special:'gfeath',desc:'Shooting gives you speed, up to 25% faster'},
];
for(const r of ARCHREL){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...ARCHREL);['weaver','matriarch','colossus','regent'].forEach((g,i)=>{HOME[ARCHREL[i].name]=g;});
SETS.archer={id:'archer',n:'The Grey Hunt',p:['longq','fwatch','fletch','gfeath'],s2:{pro:60},s3:{crit:10,dmgP:10},t4:'Arrows rain on an enemy near you every 3 seconds'};for(const p of SETS.archer.p)SETBY[p]=SETS.archer;
// how many arrows one Splitting Arrow becomes: one more for every 4 skill levels, and one for every + Projectile you wear
const splitN=()=>Math.min(22,6+Math.floor((prog.ranks.sarrow||0)/4)+(up('sarrow',0)===1?3:0)+(ST&&ST.xproj||0)+(ST&&ST.sp.scatter?4:0));
// bows: only an Archer finds them. The better the bow, the more arrows
const BOWS=['Hunting Bow','Recurve Bow','Longbow','Horn Bow','Thorn Bow','War Bow','Star Bow'],BOWLV=[1,4,8,12,16,22,28],bowPool=il=>BOWS.filter((_,i)=>il>=BOWLV[i]&&!(i<2&&il>=28));
Object.assign(IMPL,{'Hunting Bow':['xproj',1,1],'Horn Bow':['xproj',1,2],'Star Bow':['xproj',2,3],'Recurve Bow':['cast',5,9],'Longbow':['pro',10,20],'Thorn Bow':['dot',10,18],'War Bow':['cmul',14,26]});AFFBY.xproj.cap=1;
const weaponPool=il=>prog.look==='hunt'?bowPool(il):CL().weapons;
const BOWREL=[{name:'Thousand Feathers',slot:'weapon',base:'Star Bow',cls:'rogue',b:'archer',late:1,aff:[['pro',45],['xproj',2],['crit',7]],special:'scatter',desc:'Splitting Arrow splits into 4 more arrows'}];
RELICS.push(...BOWREL);HOME['Thousand Feathers']='sovereign';
