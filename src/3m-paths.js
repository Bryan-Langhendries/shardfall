// ============================================================ the talent tree: five areas of an element, and between every two of them a corner that changes how you live, cast or fight
// a point goes to anything next to what you have. The small nodes on the way give a little of what the area is about. What element a skill has is up to its shard
const AREAS={ // [icon, name, what it does]
  steel:{n:'Steel',a:-90,t:{k:['cleave','Steel','12% more Physical Damage'],a:['harrow','Deep Cuts','Bleeding hurts 70% more'],b:['guard','Thick Hide','You take 8% less damage'],c:['slam','Stagger','Hits sometimes stun'],g:['cyclone','Momentum','10% increased Attack and Cast Speed'],d:['dcut','Open Wounds','Bleeding enemies below half Life take 25% more damage'],e:['execute','Sharp Edge','+40% Critical Damage'],f:['leap','Blood Trail','Every kill heals 3% of your Life'],z:['doom','Executioner','Enemies below 15% Life die at once'],y:['quake','Juggernaut','You take 15% less damage and deal 15% more']}},
  fire:{n:'Flame',a:-18,t:{k:['flame','Flame','12% more Fire Damage. Penetrates 10% Fire Resistance'],a:['inferno','Hot Fire','Fire burns 70% harder'],b:['fjump','Quick Flame','14% increased Attack and Cast Speed'],c:['wave','Wildfire','Fire jumps on when a burning enemy dies'],g:['magma','Heat','15% increased Area of Effect'],d:['combust','Flash Point','Critical hits make burning enemies explode'],e:['cinder','Fuel','Burning enemies take 22% more damage'],f:['phoenix','Ember Feast','Every kill gives 7 mana'],z:['meteor','Living Fire','Burning piles up on an enemy, up to 5 times as strong. When it dies, the whole fire leaps to the next one'],y:['sunfall','Inferno','Burning enemies near you heat you up, and you deal up to 25% more damage. At full heat you erupt: a ring of fire that sets everyone around you alight with your strongest burn. Then it starts again']}},
  bolt:{n:'Storm',a:54,t:{k:['strike','Storm','12% more Lightning Damage. Penetrates 10% Lightning Resistance'],a:['spark','Static','You shock 34% more often'],b:['srush','Charged','10% increased Attack, Cast and Movement Speed'],c:['arc','Jumping Spark','Hits sometimes send lightning to 2 more enemies'],g:['orb','Live Wire','+30% Critical Damage'],d:['ball','Overcharge','Shocked enemies take 35% more damage, not 20%'],e:['colossus','High Voltage','Shocked enemies take 22% more damage'],f:['mark','Lightning Eye','+7% Critical Chance'],z:['tempest','Thunderhead','Your Lightning hits charge you. After 12 of them a huge bolt goes through everything in front of you'],y:['tempest','Lightning Step','Your dodge is a bolt of lightning that strikes everything you pass through. It is ready 40% sooner, and your next skill within 2 seconds deals 80% more damage']}},
  frost:{n:'Ice',a:126,t:{k:['fbolt','Ice','12% more Frost Damage. Penetrates 10% Frost Resistance'],a:['nova','Deep Cold','You freeze 20% more often'],b:['field','Ice Armour','20% increased Energy Shield, and 60 more'],c:['orb','Shatter','Frozen enemies explode when they die'],g:['guard','Frozen Heart','You take 20% less damage while a cold enemy is near'],d:['blizzard','Cold Air','Enemies close to you are always cold'],e:['icicle','Brittle','Cold enemies take 22% more damage'],f:['well','Clear Mind','40% increased Mana Regeneration'],z:['glacier','Absolute Zero','Enemies stay frozen 2× as long and take 40% more. Cold builds up on leaders and Guardians too, until they freeze solid'],y:['blizzard','Shatterpoint','Hit a frozen enemy and the ice breaks: that hit counts three times, and shards fly at 4 others. Leaders and Guardians crack after 12 Frost hits']}},
  poison:{n:'Venom',a:198,t:{k:['vburst','Venom','12% more Poison Damage. Penetrates 10% Dark Resistance'],a:['fangs','Strong Venom','Poison hurts 50% more'],b:['guard','Thick Blood','14% increased Life'],c:['knives','Contagion','When a poisoned enemy dies, poison jumps to 3 others'],g:['trap','Septic','Poison hurts 30% more, and Contagion reaches 5 enemies'],d:['gas','Toxic Cloud','Kills sometimes leave a cloud of poison'],e:['mark','Weak Point','Poisoned enemies take 22% more damage'],f:['grip','Leech','Every poisoned enemy that dies heals 3% of your Life'],z:['swarm','Plague Lord','Poisoned enemies burst when they die'],y:['fangs','Kingslayer','Leaders and Guardians take 30% more damage while poisoned']}},
  shade:{n:'Shadow',a:'dark',t:{k:['sslash','Shadow','12% more Shadow Damage. Penetrates 10% Dark Resistance'],a:['clones','Dark Company','Your clones deal 15% more damage'],b:['smoke','Fleeting','8% increased Attack and Cast Speed, and 8% chance to dodge a hit completely'],c:['myriad','Rising Shade','An enemy that dies to Shadow Damage sometimes gets up as your clone and strikes'],g:['prey','Exposed','Your Shadow hits expose an enemy for 3 seconds: it takes 10% more damage'],d:['dstrike','Into the Dark','12% increased Movement Speed, and your dodge is ready 20% sooner'],e:['assn','Black Edge','+40% Critical Damage'],f:['pact','Night Feast','Every kill heals 3% of your Life'],z:['myriad','Legion','Twice as many clones with every skill that sends clones. Each of them deals 45% less damage'],y:['flash','Afterimage','For Flash Strike, Shadow Rush, Blade Frenzy and Assassinate while they deal Shadow Damage: every flash leaves an image behind that cuts once more for 25%. Every 8th flash cuts everything around you for 150%']}},
};
// [icon, name, text, stats]. K and L change the rules of your build, and each has its price
const CORNERS={
  blood:{n:'Life',a:-54,c:'#ff6a6a',t:{t:['spear','Cornered','While you are below half Life you deal 20% more damage and take 10% less'],s:['guard','Tough','8% increased Life',{lifeP:8}],u:['fangs','Big Heart','10% increased Life',{lifeP:10}],v:['halo','Mending','20% increased Healing, 5% increased Life',{heal:20,lifeP:5}],n:['grip','Regrowth','Heals 1.2% of your Life every second'],m:['colossus','Giant','18% increased Life, 10% increased Area of Effect',{lifeP:18,area:10}],K:['bburst','Blood Price','Your skills cost Life instead of mana. You deal 40% more damage'],L:['inferno','Burning Heart','You burn everything around you. The more Life you have, the hotter. It costs you 2% of your Life every second']}},
  crit:{n:'Precision',a:18,c:'#ffd860',t:{t:['srush','Sidestep','You deal 25% more damage for 2 seconds after a dodge'],s:['mark','Sharp Eye','+4% Critical Chance',{crit:4}],u:['fangs','Cruel','+25% Critical Damage',{cmul:25}],v:['knives','Quick Hands','8% increased Attack and Cast Speed',{cast:8}],n:['assn','Weak Spot','+6% Critical Chance, +30% Critical Damage',{crit:6,cmul:30}],m:['sslash','Frenzy','12% increased Attack and Cast Speed, +3 Mana on Kill',{cast:12,mok:3}],K:['arc','Chain Reaction','For skills with an Echo, On Crit, On Kill or When Hit Shard: what the shard casts deals 60% more and costs no mana. What you cast yourself deals 20% less'],L:['slam','One Big Hit','Skills hit 60% harder, and are 35% slower']}},
  mind:{n:'Energy Shield',a:90,c:'#8fd8ff',t:{t:['well','Fourth Blow','Every 4th use of your right click skill hits 130% harder'],s:['barrier','Shimmer','15% increased Energy Shield, and 40 more',{es:40,esP:15}],u:['bless','Quick Shield','Your Energy Shield comes back twice as soon after a hit'],v:['well','Deep Well','25% increased Mana Regeneration, +30 mana',{mreg:25,mana:30}],n:['barrier','Thick Shield','40% increased Energy Shield',{esP:40}],m:['orb','Overflow','12% more damage while your mana is above half'],K:['halo','Pure Light','You have 1 Life. All the rest becomes Energy Shield, and what heals you fills it at half strength'],L:['field','Mind over Body','40% of the damage you take comes off your mana first']}},
  aura:{n:'Auras',a:162,c:'#c8a8ff',t:{t:['orb','Heartbeat','Every 2 seconds your auras strike all enemies around you. Every aura that is on makes it stronger'],s:['bless','Aura Bearer','+10% Aura Efficiency: your auras reserve less'],u:['barrier','Weathered','+8% to all Resistances',{ares:8}],v:['pact','Blood Vow','Each of your auras can reserve Life instead of mana. You choose under Auras in the spellbook. With 65% of your Life reserved you always count as being below half Life'],n:['halo','Strong Auras','Your auras are 25% stronger'],m:['swarm','Light Auras','+30% Aura Efficiency: your auras reserve a lot less'],K:['totem','Devotion','Your auras are 50% stronger. You deal 15% less damage'],L:['halo','War Banner','Your dearest aura reserves nothing. A Rogue has both pairs on at once instead. 5% more damage for every aura that is on']}},
  guard:{n:'Defence',a:234,c:'#c0b8a8',t:{t:['strike','Second Wind','30% of the Life you lose to a hit comes back over the next seconds'],s:['guard','Plates','You take 4% less damage',{dr:4}],u:['swall','Shield Arm','+8% Chance to Block',{block:8}],v:['srush','Light Feet','8% increased Movement Speed',{move:8}],n:['swall','Bulwark','+7% Chance to Block, your limit for it is 15% higher, and you take 4% less damage',{block:7,dr:4}],m:['smoke','Slippery','10% chance to dodge a hit completely'],K:['colossus','Iron Body','You take 30% less damage. You never land a critical hit'],L:['warcry','Berserk','Every enemy you hit makes you 1% stronger and faster, up to 35%. You take up to 20% more damage']}},
};
const SMALLB={},NODES={},SPOTS_E={k:[150,0],a:[222,-10],b:[222,10],c:[296,-13],g:[296,0],d:[296,13],e:[368,-9],f:[368,9],z:[442,-7.5],y:[442,7.5]},SPOTS_C={s:[138,0],u:[206,-10],v:[206,10],n:[286,-9],m:[286,9],t:[346,0],K:[378,-9.5],L:[378,9.5]};
const LINKS_E=['ka','kb','ac','ag','bg','bd','ce','ge','gf','df','ez','fy'],LINKS_C=['su','sv','un','vm','nm','nK','mL','nt','mt'];
const addNode=(area,k,o,spots)=>{const id=area+'.'+k;NODES[id]={id,area,k,...treeSpot(k,o.a),i:o.t[k][0],n:o.t[k][1],d:o.t[k][2],st:o.t[k][3],to:[],big:'zyKL'.includes(k)?2:'kcgdnmt'.includes(k)?1:0};};
for(const e in AREAS)for(const k in SPOTS_E)addNode(e,k,AREAS[e],SPOTS_E);
for(const e in CORNERS)for(const k in SPOTS_C)addNode(e,k,CORNERS[e],SPOTS_C);
// every area has one gem socket, always at the same place. What it does is up to the gem you put in, see 3m2-gems.js
for(const L of [AREAS,CORNERS])for(const e in L)NODES[e+'.G']={id:e+'.G',area:e,k:'G',...treeSpot('G',L[e].a),i:'orb',n:'Gem Socket',get d(){return sockSay(e+'.G');},st:null,to:[],big:1,sock:1};
const TLINKS=[],tie=(a,b)=>{NODES[a].to.push(b);NODES[b].to.push(a);TLINKS.push([a,b]);};
for(const e in AREAS)for(const l of LINKS_E)tie(e+'.'+l[0],e+'.'+l[1]);
for(const e in CORNERS)for(const l of LINKS_C)tie(e+'.'+l[0],e+'.'+l[1]);
{const E=Object.keys(AREAS),C=['blood','crit','mind','aura','guard'];C.forEach((c,i)=>{tie(E[i]+'.d',c+'.n');tie(c+'.m',E[(i+1)%5]+'.c');});}
// ---- between every two elements a bridge: talents for skills and gear that mix them. The tree grows outward here
const BRIDGES={forge:{e:['steel','fire'],n:'Steel and Flame'},plasma:{e:['fire','bolt'],n:'Flame and Storm'},aurora:{e:['bolt','frost'],n:'Storm and Ice'},blight:{e:['frost','poison'],n:'Ice and Venom'},wound:{e:['poison','steel'],n:'Venom and Steel'}};
{const ASK={fire:'xf',frost:'xn',bolt:'xs',poison:'xt',steel:'xp'},SK={steel:'pdmg',fire:'mdmg',bolt:'sdmg',frost:'ndmg',poison:'tdmg'},hex=(a,b)=>'#'+[1,3,5].map(i=>Math.round((parseInt(a.slice(i,i+2),16)+parseInt(b.slice(i,i+2),16))/2).toString(16).padStart(2,'0')).join(''),
 say={steel:'they bleed',fire:'they burn',bolt:'they are shocked',frost:'they are cold',poison:'they are poisoned'},
 T={forge:['magma','Molten Edge','Critical hits on an enemy that bleeds and burns erupt, twice a second'],plasma:['combust','Flashfire','When a burning enemy is shocked, all its fire goes off in one flash, 3 times as strong, and leaps to 2 others. Once a second for each enemy'],aurora:['arc','Superconductor','Cold and shocked enemies are linked. What you do to one hits 5 others for 35%, or itself for 20% when it stands alone'],blight:['gas','Black Frost','Poison hurts 50% more while the enemy is cold'],wound:['dcut','Festering Wounds','Bleeding and poison hurt 40% more on an enemy that has both']};
 for(const b in BRIDGES){const B=BRIDGES[b],[x,y]=B.e,N=e=>EL[e].n,ax=AREAS[x],c=Object.keys(CORNERS).find(k=>CORNERS[k].a===ax.a+36);B.a=ax.a+36;B.c=hex(EL[x].c,EL[y].c);
  const t={h:['ring','Both Hands',`10% increased ${N(x)} and ${N(y)} Damage`,{[SK[x]]:10,[SK[y]]:10}],j:['ring','Two Minds',`10% increased ${N(x)} and ${N(y)} Damage`,{[SK[x]]:10,[SK[y]]:10}],
   p:[SK[y]&&AREAS[y].t.k[0],`Touch of ${AREAS[y].n}`,`Your hits deal 8% of their damage again as ${N(y)}`,{[ASK[y]]:8}],q:[AREAS[x].t.k[0],`Touch of ${AREAS[x].n}`,`Your hits deal 8% of their damage again as ${N(x)}`,{[ASK[x]]:8}],
   m:['orb','Alloy','A skill in another element than the one you used before deals 25% more damage. Skills with all three elements always do. Elemental damage that is added to your hits counts 40% more',{addm:40}],X:[AREAS[x].t.e[0],'Weak to Both',`Enemies take 20% more damage while ${say[x]} and ${say[y].replace(/^they /,'')}. Penetrates 10% ${[x,y].filter(e=>e!=='steel').map(e=>PEN[PENOF[e]].n).join(' and ')} Resistance`],D:T[b]};
  t.h[0]=AREAS[x].t.a[0];t.j[0]=AREAS[y].t.a[0];
  for(const [k,r,d,big] of [['h',232,-14.5,0],['j',232,14.5,0],['p',462,-13.5,0],['q',462,13.5,0],['X',500,0,1],['m',440,0,0],['D',574,0,2]]){const id=b+'.'+k;NODES[id]={id,area:b,k,...treeSpot(k==='m'?'M':k,B.a),i:t[k][0],n:t[k][1],d:t[k][2],st:t[k][3],to:[],big};}
  SMALLB[b]=[[`5% increased ${N(x)} and ${N(y)} Damage`,{[SK[x]]:5,[SK[y]]:5}],['3% increased damage',{dmgP:3}],[`5% increased ${N(x)} and ${N(y)} Damage`,{[SK[x]]:5,[SK[y]]:5}]];
  tie(b+'.h',x+'.b');tie(b+'.h',c+'.u');tie(b+'.j',y+'.a');tie(b+'.j',c+'.v');
  tie(b+'.p',x+'.f');tie(b+'.p',x+'.y');tie(b+'.q',y+'.e');tie(b+'.q',y+'.z');tie(b+'.X',b+'.p');tie(b+'.X',b+'.q');tie(b+'.X',b+'.D');tie(b+'.X',b+'.m');}}
