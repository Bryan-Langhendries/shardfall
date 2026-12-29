// ============================================================ what you meet on a map. Every map draws three kinds from this list, so two maps in a row never offer the same things
// place: how many. step: runs every frame with the distance to you. l: what the plate over it says while you are near
const ENC={
  shrine:{n:'Shrines',c:'#7dffb0',lv:1,k:()=>G.level<3?1:3},
  fissure:{n:'Fissures',c:'#d890ff',lv:4,k:()=>2},
  cache:{n:'Cursed chests',c:'#ff8f6a',lv:3,k:()=>2},
  nest:{n:'Brood nests',c:'#b8e85a',lv:4,k:()=>3},
  runner:{n:'Treasure carrier',c:'#ffd060',lv:5,k:()=>1},
  lights:{n:'Soul lights',c:'#8fe0ff',lv:5,k:()=>2},
  duel:{n:'Champion\'s grave',c:'#e8e0d0',lv:6,k:()=>2},
  pact:{n:'Dark pact',c:'#ff5a7a',lv:7,k:()=>1},
  circle:{n:'Blood circle',c:'#ff4a3a',lv:8,k:()=>2}};
const ENCK=Object.keys(ENC),encOpen=L=>ENCK.filter(k=>ENC[k].lv<=L);
// on an act level the three kinds are always the same, and the level after it has three others. A map card draws its own
const actMix=L=>{const l=encOpen(L),s=L*3+Math.floor(L/3);return[...new Set([0,1,2].map(i=>l[(s+i)%l.length]))];};
const drawMix=(not=[])=>{const all=encOpen(G.maxLevel).sort(()=>Math.random()-.5),l=[...all.filter(k=>!not.includes(k)),...all.filter(k=>not.includes(k))];return l.slice(0,3);};
const mixOf=I=>I.apex?[]:I.card?bdMix(I.card.ev||(I.card.ev=drawMix())):I.side?I.mix||(I.mix=drawMix()):actMix(I.L);
const mixHtml=I=>{const l=mixOf(I);return l.length?`<span class="mix">${l.map(k=>`<i class="${I.card&&bdOf().on.slice(0,bdSlots()).includes(k)?'my':''}" style="--c:${ENC[k].c}">${ENC[k].n}</i>`).join('')}</span>`:'';};
function placeMix(add,S){G.blood=null;for(const k of mixOf(G.info))add(k,ENC[k].k()+bdMore(k));if(G.mod.fiss)add('fissure',G.mod.fiss);const c=(ST.sp.trove?1:0)+(S&&S.cache||0);if(c)add('cache',c);
  // a word of its own, so no two encounters need the same rules
  for(const e of events){const R={duel:250,pact:170,nest:110}[e.type];if(R)mobs=mobs.filter(m=>m.run||m.rar==='boss'||Math.hypot(m.x-e.x,m.y-e.y)>R);if(e.type==='nest')nestUp(e);else if(e.type==='runner')runnerUp(e);else if(e.type==='pact')e.deal=Object.keys(PACTS).sort(()=>Math.random()-.5).slice(0,2);else if(e.type==='duel')e.who=pick(GRAVES);}}
// what an encounter pays. n is the number of drops, good is how much better than usual they are
function payOut(e,n,good=1,exact){n*=bdPay(e.type);if(exact)n=Math.round(n);const {q,r}=lootMult(),N=exact?n:Math.max(1,few(n*Math.sqrt(q)));for(let i=0;i<N;i++)after(.1+i*.09,()=>drop(e.x,e.y,i===0&&good>1?'rare':wpick([['magic',34],['rare',20*r*good],['glimmer',28],['prism',3.4*r],['relic',.5*r*good*G.mod.relic]])));}

