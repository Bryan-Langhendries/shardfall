// ============================================================ what build powers and the newer Relics do. The simulation calls these at fixed moments
const SPN=k=>ST.sp[k]?1:0,slotOfSkill=id=>Object.keys(prog.skills).find(k=>prog.skills[k]===id),quicken=(id,s)=>{const k=slotOfSkill(id);if(k&&P.cd[k]>0)P.cd[k]=Math.max(0,P.cd[k]-s);};
const alight=m=>{m.ign=2.2;m.ignD=Math.max(m.ignD,PD('cinder')*ST.mult.fire*.35);};
const totemMax=()=>2+(up('totem',0)===1?1:0)+SPN('keeper')+2*SPN('legion')+2*SPN('root'),bladeMax=()=>(up('cyclone',0)===1?12:9)+4*SPN('moreblades')+4*SPN('thirteen');
const smallMeteor=(x,y,dmg,r=78)=>{if(meteors.length<26)meteors.push({x,y,t:0,dur:.34,r:r*ST.areaX,dmg,small:true});};
const smallWell=(x,y,dmg=40)=>{if(wells.length<5)wells.push({x,y,t:0,dur:.8,r:150*ST.areaX,dmg});};
function spikeLine(a,n,dmg){const c=Math.cos(a),s=Math.sin(a),set=new Set(),x0=P.x,y0=P.y;for(let i=1;i<=n;i++){const x=x0+c*i*52,y=y0+s*i*52;if(!isOpen(x,y))break;after(i*.03,()=>{FX.spikes(x,y,50*ST.areaX);query(x,y,54*ST.areaX,m=>{if(set.has(m))return;set.add(m);hit(m,dmg,'void',c*110,s*110);});});}}
// more damage against this enemy, before the critical roll
function moreDmg(m){const s=ST.sp;let k=1;if(s.fuel&&m.ign>0)k*=1.25;if(s.abs&&m.frz>0)k*=1.4;if(s.opener&&m.hp>m.maxhp*.8)k*=1.5;if(s.grudge&&P.grT>0)k*=1+.07*P.gr;if(s.coldl&&m.chill>0)k*=1.2;if(s.count)k*=1+Math.min(.6,Math.floor(G.combo/25)*.05);return k;}
function onHit(m,d,el,crit,o){const s=ST.sp;setHit(m,crit,o);if(isRogue()||isHunt())rogueHit(m,d,el,crit,o);else if(prog.look==='war')warOnHit();else if(prog.look==='necro')necOnHit(m);
  if(crit&&s.skyfall)quicken('meteor',.25);
  if(crit&&s.rezap&&el==='bolt'&&!o.again){const q=d*.4;after(.08,()=>{if(m.dead)return;FX.bolt(m.x+18,m.y-18,220,m.x,m.y,16*m.scale);rawDmg(m,q,'bolt');});}}
function onKill(m,el){const s=ST.sp,near=Math.hypot(m.x-P.x,m.y-P.y);setKill(m);if(isRogue()||isHunt())rogueKill(m,el);else if(prog.look==='sun')sunKill(m);else if(prog.look==='war')warKill(m);else if(prog.look==='necro')necKill(m);
  if(s.bloodfire&&near<230)healP(.015);if(s.leech)spend('',2);
  if(s.aval&&novas.length<4&&Math.random()<.08)doNova(m.x,m.y,.8);
  if(s.sun&&Math.random()<.06)smallMeteor(m.x,m.y,PD('meteor')*.5,105);
  if(s.harvest&&(P.hvN=(P.hvN||0)+1)>=8){P.hvN=0;const x=m.x,y=m.y;for(let i=0;i<5;i++)FX.spikes(x+Math.cos(i*1.26)*70,y+Math.sin(i*1.26)*70,46*ST.areaX);explode(x,y,140*ST.areaX,PD('harrow')*.6,'void',200,{quiet:true});SND.thud();}
  if(s.coil&&P.arcN>0&&el==='bolt'&&G.t<P.arcT){P.arcN--;const x=m.x,y=m.y;after(.05,()=>{const t=nearest(x,y,240);if(t)bolt(t,3,SD('arc')*.8,x,y,16);});}
  if(s.breaker&&m.rar==='rare'){P.buffs.haste=Math.max(P.buffs.haste||0,8);P.buffs.wrath=Math.max(P.buffs.wrath||0,8);SND.shrine();}
  if(s.tally&&G.combo>0&&G.combo%75===0)drop(m.x,m.y,'rare');}
function onHurt(){const s=ST.sp;gTrig('hurt');setHurt();sunHurt();warHurt();P.lastHurt=G.t;if(s.grudge){P.gr=P.grT>0?Math.min(5,P.gr+1):1;P.grT=6;}
  if(s.warden&&!(P.wdT>0)){P.wdT=1;explode(P.x,P.y,180*ST.areaX,PD('cleave')*1.6,'void',300,{big:true});SND.thud();}}