const TALPEN=10,hasEl=(m,e)=>e==='fire'?m.ign>0:e==='bolt'?m.shk>0:e==='frost'?m.chill>0||m.frz>0:e==='poison'?m.psnT>0:m.bldT>0,hasBoth=(m,b)=>BRIDGES[b].e.every(e=>hasEl(m,e));
const rotX=m=>(T1('blight.D')&&(m.chill>0||m.frz>0)?1.5:1)*(T1('wound.D')&&m.bldT>0?1.4:1);
function bridgeHit(m,d,crit){if(bridgeHit.on)return;const go=(x,y,k,el)=>{bridgeHit.on=true;try{explode(x,y,115*ST.areaX,main()*k,el,90,{noCrit:true});}finally{bridgeHit.on=false;}SND.pop();};
  if(!(m.brgT>G.t)){if(crit&&T1('forge.D')&&hasBoth(m,'forge')){m.brgT=G.t+.5;go(m.x,m.y,4,'steel');}}
  if(T1('plasma.D')&&hasBoth(m,'plasma'))flashHit(m);
  if(T1('aurora.D')&&hasBoth(m,'aurora'))linkHit(m,d);}
for(const e in AREAS){tie(e+'.a',e+'.G');tie(e+'.b',e+'.G');}for(const e in CORNERS){tie(e+'.u',e+'.G');tie(e+'.v',e+'.G');}
// one for skills you hold down, between Storm and Precision
NODES['bolt.H']={id:'bolt.H',area:'bolt',k:'H',x:539,y:235,i:'focus',n:'Steady Stream',d:'Channeling skills, the ones you hold down, deal 25% more damage, and up to 25% more the longer you hold them: Focused Beam, Flamethrower, Ray of Light, Whirlwind and Flash Strike',to:[],big:1};tie('bolt.e','bolt.H');tie('crit.L','bolt.H');
const CHAN=new Set(['focus','flame','ray','wwind','flash']),chanBase=id=>CHAN.has(id)&&ST.tree&&ST.tree.has('bolt.H')?1.25:1;
function chanX(id){const b=chanBase(id);if(b===1)return 1;if(P.chI!==id||G.t-P.chT>.7)P.chS=G.t;P.chI=id;P.chT=G.t;return b+.25*clamp((G.t-P.chS)/3,0,1);}
// Shadow hangs on to the ring where Storm and Flame meet
tie('shade.e','bolt.y');tie('shade.e','plasma.q');
// Life and Energy Shield into mana, between Auras and Ice, one step past Clear Mind
NODES['frost.T']={id:'frost.T',area:'frost',k:'T',x:-527,y:237,i:'still',n:'Still Waters',d:'30% of your Life and 30% of your Energy Shield turn into mana, 1 for every 2 you give up. All Life regeneration, Energy Shield recharge, leech and healing also gives mana instead, half as much and at most 20% of your mana per second. In a fight only flasks still heal you, and they fill your Energy Shield too. Of no use with Blood Price',to:[],big:2};tie('frost.f','frost.T');
// only a hero who has something to do with Shadow sees it
let planDark=null;const darkOn=()=>planDark!==null?planDark:prog.look==='rogue'||(prog.tree||[]).some(id=>id.startsWith('shade.'))||Object.values(prog.skills).some(k=>k&&SKILLS[k]&&SKILLS[k].el==='shade'),seeNodes=()=>darkOn()?Object.values(NODES):Object.values(NODES).filter(n=>n.area!=='shade');
// a small node on the way between every two talents
const SMALL={shade:[['3% increased damage',{dmgP:3}],['+8% Critical Damage',{cmul:8}],['5% increased Shadow Damage',{hdmg:5}]],steel:[['3% increased damage',{dmgP:3}],['2% increased Life',{lifeP:2}],['+8% Critical Damage',{cmul:8}]],fire:[['3% increased damage',{dmgP:3}],['4% increased Area of Effect',{area:4}],['3% increased Attack and Cast Speed',{cast:3}]],bolt:[['3% increased Attack and Cast Speed',{cast:3}],['+1% Critical Chance',{crit:1}],['3% increased damage',{dmgP:3}]],frost:[['6% increased Energy Shield',{esP:6}],['3% increased damage',{dmgP:3}],['8% increased Mana Regeneration',{mreg:8}]],poison:[['3% increased damage',{dmgP:3}],['2% increased Life',{lifeP:2}],['3% increased damage',{dmgP:3}]],
  ...SMALLB,blood:[['3% increased Life',{lifeP:3}],['6% increased Healing',{heal:6}],['+1 Mana on Kill',{mok:1}]],crit:[['+8% Critical Damage',{cmul:8}],['+1% Critical Chance',{crit:1}],['+1 Mana on Kill',{mok:1}]],mind:[['6% increased Energy Shield',{esP:6}],['+10 mana',{mana:10}],['8% increased Mana Regeneration',{mreg:8}]],aura:[['+2% to all Resistances',{ares:2}],['3% increased Area of Effect',{area:3}],['6% increased Mana Regeneration',{mreg:6}]],guard:[['You take 1% less damage',{dr:1}],['+2% Chance to Block',{block:2}],['2% increased Life',{lifeP:2}]]};
{const n={};for(let i=0,L=TLINKS.length;i<L;i++){const [a,b]=TLINKS[i];if(/\.[tGT]$/.test(b))continue;const A=NODES[a],B=NODES[b],e=A.area,S=SMALL[e],[d,st]=S[(n[e]=(n[e]??-1)+1)%S.length],id=a+'~'+b;
  NODES[id]={id,area:e,k:'~',x:(A.x+B.x)/2,y:(A.y+B.y)/2,n:'On the way',d,st,to:[a,b],big:-1};A.to[A.to.indexOf(b)]=id;B.to[B.to.indexOf(a)]=id;TLINKS.push([id,b]);TLINKS[i]=[a,id];}}