// ---- brood nest: eggs that hatch once you are near. Every egg you break first pays, every egg that hatches bites
function nestUp(e){e.eggs=5;e.good=0;e.boxes=[];for(let i=0;i<5;i++){const a=i*TAU/5+rnd(-.2,.2),p=openNear(e.x+Math.cos(a)*58,e.y+Math.sin(a)*58,e.x,e.y);e.boxes.push({k:'egg',x:p[0],y:p[1],r:15,rot:rnd(0,TAU),s:1.05,ev:e});}}
const nestBoxes=()=>events.filter(e=>e.type==='nest').flatMap(e=>e.boxes);
function eggBroke(b){const e=b.ev;if(e.state==='done')return;e.good++;e.kills++;if(Math.random()<.3)drop(b.x,b.y,'glimmer');}
// an orb that only this kind of encounter gives
function orbFrom(e,k,p){if(Math.random()<p*Math.max(.5,scarce()))after(1,()=>dropShardOf(e,k));}
const XEV={
  nest(e,dt,d){if(e.state==='idle'){if(d<330&&los(P.x,P.y,e.x,e.y)){e.state='open';e.t=0;SND.horn();UI.banner('Brood nest','Break the eggs before they hatch','#c8ff6a',2.2);}return;}
    if(e.state!=='open')return;const l=e.boxes.filter(b=>!b.done);
    if(l.length&&e.t>(2.6+1.5*(5-l.length)-1.1*e.good)*(bdRule('nest')===1?1.5:1)){const b=l[0];b.done=true;FX.smash(b.x,b.y,0xa8d848,true);SND.summon();for(let i=0;i<4;i++){const p=openNear(b.x+rnd(-26,26),b.y+rnd(-26,26),b.x,b.y),m=spawnMob(i?'gnasher':'husk',p[0],p[1],i===0&&e.good<2?'magic':'normal');m.awake=true;m.extra=true;collide(m,m.r);}}
    if(!e.boxes.some(b=>!b.done)){e.state='done';if(e.good)payOut(e,.7*e.good,e.good===5?2:1);UI.banner(e.good===5?'The nest is dead':'The brood is loose',`${e.good} of 5 eggs broken`,'#c8ff6a',2);}},
  // ---- treasure carrier: it sleeps until you come close, then it runs. Everything you hit it with shakes something loose
  runner(e,dt){const m=e.mob;if(!m)return;e.x=m.x;e.y=m.y;if(e.state==='done')return;
    if(m.dead){e.state='done';SND.chest();FX.blast(e.x,e.y,120,'fire',true);payOut(e,8,2.2);orbFrom(e,'zenith',.3);UI.banner('Caught it','The sack is yours','#ffd060',2);return;}
    if(e.state==='idle'){if(m.awake||Math.hypot(P.x-m.x,P.y-m.y)<300&&los(P.x,P.y,m.x,m.y)){e.state='open';e.left=26;m.awake=true;SND.horn();UI.banner('Treasure carrier','It may carry a Flawless Orb','#ffd060',2.2);}return;}
    e.left-=dt;const step=m.maxhp*.12;while(e.at-Math.max(0,m.hp)>step){e.at-=step;drop(m.x,m.y,Math.random()<.25?'magic':'glimmer');}
    if(e.left<=0){e.state='done';e.fled=true;FX.vanish(m);m.dead=true;UI.banner('It got away','','#a89a80',1.6);}},
  // WARNING for whoever edits this: soul lights are the ONLY source of items with a rune (RUNES in 3r-growth.js: Greed, Phoenix, Giant and so on). Bryan asked that anyone who wants to remove or change this encounter is told so first. Move runeBase() to another encounter before you take this one out
  // ---- soul lights: touch the first one, then reach the next before it fades. Five in a row pay the most
  lights(e,dt,d){if(e.state==='idle'){if(d<44){e.state='open';e.n=0;e.start=[e.x,e.y];nextLight(e);UI.banner('Soul lights',`Catch ${lightsN()===7?'seven':'five'} before they fade`,'#8fe0ff',2.2);}return;}if(e.state!=='open')return;
    e.left-=dt;if(d<50){e.n++;if(bdRule('lights')===2)P.buffs.haste=Math.max(P.buffs.haste||0,7);SND.shrine();FX.ring(e.x,e.y,120,0x8fe0ff);if(e.n>=lightsN()){e.state='done';FX.blast(e.x,e.y,150,'frost',true);payOut(e,5,2);runeBase(e.x,e.y);UI.banner('All of them','They leave a rune behind','#8fe0ff',2);}else nextLight(e);}
    else if(e.left<=0){e.state='done';FX.ring(e.x,e.y,60,0x4a6a80);e.x=P.x;e.y=P.y;if(e.n)payOut(e,e.n*.8);UI.banner('The light faded',`${e.n} of ${lightsN()}`,'#8fa8b8',1.8);}},
  // ---- champion's grave: one strong enemy, inside a ring that neither of you leaves
  duel(e,dt,d){if(e.state==='idle'){if(d>46||bossUp())return;e.state='open';G.duel=e;shots=[];teles=[];e.next=2.4;SND.bossWake?SND.bossWake():SND.horn();G.trauma=Math.max(G.trauma,.4);UI.banner(e.who.n,'Only one of you leaves the ring','#f0e6d0',2.4);
      const p=openNear(e.x+120,e.y,e.x,e.y),m=e.mob=spawnMob(e.who.t,p[0],p[1],'rare');m.name=e.who.n;m.awake=true;m.extra=true;m.scale*=1.2;m.hp=m.maxhp*=2.6*(bdRule('duel')===1?2:1);m.duel=e;collide(m,m.r);return;}
    if(e.state!=='open')return;const m=e.mob;if(m.dead){e.state='done';SND.chest();payOut(e,4.5,2.4);orbFrom(e,'soul',.14);UI.banner('Rest now',e.who.n,'#f0e6d0',2);return;}
    for(const o of [P,m]){const x=o.x-e.x,y=o.y-e.y,l=Math.hypot(x,y),R=e.r-o.r;if(l>R){const nx=e.x+x/l*R,ny=e.y+y/l*R;if(isOpen(nx,ny)){o.x=nx;o.y=ny;if(o===P)P.mx=P.my=0;}}}
    for(const o of mobs)if(o!==m&&o.type!=='boss'){const x=o.x-e.x,y=o.y-e.y,l=Math.hypot(x,y)||1;if(l<e.r+o.r){const nx=o.x+x/l*300*dt,ny=o.y+y/l*300*dt;if(isOpen(nx,ny)){o.x=nx;o.y=ny;}}} // the others wait outside
    e.next-=dt;if(e.next<=0){e.next=rnd(2.4,3.2);const w=e.who.a;if(w==='slam')for(let i=0;i<3;i++){const [x,y]=lead(.3+i*.25);tele({k:'c',x:x+rnd(-20,20)*i,y:y+rnd(-20,20)*i,r:72,dur:.8+i*.25,dmg:m.dmg*.9,c:0xff8a50});}
      else if(w==='cross')for(let i=0;i<4;i++){const a=i*TAU/8+(e.odd?TAU/16:0);tele({k:'l',x:e.x-Math.cos(a)*e.r,y:e.y-Math.sin(a)*e.r,x2:e.x+Math.cos(a)*e.r,y2:e.y+Math.sin(a)*e.r,w:22,dur:1.1,dmg:m.dmg*.9,c:0xe0d0ff});}
      else for(let i=0;i<10;i++){const a=i*TAU/10+(e.odd?.3:0);shots.push({x:m.x,y:m.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,life:2,dmg:m.dmg*.6,c:0x9dff5a});}e.odd=!e.odd;}},
  // ---- dark pact: two stones, two bargains. Walk into one, or walk past
  pact(e,dt){if(e.state!=='idle')return;for(let i=0;i<2;i++){const [x,y]=pactAt(e,i);if(Math.hypot(P.x-x,P.y-y)<38&&!(e.took||[]).includes(i)){const A=PACTS[e.deal[i]];if(A.ok&&!A.ok())continue;e.took=[...(e.took||[]),i];if(bdRule('pact')!==1||e.took.length>1)e.state='done';A.f(e);SND.fissure();FX.blast(x,y,130,'void',true);UI.banner(A.n,A.g,'#ff8aa0',2.6);return;}}},
  // ---- blood circle: it takes you to the other side of the same place. The map waits, monsters rise around you, and every kill counts wherever it happens
  circle(e,dt,d){if(e.state==='idle'){if(d<46&&!bossUp())bloodIn(e);return;}
    if(e.state!=='open')return;e.left-=dt;if(e.got>=circN()){bloodOut();payOut(e,6,2);orbFrom(e,'ruin',.4);SND.chest();UI.banner('The blood is paid','It pays you back','#ff8a6a',1.8);return;}
    if(e.left<=0){bloodOut();if(e.got>3)payOut(e,e.got*.13);UI.banner('Too late',`${e.got} of ${circN()}`,'#a89a90',1.8);return;}
    if((e.next-=dt)<=0){e.next=.7;const most=Math.min(18,9+e.got/2);for(let n=0,live=mobs.length;n<4&&live<most;n++,live++)circMob(e);}}
};
const CIRC=30,ENCR={duel:235,circle:58,lights:30,nest:80,pact:120,runner:30};
function bloodIn(e){G.blood={e,mobs};mobs=[];shots=[];teles=[];Object.assign(e,{state:'open',left:bdRule('circle')===1?52:35,got:0,next:.9});P.goal=null;P.ifr=Math.max(P.ifr,1);
  G.flash=.9;G.flashC=[1,.08,.04];G.trauma=Math.max(G.trauma,.5);SND.fissure();SND.horn();FX.blast(e.x,e.y,220,'fire',true);moodLight();UI.banner('The other side',`Kill ${circN()} before the blood dries`,'#ff6a5a',2.4);}
