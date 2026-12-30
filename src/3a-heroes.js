// ============================================================ what only the Ember Witch and the Void Knight do, and the Stormcaller's Thunderstorm
let storms=new Kept(),birds=new Kept(),guardN=0;
const gaveBack=(k,n)=>{if(G.yard&&G.mode==='town'&&n>0)(G.lb=G.lb||[]).push([G.t,k,n]);};
// the talent Still Waters: all that gives back Life or Energy Shield gives half as much mana instead, at most a fifth of your mana every second. Only flasks still heal you
const STILLX=.5,STILLMAX=.2,stillOn=()=>!!(ST.tree&&ST.tree.has('frost.T'))&&!(G.mode==='town'&&!G.yard);
function stillGet(n){const r=STILLMAX*ST.maxMana;if(P.stT===undefined||G.t<P.stT)P.stB=r,P.stT=G.t;P.stB=Math.min(r,P.stB+(G.t-P.stT)*r);P.stT=G.t;const g=Math.min(n*STILLX,P.stB,ST.manaCap-P.mana);if(g>0){P.stB-=g;P.mana+=g;gaveBack(1,g);}}
const spend=(id,n)=>{gaveBack(1,n);P.mana=Math.min(ST.manaCap,P.mana+n);},healP=k=>{k*=(1+(ST.heal||0)/100)*(ST.sp.ohand?1.4:1);if(stillOn()){const n=P.life/ST.maxLife+k-1;stillGet(ST.ci?ST.maxEs*k*.5:ST.maxLife*k);if(n>0)grace(Math.min(n,k));return;}gaveBack(0,ST.ci?ST.maxEs*k*.5:ST.maxLife*k);if(ST.ci){P.es=Math.min(ST.maxEs,P.es+ST.maxEs*k*.5);return;}const o=P.life/ST.maxLife+k-1;P.life=Math.min(ST.maxLife,P.life+ST.maxLife*k);if(o>0)grace(Math.min(o,k));};
// the ring that some Relics release: frost, fire or void
function classBurst(){if(prog.look==='storm'){doNova(P.x,P.y,1);return;}const el=CL().el;explode(P.x,P.y,190*ST.areaX,40,el,330,{big:true});SND.boom(.4);}
function shadowBlade(a,dmg){projs.push({x:P.x+Math.cos(a)*24,y:P.y+Math.sin(a)*24,vx:Math.cos(a)*720,vy:Math.sin(a)*720,life:.5,pierce:4,hit:new Set(),dmg,el:'void',wide:1});}
function crash(x,y,mult=1){const r=130*ST.areaX*(up('leap',0)===2?1.35:1);let n=0;query(x,y,r,()=>n++);explode(x,y,r,SD('leap')*mult,'void',420,{big:true});healP(.012*Math.min(8,n)*mult);SND.crash();G.trauma=Math.min(1,G.trauma+.3);}
Object.assign(DO,{
  tempest(k){const [x,y]=aim(620);addStorm(x,y,k.dmg,ST.sp.eye?10:5);SND.tempest();},
  cinder(k){const two=up('cinder',0)===1,n=1+extra('cinder')+(two?1:0),cast={n:0,m:3},f=two?.65:1;
    for(let i=0;i<n;i++){const a=P.face+(i-(n-1)/2)*Math.min(.16,.9/n)+rnd(-.02,.02);projs.push({x:P.x+Math.cos(a)*18,y:P.y+Math.sin(a)*18,vx:Math.cos(a)*620,vy:Math.sin(a)*620,life:.85,pierce:up('cinder',0)===2?2:0,cast,hit:new Set(),dmg:k.dmg*f*(i&&!two?.8:1),el:'fire',boom:64*ST.areaX*(up('cinder',1)===1?1.45:1),coal:up('cinder',1)===2});}SND.cinder();FX.muzzle(EL.fire.rgb);},
  combust(k){const [x,y]=aim(600),l=[],all=up('combust',0)===1,out=up('combust',1)===2,D=k.dmg*(ST.sp.hollow?2:1)*(out?1.6:1),r=88*ST.areaX*(up('combust',0)===2?1.35:1);query(x,y,250*ST.areaX,m=>{if(m.ign>0||all)l.push(m);});l.sort((a,b)=>(b.ign>0)-(a.ign>0)||b.maxhp-a.maxhp);const few=l.length<3?1.8:1;
    FX.ring(x,y,250*ST.areaX,0xff8a30);explode(x,y,r*1.3,D,'fire',230,{big:true,skip:new Set(l)});
    l.slice(0,12).forEach((m,i)=>after(i*.028,()=>{const b=m.ign>0;explode(m.x,m.y,r,D*few*(b?1:.6),'fire',210,{big:i%4===0});if(out)m.ign=0;if(up('combust',1)===1)spend('',3);}));SND.boom(.8);G.trauma=Math.min(1,G.trauma+.25);},
  phoenix(k){birds.push({x:P.x,y:P.y,a:P.face,d:0,back:false,hit:new Set(),dmg:k.dmg,w:62*ST.areaX*(up('phoenix',0)===2?1.5:1),n:up('phoenix',0)===1?2:1,tick:0,t:0});SND.phoenix();},
  cleave(k){const full=up('cleave',0)===1,R=112*ST.areaX*(up('cleave',0)===2?1.4:1)*(ST.sp.longblade?1.3:1),half=full?Math.PI:1.15;P.swing=(P.swing||0)+1;const third=up('cleave',1)===1&&P.swing%3===0;let n=0;
    query(P.x,P.y,R,(m,d)=>{const a=Math.atan2(m.y-P.y,m.x-P.x)-P.face;if(!full&&d>26+m.r&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>half)return;n++;if(ST.sp.sunder)m.weak=G.t+4;hit(m,k.dmg*(third?2:1)*(ST.sp.moon&&P.life>ST.maxLife*.8?1.5:1),'void',(m.x-P.x)/(d||1)*150,(m.y-P.y)/(d||1)*150);});
    if(ST.sp.reaver&&n){P.rv=Math.min(20,(P.rv||0)+n);P.rvT=3;}healP(.006*Math.min(8,n)*(up('cleave',1)===2?2:1));
    const b=extra('cleave')+(third?1:0)+SPN('shadow');for(let i=0;i<b;i++)shadowBlade(P.face+(i-(b-1)/2)*.2,k.dmg*.5);FX.swing(P.x,P.y,P.face,R,half,P.swing%2?1:-1,third);SND.cleave(n);},
  leap(k){const far=up('leap',0)===1,max=far?540:360;let dx=pend.ax-P.x,dy=pend.ay-P.y,L=Math.hypot(dx,dy)||1,d=Math.min(max,L);dx/=L;dy/=L;while(d>10&&!(isOpen(P.x+dx*d,P.y+dy*d)&&los(P.x,P.y,P.x+dx*d,P.y+dy*d)))d-=14;d=Math.max(0,d);
    const t=.24+d/360*.14;P.leap={gc:GC,t:0,dur:t,x0:P.x,y0:P.y,x1:P.x+dx*d,y1:P.y+dy*d,m:k.dmg/SD('leap')};P.goal=null;P.ifr=Math.max(P.ifr,t+.2);SND.leap();FX.dash();},
  guard(k){const f=ST.maxLife*.35*(up('guard',0)===1?1.6:1);P.guard={gc:GC,t:up('guard',0)===2?10:6,hp:f,max:f,tick:0,dmg:k.dmg*(ST.sp.heavy?2:1)};SND.guard();FX.ring(P.x,P.y,guardR(),0xb85cff);},
  harrow(k){const a0=up('harrow',0),a1=up('harrow',1),n=a0===2?14:9,D=k.dmg*(a0===1?.55:1);const line=(o,mult,wait)=>{const a=P.face+o,c=Math.cos(a),s=Math.sin(a),set=new Set(),x0=P.x,y0=P.y;for(let i=1;i<=n;i++){const x=x0+c*i*52,y=y0+s*i*52;if(!isOpen(x,y))break;after(wait+i*.035,()=>{FX.spikes(x,y,54*ST.areaX);query(x,y,58*ST.areaX,m=>{if(set.has(m))return;set.add(m);hit(m,D*mult,'void',c*120,s*120);if(a1===2&&!m.dead&&m.type!=='boss'&&m.rar!=='rare')m.frz=Math.max(m.frz,1.2);});});}};
    for(const o of a0===1?[-.36,0,.36]:[0]){line(o,1,0);if(a1===1)line(o,.6,.55);}SND.harrow();G.trauma=Math.min(1,G.trauma+.2);},
});
const guardR=()=>118*Math.min(1.5,ST.areaX);
function endGuard(){const g=P.guard;P.guard=null;withGC(g.gc,()=>endGuard1(g));}
function endGuard1(g){if(ST.sp.shell){explode(P.x,P.y,420,g.dmg*9,'void',520,{big:true});SND.boom(1);G.trauma=.8;}if(up('guard',1)===1){explode(P.x,P.y,190*ST.areaX,g.dmg*5,'void',420,{big:true});SND.boom(.6);}else FX.ring(P.x,P.y,70,0xb85cff);}
// ---- each hero's dash
function dashStart(){P.dashHit=new Set();if(ST.sp.quick){P.heat=Math.min(25,(P.heat||0)+4);P.heatT=4;}if(ST.sp.comet)smallMeteor(P.x,P.y,SD('meteor')*.5,110);if(isHunt()){const a=Math.atan2(-P.ddy,-P.ddx),x=P.x,y=P.y;after(.03,()=>withGC(passC('arrow'),()=>{for(let i=0;i<5;i++)shoot(x,y,a+(i-2)*.16,1000,{arrow:1,el:'steel',life:.5,pierce:1,dmg:SD('arrow')*.8});}));SND.bow();}else if(isNec())necDash();else if(fireDash());else if(prog.look==='storm'){const x=P.x,y=P.y;after(.1,()=>{explode(x,y,85*ST.areaX,16,'bolt',150);FX.bolt(x+14,y-14,230,x,y,8);SND.zap();});}else if(prog.look==='void')P.dashT=.17;else if(prog.look==='war'){P.dashT=.2;SND.leap();}else if(prog.look==='sun'){const x=P.x,y=P.y;healP(.03);after(.08,()=>{const r=95*ST.areaX;FX.pillar(x,y,60);explode(x,y,r,24,'holy',160,{quiet:true});});}else if(prog.look==='rogue'){const x=P.x,y=P.y,m=nearest(x,y,230);after(.12,()=>sendShade(x,y,m,{n:1,dmg:30,el:CL().el,r:80}));if(ST.sp.quiet)after(.16,()=>callClones(x,y,3,PD('clones')*.8,{n:2,salt:P.swing=(P.swing||0)+1}));}}
function dashStep(){if(fireDash()){const l=P.lastFire;if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>42){P.lastFire=[P.x,P.y];fires.push({x:P.x,y:P.y,r:44*ST.areaX,t:2.2*(ST.sp.scorch?2:1),tick:.05,dmg:9});}}
  else if(prog.look==='war')query(P.x,P.y,48,m=>{if(P.dashHit.has(m))return;P.dashHit.add(m);const s=Math.sign((m.x-P.x)*P.ddy-(m.y-P.y)*P.ddx)||1;hit(m,34,'steel',(P.ddy*s+P.ddx*.5)*.34,(-P.ddx*s+P.ddy*.5)*.34);stun(m,.9);rageUp(4);SND.thud();});
  else if(prog.look==='void')query(P.x,P.y,44,m=>{if(P.dashHit.has(m))return;P.dashHit.add(m);const s=Math.sign((m.x-P.x)*P.ddy-(m.y-P.y)*P.ddx)||1;hit(m,38,'void',(P.ddy*s+P.ddx*.6)*.32,(-P.ddx*s+P.ddy*.6)*.32);SND.thud();});}