// three around the middle, for everyone: what keeps your mana coming
for(const [k,a,i,n,d] of [['a',-72,'halo','Mana Leech','Every hit gives back 0.5% of all your mana'],['b',-108,'well','Deep Leech','Every hit gives back another 0.3%'],['c',-36,'bless','Light Hand','All your skills cost 12% less mana']])NODES['mana.'+k]={id:'mana.'+k,area:'mana',k,x:Math.cos(a*Math.PI/180)*MANAR*TREEW,y:Math.sin(a*Math.PI/180)*MANAR,i,n,d,to:k==='a'?['mana.b','mana.c']:['mana.a'],big:0};
for(const e in TPIC)for(const k in TPIC[e])NODES[e+'.'+k].i=TPIC[e][k];
const FIRST=id=>/\.(k|s)$/.test(id)||id==='mana.a',areaC=a=>TCOL[a]?TCOL[a]:a==='mana'?MANAC:BRIDGES[a]?BRIDGES[a].c:CORNERS[a]?CORNERS[a].c:EL[a].c,areaN=a=>a==='mana'?'Mana':(BRIDGES[a]||AREAS[a]||CORNERS[a]).n;
const TALEV=3,talPts=(lv=prog.level)=>Math.floor(lv/TALEV)+Object.keys(prog.apex||{}).length,talUsed=()=>(prog.tree||[]).length,talFree=()=>Math.max(0,talPts()-talUsed()),hasTal=id=>(prog.tree||[]).includes(id);
const talOpen=(id,T=prog.tree)=>FIRST(id)||NODES[id].to.some(n=>T.includes(n));
const talWhy=id=>hasTal(id)?'':!talOpen(id)?'Take one next to it first':talFree()?'':talPts()?'No points left':`Your first point comes at level ${TALEV}`;
// can this point be taken back without leaving others hanging in the air?
function talLoose(id){const T=prog.tree.filter(n=>n!==id),seen=new Set(T.filter(FIRST)),q=[...seen];while(q.length)for(const n of NODES[q.pop()].to)if(T.includes(n)&&!seen.has(n)){seen.add(n);q.push(n);}return seen.size===T.length;}
// the shortest way from what you have to a talent further out
function talWay(id,T=prog.tree){if(T.includes(id))return[];const from={},q=[id];from[id]='';while(q.length){const c=q.shift();if(talOpen(c,T)){const l=[];for(let n=c;n;n=from[n])l.push(n);return l;}for(const n of NODES[c].to)if(!(n in from)&&(NODES[n].area!=='shade'||darkOn())){from[n]=c;q.push(n);}}return[];}
function talDone(){G.newPow=false;refresh();if(P)buildBar();save();}
function takeTal(id){if(!NODES[id])return false;
  if(hasTal(id)){if(!talLoose(id)){SND.deny();return false;}prog.tree=prog.tree.filter(n=>n!==id);SND.node();talDone();return true;}
  const l=talWay(id);if(!l.length||l.length>talFree()){SND.deny();return false;}prog.tree.push(...l);NODES[id].big>0?SND.keystone():SND.node();talDone();return true;}