function bloodOut(){const B=G.blood;if(!B)return;G.blood=null;B.e.state='done';for(const m of mobs)if(!m.dead)FX.vanish(m);mobs=B.mobs;shots=[];teles=[];P.x=B.e.x;P.y=B.e.y;P.goal=null;P.ifr=Math.max(P.ifr,1.5);buildFlow(P.x,P.y);G.flash=.7;G.flashC=[1,.3,.2];SND.portal();moodLight();}
function circMob(e){for(let k=0;k<20;k++){const a=rnd(0,TAU),r=rnd(110,300),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!isOpen(x,y)||!los(P.x,P.y,x,y))continue;
  const m=spawnMob(wpick([['gnasher',50],['husk',42],['brute',4]]),x,y,Math.random()<.06?'magic':'normal');m.awake=true;m.extra=true;m.circ=e;collide(m,m.r);FX.ring(x,y,34,0xff3a2a);return;}}
function circleKill(){if(G.blood)G.blood.e.got++;}
// a duel is between two. While it lasts the boss sleeps, the others stand and watch, and it cannot start while the boss is after you
const duelNow=()=>{const e=G.duel;return e&&e.state==='open'&&G.mode==='level'&&events.includes(e)?e:null;},bossUp=()=>!!(G.bossAwake&&G.boss&&!G.boss.dead);
const duelWaits=m=>{const e=G.duel&&duelNow();if(!e||m===e.mob||m.dummy)return false;m.wind=m.rushW=m.rush=m.leapW=m.leap=0;m.vx=m.vy=0;m.cd=Math.max(m.cd||0,.8);m.face=Math.atan2(e.y-m.y,e.x-m.x);return true;};
function nextLight(e){const x0=e.x,y0=e.y;let b=null,bv=-1;for(let i=0;i<70;i++){const a=rnd(0,TAU),r=rnd(300,520),x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;if(!isOpen(x,y)||World.cells[ci(x,y)]!==1)continue;const f=World.flow[ci(x,y)];if(f>22)continue;const v=(los(x0,y0,x,y)?2:0)+Math.random()+Math.hypot(x-e.start[0],y-e.start[1])/900;if(v>bv){bv=v;b=[x,y];}}
  if(!b)b=openNear(x0+120,y0,x0,y0);e.x=b[0];e.y=b[1];e.left=e.max=Math.max(4.2,World.flow[ci(b[0],b[1])]*CELL/ST.speed*1.25+1.8)*(bdRule('lights')===2?1.3:1);FX.ring(e.x,e.y,90,0x8fe0ff);}
