// ============================================================ guardians
// A guardian fights in phases. When its Life reaches a mark it shields itself, changes the fight, and goes on harder. Its big attacks each ask for one clear answer:
// stand in the light, find the gap, step off the burning floor, run from the pull, or kill the guards that keep it safe
const BOSSX={ // marks: where on the Life bar a phase ends. turn: what happens there. sig: the attack only this guardian has
  regent:{marks:[.66,.33],turn:['guards','court'],sig:'court'},choir:{marks:[.66,.33],turn:['tide','guards'],sig:'tide'},maw:{marks:[.66,.33],turn:['lava','breath'],sig:'breath'},
  weaver:{marks:[.66,.33],turn:['nest','lava'],sig:'nest'},colossus:{marks:[.66,.33],turn:['shock','court'],sig:'shock'},sovereign:{marks:[.7,.45,.2],turn:['court','guards','pull'],sig:'pull'},
  gorehide:{marks:[.5],turn:['pounce'],sig:'pounce'},matriarch:{marks:[.5],turn:['nest'],sig:'nest'},firebelly:{marks:[.5],turn:['lava'],sig:'lava'},packmother:{marks:[.5],turn:['pounce'],sig:'pounce'},warlord:{marks:[.5],turn:['guards'],sig:'shock'},archon:{marks:[.5],turn:['pull'],sig:'pull'}};
const BOSSCAP=.0095; // damage above this share of its Life per second counts for less and less, so no build or Relic can delete a guardian
const BOSSDMG=.82;
const BSAY={court:['Stand in the light','#8dffc0'],tide:['Find the gap or dash through','#8df0ff'],lava:['Get off the burning floor','#ffb060'],breath:['Run around it','#ffb060'],nest:['Kill the brood','#c8ff8a'],guards:['Kill its guards','#ffe08a'],shock:['Find the gap or dash through','#8df0ff'],pull:['Run away from it','#d8a0ff'],pounce:['Keep moving','#ffb0a0']};
const BGUARD={regent:'husk',choir:'hexer',warlord:'archer',sovereign:'hexer'};
function bossReady(b){const A=APEX[G.info.boss];b.x2=A?{marks:A.marks,turn:A.turn,sig:A.sig}:BOSSX[G.info.boss]||BOSSX.gorehide;if(A){b.dmg*=A.hard||1.35;b.auxT=4;if(A.last)skyForm(b,0);}b.phase=0;b.dw=0;b.immune=0;b.keep=[];b.far=0;b.sigT=9;b.dmg*=BOSSDMG;}
// Morvane took the power of all five. Every phase he fights with another one, and at the end with all of them at once
function skyForm(b,i){const D=b.def,Q=APEX[FORMS[i]];if(!Q){D.glow=0xff4a55;D.kit=GREAT.flatMap(k=>APEX[k].kit);D.res={};D.aux=GREAT.map(k=>APEX[k].aux);b.x2.sig=SKYLAST;b.sigN=-1;}else{D.glow=Q.glow;D.kit=Q.kit;D.res={[Q.el]:.45,[Q.weak]:1.3};D.aux=[Q.aux];b.x2.sig=Q.sig;}
  if(i)toast(Q?`Morvane takes the power of ${shortBoss(FORMS[i])}. Weak to ${EL[Q.weak].n}`:'Morvane uses everything he has',4000);}
const bossSafe=b=>b.immune>0||b.keep.length>0;
// what a guardian really loses from a hit
function bossTake(b,d){
  if(!G.bossAwake){if(!duelNow())bossAwaken();return 0;}
  if(bossSafe(b))return 0;
  const cap=b.maxhp*(b.x2.marks.length>1?.8:1)*(b.def.apex==='sky'?.34:b.def.apex==='snuffer'?1.15:b.def.apex?.42:1)*BOSSCAP*(opened(b)?b.def.apex?1.35:1.8:1)*(b.dizzy>0?1.7:1);if(b.dizzy>0)d*=1.5;if(b.flag&&Math.hypot(b.x-b.flag.x,b.y-b.flag.y)<b.flag.r)d*=.2;if(b.dw>cap)d*=(cap/b.dw)**2;d=Math.min(d,b.maxhp*(b.def.apex==='sky'?.0055:b.def.apex==='snuffer'?.012:b.def.apex?.0065:.02));b.dw+=d;
  const mark=b.x2.marks[b.phase];if(mark&&b.hp-d<=b.maxhp*mark){d=Math.max(.01,b.hp-b.maxhp*mark);nextPhase(b);}
  return d;}