// everything that would lose its way to the middle without this talent, and taking it all back in one go. Gems go back to your gems
function talHang(id){const T=prog.tree.filter(n=>n!==id),seen=new Set(T.filter(FIRST)),q=[...seen];while(q.length)for(const n of NODES[q.pop()].to)if(T.includes(n)&&!seen.has(n)){seen.add(n);q.push(n);}return T.filter(n=>!seen.has(n));}
function talBack(id,all){if(!hasTal(id))return false;const H=talHang(id);if(H.length&&!all)return false;const R=[id,...H];prog.tree=prog.tree.filter(n=>!R.includes(n));for(const n of R)delete prog.sock[n];if(R.includes(gemAt))gemAt='';SND.node();talDone();return true;}
function clearTals(){prog.tree=[];gemAt='';refresh();buildBar();SND.node();save();}
function loadTals(p){prog.tree=[];prog.apex=p.apex&&typeof p.apex==='object'?Object.fromEntries(Object.entries(p.apex).filter(([k])=>APEX[k])):{};if(p.tv>=2&&Array.isArray(p.tree)){const w=new Set(p.tree.filter(id=>NODES[id]));for(let go=true;go&&prog.tree.length<talPts();){go=false;for(const id of w)if(!hasTal(id)&&talOpen(id)&&prog.tree.length<talPts()){prog.tree.push(id);go=true;}}}else if(prog.level>=TALEV)G.talNote=true;}
// ---- ready made plans, so that nobody has to study the whole tree. A click shows the way, a second click spends your free points along it
const PLANS=[
  {n:'Living shield',d:'No Life at all, only a huge Energy Shield',l:'mind.s mind.u mind.n mind.K mind.G mind.v mind.m frost.c frost.a frost.k frost.b frost.g frost.e frost.z frost.f frost.d mind.L frost.G guard.s guard.u guard.n'},
  {n:'Aura master',d:'Stronger auras that reserve less',l:'aura.s aura.v aura.u aura.m aura.L aura.n aura.K aura.G mind.s mind.v mind.m mind.G mind.u mind.n frost.c frost.b frost.g frost.k frost.f mind.L'},
  {n:'Chain caster',d:'Shards cast your skills for you, harder and for free',l:'crit.s crit.u crit.n crit.K crit.G crit.v crit.m bolt.c bolt.a bolt.k bolt.g bolt.f bolt.b bolt.d bolt.e bolt.y mind.n mind.u mind.s bolt.z mind.v'},
  {n:'Burning heart',d:'A mountain of Life that burns all it walks past',l:'blood.s blood.v blood.m blood.L blood.G blood.u blood.n fire.c fire.a fire.k fire.g fire.b fire.e fire.z fire.f fire.y steel.d steel.b steel.k steel.g steel.f'},
  {n:'Blood price',d:'Pay with Life, hit like a truck',l:'blood.s blood.u blood.n blood.K blood.G blood.v blood.m steel.d steel.b steel.k steel.a steel.g steel.f steel.y steel.e steel.z steel.c guard.m guard.n guard.s guard.u'},
  {n:'Poison hunter',d:'Poison that jumps, and kills leaders fast',l:'poison.k poison.a poison.g poison.e poison.c poison.f poison.y poison.G poison.b poison.d poison.z guard.n guard.u guard.s guard.m guard.v guard.G blood.s blood.u blood.n'},
  {n:'Berserker',d:'Faster and stronger with every hit',l:'guard.s guard.v guard.m guard.L guard.G steel.c steel.a steel.k steel.g steel.e steel.f steel.y steel.z steel.b steel.d blood.n blood.u blood.s guard.u guard.n blood.v'},
  {n:'Three elements',d:'Skills and gear that burn, shock and freeze at once',l:'fire.k fire.b fire.G plasma.h bolt.k bolt.a plasma.j frost.k bolt.b aurora.h fire.d fire.f plasma.p plasma.X plasma.q plasma.D plasma.m bolt.e bolt.f aurora.p aurora.X aurora.D aurora.m aurora.q'},
];
// for heroes of Shadow only, at the end so that the others keep their number
PLANS.push({n:'Army of shadows',dark:1,d:'Send twice as many clones, and make them count',l:'shade.k shade.a shade.g shade.e shade.c shade.z shade.b shade.f shade.d shade.G bolt.y bolt.e bolt.g bolt.f crit.n crit.u crit.s crit.v'},{n:'Afterimage',dark:1,d:'Flash without end, and leave cuts behind you',l:'shade.k shade.b shade.g shade.e shade.f shade.y shade.a shade.d plasma.q bolt.H bolt.e bolt.g bolt.f bolt.c crit.m crit.n crit.v crit.u'});
// the whole way of a plan, with the small nodes in between
for(const p of PLANS){planDark=!!p.dark;if(p.n!=='Blood price'){const w=p.l.split(' ');w.splice(8,0,'mana.b');w.splice(3,0,'mana.c');p.l='mana.a '+w.join(' ');}const T=[];for(const id of p.l.split(' '))T.push(...talWay(id,T));p.l=T;}planDark=null;
function followPlan(i){const p=PLANS[i];let n=0;for(const id of p.l){if(!talFree())break;if(hasTal(id)||!talOpen(id))continue;prog.tree.push(id);n++;}if(!n){SND.deny();return 0;}SND.keystone();talDone();return n;}
// ---- what the talents give
const T1=id=>ST.tree&&ST.tree.has(id)?1:0;
function pathStats(s){const T=s.tree=new Set(prog.tree||[]),h=k=>T.has(k);s.esP=s.esP||0;const dot=1+(gemV('bead')||0)/100;for(const id of T){const n=NODES[id],st=n&&n.st;if(st)for(const k in st)s[k]=(s[k]||0)+st[k]*(n.big<0?dot:1);}gemStats(s);
  Object.defineProperty(s,'conv',{get:()=>GC&&GC.el||null,configurable:true});
  for(const e in AREAS)if(e!=='steel'&&h(e+'.k'))s[PENOF[e]]+=TALPEN;for(const b in BRIDGES)if(h(b+'.X'))for(const e of BRIDGES[b].e)if(e!=='steel')s[PENOF[e]]+=TALPEN;
  if(h('poison.b'))s.lifeP=(s.lifeP||0)+14;
  if(h('fire.b'))s.cast+=14;if(h('fire.g'))s.area+=15;if(h('fire.c'))s.sp.pyre=true;if(h('fire.d'))s.sp.detonate=true;
  if(h('frost.b')){s.es+=60;s.esP+=20;}if(h('frost.f'))s.mreg+=40;if(h('frost.c'))s.sp.zero=true;if(h('frost.z'))s.sp.abs=true;
  if(h('bolt.b')){s.cast+=10;s.move+=10;}if(h('bolt.f'))s.crit+=7;if(h('bolt.g'))s.cmul+=30;if(h('bolt.d'))s.sp.overcharge=true;
  if(h('steel.b'))s.dr+=8;if(h('steel.e'))s.cmul+=40;if(h('steel.g'))s.cast+=10;if(h('steel.y')){s.dr+=8;s.dmgP=(s.dmgP||0)+15;}if(h('steel.z'))s.sp.cull=true;
  if(h('shade.b'))s.cast+=8;if(h('shade.d'))s.move+=12;if(h('shade.e'))s.cmul+=40;
  s.ci=h('mind.K');s.auto=false;s.coc=h('crit.K');s.big1=h('crit.L');s.rf=h('blood.L');s.bers=h('guard.L');s.iron=h('guard.K');s.mom=h('mind.L');if(h('blood.K')&&!s.ci)s.sp.blood=true;ascStats(s);
}
// the part of the talents that needs everything else to be counted first
function talentEnd(s){ascEnd(s);s.maxEs*=1+(s.esP||0)/100;if(s.iron){s.crit=0;s.dr=Math.min(70,s.dr+(100-s.dr)*.3);}if(s.ci){s.sp.blood=false;s.maxEs+=(s.maxLife-1)*.85;s.maxLife=1;}
  if(s.tree.has('frost.T')){const l=s.ci?0:s.maxLife*.3,e=s.maxEs*.3;s.maxLife-=l;s.maxEs-=e;s.maxMana+=(l+e)/2;}if(onPath('arch'))s.maxMana*=1.3;s.maxMana*=1+(gemV('moon')+gemV('tide'))/100;}