const GRAVES=[{n:'Aldric the Unburied',t:'brute',a:'slam'},{n:'Sister Vael',t:'hexer',a:'cross'},{n:'The Quiet Knife',t:'leaper',a:'spray'},{n:'Gorm Two-Graves',t:'brute',a:'cross'},{n:'Old Marrow',t:'husk',a:'slam'}];
const pactAt=(e,i)=>[e.x+(i?88:-88),e.y+(i?-88:88)];
const PACTS={
  blood:{n:'Pact of Blood',b:'Monsters hit 35% harder',g:'Half again as many drops',f(){for(const m of mobs)m.dmg*=1.35;G.mod.dmg*=1.35;G.mod.quant+=50;}},
  stone:{n:'Pact of Stone',b:'Monsters have 50% more Life',g:'Rare items twice as often',f(){for(const m of mobs)if(m.type!=='boss'){m.hp*=1.5;m.maxhp*=1.5;}G.mod.hp*=1.5;G.mod.rar+=100;}},
  life:{n:'Pact of the Heart',b:'Costs one life, right now',g:'Six good drops, right now',ok:()=>G.lives>1,f(e){G.lives--;FX.playerHit(20);payOut(e,6,3,1);}},
  wind:{n:'Pact of Wind',b:'Monsters are 25% faster',g:'So are you, and you hit 60% harder, for 90 seconds',f(){for(const m of mobs)m.sp*=1.25;P.buffs.haste=P.buffs.wrath=90;}},
  crown:{n:'Pact of the Crown',b:'The last enemy has twice the Life',g:'It drops 8 more items',f(){const m=G.boss||G.champ;if(m){m.hp*=2;m.maxhp*=2;}G.tw.crown=8;}},
  thirst:{n:'Pact of Thirst',b:'Your flasks are empty',g:'Every kill heals you, and 5 drops now',f(e){P.flask=0;P.flaskP=-9e9;G.tw.thirst=1;payOut(e,5,1.6,1);}}};
