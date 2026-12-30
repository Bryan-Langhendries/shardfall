// ============================================================ paths: what makes one hero of a class different from the next. Three for every class, one for every hero, and nothing else in the game gives these rules
// b: the four skills a new hero on this path starts with. t: what it gives at the start, at level 20 and at level 40
const ASCLV=[1,20,40],ASCCOST=()=>100+prog.level*10;
const ASC={
  arch:   {cls:'storm',b:'thunder',i:'well',n:'Archmage',s:'Mana is your weapon',t:['30% more mana, and every 20 mana gives 1% more damage. Above 600 mana it grows slower: 30% at 600, 44% at 2,000, 60% at 8,000','60% increased Mana Regeneration','30% of the damage you take comes off your mana first']},
  battle: {cls:'storm',b:'frost',i:'barrier',n:'Battle Mage',s:'A caster in the middle of the pack',t:['60% increased Energy Shield and 50 more. You deal 18% more damage to enemies close to you','+10% Chance to Block','While you have Energy Shield you deal 15% more damage']},
  elem:   {cls:'storm',b:'burn',i:'nova',n:'Elementalist',s:'Mix fire, ice and lightning',t:['Enemies take 10% more damage for each of these they suffer: burning, chilled, shocked','16% increased Area of Effect','Every hit has a 20% chance to also burn, chill or shock']},
  jug:    {cls:'void',b:'warden',i:'colossus',n:'Juggernaut',s:'Too big to stop',t:['20% increased Life, and you take 10% less damage','Nothing slows you down','Every 60 Life gives 1% more damage, up to 35%']},
  exec:   {cls:'void',b:'reaver',i:'slam',n:'Executioner',s:'Finishes what is wounded',t:['25% more damage to enemies below half their Life','+40% Critical Damage','Monsters below 12% Life die at once']},
  blood:  {cls:'void',b:'caller',i:'bburst',n:'Blood Knight',s:'Strongest close to death',t:['The less Life you have, the harder you hit, up to 40% more','Every kill heals 1% of your Life','15% increased Attack and Cast Speed']},
  assn:   {cls:'rogue',b:'blinker',i:'assn',n:'Assassin',s:'One perfect hit',t:['+8% Critical Chance, and 30% more damage to enemies that are not hurt yet','+50% Critical Damage','20% more damage to leaders and Guardians']},
  shad:   {cls:'rogue',b:'shade',i:'smoke',n:'Shadow',s:'Never where they strike',t:['10% chance to dodge a hit. After every dash you deal 25% more damage for 3 seconds','10% increased Movement Speed','Another 8% chance to dodge, and your dash comes back a third sooner']},
  plague: {cls:'rogue',b:'venom',i:'gas',n:'Plaguebearer',s:'Let the poison work',t:['Poison hurts 35% more','Poisoned enemies take 15% more damage from everything, and you dodge 12% of all hits while one is near you','When you dodge, everything near you is poisoned. Poisoned enemies that die sometimes leave a cloud of poison']},
  sharp:  {cls:'hunt',b:'archer',i:'mark',n:'Sharpshooter',s:'Far away and deadly',t:['The further away an enemy is, the harder you hit, up to 35% more','+6% Critical Chance, +25% Critical Damage','20% more damage to leaders and Guardians']},
  volley: {cls:'hunt',b:'archer',r:'multi',i:'multi',n:'Volley Master',s:'More arrows, always',t:['Skills that shoot more than once shoot 1 more','14% increased Attack and Cast Speed','And 1 more']},
  trapper:{cls:'hunt',b:'toxic',l:'trap',r:'setoff',i:'trap',n:'Trapper',s:'Lay the traps, then set them all off',t:['Your traps hit 40% harder. Poison and burning hurt 30% more','8% increased Movement Speed, and you take 8% less damage','20% increased Area of Effect']},
  wild:   {cls:'war',b:'twin',i:'warcry',n:'Berserker',s:'All attack, no defence',t:['20% more damage and 10% increased Attack and Cast Speed, but you take 10% more damage','Every kill heals 1% of your Life','30% more damage below half your Life']},
  guard:  {cls:'war',b:'bulwark',i:'swall',n:'Guardian',s:'They break on your shield',t:['+12% Chance to Block, your limit for it is 10% higher, and you take 10% less damage','What hits you is hit back, together with everything near you','A fifth of your Life again as Energy Shield']},
  lord:   {cls:'war',b:'quaker',i:'fslam',n:'Warlord',s:'The bigger the pack, the better',t:['18% increased Area of Effect. Every enemy near you gives 3% more damage, up to 24%','Every hit has a 10% chance to stun','You take 10% less damage']},
  chainm: {cls:'war',b:'chains',i:'shackle',n:'Chain Master',s:'Nothing gets away',t:['What you hit with chains stays chained to you for 4 seconds, up to 5 at once. For each one you deal 8% more damage and take 3% less. A boss counts as 5','Your chains reach 20% further, and what is chained to you cannot run away','When a chained enemy dies, its chain whips 3 others for 80% damage']},
  queen:  {cls:'necro',b:'army',i:'raise',n:'Bone Queen',s:'An army that never ends',t:['2 more skeletons, and all your minions have 30% more Life','Fallen skeletons get up again after 5 seconds','1 more mage, and 1.5% more damage for every minion you have']},
  gwitch: {cls:'necro',b:'grave',i:'cexp',n:'Grave Witch',s:'One corpse is enough',t:['Corpse Explosion hits 35% harder and uses 2 more corpses','Everything you kill has a 20% chance to blow up','Withered enemies take another 20% more damage']},
  soul:   {cls:'necro',b:'binder',i:'golem',n:'Soul Binder',s:'What hurts you, hurts your Golem',t:['Your Golem hits 50% harder and takes a quarter of the damage you take','20% increased Life','You can have 2 Golems']},
  auto:   {cls:'sun',b:'spirit',i:'sbolt',n:'Oracle',s:'Her spells cast themselves',t:['Your skills cast themselves and lead their shots. Hold a button to aim that one yourself. They cost 40% more mana','12% increased Attack and Cast Speed','18% increased Area of Effect, and your skills cost no extra mana any more']},
  high:   {cls:'sun',b:'choir',i:'halo',n:'High Priestess',s:'A choir of auras',t:['Your auras are 20% stronger','+15% Aura Efficiency, so your auras reserve less, and every aura that is on makes your spells cost 8% less mana','Your auras are another 10% stronger, and you deal 2% more damage for each one that is on']},
  saint:  {cls:'sun',b:'light',i:'dawn',n:'Saint',s:'Cannot be put down',t:['Healing is 40% stronger, and 30% increased Energy Shield','You take 10% less damage','Once in every level you get back up with half your Life']},
};
const ascsOf=c=>Object.keys(ASC).filter(k=>ASC[k].cls===c),ascNow=()=>ASC[prog.asc]&&ASC[prog.asc].cls===prog.look?ASC[prog.asc]:null;
// is the hero on this path, and far enough along it for part n?
const onPath=(k,n=0)=>prog.asc===k&&ASC[k].cls===prog.look&&prog.level>=ASCLV[n];
function ascStats(s){const h=onPath,L=v=>s.lifeP=(s.lifeP||0)+v;
  if(h('arch',1))s.mreg+=60;
  if(h('battle')){s.es+=50;s.esP+=60;}if(h('battle',1))s.block+=10;if(h('elem',1))s.area+=16;
  if(h('jug')){L(20);s.dr+=10;}if(h('exec',1))s.cmul+=40;if(h('blood',2))s.cast+=15;
  if(h('assn'))s.crit+=8;if(h('assn',1))s.cmul+=50;if(h('shad',1))s.move+=10;
  if(h('sharp',1)){s.crit+=6;s.cmul+=25;}if(h('volley'))s.xproj+=1+(h('volley',2)?1:0);if(h('volley',1))s.cast+=14;if(h('trapper',1)){s.move+=8;s.dr+=8;}if(h('trapper',2))s.area+=20;
  if(h('wild'))s.cast+=10;if(h('guard')){s.block+=12;s.dr+=10;}if(h('guard',1))s.thorn+=30+prog.level*4;if(h('lord'))s.area+=18;if(h('lord',2))s.dr+=10;
  if(h('auto'))s.auto=true;if(h('auto',1))s.cast+=12;if(h('auto',2))s.area+=18;if(h('saint')){s.heal+=40;s.esP+=30;}if(h('saint',1))s.dr+=10;if(h('saint',2))s.sp.ru_pho=true;if(h('soul',1))L(20);}