const talMore=s=>lateX()*(s.tree.has('aura.L')?1+.05*liveAuras().length:1)*(s.big1?1.6:1)*(s.sp.axname?1.45:1)*(s.tree.has('aura.K')?.85:1)*ascMult(s)*(prog.look==='sun'?.88:1); // the Priest carries many auras, so her own hits are a little softer
// each element at the start of its area: more damage for that element alone
function pathMult(s){for(const e in s.mult)if(s.tree.has(e+'.k'))s.mult[e]*=1.12;}
// on a skill with a shard, the damage of its old and of its new element both count, see 1u-elements.js
const mX=(own,el=pEl(own))=>pairM(own,el);
const dotX=el=>ascDot(el)*(el==='poison'?(1+.5*T1('poison.a'))*(T1('poison.g')?1.3:1):1+.7*T1('fire.a'));
function pathMore(m){let k=ST.tree&&P?1+.01*(P.bers||0):1;if(!ST.tree||!ST.tree.size)return k;const boss=m.rar==='rare'||m.type==='boss';
  if(m.psnT>0)k*=(1+.22*T1('poison.e'))*(boss&&T1('poison.y')?1.3:1);if(m.ign>0)k*=1+.22*T1('fire.e');if(m.chill>0||m.frz>0)k*=1+.22*T1('frost.e');if(m.shk>0)k*=1+.22*T1('bolt.e');if(m.expT>G.t)k*=1.1;
  k*=infX();if(m.bldT>0&&m.hp<m.maxhp*.5&&T1('steel.d'))k*=1.25;if(T1('mind.m')&&P.mana>ST.manaCap*.5)k*=1.12;if(T1('blood.t')&&wounded())k*=1.2;if(P.sideT>G.t&&T1('crit.t'))k*=1.25;for(const b in BRIDGES)if(T1(b+'.X')&&hasBoth(m,b))k*=1.2;return k;}