// ---- the carrier runs along the corridors, always toward the way that leads further from you
function runnerUp(e){const m=e.mob=spawnMob('leaper',e.x,e.y,'magic',{awake:false,own:true});Object.assign(m,{run:true,extra:true,name:'Treasure carrier',dmg:0,scale:m.scale*1.25,sp:225*(G.level<20?.92:1)});m.hp=m.maxhp*=5;e.at=m.maxhp;}
function stepRun(m,dt){m.chill-=dt;m.frz-=dt;m.shk-=dt;if(!m.awake||m.frz>0||m.born<.25)return;m.runT=(m.runT||0)-dt;const F=World.flow,here=F[ci(m.x,m.y)];
  if(m.runT<=0){m.runT=.22;let b=null,bv=-1e9;for(let i=0;i<12;i++){const a=i*TAU/12,c=Math.cos(a),s=Math.sin(a);if(!isOpen(m.x+c*34,m.y+s*34)||!isOpen(m.x+c*70,m.y+s*70))continue;let f=F[ci(m.x+c*70,m.y+s*70)];if(f>60000)continue;const f2=isOpen(m.x+c*150,m.y+s*150)?F[ci(m.x+c*150,m.y+s*150)]:here-2;const v=f+(f2<60000?f2*.7:0)+(m.rx||0)*c*1.5+(m.ry||0)*s*1.5+rnd(0,.8);if(v>bv){bv=v;b=[c,s];}}if(b)[m.rx,m.ry]=b;}
  const s=m.sp*(m.chill>0?.62:1);m.face=Math.atan2(m.ry||0,m.rx||1);m.walk+=dt*s/26;moveBy(m,((m.rx||0)*s+m.vx*.3)*dt,((m.ry||0)*s+m.vy*.3)*dt,m.r);m.vx*=.9;m.vy*=.9;}

// ---- three more shrines
Object.assign(SHRINES,{stone:{n:'Shrine of Stone',d:'You take half damage',c:0xc8b890},ruin:{n:'Shrine of Ruin',d:'Whatever you kill explodes',c:0xff9a2a},tempest:{n:'Shrine of Tempest',d:'Lightning strikes around you',c:0xb0a0ff}});
let tempT=0;function stepShrines(dt){if(!(P.buffs.tempest>0)||(tempT-=dt)>0)return;tempT=.42;const l=[];query(P.x,P.y,360,m=>{if(m.awake&&m.type!=='boss'||m.type==='boss')l.push(m);});if(!l.length)return;const m=pick(l);FX.bolt(m.x+20,m.y-20,260,m.x,m.y,16);hit(m,75,'bolt',0,0,{noCrit:true});query(m.x,m.y,70,o=>{if(o!==m)hit(o,45,'bolt',0,0,{noCrit:true});});SND.zap();}