function nextPhase(b){const k=b.x2.turn[b.phase++];b.immune=2;b.rage=b.phase>=b.x2.marks.length;if(b.def.apex==='sky')skyForm(b,b.phase);b.dash=null;b.pull=0;b.ign=0;mechOff(b);b.rocks=null;shots=[];teles=teles.filter(t=>t.k==='p');if(b.def.apex==='snuffer'){P.flask=Math.min(ST.flaskMax,P.flask+1);if(G.tw)G.tw.see=LAIRSEE;}
  G.trauma=.8;SND.horn();FX.blast(b.x,b.y,240,'void',true);const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;if(d<260&&!P.leap){b.push={t:.18,x:dx/d*850,y:dy/d*850};P.ifr=Math.max(P.ifr,.35);}
  after(.9,()=>{if(!b.dead)bossDo(b,k);});b.atkT=k==='guards'||k==='nest'?3.4:4.6;b.sigT=11;}
function bossDo(b,k){b.last=k;if(BSAY[k]){const seen=G.bossSaid||(G.bossSaid={}),n=seen[k]=(seen[k]||0)+1;if(n<4||k==='guards'||k==='nest')UI.banner(BSAY[k][0],'',BSAY[k][1],1.7);}BOSS_ATK[k](b);}
function bossAwaken(){const b=G.boss;if(!b||G.bossAwake)return;G.bossAwake=true;G.bossSaid={};if(G.portal&&G.portal.town)G.portal=null;b.awake=true;b.immune=1;SND.horn();UI.banner(b.name,G.info.apex==='sky'?'He holds the power of all five':G.info.apex?`Shrugs off ${EL[APEX[G.info.apex].el].n}, fears ${EL[APEX[G.info.apex].weak].n}`:G.info.rift?'Guardian of the rift':`Guardian of level ${G.level}`,'#ff8ae4',3);G.trauma=.8;FX.bossWake(b);}
const tele=(o)=>{teles.push({t:0,...o});};
const lead=s=>[P.x+(P.mx||0)*s,P.y+(P.my||0)*s]; // where the player will be in s seconds
// burning or webbed floor that stays for a while
function stepPool(t,dt){if(t.t<t.dur)return;if(t.t>t.dur+t.stay){t.done=true;return;}if(Math.hypot(P.x-t.x,P.y-t.y)<t.r+2){t.hot=(t.hot||0)-dt;if(t.hot<=0){t.hot=.45;hurt(t.dmg,HITEL[t.c]);if(t.slow)P.slow=Math.max(P.slow,t.slow);}}else t.hot=.12;}
function bossKeep(b,types,rar){b.keep=[];b.keepT=22;SND.summon();const n=types.length;for(let i=0;i<n;i++){const a=i*TAU/n+b.face,q=openNear(b.x+Math.cos(a)*150,b.y+Math.sin(a)*150,b.x,b.y),s=spawnMob(types[i],q[0],q[1],rar);s.awake=true;s.extra=true;s.keeper=true;s.hp=s.maxhp=b.maxhp*.016*Math.min(1,3.6/(b.def.hp||1));collide(s,s.r);b.keep.push(s);FX.ring(s.x,s.y,40,0xffe08a);}}
Object.assign(G,{bossSaid:{}});
const BOSS_ATK={
  slam(b){const n=b.rage?3:2;for(let i=0;i<n;i++){const q=i===1?lead(.85):[P.x,P.y];tele({k:'c',x:q[0]+(i>1?rnd(-170,170):0),y:q[1]+(i>1?rnd(-170,170):0),r:150,dur:.95+i*.16,dmg:b.dmg*1.7,c:b.def.glow,big:true});}SND.warn();b.cast=.9;},
  ring(b){for(let w=0;w<(b.rage?3:2);w++)after(.35+w*.45,()=>{if(b.dead)return;const n=20;for(let i=0;i<n;i++){const a=i/n*TAU+w*.16;shots.push({x:b.x,y:b.y,vx:Math.cos(a)*235,vy:Math.sin(a)*235,life:4,dmg:b.dmg*.6,big:true,c:b.def.glow});}SND.shot(1);});b.cast=.6;},
  volley(b){for(let w=0;w<5;w++)after(.25+w*.17,()=>{if(b.dead)return;const a=Math.atan2(P.y-b.y,P.x-b.x);for(let i=-1;i<=1;i++)shots.push({x:b.x,y:b.y,vx:Math.cos(a+i*.2)*370,vy:Math.sin(a+i*.2)*370,life:3,dmg:b.dmg*.55,big:true,c:b.def.glow});SND.shot(1);});b.cast=1;},
  spiral(b){const s=Math.random()<.5?1:-1;for(let i=0;i<44;i++)after(.2+i*.045,()=>{if(b.dead)return;for(let k=0;k<(b.rage?3:2);k++){const a=i*.21*s+k*TAU/(b.rage?3:2);shots.push({x:b.x,y:b.y,vx:Math.cos(a)*215,vy:Math.sin(a)*215,life:4,dmg:b.dmg*.5,big:true,c:b.def.glow});}if(i%4===0)SND.shot(.6);});b.cast=2;},
  lines(b){const n=b.rage?6:4,o=rnd(0,TAU);for(let i=0;i<n;i++){const a=o+i*TAU/n;tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*620,y2:b.y+Math.sin(a)*620,w:34,dur:1.05,dmg:b.dmg*1.5,c:b.def.glow});}after(.75,()=>{if(b.dead)return;for(let i=0;i<n;i++){const a=o+(i+.5)*TAU/n;tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*620,y2:b.y+Math.sin(a)*620,w:34,dur:1.05,dmg:b.dmg*1.5,c:b.def.glow});}});SND.warn();b.cast=1.8;},
  charge(b){const a=Math.atan2(P.y-b.y,P.x-b.x),d=Math.min(520,Math.hypot(P.x-b.x,P.y-b.y)+120);tele({k:'l',x:b.x,y:b.y,x2:b.x+Math.cos(a)*d,y2:b.y+Math.sin(a)*d,w:48,dur:.85,dmg:b.dmg*1.9,c:b.def.glow,quiet:true});SND.warn();b.cast=1.1;after(.8,()=>{if(b.dead)return;b.dash={t:.28,vx:Math.cos(a)*d/.28,vy:Math.sin(a)*d/.28};SND.boom(.6);G.trauma=Math.min(1,G.trauma+.4);});},
  rain(b){const n=b.rage?15:9;for(let i=0;i<n;i++)after(i*.13,()=>{if(b.dead)return;const a=rnd(0,TAU),d=i%3===0?rnd(0,30):rnd(40,330);tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:78,dur:1,dmg:b.dmg*1.2,c:0xff7a20,rock:true});});SND.warn();b.cast=.7;},
  web(b){for(let i=0;i<(b.rage?9:6);i++){const a=rnd(0,TAU),d=i?rnd(60,230):0;tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:70,dur:.85+i*.09,dmg:b.dmg*.9,slow:2,c:b.def.glow});}SND.warn();b.cast=.7;},
  quake(b){const n=b.rage?4:3;for(let w=0;w<n;w++)after(w*.42,()=>{if(b.dead)return;const R=95+w*125,k=5+w*4;for(let i=0;i<k;i++){const a=i/k*TAU+w*.4;tele({k:'c',x:b.x+Math.cos(a)*R,y:b.y+Math.sin(a)*R,r:62,dur:.8,dmg:b.dmg*1.5,c:b.def.glow,rockless:true});}SND.thud();});SND.warn();b.cast=1.5;},
  icefall(b){const n=b.rage?16:10;for(let i=0;i<n;i++)after(i*.11,()=>{if(b.dead)return;const a=rnd(0,TAU),d=i%3===0?rnd(0,30):rnd(40,320);tele({k:'c',x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:70,dur:.95,dmg:b.dmg*1.1,slow:1,c:0x9fe4ff,sky:true});});SND.warn();b.cast=.7;},
  starfall(b){const n=b.rage?4:3;for(let w=0;w<n;w++)after(w*.55,()=>{if(b.dead)return;const a=rnd(0,TAU);for(let i=0;i<5;i++){const q=a+i*TAU/5;tele({k:'c',x:P.x+Math.cos(q)*125,y:P.y+Math.sin(q)*125,r:66,dur:.95,dmg:b.dmg*1.3,c:b.def.glow,sky:true});}if(w===n-1)tele({k:'c',x:P.x,y:P.y,r:110,dur:1.2,dmg:b.dmg*1.7,c:0xffffff,big:true});});SND.warn();b.cast=1.4;},
  summon(b){SND.summon();for(let i=0;i<8+Math.min(6,Math.floor(G.level/6));i++){const a=i*TAU/9,s=spawnMob(Math.random()<.75?'gnasher':'husk',b.x+Math.cos(a)*85,b.y+Math.sin(a)*85);s.awake=true;s.extra=true;collide(s,s.r);FX.ring(s.x,s.y,24,b.def.glow);}b.cast=.6;},
  // everything is hit except where the light falls
  court(b){const n=b.rage?1:2,safe=[],dur=b.rage?2.15:2.5;for(let i=0;i<60&&safe.length<n;i++){const a=rnd(0,TAU),d=rnd(130,b.rage?250:290),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(isOpen(x,y)&&los(P.x,P.y,x,y)&&safe.every(q=>Math.hypot(q[0]-x,q[1]-y)>190))safe.push([x,y]);}if(!safe.length)safe.push([P.x,P.y]);
    tele({k:'n',x:b.x,y:b.y,r:900,dur,dmg:b.dmg*2.9,safe,sr:74,c:b.def.glow,big:true});SND.warn();b.cast=dur;},
  // a wall of shots crosses the room, with one gap in it
  tide(b){const n=b.rage?3:2;for(let w=0;w<n;w++)after(.5+w*1.5,()=>{if(b.dead)return;const a=Math.atan2(P.y-b.y,P.x-b.x)+(w%2?rnd(-.5,.5):0),c=Math.cos(a),s=Math.sin(a),gap=rnd(-150,150);for(let i=-17;i<=17;i++){const o=i*27;if(Math.abs(o-gap)<56)continue;const x=b.x-s*o,y=b.y+c*o;if(isOpen(x,y))shots.push({x,y,vx:c*265,vy:s*265,life:3.4,dmg:b.dmg*.85,big:true,wall:true,c:b.def.glow});}SND.shot(1);});SND.warn();b.cast=.6+n*1.5;},
  // rings of shots with two gaps roll outward
  shock(b){const n=b.rage?3:2;for(let w=0;w<n;w++)after(.1+w*1.55,()=>{if(b.dead)return;tele({k:'c',x:b.x,y:b.y,r:125,dur:.7,dmg:0,c:b.def.glow});after(.7,()=>{if(b.dead)return;const g=rnd(0,TAU);for(let i=0;i<56;i++){const a=i/56*TAU,d=Math.abs(Math.atan2(Math.sin((a-g)*1),Math.cos(a-g))),e=Math.abs(Math.atan2(Math.sin(a-g-Math.PI),Math.cos(a-g-Math.PI)));if(d<.36||e<.36)continue;shots.push({x:b.x+Math.cos(a)*30,y:b.y+Math.sin(a)*30,vx:Math.cos(a)*225,vy:Math.sin(a)*225,life:3.2,dmg:b.dmg*.72,big:true,wall:true,c:b.def.glow});}SND.boom(.5);G.trauma=Math.min(1,G.trauma+.3);});});SND.warn();b.cast=.6+n*1.55;},
  // the floor burns where you stand and where you are going, and keeps burning
  lava(b){const n=b.rage?8:6,slow=G.info.boss==='weaver'?1:0;for(let i=0;i<n;i++)after(i*.38,()=>{if(b.dead)return;const q=i%2?lead(.8):[P.x,P.y];tele({k:'p',x:q[0],y:q[1],r:84,dur:.9,stay:b.rage?7:6,dmg:b.dmg*.5,slow,c:b.def.glow});SND.thud();});SND.warn();b.cast=1.4;},
  // a sweep of fire that turns around it
  breath(b){const s=Math.random()<.5?1:-1,a0=Math.atan2(P.y-b.y,P.x-b.x)-s*.5,n=b.rage?22:15;for(let i=0;i<n;i++)after(i*.085,()=>{if(b.dead)return;for(let k=0;k<(b.rage?2:1);k++){const a=a0+s*i*.15+k*Math.PI;tele({k:'l',x:b.x+Math.cos(a)*30,y:b.y+Math.sin(a)*30,x2:b.x+Math.cos(a)*560,y2:b.y+Math.sin(a)*560,w:44,dur:.8,dmg:b.dmg*1.2,c:b.def.glow,quiet:i%5>0,dim:.5});}});SND.warn();b.cast=.8+n*.085;},
  // it cannot be hurt while these live
  nest(b){bossKeep(b,b.rage?['spitter','leaper','spitter','leaper','spitter']:['spitter','leaper','spitter','leaper'],'magic');b.cast=.8;},
  guards(b){const t=BGUARD[G.info.boss]||'husk';bossKeep(b,b.rage?[t,'brute',t,'brute']:[t,'brute',t],'magic');b.cast=.8;},
  // drags you in, then bursts
  pull(b){b.pull=b.rage?2.3:2.6;tele({k:'c',x:b.x,y:b.y,r:235,dur:b.pull,dmg:b.dmg*2.8,c:b.def.glow,big:true});for(let i=0;i<3;i++)after(.5+i*.55,()=>{if(!b.dead){const q=lead(.6);tele({k:'c',x:q[0],y:q[1],r:62,dur:.85,dmg:b.dmg*1.2,c:b.def.glow,sky:true});}});SND.warn();b.cast=b.pull;},
  // three jumps in a row, each one where you are heading
  pounce(b){const n=b.rage?4:3;for(let i=0;i<n;i++)after(i*.95,()=>{if(b.dead)return;const q=lead(i%2?.6:.15);bossLeap(b,q,.75,118);});SND.warn();b.cast=n*.95;},
};
function bossLeap(b,q,dur,r){const p=openNear(q[0],q[1],b.x,b.y),dx=p[0]-b.x,dy=p[1]-b.y;tele({k:'c',x:p[0],y:p[1],r,dur,dmg:b.dmg*1.7,c:b.def.glow,big:true});b.cast=Math.max(b.cast,dur+.2);after(dur-.26,()=>{if(!b.dead&&!b.dash)b.dash={t:.26,vx:dx/.26,vy:dy/.26};});}
function bossAI(b,dt){
  if(!G.bossAwake){if(!duelNow()&&Math.hypot(P.x-b.x,P.y-b.y)<World.boss.r*.95+60&&los(P.x,P.y,b.x,b.y))bossAwaken();return;}
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;b.cast=(b.cast||0)-dt;b.immune-=dt;b.dw*=Math.exp(-dt);b.sigT-=dt;const held=stepMech(b,dt);if(held&&!b.mech.some(q=>q.hold))b.immune=Math.min(b.immune,0);
  if(b.auxT!==undefined&&!b.keep.length&&!held&&(b.auxT-=dt)<=0){b.auxT=b.rage?4.2:6.2;const c=b.cast;BOSS_ATK[b.def.aux?pick(b.def.aux):APEX[b.def.apex].aux](b);b.cast=c;}
  if(b.keep.length){b.keep=b.keep.filter(m=>!m.dead);b.keepT-=dt;if(b.keepT<=0)b.keep=[];if(!b.keep.length){b.immune=0;SND.shatter();FX.blast(b.x,b.y,170,'frost',true);G.trauma=.6;P.flask=Math.min(ST.flaskMax,P.flask+1);UI.banner('Its shield is broken','','#ffe08a',1.4);}}
  if(b.push){b.push.t-=dt;moveBy(P,b.push.x*dt,b.push.y*dt,P.r);if(b.push.t<=0)b.push=null;}
  if(b.pull>0){b.pull-=dt;if(d>60&&!(P.dashT>0)&&!P.leap)moveBy(P,-dx/d*105*dt,-dy/d*105*dt,P.r);}
  if(b.dash){b.dash.t-=dt;moveBy(b,b.dash.vx*dt,b.dash.vy*dt,b.r*.8);if(b.dash.t<=0){b.dash=null;FX.blast(b.x,b.y,110,'fire',true);}return;}if(held)return;
  b.face=Math.atan2(dy,dx);
  if(b.cast<=0&&d>b.r+P.r+4){const s=b.sp*1.25*(b.chill>0?.8:1)*(b.rage?1.25:1);const f=los(b.x,b.y,P.x,P.y)?[dx/d,dy/d]:flowDir(b.x,b.y);moveBy(b,f[0]*s*dt,f[1]*s*dt,b.r*.8);b.walk+=dt*s/40;}
  b.atk-=dt;if(d<b.r+P.r+8&&b.atk<=0){b.atk=1;b.lunge=1;hurt(b.dmg*.8);}
  // keeping your distance only works for so long
  if(d>330||!los(b.x,b.y,P.x,P.y))b.far+=dt;else b.far=Math.max(0,b.far-dt*.5);
  if(b.far>3.2&&b.cast<=0){b.far=0;bossLeap(b,[P.x-dx/d*40,P.y-dy/d*40],.95,130);SND.warn();b.atkT=Math.max(b.atkT,1.3);return;}
  b.atkT-=dt;if(b.atkT<=0&&b.cast<=.2){let k;if(b.sigT<=0&&!(b.keep.length&&['nest','guards'].includes(b.x2.sig))&&!(b.mech&&b.mech.some(q=>!q.bg))){k=sigOfBoss(b);b.sigT=(b.rage?9:12)*(b.def.apex?.8:1);}else{k=wpick(b.def.kit);if(k===b.last)k=wpick(b.def.kit);if(k==='summon'&&mobs.length>260)k=b.def.kit[0][0];}
    bossDo(b,k);b.atkT=(b.rage?1.2:b.phase?1.5:1.9)*(b.def.apex?.85:1)*rnd(.9,1.15)*(b.keep.length?1.5:1);}
}