// what an element does to whoever it hits. 
function ail(m,d,el,crit,o){const big=m.type==='boss';
  if(el==='fire'){burnOn(m,d*.7*dotX('fire')*kindX('dot','fire')*(ST.sp.kindle?2:1)*(ST.sp.mitts?2:1));}
  else if(el==='frost'){m.chill=2;if(!big&&(crit||Math.random()<(ST.sp.winter?.24:.12))&&m.rar!=='rare')m.frz=1.3;}
  else if(el==='bolt'&&(crit||Math.random()<.25))m.shk=2.5;
  else if(el==='steel')bleed(m,d);
  else if(el==='poison')envenom(m,d*(o.psn||1)*(crit&&ST.sp.needle?2:1),o.front?undefined:ROTK);}
// the great bosses shrug off one element and fear another
function bossEl(m,el){const R=m.res||m.def&&m.def.res;if(!R)return 1;if(ST.sp.axpierce)return Math.max(1,R[el]||1);const x=R[el];return x===undefined?1:x<1?Math.min(1,x+penOf(el)/100):x;}
function bleed(m,d){m.bldD=Math.min(((m.bldT>0?m.bldD:0)||0)+d*.38*(1+.7*T1('steel.a'))*(ST.sp.openv?1.6:1)/3,d*1.1);m.bldT=3;}
function stepBleed(m,dt){m.bldT-=dt;const d=m.bldD*dt*(m.armT?armX(m):1)*(T1('wound.D')&&m.psnT>0?1.4:1);m.hp-=m.type==='boss'?bossTake(m,d):d;if(Math.random()<dt*6)FX.bleed(m);if(m.hp<=0){kill(m,'steel');return true;}return false;}
function pathHit(m,d,el,crit){if(m.dead||!ST.tree||!ST.tree.size)return;if(el==='shade'&&T1('shade.g'))m.expT=G.t+3;bridgeHit(m,d,crit);if(m.dead)return;if(T1('frost.y')&&!bridgeHit.on)shatterHit(m,d,el);if(m.dead)return;if(el==='bolt'&&T1('bolt.z'))thHit(m);if(el==='frost'&&T1('frost.z'))coldUp(m);const big=m.type==='boss';
  if(el==='frost'&&T1('frost.a')&&!big&&m.rar!=='rare'&&Math.random()<.2)m.frz=Math.max(m.frz,1.3);
  if(el==='bolt'){if(T1('bolt.a')&&Math.random()<.34)m.shk=2.5;if(T1('bolt.c')&&!pathHit.on&&Math.random()<.14&&!(P.jsT>G.t)){P.jsT=G.t+.1;const S=new Set([m]);let x=m.x,y=m.y;pathHit.on=true;for(let i=0;i<2;i++){const q=nearest(x,y,200,S);if(!q)break;S.add(q);FX.bolt(x,y,16,q.x,q.y,16);rawDmg(q,d*.55,'bolt');x=q.x;y=q.y;}pathHit.on=false;}}
  if(el==='steel'&&T1('steel.c')&&Math.random()<.1)stun(m,1);}
function pathKill(m,el){if(!ST.tree||!ST.tree.size)return;const x=m.x,y=m.y;
  if(m.psnT>0){if(T1('poison.f'))healP(.03);const wide=T1('poison.g');
    if(T1('poison.c')){const S=new Set([m]);for(let i=0;i<(wide?5:3);i++){const t=nearest(x,y,wide?260:190,S);if(!t)break;S.add(t);t.psnD=Math.max(t.psnT>0?t.psnD:0,m.psnD*.8);t.psnT=wide?PSNT*1.5:PSNT;t.psnN=Math.max(t.psnN||0,1);FX.spread(x,y,t.x,t.y);}}
    if(T1('poison.d')&&Math.random()<.12&&gases.length<8)gases.push({x,y,r:95*ST.areaX,t:3,age:0,tick:.1,dmg:main()*.3,fen:1});
    if(T1('poison.z')&&(P.pvN=(P.pvN||0)+1)<=5)after(.07,()=>{FX.venomBurst(x,y,100*ST.areaX,1);explode(x,y,100*ST.areaX,main()*.9,'poison',90,{quiet:true,noCrit:true});});}
  if(T1('fire.f'))spend('',7);if(T1('fire.z')&&m.ign>0){const t=nearest(x,y,300,new Set([m]));if(t&&!(t.type==='boss'&&!G.bossAwake)){t.ignD=Math.max(t.ign>0?t.ignD:0,m.ignD);t.ignM=Math.max(t.ignM||0,m.ignM||0);t.ign=BURNT;FX.spread(x,y,t.x,t.y);FX.ring(t.x,t.y,34,0xff8a3a);}}
  if(T1('steel.f'))healP(.03);if(T1('shade.f'))healP(.03);if(T1('shade.c')&&el==='shade'&&Math.random()<.2&&shades.length<30)callClones(x,y,1,PD('clones')*.8,{n:2,salt:G.kills});}