// ---- drawing: glows on the ground, and a plate with the bargain or the count over it
function drawEnc(e,t,gput){const c=H3(parseInt((ENC[e.type]||{c:'#ffffff'}).c.slice(1),16)),on=e.state==='open';if(e.state==='done')return;
  if(e.type==='nest'){gput(e.x,e.y,105,105,0,0,[.35,.6,.1],.55,0,.06);for(const b of e.boxes)if(!b.done)gput(b.x,b.y,26,26,0,0,[.8,1.5,.25],on?.6+.4*Math.sin(t*9):.4);}
  else if(e.type==='runner'){gput(e.x,e.y,40,40,0,0,[1.5,1,.25],.9);if(on)gput(e.x,e.y,46,46,7,0,[1.6,1.1,.3],.7);}
  else if(e.type==='lights'){const k=on?e.left/e.max:1;gput(e.x,e.y,60,60,0,0,[.3,.9,1.6],1);gput(e.x,e.y,36+90*k,36+90*k,7,0,[.4,1.1,1.7],.9,0,.1);}
  else if(e.type==='duel'){gput(e.x,e.y,on?e.r:58,on?e.r:58,7,0,c,on?1.1:.6,0,.1);}
  else if(e.type==='circle'){gput(e.x,e.y,58,58,7,0,[1.7,.25,.15],.8,0,.1);gput(e.x,e.y,50,50,0,0,[.9,.05,.03],.8,0,.05);}
  else if(e.type==='pact')for(let i=0;i<2;i++){if((e.took||[]).includes(i))continue;const [x,y]=pactAt(e,i);gput(x,y,50,50,7,0,[1.6,.3,.5],.9,0,.1);}
  else if(e.type==='seal')gput(e.x,e.y,56,56,7,0,[1.7,.2,.1],.9,0,.1);else if(e.type==='brazier')gput(e.x,e.y,52,52,7,0,[1.6,.9,.3],.9,0,.1);}
function encModels(e,t,vis){if(e.state==='done'||!vis(e.x,e.y))return;if(e.type==='pact')for(let i=0;i<2;i++){const [x,y]=pactAt(e,i);R3.shr.put(x*U,0,y*U,.4,.85,null,[1.5,.2,.4,1.1]);}
  else if(e.type==='duel'&&e.state==='idle')R3.shr.put(e.x*U,0,e.y*U,.4,1.15,null,[.9,.85,.75,.7]);else if(e.type==='seal')R3.shr.put(e.x*U,0,e.y*U,.4,.9,null,[1.7,.15,.08,1.2]);else if(e.type==='brazier')R3.shr.put(e.x*U,0,e.y*U,.4,.8,null,[1.6,.9,.3,.8]);}
function encGems(e,t,vis){if(e.state==='done'||!vis(e.x,e.y))return;if(e.type==='lights'){R3.gem.put(e.x*U,1.1+Math.sin(t*3)*.15,e.y*U,t*2,3,null,[.5,1.4,2.2,1.6]);}
  else if(e.type==='circle'&&e.state==='idle')for(let i=0;i<4;i++){const a=i*TAU/4+t*.5;R3.gem.put((e.x+Math.cos(a)*44)*U,.5,(e.y+Math.sin(a)*44)*U,a,1.7,null,[1.8,.2,.12,1.3]);}
  else if(e.type==='runner')for(let i=0;i<3;i++){const a=i*TAU/3+t*3;R3.gem.put((e.x+Math.cos(a)*16)*U,1.7,(e.y+Math.sin(a)*16)*U,a,1.1,null,[1.9,1.25,.3,1.3]);}}