// what needs Life, mana and shield to be counted first
function ascEnd(s){if(onPath('guard',2))s.maxEs+=s.maxLife*.2;}
// the Archmage: 1% for every 20 mana up to 600, and from there 8% every time it doubles. 44% at 2,000 mana, 60% at 8,000
const archX=m=>m<=600?m/2000:.3+.3*Math.log(m/600)/Math.log(8000/600);
const ascMult=s=>(onPath('arch')?1+archX(s.maxMana):1)*(onPath('jug',2)?1+Math.min(.35,s.maxLife/6000):1)*(onPath('wild')?1.2:1)*(onPath('high',2)?1+.02*liveAuras().length:1);
// for one hit on one monster
function ascMore(m){const a=prog.asc;if(!a||!P)return 1;const h=onPath,big=m.rar==='rare'||m.type==='boss',d=Math.hypot(m.x-P.x,m.y-P.y);let k=1;
  if(h('battle')&&d<200)k*=1.18;if(h('battle',2)&&P.es>0)k*=1.15;if(h('elem'))k*=1+.1*((m.ign>0)+(m.chill>0||m.frz>0)+(m.shk>0));
  if(h('exec')&&m.hp<m.maxhp*.5)k*=1.25;if(h('blood')&&!ST.ci)k*=1+.4*(1-clamp(P.life/ST.maxLife,0,1));
  if(h('assn')&&m.hp>=m.maxhp*.98)k*=1.3;if((h('assn',2)||h('sharp',2))&&big)k*=1.2;if(h('shad')&&P.shT>G.t)k*=1.25;if(h('plague',1)&&m.psnT>0)k*=1.15;
  if(h('queen',2))k*=necPathMore();if(h('sharp'))k*=1+.35*clamp((d-120)/420,0,1);if(h('wild',2)&&wounded())k*=1.3;if(h('lord'))k*=1+.03*Math.min(8,P.nearN||0);k*=chainMore();if(m.utT>G.t)k*=1.3;return k;}