function stepHero(dt){
  if(P.leap){const l=P.leap;l.t+=dt;const k=Math.min(1,l.t/l.dur);P.x=lerp(l.x0,l.x1,k);P.y=lerp(l.y0,l.y1,k);P.z=Math.sin(k*Math.PI)*3.1;FX.dashTrail();if(k>=1){P.leap=null;P.z=0;withGC(l.gc,()=>{if(l.land)l.land();else{const a=up('leap',1);const lm=l.m||1;crash(P.x,P.y,lm);if(ST.sp.echo){const x=P.x,y=P.y;after(.32,()=>crash(x,y,.8*lm));}if(a===1)wells.push({x:P.x,y:P.y,t:0,dur:.8,r:190*ST.areaX,dmg:SD('leap')*.7});else if(a===2)P.tough=3;}});}}
  P.tough=(P.tough||0)-dt;stepSpellbook(dt);stepVar(dt);stepRogue(dt);stepSun(dt);stepWar(dt);stepNec(dt);stepHeavy(dt);
  if(P.heat>0&&(P.heatT-=dt)<=0)P.heat=Math.max(0,P.heat-dt*14);
  if(ST.sp.mirror&&!P.shield&&!(P.shieldT>0))P.shield=true;
  const g=P.guard;if(g){if(!ST.sp.forever)g.t-=dt;g.tick-=dt;if(g.tick<=0){g.tick=.4;let n=0;withGC(g.gc,()=>query(P.x,P.y,guardR(),(m,d)=>{n++;hit(m,g.dmg,'void',(m.x-P.x)/(d||1)*40,(m.y-P.y)/(d||1)*40);}));if(up('guard',1)===2)healP(.004*Math.min(10,n));}if(g.t<=0)endGuard();}
  for(const s of storms){s.t-=dt;s.age+=dt;s.tick-=dt;if(byTot(s)){}else if(!s.own&&ST.sp.eye){const v=Math.min(1,dt*3);s.x=lerp(s.x,P.x,v);s.y=lerp(s.y,P.y,v);}else if(!s.own&&up(s.ice?'blizzard':'tempest',0)===1){const dx=pend.ax-s.x,dy=pend.ay-s.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,240*dt);s.x+=dx/d*v;s.y+=dy/d*v;}
    if(s.ice){if(s.tick<=0){s.tick=.13/ST.castX;const m=Math.random()<.7?nearest(s.x+rnd(-1,1)*s.r*.7,s.y+rnd(-1,1)*s.r*.7,s.r*.7):null,a=rnd(0,TAU),d=Math.sqrt(Math.random())*s.r,x=m?m.x:s.x+Math.cos(a)*d,y=m?m.y:s.y+Math.sin(a)*d;FX.icicle(x,y);const D=s.dmg;after(.16,()=>{const deep=up('blizzard',1)===2;explode(x,y,66*ST.areaX,D,'frost',50);if(deep)query(x,y,66*ST.areaX,q=>{if(Math.random()<.2)stun(q,1.4);});SND.icicle();});}continue;}
    if(s.tick<=0){s.tick=(s.own?.26:.12)/ST.castX;const l=[];query(s.x,s.y,s.r,m=>l.push(m));if(l.length){const m=pick(l),a1=up('tempest',1);FX.bolt(m.x+rnd(-30,30),m.y+rnd(-30,30),300,m.x,m.y,16*m.scale);hit(m,s.dmg,'bolt',rnd(-60,60),rnd(-60,60));if(a1===1)explode(m.x,m.y,75*ST.areaX,s.dmg*.45,'bolt',60,{skip:new Set([m]),noCrit:true});else if(a1===2&&!m.dead){m.chill=2;if(m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.3)m.frz=1.3;}SND.zap();}else{const a=rnd(0,TAU),r=rnd(0,s.r);if(Math.random()<.4)FX.bolt(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,300,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,2);}}}
  storms=storms.filter(s=>s.t>0);
  for(const b of birds){b.t+=dt;b.tick-=dt;if(!b.back){b.d+=640*dt;const nx=b.x+Math.cos(b.a)*640*dt,ny=b.y+Math.sin(b.a)*640*dt;if(b.d>500||!isOpen(nx,ny)){b.back=true;b.hit=new Set();}else{b.x=nx;b.y=ny;}}
    else{const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;b.a=Math.atan2(dy,dx);const v=Math.min(d,760*dt);b.x+=dx/d*v;b.y+=dy/d*v;if(d<26){if(up('phoenix',1)===1){explode(P.x,P.y,170*ST.areaX,b.dmg*.8,'fire',300,{big:true});healP(.1);SND.boom(.5);}if(--b.n>0){b.back=false;b.d=0;b.a=P.face;b.hit=new Set();}else b.done=true;}}
    query(b.x,b.y,b.w,m=>{if(b.hit.has(m))return;b.hit.add(m);hit(m,b.dmg,'fire',Math.cos(b.a)*170,Math.sin(b.a)*170);});if(b.tick<=0&&up('phoenix',1)===2){b.tick=.08;fires.push({x:b.x,y:b.y,r:46*ST.areaX,t:2.4*(ST.sp.scorch?2:1),tick:.2,dmg:20});}if(b.t>8)b.done=true;}
  birds=birds.filter(b=>!b.done);
}
// ---- after every hit and kill: powers that work with any element
function hitExtra(m,d,el){if(m.dead)return;const s=ST.sp,big=m.type==='boss';
  if(s.overcharge&&Math.random()<.1)m.shk=2.5;if(s.kindle&&el!=='fire'&&Math.random()<.1){m.ign=2.2;m.ignD=Math.max(m.ignD,d*.5);}
  if(s.winter&&el!=='frost'&&Math.random()<.08){m.chill=2;if(!big&&m.rar!=='rare'&&Math.random()<.4)m.frz=1.2;}
  if(s.fork&&el!=='bolt'&&!hitExtra.on&&Math.random()<.1){const t=nearest(m.x,m.y,190,new Set([m]));if(t){hitExtra.on=true;FX.bolt(m.x,m.y,16,t.x,t.y,16);rawDmg(t,d*.5,el);hitExtra.on=false;}}}