function countPlate(c,a,b){const X=innerWidth/2,Y=touchOn?16:26;c.textAlign='center';c.fillStyle='#160706dd';c.fillRect(X-85,Y,170,56);c.font='700 24px '+FONT;c.fillStyle='#ff8a7a';c.fillText(a,X,Y+20);c.font='500 15px '+FONT;c.fillStyle='#e8d8cc';c.fillText(b,X,Y+42);}
function drawEncText(c){if(G.mode!=='level'||anyOpen())return;const plateAt=(x,y,h,a,b,col,b2)=>{const [px,py]=project(x,y,h),f='700 17px '+FONT,g='500 14px '+FONT,w=Math.max(tw(a,f),b?tw(b,g):0,b2?tw(b2,g):0)+22,H=b2?60:b?42:25;if(px<-100||px>innerWidth+100||py<0||py>innerHeight+60)return;const X=clamp(px,w/2+6,innerWidth-w/2-6),Y=Math.max(H+4,py);c.fillStyle='#0d0c0bdd';c.fillRect(X-w/2,Y-H,w,H);c.textAlign='center';c.font=f;c.fillStyle=col;c.fillText(a,X,Y-H+13);c.font=g;if(b){c.fillStyle=b2?'#ff9a8a':'#dad3c4';c.fillText(b,X,Y-H+31);}if(b2){c.fillStyle='#a8f0b0';c.fillText(b2,X,Y-H+48);}};
  for(const e of events){if(e.state==='done'||G.blood&&G.blood.e!==e)continue;const d=Math.hypot(P.x-e.x,P.y-e.y),on=e.state==='open',E=ENC[e.type];
    if(e.type==='pact'){if(d<300)for(let i=0;i<2;i++){if((e.took||[]).includes(i))continue;const A=PACTS[e.deal[i]],[x,y]=pactAt(e,i);plateAt(x,y,3,A.n,A.b,'#ff9ab0',A.g);}}
    else if(e.type==='circle'&&on)countPlate(c,`${Math.min(e.got,circN())} of ${circN()}`,`${Math.ceil(e.left)} seconds left`);
    else if(e.type==='lights'&&on&&d<900)plateAt(e.x,e.y,2.6,`${e.n} of ${lightsN()}`,'','#a8e8ff');
    else if(e.type==='runner'&&on)plateAt(e.x,e.y,3,`${Math.ceil(e.left)} s`,'','#ffd060');
    else if(!on&&d<190&&['circle','lights','duel'].includes(e.type))plateAt(e.x,e.y,2.4,E.n,{circle:bossUp()?'Kill the boss first':`Kill ${circN()} on the other side in time. It can give a Damned Orb`,lights:`Catch ${lightsN()===7?'seven':'five'} in a row for an item with a rune`,duel:bossUp()?'Kill the boss first':`Face ${e.who&&e.who.n}, who may hold a Reaper's Orb`}[e.type],E.c);
    else if(e.type==='mist'&&d<230)plateAt(e.x,e.y,3.4,'Wall of mist',bossUp()?'Kill the boss first':'Step in. A weapon can get an enchant here','#dff4f2');
    else if(e.type==='pool'&&d<230)plateAt(e.x,e.y,2.6,'The misted pool',on?'Step up and dip a weapon into it':'First kill the Mistkeeper','#dff4f2');
    else if(e.type==='seal'&&d<260)plateAt(e.x,e.y,2.6,'Hunter\'s seal','Step up to break it','#ff8a6a');}
  const hu=G.tw&&G.tw.hunter,sl=hu&&!hu.dead?sealsLeft():0;if(sl&&!G.blood&&Math.hypot(P.x-hu.x,P.y-hu.y)<620)plateAt(hu.x,hu.y,5.2,'Nothing hurts the Hunter yet',`First break ${sl===1?'the last red seal':`the ${sl===3?'three':'two'} red seals`} on your map`,'#ff8a6a');
  // the light you are after may be off the screen
  for(const e of events)if(!G.blood&&e.state==='open'&&(e.type==='lights'||e.type==='runner'||e.type==='fissure')){const [x,y]=project(e.x,e.y,0),m=58;if(x>m&&y>m&&x<innerWidth-m&&y<innerHeight-m)continue;const cx=innerWidth/2,cy=innerHeight/2,dx=x-cx,dy=y-cy,k=Math.min((cx-m)/Math.abs(dx||1),(cy-m)/Math.abs(dy||1)),a=Math.atan2(dy,dx);c.save();c.translate(cx+dx*k,cy+dy*k);c.rotate(a);c.fillStyle=ENC[e.type].c;c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(20,0);c.lineTo(-12,-13);c.lineTo(-5,0);c.lineTo(-12,13);c.closePath();c.stroke();c.fill();c.restore();}}
