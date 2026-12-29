// ============================================================ the Dawn Priest: light that heals you and burns everything else. Three ways to play, and one element of its own
EL.holy={n:'Light',k:'ldmg',c:'#ffe49a',rgb:0xc8963a};RKS.holy='lrk';ELK.ldmg=ELK.lrk='holy';
AFF.push({id:'ldmg',f:v=>`${v}% increased Light Damage`,min:10,max:40,w:4},{id:'lrk',f:v=>`+${v} to Light Skills`,min:1,max:5,w:4},{id:'heal',f:v=>`${v}% increased Healing`,min:8,max:30,w:5});
for(const a of AFF)AFFBY[a.id]=a;
FITBY.heal=['sun'];FITBY.cln.push('sun');AFFBY.cln.f=v=>`${v}% increased ${prog.look==='sun'?'Spirit':'Clone'} Damage`;
Object.assign(SKILLS,{
  smite:   {n:'Smite',          el:'holy',tags:['pro'],mana:0, cd:.38,dmg:58, x:.4, d:'Shoots a ball of light. Every hit heals you a little.'},
  hnova:   {n:'Holy Nova',      el:'holy',tags:['aoe'],mana:13,cd:.8, dmg:58, d:'Light bursts out of you. Heals you for every enemy it hits.'},
  hground: {n:'Holy Ground',    el:'holy',tags:['aoe'],mana:18,cd:7,  dmg:27, d:'Burns enemies for 6 seconds, and heals you while you stand in it.'},
  dawn:    {n:'Daybreak',       el:'holy',tags:['aoe'],mana:28,cd:10, dmg:66, d:'A beam of sunlight follows your cursor for 4 seconds.'},
  ray:     {n:'Ray of Light',   el:'holy',tags:['aoe'],mana:0, cd:.3, dmg:40, x:.3, d:'A short ray that goes through everything.'},
  barrier: {n:'Holy Barrier',   el:'holy',tags:['aoe'],mana:16,cd:6,  dmg:150,d:'Fills your Energy Shield and blocks damage for 6 seconds, then explodes.'},
  halo:    {n:'Halo',           el:'holy',tags:['pro'],mana:11,cd:1.3,dmg:66, d:'A ring of light flies out and comes back. Hits refill your Energy Shield.'},
  wrath:   {n:'Judgement',      el:'holy',tags:['aoe'],mana:20,cd:7,  dmg:190,d:'Turns all your Energy Shield into one explosion. More shield, more damage.'},
  sbolt:   {n:'Spirit Bolt',    el:'holy',tags:['pro'],mana:0, cd:.4, dmg:30, x:.3, d:'2 small spirits that find enemies on their own.'},
  sspark:  {n:'Sunspark',       el:'holy',tags:['pro'],mana:0, cd:.42,dmg:40, x:.25,d:'Throws 4 sparks that wander about, bounce off walls and last 2 seconds. One more spark for every 2 auras you have on.'},
  guardian:{n:'Guardian Spirit',el:'holy',tags:[],     mana:12,cd:1.8,dmg:66, d:'Calls a spirit that fights for you, up to 3. All of them charge at your cursor.'},
  bless:   {n:'Blessing',       el:'holy',tags:[],     mana:18,cd:12, dmg:0,  d:'8 seconds of faster skills and 20% more damage. Heals you.'},
  host:    {n:'Heavenly Host',  el:'holy',tags:['aoe'],mana:26,cd:10, dmg:62, d:'22 spirits come down on the pack at your cursor.'},
  hammer:  {n:'Hammer of Dawn', el:'holy',tags:['aoe'],mana:24,cd:9,  dmg:470,wind:1.1,d:'A giant hammer falls from the sky. What survives is stunned.'},
});
const STRONGL=['Bright Light','Damage +35%'];
Object.assign(MODS,{
  smite:   [[['Three Balls','Balls 1 → 3, 55% damage each'],['Pierce','Goes through 4 enemies']],[['Seeking','Flies to enemies'],['Mercy','Heals 2× as much']]],
  hnova:   [[['Wide Nova','Area +40%'],['Second Nova','Bursts again at half strength']],[['Mercy','Heals 2× as much'],['Blinding','Sometimes stuns enemies']]],
  hground: [[['Long Light','Lasts 6 → 10 seconds'],['Wide Light','Area +40%']],[['Walk in Light','Follows you'],STRONGL]],
  dawn:    [[['Long Day','Lasts 4 → 6 seconds'],['Wide Sun','Area +40%']],[['Warm Light','Heals you while it burns enemies'],STRONGL]],
  ray:     [[['Three Rays','Rays 1 → 3, 55% damage each'],['Long Ray','Reaches 40% further']],[['Refill','Hits refill your Energy Shield'],STRONGL]],
  barrier: [[['Thick Barrier','Blocks 60% more'],['Big Burst','Explosion area +40%']],[['Quick Barrier','Ready 35% sooner'],['Heavy Burst','Explosion damage +60%']]],
  halo:    [[['Two Halos','Halos 1 → 2, 65% damage each'],['Big Halo','40% wider']],[['Quick Halo','Ready 40% sooner'],STRONGL]],
  wrath:   [[['Keep Half','Uses only half your Energy Shield'],['Wide Wrath','Area +40%']],[['Awe','Stuns everything it hits'],STRONGL]],
  sbolt:   [[['Third Spirit','Spirits 2 → 3'],['Pierce','Each spirit hits 3 enemies']],[['Mercy','Hits heal you a little'],STRONGL]],
  sspark:  [[['Long Sparks','They last 2 → 3 seconds'],['Pierce','Each spark goes through 2 enemies']],[['All Around','2 more sparks, and they fly out in every direction'],STRONGL]],
  guardian:[[['Fast Spirits','Your spirits attack 40% faster'],['Wide Wings','They hit a 40% wider area']],[['Explosive','Their charge ends in an explosion'],STRONGL]],
  bless:   [[['Long Blessing','Lasts 8 → 12 seconds'],['Quick Blessing','Ready 35% sooner']],[['Mercy','Heals 2× as much'],['Zeal','30% more damage, not 20%']]],
  host:    [[['Greater Host','Spirits 22 → 32'],['Wide Host','Area +40%']],[['Follow Me','They come down where you aim'],STRONGL]],
  hammer:  [[['Wide Hammer','Area +40%'],['Holy Ground','Leaves Holy Ground behind']],HARD_()],
});
function HARD_(){return [['Full Swing','Damage +40%'],['Quick Hands','Wind-up 30% shorter']];}
CLASSES.sun.skills.push('smite','hnova','hground','dawn','ray','barrier','halo','wrath','sbolt','sspark','guardian','bless','host','hammer');for(const k of CLASSES.sun.skills)SKILLS[k].cls='sun';
Object.assign(BUILDS,{
  light:{id:'light',cls:'sun',n:'Light Priest',el:'holy',role:'Heals so much that it hurts the others',play:'Walk into the pack and hold right click. Healing you do not need bursts out of you as light.',k:['smite','hnova','hground','dawn'],want:['heal','ldmg','lrk','area','aoe','mreg'],up:['area','mreg','ldmg'],down:['crit','cmul'],
    fit:{smite:[1,2],hnova:[1,1],hground:[2,1],dawn:[2,1]},pow:['Overflow','Your bursts of light are 80% stronger and wider','overfl'],
    t:[[['Bright Smite','Smite explodes when it hits','brsm'],['Quick Prayer','Faster skills',null,{cast:14}]],[LIVE.iron,LIVE.breath],LOOTING,[['Full Heart','Bursts of light come 2× as often','ovfl'],['Judged','Enemies in Holy Ground take 30% more damage','hweak']],[['Sunrise','Every 10th kill calls a small beam of sunlight','sunrise'],['Last Light','Death heals you instead, once every 60 seconds','lastl']]]},
  aegis:{id:'aegis',cls:'sun',n:'Shield Priest',el:'holy',role:'Energy Shield is armour and weapon in one',play:'Keep your Energy Shield up. When it is full, R turns it into one explosion, and E fills it again.',k:['ray','halo','barrier','wrath'],want:['es','cast','ldmg','lrk','mreg','aoe'],up:['cast','ldmg','mreg'],down:['crit','cmul'],
    fit:{ray:[1,1],halo:[1,1],barrier:[1,1],wrath:[1,2]},pow:['Bright Shield','20% more damage while your Energy Shield is up','bshield',{es:40}],
    t:[[['Reflection','What hits you is hit by light','rflct'],['Thick Light','A lot more Energy Shield',null,{es:80}]],[LIVE.stone,LIVE.breath],LOOTING,[['Second Halo','Halo flies out twice','thalo'],['Radiance','Burns enemies near you while your Energy Shield is up','radi']],[['Unbreakable','When your Energy Shield breaks, it bursts and half of it comes back. Every 8 seconds','unbrk'],['Pure Wrath','Judgement deals 60% more damage','pwrath']]]},
  spirit:{id:'spirit',cls:'sun',n:'Spirit Caller',el:'holy',role:'Spirits of light fight at your side',play:'Your guardian spirits fight on their own. Right click sends them all at your cursor.',k:['sbolt','guardian','bless','host'],want:['cln','cast','ldmg','lrk','pro','heal'],up:['cast','ldmg','mana'],down:['crit','cmul'],
    fit:{sbolt:[1,2],guardian:[1,2],bless:[1,2],host:[1,2]},pow:['Soul Keeper','Guardian spirits come on their own and stay with you','keepsp'],
    t:[[['Fourth Guardian','Guardian spirits 3 → 4','gfour'],['Fierce Spirits','Spirits hit 35% harder','fierce']],[LIVE.blood,LIVE.breath],LOOTING,[['Returning Souls','Kills sometimes call another spirit','souls'],['Soul Bond','You take 6% less damage for each guardian spirit','bond']],[['Burning Souls','Spirits explode when they vanish','shboom'],['Endless Blessing','Kills make Blessing last longer','lbless']]]},
});
Object.assign(FIT,{
  light: {n:'Healing and size',            best:{heal:1.5,area:1.4},low:['crit','cmul','flat'],by:['heal',10,1]},
  aegis: {n:'Energy Shield and speed',     best:{es:1.4,cast:1.3},  low:['crit','cmul','area'],by:['es',50,4]},
  spirit:{n:'Spirit damage and speed',     best:{cln:2.2,cast:1.4}, low:['crit','cmul','flat','area']},
});
for(const id of ['light','aegis','spirit']){const b=BUILDS[id],f=FIT[id];b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k))];}
const SUNREL=[
  {name:'First Light',slot:'weapon',base:'Dawn Scepter',cls:'sun',b:'light',aff:[['heal',40],['ldmg',40]],special:'flight',desc:'Smite shoots 2 more balls of light'},
  {name:'Halo of the Long Morning',slot:'helm',base:'Seer Circlet',cls:'sun',b:'light',aff:[['ldmg',30],['area',12]],special:'hmorn',desc:'Holy Nova bursts a second time'},
  {name:'Robe of the Longest Day',slot:'armor',base:'Wayfarer Robe',cls:'sun',b:'light',aff:[['heal',30],['life',55]],special:'lday',desc:'A small Holy Ground follows you at all times'},
  {name:'Open Hands',slot:'gloves',base:'Channeler Gloves',cls:'sun',b:'light',aff:[['ldmg',30],['cast',12]],special:'ohand',desc:'All your healing is 40% stronger'},
  {name:'Discus of Noon',slot:'weapon',base:'Sunlit Staff',cls:'sun',b:'aegis',aff:[['ldmg',40],['cast',14]],special:'noond',desc:'Halo is 40% wider and hits 50% harder'},
  {name:'Crown of Clear Glass',slot:'helm',base:'Seer Circlet',cls:'sun',b:'aegis',aff:[['es',50],['ldmg',25]],special:'cglass',desc:'Your Energy Shield refills much sooner and 2× as fast'},
  {name:'The Gilded Wall',slot:'armor',base:'Warden Plate',cls:'sun',b:'aegis',aff:[['es',70],['ldmg',25]],special:'gwall',desc:'The explosion of Holy Barrier is 2× as strong and heals you'},
  {name:'Grips of Mercy',slot:'gloves',base:'Channeler Gloves',cls:'sun',b:'aegis',aff:[['cast',14],['es',35]],special:'gmercy',desc:'Ray of Light refills your Energy Shield with every hit'},
  {name:'Lantern of Souls',slot:'weapon',base:'Birch Crook',cls:'sun',b:'spirit',aff:[['cln',40],['ldmg',35]],special:'lsoul',desc:'Spirit Bolt sends 2 more spirits'},
  {name:'Veil of Quiet Wings',slot:'helm',base:'Threadbare Hood',cls:'sun',b:'spirit',aff:[['cln',35],['es',40]],special:'qwing',desc:'You have 1 more guardian spirit'},
  {name:"The Mourner's Coat",slot:'armor',base:'Wayfarer Robe',cls:'sun',b:'spirit',aff:[['life',60],['cln',30]],special:'mcoat',desc:'You take 5% less damage for each guardian spirit'},
  {name:'Hands That Guide',slot:'gloves',base:'Linen Wraps',cls:'sun',b:'spirit',aff:[['cln',30],['cast',14]],special:'hguide',desc:'Your guardian spirits strike 2× as often'},
];
for(const r of SUNREL){r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){if(id==='cmul'||id==='crit')continue;const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
RELICS.push(...SUNREL);['regent','matriarch','choir','maw','colossus','weaver','archon','gorehide','sovereign','packmother','warlord','firebelly'].forEach((g,i)=>{HOME[SUNREL[i].name]=g;});
Object.assign(SETS,{
  light: {id:'light', n:'The First Morning',p:['flight','hmorn','lday','ohand'],   s2:{heal:50},s3:{area:25,dmgP:10}, t4:'A beam of sunlight falls on an enemy near you every 2 seconds'},
  aegis: {id:'aegis', n:'The Golden Wall',  p:['noond','cglass','gwall','gmercy'], s2:{es:100}, s3:{cast:15,ares:15}, t4:'A ring of light bursts out of you every 1.5 seconds while your Energy Shield is up'},
  spirit:{id:'spirit',n:'The Quiet Choir',  p:['lsoul','qwing','mcoat','hguide'],  s2:{cln:60}, s3:{cast:15,lifeP:15},t4:'3 more spirits attack enemies near you every 3 seconds'},
});
for(const id of ['light','aegis','spirit'])for(const p of SETS[id].p)SETBY[p]=SETS[id];