function killExtra(m){const s=ST.sp;if(s.wild){P.heat=Math.min(25,(P.heat||0)+1);P.heatT=4;}
  if(s.leech)spend('',1);if(s.scorch&&Math.random()<.08&&fires.length<40)fires.push({x:m.x,y:m.y,r:50*ST.areaX,t:4,tick:.2,dmg:10});}
// what a new hero owns
function starter(){const ty=typeOfB(BU()),first=Object.keys(WEAP[prog.look])[0];for(let [slot,base,name,aff] of CL().kit){if(slot==='weapon'&&ty!==first){base=WEAP[prog.look][ty][0];name='Old '+WNAME[ty];}const it={id:uid++,ilvl:1,slot,base,name,rarity:'magic',affixes:aff.map(([id,v])=>({id,v,lo:Math.max(1,Math.round(v*.7)),hi:Math.round(v*1.2),t:5}))};addImplicit(it);inv.equip[slot]=it;}leftBlade('common');}
// a hero from before heroes had classes picks one: skills are swapped, what was paid for lost skills comes back, element stats on gear follow
function toClass(c){prog.look=c;prog.auras=prog.auras.filter(auraOk);const C=CLASSES[c];let back=0;for(const id in prog.ranks)if(!C.skills.includes(id)){for(let n=0;n<prog.ranks[id];n++)back+=rankCost(n);delete prog.ranks[id];}for(const id in prog.mods)if(!C.skills.includes(id))delete prog.mods[id];
  inv.glimmer+=back;prog.build=buildsOf(c)[0].id;prog.borrow=null;const it=[...inv.bag,...Object.values(inv.equip)].filter(Boolean);for(const i of it){for(const a of i.affixes){const k=ownEl(a.id);if(k!==a.id&&!i.affixes.some(b=>b!==a&&b.id===k))a.id=k;}const w=CLASSES.storm.weapons.indexOf(i.base);if(w>=0&&i.slot==='weapon'&&RARITY[i.rarity]&&i.rarity!=='relic'&&i.rarity!=='star')i.base=i.name===i.base?(i.name=C.weapons[w]):C.weapons[w];}
  buildBarFor(STY());return back;}