function pathStep(dt){ascStep(dt);P.pvN=0;apexStep(dt);if(!ST.tree)return;
  if(ST.ci)P.life=1;if(P.bers>0&&(P.berT-=dt)<=0)P.bers=Math.max(0,P.bers-dt*20);
  if(!ST.tree.size||!canFight())return;
  if(T1('blood.n')&&!ST.ci)healP(.012*dt);
  if(P.rec>0){const h=Math.min(P.rec,(P.rec*.6+ST.maxLife*.01)*dt);P.rec-=h;if(stillOn())stillGet(h);else if(!ST.ci)P.life=Math.min(ST.maxLife,P.life+h);}
  if(T1('aura.t')&&(P.hbT=(P.hbT||0)-dt)<=0){const n=liveAuras().length;P.hbT=n&&nearest(P.x,P.y,210)?2:.3;if(P.hbT===2){explode(P.x,P.y,210*ST.areaX,main()*(.4+.2*n),CL().el,60,{quiet:true,noCrit:true});FX.ring(P.x,P.y,210*ST.areaX,0xc8a8ff);SND.pop();}}
  if((P.pyT=(P.pyT||0)-dt)<=0){P.pyT=.2;infStep(.2);}
  if(T1('frost.d')&&(P.caT=(P.caT||0)-dt)<=0){P.caT=.4;query(P.x,P.y,230,m=>{m.chill=Math.max(m.chill,.7);});}
  if(ST.rf)burningHeart(dt);}
// ---- the talents that change the rules
// how long burning lasts. It does 70% of the hit on top, and a stronger hit takes its place
const BURNT=4,RFR=()=>200*ST.areaX;
function burningHeart(dt){const pool=ST.ci?ST.maxEs:ST.maxLife;if(ST.ci)P.es=Math.max(0,P.es-pool*.02*dt);else if(P.life>ST.maxLife*.12)P.life-=ST.maxLife*.02*dt;
  if((P.rfT=(P.rfT||0)-dt)>0)return;P.rfT=.25;const l=[],D=(26+pool*.05)*ST.mult.fire*.5;query(P.x,P.y,RFR(),m=>{if(m.type!=='boss'||G.bossAwake)l.push(m);});for(const m of l){m.ign=Math.max(m.ign,.6);rawDmg(m,D*pathMore(m)*bossEl(m,'fire'),'fire');}
  for(let i=0;i<5;i++){const a=rnd(0,TAU),r=rnd(.35,1)*RFR();spark((P.x+Math.cos(a)*r)*U,.15,(P.y+Math.sin(a)*r)*U,0,rnd(1.6,3.4),0,rnd(.4,.8),rnd(.3,.55),[2,.75,.16],0,.8);}}
function rageHit(){if(!ST.bers||P.berH>G.t)return;P.berH=G.t+.05;P.bers=Math.min(35,(P.bers||0)+1);P.berT=2.5;}
// Autopilot: every skill goes off by itself as soon as something is close enough for it
const nearSkill=id=>SKILLS[id].tags.includes('mel')||['nova','cyclone','knives','smoke','bburst','fslam','halo','vburst','warcry','catch'].includes(id);
// who to aim at: close ones first, leaders and bosses sooner, and nobody behind a wall
function autoPick(){const l=[],F=G.boss;query(P.x,P.y,470,(m,d)=>{if(m.dead||m.type==='boss'&&!G.bossAwake)return;l.push([d-(m===P.autoM?45:0)-(m.type==='boss'?220:m.rar==='rare'?110:0),m]);});l.sort((a,b)=>a[0]-b[0]);
  for(const [,m] of l.slice(0,14))if(Math.hypot(m.x-P.x,m.y-P.y)<60+m.r||los(P.x,P.y,m.x,m.y))return m;return null;}
const handOn=()=>pend.l||pend.r||pend.e||pend.f;
// for the whole step everything that asks where you aim gets the target, a little ahead of where it runs. A button you hold yourself aims with the mouse
function lockAim(dt){if(!P||!ST||!ST.auto||!canFight()||G.state!=='play')return null;if((P.autoU=(P.autoU||0)-dt)<=0||!P.autoM||P.autoM.dead){const was=P.autoM;P.autoU=.15;P.autoM=autoPick();if(P.autoM!==was)P.autoV=null;}
  const t=P.autoM;if(!t){P.autoV=null;return null;}const v=P.autoV;if(v&&dt>0){const k=Math.min(1,dt*10),lim=q=>clamp(q,-420,420);v.vx+=(lim((t.x-v.x)/dt)-v.vx)*k;v.vy+=(lim((t.y-v.y)/dt)-v.vy)*k;v.x=t.x;v.y=t.y;}else P.autoV={x:t.x,y:t.y,vx:0,vy:0};
  if(handOn())return null;const o=[pend.ax,pend.ay],[x,y]=autoAt(t,0);pend.ax=x;pend.ay=y;return o;}
function autoAt(t,wait){const v=P.autoV||{vx:0,vy:0},d=Math.hypot(t.x-P.x,t.y-P.y),s=Math.min(d/1000+wait,.6);let dx=v.vx*s,dy=v.vy*s;const l=Math.hypot(dx,dy),m=Math.max(0,d-30)*.6;if(l>m&&l>0){dx*=m/l;dy*=m/l;}return isOpen(t.x+dx,t.y+dy)?[t.x+dx,t.y+dy]:[t.x,t.y];}
// skills that fall from the sky land a moment later
const LANDS={meteor:.45,arain:.4,pods:.35,well:.3,blizzard:.3,tempest:.2,dawn:.4,quake:.2,trap:.3};
function autoCast(){const t=P.autoM;if(!t||t.dead)return;const d=Math.hypot(t.x-P.x,t.y-P.y)-t.r,o=[pend.ax,pend.ay,P.face],own=handOn();
  for(const s of ['f','e','r','l']){const id=prog.skills[s];if(!id||pend[s]||SKILLS[id].aura&&P.cd[s]>0||d>(nearSkill(id)?120:450))continue;if(SKILLS[id].mana&&s!=='l'&&P.mana<skCost(id))continue;[pend.ax,pend.ay]=autoAt(t,LANDS[id]||0);P.face=Math.atan2(pend.ay-P.y,pend.ax-P.x);trySkill(s);}
  [pend.ax,pend.ay]=o;if(own)P.face=o[2];}