const ascDot=el=>(el==='poison'&&onPath('plague')?1.35:1)*(onPath('trapper')?1.3:1);
function ascHit(m){if(m.dead||!prog.asc)return;if(onPath('elem',2)&&Math.random()<.2){const q=ri(0,2);if(q===0){m.ign=BURNT;m.ignD=Math.max(m.ignD||0,main()*.7);}else if(q===1)m.chill=2;else m.shk=2.5;}
  if(onPath('lord',1)&&m.type!=='boss'&&Math.random()<.1)stun(m,.8);if(onPath('exec',2)&&m.type!=='boss'&&m.hp>0&&m.hp<m.maxhp*.12)m.hp=0;}
function ascKill(m){if(onPath('blood',1)||onPath('wild',1))healP(.01);if(onPath('plague',2)&&m.psnT>0&&Math.random()<.15&&gases.length<8)gases.push({x:m.x,y:m.y,r:95*ST.areaX,t:3,age:0,tick:.1,dmg:main()*.3,fen:1});}
function ascStep(dt){if(!prog.asc||G.mode!=='level')return;if(P.dashT>0)P.shT=G.t+3;if(onPath('jug',1))P.slow=0;if(onPath('lord')&&(P.nrT=(P.nrT||0)-dt)<=0){P.nrT=.25;P.nearN=0;query(P.x,P.y,260,()=>P.nearN++);}}
// a poisoned enemy close by, for the Plaguebearer who is hard to hit
const psnNear=()=>{let n=false;query(P.x,P.y,260,m=>{if(m.psnT>0)n=true;});return n;};
function ascDodged(){if(onPath('plague',2)){FX.venomBurst(P.x,P.y,170,0);query(P.x,P.y,180*Math.sqrt(ST.areaX),m=>envenom(m,main()*2));}}
const ascDodge=()=>(onPath('shad')?.1:0)+(onPath('shad',2)?.08:0)+.08*T1('shade.b')+(onPath('plague',1)&&psnNear()?.12:0)+(P.pbl&&up('pblades',1)===2?.015*P.pbl.n:0),ascTake=()=>(onPath('wild')?1.1:1)*chainLess();
// choosing. The first time is free, after that the Glimmer goes to whoever has to teach you again
function takePath(k){if(!ASC[k]||ASC[k].cls!==prog.look||k===prog.asc)return false;const c=ascNow()?ASCCOST():0;if(inv.glimmer<c){SND.deny();toast(`Changing your path costs ${c} Glimmer`,3000);return false;}inv.glimmer-=c;prog.asc=k;refresh();trimAuras();refresh();if(P)buildBar();SND.keystone();save();return true;}
const pathTiers=k=>ASC[k].t.map((t,i)=>`<li class="${prog.level>=ASCLV[i]?'on':''}">${i?`<em>Level ${ASCLV[i]}</em>`:''}${t}</li>`).join('');
let pathOpen=false;
function pathBox(){const a=ascNow();return a?`<button class="pathb" data-paths="1" style="--c:${CL().c}">${iconSvg(a.i)}<span><b>${a.n}</b>${a.s}</span></button>`:`<button class="pathb todo" data-paths="1" style="--c:${CL().c}">${iconSvg('well')}<span><b>Choose your path</b>One for this hero, and it is free</span></button>`;}
function pathPage(){const c=ascNow()?ASCCOST():0;return `<div class="bookh"><button class="btn" data-paths="">Back</button><h2>Your path</h2><span class="cost g num">${inv.glimmer} Glimmer</span></div><p class="lab" style="margin:0 0 12px">Every hero walks one path. It gives rules that no talent, shard or item can give, and it grows at level 20 and 40.</p><div class="pathg">${ascsOf(prog.look).map(k=>{const a=ASC[k],on=prog.asc===k;return `<article class="${on?'on':''}" style="--c:${CL().c}">${iconSvg(a.i)}<h3>${a.n}</h3><p>${a.s}</p><ul>${pathTiers(k)}</ul>${on?'<b class="cur">Your path</b>':`<button class="btn pri" data-takepath="${k}" ${inv.glimmer<c?'disabled':''}>${c?`Change, ${c} Glimmer`:'Choose'}</button>`}</article>`;}).join('')}</div>`;}