const takeLess=()=>{const s=ST.sp;let k=1;if(T1('frost.g')){let c=0;query(P.x,P.y,300,m=>{if(m.chill>0||m.frz>0)c=1;});if(c)k*=.8;}if(s.haze)k*=1-.3*Math.min(1,(P.heat||0)/25);if(s.glass)k*=1.4;if(inSmoke())k*=.6;if(s.ravens)k*=1-Math.min(.3,.03*shades.filter(q=>!q.fade).length);if(s.veil){let n=0;query(P.x,P.y,300,m=>{if(m.ign>0)n++;});k*=1-Math.min(.45,n*.03);}return k;};
function onCast(id,k){const s=ST.sp;setCast(id,k);
  if(id==='arc'){P.arcN=5;P.arcT=G.t+.6;if(s.gather&&(P.gaN=(P.gaN||0)+1)>=5){P.gaN=0;const [x,y]=aim(560);addStorm(x,y,PD('tempest')*.8,3);}}
  if(id==='combust'){if(s.match&&!k.again)after(.45,()=>DO.combust({...k,again:true,dmg:k.dmg*.7}));if(s.backdraft){const n=G.totalKills;after(.42,()=>{if(G.totalKills-n>=4){quicken('combust',99);FX.ring(P.x,P.y,60,0xff8a30);}});}}
  if(isFree(id)&&s.choir)for(const t of totems)for(let i=-1;i<=1;i++){const m=nearest(t.x,t.y,420),a=(m?Math.atan2(m.y-t.y,m.x-t.x):P.face)+i*.2;projs.push({x:t.x,y:t.y,vx:Math.cos(a)*820,vy:Math.sin(a)*820,life:.55,pierce:1,hit:new Set(),dmg:PD('spark')*.6});}
  if(id==='totem'&&s.legion&&!k.again)DO.totem({...k,again:true});
  if(id==='cleave'){if(s.grave&&P.swing%3===0){spikeLine(P.face,8,PD('harrow')*.55);SND.harrow();}}
}
function addStorm(x,y,dmg,t,o={}){storms.push({x,y,t,age:0,tick:0,r:210*ST.areaX*(up('tempest',0)===2?1.18:1),dmg,...o});const n=storms.filter(s=>!s.own);if(n.length>3)storms.splice(storms.indexOf(n[0]),1);}
// everything that runs on its own while you play
function stepPowers(dt){const s=ST.sp,foe=r=>nearest(P.x,P.y,r);
  P.grT=(P.grT||0)-dt;P.wdT=(P.wdT||0)-dt;P.rvT=(P.rvT||0)-dt;if(P.rvT<=0)P.rv=0;P.fast=s.stride&&G.t-(P.lastHurt??-9)>4;
  if(calmTown())return;setStep(dt);
  if(s.patient&&!P.charged&&(P.paT=(P.paT||0)+dt)>=5){P.charged=true;P.paT=0;FX.ring(P.x,P.y,46,0xffe8b0);}
  P.puT=(P.puT||0)-dt;const beat=P.puT<=0;if(beat)P.puT=.5;
  if(s.aura&&beat){let n=0;query(P.x,P.y,190*ST.areaX,m=>{alight(m);n++;});if(n)FX.ring(P.x,P.y,190*ST.areaX,0xff7a20);}
  if(s.whirl&&blades.some(b=>!b.perm)&&(P.whT=(P.whT||0)-dt)<=0&&foe(210)){P.whT=1;explode(P.x,P.y,185*ST.areaX,SD('cyclone')*3.2,'fire',120,{big:true});SND.pop();}
  if(s.firestorm&&P.heat>=20&&(P.fsT=(P.fsT||0)-dt)<=0){P.fsT=.35;const l=[];query(P.x,P.y,420,m=>l.push(m));if(l.length){const m=pick(l);smallMeteor(m.x,m.y,PD('cinder')*1.8);}}
  if(s.wings&&(P.wiT=(P.wiT||0)-dt)<=0){const m=foe(430);if(m){P.wiT=5;birds.push({x:P.x,y:P.y,a:Math.atan2(m.y-P.y,m.x-P.x),d:0,back:false,hit:new Set(),dmg:SD('phoenix')*.8,w:62*ST.areaX,n:1,tick:0,t:0});SND.phoenix();}}
  if(s.walker&&G.mode==='level'){let w=storms.find(q=>q.own);if(!w){w={x:P.x,y:P.y,own:true,age:0,tick:0,r:220*ST.areaX};storms.push(w);}w.t=9;w.dmg=PD('tempest')*.5;w.x=lerp(w.x,P.x,Math.min(1,dt*4));w.y=lerp(w.y,P.y,Math.min(1,dt*4));}
  if(s.moons){P.moA=(P.moA||0)+dt*1.7;P.moT=(P.moT||0)-dt;const fire=P.moT<=0;if(fire)P.moT=.55/ST.castX;for(let i=0;i<2;i++){const [x,y]=moonAt(i);if(!fire)continue;const m=nearest(x,y,400);if(!m||!los(x,y,m.x,m.y))continue;const a=Math.atan2(m.y-y,m.x-x);projs.push({x,y,vx:Math.cos(a)*760,vy:Math.sin(a)*760,life:.6,pierce:0,hit:new Set(),dmg:26,el:CL().el,wide:CL().el==='void'?1:0});}}
  if(totems.length&&(s.keeper||s.wire)){const T=totems.filter(t=>!t.big),n=T.length;T.forEach((t,i)=>{if(s.keeper){const a=G.t*.55+i/n*TAU,x=P.x+Math.cos(a)*88,y=P.y+Math.sin(a)*88,k=Math.min(1,dt*3.2);t.x=lerp(t.x,x,k);t.y=lerp(t.y,y,k);}});
    if(s.wire&&(P.wrT=(P.wrT||0)-dt)<=0){P.wrT=.3;for(const t of totems){const dx=t.x-P.x,dy=t.y-P.y,L=Math.hypot(dx,dy)||1;if(L>520)continue;FX.bolt(P.x,P.y,26,t.x,t.y,50);query((P.x+t.x)/2,(P.y+t.y)/2,L/2+30,m=>{const k=clamp(((m.x-P.x)*dx+(m.y-P.y)*dy)/(L*L),0,1);if(Math.hypot(P.x+dx*k-m.x,P.y+dy*k-m.y)<m.r+30)hit(m,SD('totem')*.9,'bolt',0,0);});}}}
}
const moonAt=i=>{const a=(P.moA||0)+i*Math.PI;return[P.x+Math.cos(a)*66,P.y+Math.sin(a)*66];};