// ---- arrows
const bowX=(id,t=1)=>up(id,t)===2?({arrow:1.3}[id]||1.35):1,shot=(a,v,o)=>shoot(P.x,P.y,a,v,{arrow:1,el:'steel',...o});
function arrowEnd(x,y,D,r){const c=arrowEl();
  if(c==='bolt'){const S=new Set();let fx=x,fy=y;for(let i=0;i<5;i++){const m=nearest(x,y,r*2,S);if(!m)break;S.add(m);FX.bolt(fx,fy,20,m.x,m.y,16);hit(m,D*.75,'bolt',0,0);fx=m.x;fy=m.y;}FX.blast(x,y,r*.6,'bolt');SND.zap();}
  else if(c==='poison'){explode(x,y,r,D*.45,'poison',60);gases.push({x,y,r:r*1.1,t:2.6,age:0,tick:.15,dmg:D*.16,fen:1});if(gases.filter(g=>g.fen).length>9)gases.splice(gases.findIndex(g=>g.fen),1);SND.gas();}
  else if(c==='fire'){explode(x,y,r*1.15,D*.85,'fire',200,{big:true});if(fires.length<24)fires.push({x,y,r:r*.7,t:2,tick:.2,dmg:14});SND.boom(.35);}
  else if(c==='frost'){explode(x,y,r*.9,D*.5,'frost',80);query(x,y,r*.8,m=>stun(m,.9));for(let i=0;i<8;i++)shoot(x,y,i*TAU/8+.2,620,{life:.34,pierce:1,dmg:D*.35,el:'frost',ice:1});SND.shatter();}
  else if(c==='steel'){explode(x,y,r*.6,D*.4,'steel',120);SND.pop();}
  else{explode(x,y,r,D*.65,'steel',120);SND.pop();}}
Object.assign(DO,{
  arrow(k){const own=2+(up('arrow',0)===1?1:0),n=own+extra('arrow')+2*SPN('fletch'),mid=(n-own)/2,p=(up('arrow',0)===2?4:1)+(ST.sp.steady?1:0),few=new Map(),sp=ST.sp.splitar;P.swing=(P.swing||0)+1;for(let i=0;i<n;i++)shot(P.face+fan(i,n,Math.min(1,.1*n)),1150,{life:.62,pierce:p-1,few,split:!!sp,seek:up('arrow',1)===1,dmg:k.dmg*bowX('arrow')*(i>=Math.floor(mid)&&i<Math.floor(mid)+own?1:.35)});
    if(ST.sp.gfeath){P.gf=Math.min(25,(P.gfT>G.t?P.gf||0:0)+2);P.gfT=G.t+2;}SND.bow();if(ST.sp.stormar&&P.swing%5===0)DO.multi({...SKILLS.multi,dmg:PD('multi')});},
  earrow(k){const two=up('earrow',0)===1,st=arrowEl()==='steel',n=(two?2:1)*(st?3:1),D=k.dmg*bowX('earrow')*(two?.65:1)*(st?.8:1),r=112*ST.areaX*(up('earrow',0)===2?1.18:1);
    const go=f=>{const L=Math.min(620,Math.max(140,Math.hypot(pend.ax-P.x,pend.ay-P.y)));for(let i=0;i<n;i++)shot(P.face+fan(i,n,st?.16*n:.2),1050,{big2:1,life:st?.65:L/1050,pierce:st||ST.sp.steady?st?99:1:0,dmg:D*f*(st?1.35:.8),end:st?null:p=>arrowEnd(p.x-p.vx*.01,p.y-p.vy*.01,D*f,r)});};
    go(1);if(ST.sp.longq)after(.16,()=>{if(P.life>0)go(.6);});if(up('earrow',1)===1&&!ST.sp.blood)spend('',skCost('earrow')*.5);SND.bow(1);},
  sarrow(k){const n=splitN(),D=k.dmg*bowX('sarrow'),again=up('sarrow',0)===2,seek=up('sarrow',1)===1;
    const go=f=>{const few=new Map(),L=Math.min(620,Math.max(110,Math.hypot(pend.ax-P.x,pend.ay-P.y)));shot(P.face,1100,{big2:1,life:L/1100,pierce:99,dmg:D*f,end:p=>{const x=p.x-p.vx*.014,y=p.y-p.vy*.014,o=rnd(0,TAU);FX.splitAt(x,y);SND.arrowHit();
      for(let i=0;i<n;i++)shoot(x,y,o+i/n*TAU,820,{arrow:1,el:'steel',life:.36,few,pierce:ST.sp.steady?1:0,dmg:D*.62*f,split:again,seek});}});};
    go(1);if(ST.sp.longq)after(.16,()=>{if(P.life>0)go(.6);});SND.bow(1);},
  multi(k){const ring=up('multi',0)===2,n=(ring?16:up('multi',0)===1?13:9)+extra('arrow'),back=up('multi',1)===1,few=new Map();for(let i=0;i<n;i++)shot(ring?P.face+i/n*TAU:P.face+fan(i,n,1.15),1000,{life:back?.9:.55,ret:back?.45:0,few,pierce:2+(ST.sp.steady?1:0),dmg:k.dmg*bowX('multi')});SND.bow(1);},
  arain(k){P.upT=G.t+.45;const [x,y]=aim(560),n=up('arain',0)===1?65:45,R=170*ST.areaX*(up('arain',0)===2?1.18:1),go=up('arain',1)===1,D=k.dmg*bowX('arain');rainOn(x,y,n,R,D,go);SND.bow(1);},
});
function rainOn(x,y,n,R,D,go){FX.ring(x,y,R,EL[pEl('steel')].rgb);for(let i=0;i<n;i++)after(.25+i*.045,()=>{const [cx,cy]=go?aim(560):[x,y],a=rnd(0,TAU),d=Math.sqrt(Math.random())*R;let tx=cx+Math.cos(a)*d,ty=cy+Math.sin(a)*d;if(i%2){const m=nearest(tx,ty,R*.6);if(m){tx=m.x;ty=m.y;}}FX.arrowFall(tx,ty);explode(tx,ty,46*ST.areaX,D,'steel',30,{quiet:true});if(i%4===0)SND.arrowHit();});}
const farOff=m=>Math.hypot(m.x-P.x,m.y-P.y)>260;
function bowMore(m){const s=ST.sp;return sunMore(m)*warMore(m)*necMore(m)*(isHunt()&&farOff(m)?1.15:1)*(s.eagle&&farOff(m)?1.2:1)*(s.fwatch&&farOff(m)?1.35:1);}
