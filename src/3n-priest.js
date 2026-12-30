// ============================================================ the Dawn Priest in a fight: healing that spills over, beams and rings of light, a shield that is also a weapon, and spirits
let lights=new Kept(),guards=new Kept(); // lights: Holy Ground and beams of sunlight. guards: the guardian spirits
const isSun=()=>prog.look==='sun',giveEs=k=>{if(stillOn()){stillGet(ST.maxEs*k);return;}P.es=Math.min(ST.maxEs,(P.es||0)+ST.maxEs*k);},brightX=(id,t=1)=>up(id,t)===2?1.35:1,wideX=id=>up(id,0)===2?1.18:1;
// Grace: what you heal above your full Life fills up and bursts out of you once enemies are close
function grace(k){if(!isSun()||calmTown())return;P.gc=Math.min(1,(P.gc||0)+k*(ST.sp.ovfl?2:1)/.14);}
function graceBurst(){const f=ST.sp.overfl?1.8:1,r=165*ST.areaX*(ST.sp.overfl?1.25:1);P.gc=0;P.gcT=G.t+.7;FX.hnova(P.x,P.y,r);explode(P.x,P.y,r,main()*1.5*f,'holy',190,{quiet:true,proc:1});SND.grace();rumble(.06);}
const maxGuards=()=>3+SPN('gfour')+SPN('qwing'),spiritX=()=>ST.sp.fierce?1.35:1;
function addGuard(){const i=guards.length;guards.push({x:P.x,y:P.y,t:15,tick:rnd(.2,.9),a:i,id:uid++,age:0,face:P.face});FX.ring(P.x,P.y,50,EL.holy.rgb);}
function beam(x,y,r,t,dmg,o={}){if(lights.length>8)lights.shift();lights.push({kind:'beam',x,y,r,t,t0:t,age:0,tick:.1,dmg,...o});}
function endBar(){const b=P.bar;if(!b)return;P.bar=null;const r=215*ST.areaX*wideX('barrier');FX.hnova(P.x,P.y,r);FX.pillar(P.x,P.y,60);withGC(b.gc,()=>explode(P.x,P.y,r,b.dmg*(up('barrier',1)===2?1.6:1)*(ST.sp.gwall?2:1),'holy',420,{quiet:true}));if(ST.sp.gwall)healP(.12);SND.barEnd();rumble(.25);}
// a spirit is a clone made of light
const sendSpirit=(x,y,m,o)=>sendShade(x,y,m,{el:'holy',...o,dmg:o.dmg*spiritX()});
Object.assign(DO,{
  smite(k){const three=up('smite',0)===1,n=1+(three?2:0)+extra('smite')+2*SPN('flight'),f=three?.55:1,cast={n:0,m:3,h:0},mer=up('smite',1)===2?2:1;for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,Math.min(.8,.15*n)),800,{life:.68,pierce:up('smite',0)===2?3:0,seek:up('smite',1)===1,cast,orbL:1,dmg:k.dmg*f,el:'holy',on:(m,p)=>{if(cast.h++<3)healP(.006*mer);const b=ST.sp.brsm;explode(p.x,p.y,(b?92:46)*ST.areaX,p.dmg*(b?.65:.35),'holy',60,{skip:p.hit,noCrit:true,quiet:!b});}});
    SND.smite();FX.muzzle(EL.holy.rgb);},
  hnova(k){const go=f=>{const r=190*ST.areaX*wideX2('hnova'),x=P.x,y=P.y;let n=0;query(x,y,r,m=>{n++;if(up('hnova',1)===2&&Math.random()<.25)stun(m,1);});FX.hnova(x,y,r);explode(x,y,r,k.dmg*f,'holy',170,{quiet:true});healP(.008*Math.min(7,n)*(up('hnova',1)===1?2:1)*f);SND.hnova();rumble(.08);};
    go(1);if(up('hnova',0)===2)after(.3,()=>go(.5));if(ST.sp.hmorn&&!k.again)after(.42,()=>go(.8));},
  hground(k){const [x,y]=aim(560),t=up('hground',0)===1?10:6;if(lights.filter(l=>l.kind==='ground'&&!l.pet).length>1)lights.splice(lights.findIndex(l=>l.kind==='ground'&&!l.pet),1);lights.push({kind:'ground',x,y,r:170*ST.areaX*wideX('hground'),t,t0:t,age:0,tick:.1,dmg:k.dmg*brightX('hground'),go:up('hground',1)===1});FX.pillar(x,y,120);SND.hground();},
  dawn(k){const [x,y]=aim(620),t=up('dawn',0)===1?6:4;beam(x,y,125*ST.areaX*wideX('dawn'),t,k.dmg*brightX('dawn'),{main:1,heal:up('dawn',1)===1});FX.pillar(x,y,150);SND.dawn();rumble(.2);},
  ray(k){const three=up('ray',0)===1,n=1+(three?2:0)+extra('ray'),L0=430*(up('ray',0)===2?1.4:1),w=22*ST.areaX,D=k.dmg*brightX('ray')*(three?.55:1),es=(up('ray',1)===1?.007:0)+(ST.sp.gmercy?.01:0);let c=0;
    for(let i=0;i<n;i++){const a=P.face+fan(i,n,Math.min(.9,.2*n)),q=Math.cos(a),s=Math.sin(a);let L=0;while(L<L0&&isOpen(P.x+q*(L+14),P.y+s*(L+14)))L+=14;for(const m of mobs){if(m.dead)continue;const dx=m.x-P.x,dy=m.y-P.y,al=dx*q+dy*s;if(al<0||al>L+m.r||Math.abs(dx*s-dy*q)>w+m.r)continue;c++;hit(m,D*(i>(three?2:0)?.5:1),'holy',q*70,s*70);}FX.ray(P.x,P.y,P.x+q*L,P.y+s*L,w);}
    if(es)giveEs(es*Math.min(5,c));SND.ray();},
  barrier(k){const hp=(ST.maxLife*.22+ST.maxEs*.55)*(up('barrier',0)===1?1.6:1);if(P.bar)endBar();giveEs(1);P.bar={gc:GC,t:6,hp,max:hp,dmg:k.dmg};FX.ring(P.x,P.y,90,EL.holy.rgb);SND.barrier();},
  halo(k){const two=up('halo',0)===1,n=two?2:1,go=()=>{for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,.36),820,{life:1.05,ret:.52,pierce:99,wide:1,disc:1,big3:(up('halo',0)===2?1.4:1)*(ST.sp.noond?1.4:1),dmg:k.dmg*(two?.65:1)*brightX('halo')*(ST.sp.noond?1.5:1),el:'holy',on:()=>giveEs(.012)});SND.halo();};go();if(ST.sp.thalo)after(.22,()=>{if(P.life>0)go();});},
  wrath(k){const half=up('wrath',0)===1,es=P.es||0,use=half?es*.5:es,f=1+Math.min(2.6,use/(ST.maxLife*.42)),r=250*ST.areaX*wideX('wrath');P.es=es-use;if(up('wrath',1)===1)query(P.x,P.y,r,m=>stun(m,1.5));FX.hnova(P.x,P.y,r);FX.pillar(P.x,P.y,160);explode(P.x,P.y,r,k.dmg*f*brightX('wrath')*(ST.sp.pwrath?1.6:1),'holy',380,{quiet:true});G.flash=Math.max(G.flash,.22);G.flashC=[1,.9,.6];SND.wrath();rumble(.4);},
  sbolt(k){const n=2+(up('sbolt',0)===1?1:0)+extra('sbolt')+2*SPN('lsoul'),cast={n:0,m:2.5,h:0},mer=up('sbolt',1)===1;for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,Math.min(1.5,.42*n)),rnd(560,640),{life:.95,pierce:up('sbolt',0)===2?2:0,seek:1,soul:1,cast,dmg:k.dmg*brightX('sbolt')*spiritX(),el:'holy',on:()=>{if(mer&&cast.h++<3)healP(.006);}});SND.sbolt();},
  sspark(k){const ring=up('sspark',1)===1,n=sparksN(),cast={n:0,m:1},hit=new ZigHits(),life=up('sspark',0)===1?3:2;for(let i=0;i<n;i++){const a=P.face+(ring?i/n*TAU:fan(i,n,Math.min(1.5,.2*n)))+rnd(-.12,.12);shoot(P.x,P.y,a,rnd(470,560),{life:life*rnd(.9,1),pierce:up('sspark',0)===2?2:0,zig:1,a0:a,zt:rnd(.03,.1),tr:[P.x,P.y],cast,hit,dmg:k.dmg*brightX('sspark'),el:'holy'});}const old=projs.filter(p=>p.zig);for(let i=0;i<old.length-SPARKMOST;i++)old[i].life=0;SND.sspark();FX.muzzle(EL.holy.rgb);},
  guardian(k){if(guards.length<maxGuards())addGuard();const [x,y]=aim(560),l=[];query(x,y,170,m=>l.push(m));if(!l.length){const m=nearest(P.x,P.y,420);if(m)l.push(m);}guards.forEach((g,i)=>{g.t=Math.max(g.t,15);if(!l.length)return;const m=l[i*5%l.length];g.out=.7;g.tick=Math.max(g.tick,.6);sendSpirit(g.x,g.y,m,{n:2,dmg:k.dmg*brightX('guardian'),r:96*(up('guardian',0)===2?1.18:1),wait:i*.05,boom:ST.sp.shboom||up('guardian',1)===1,heal:1});});SND.spirits();},
  bless(k){P.bless=up('bless',0)===1?12:8;healP(.12);FX.ring(P.x,P.y,130,EL.holy.rgb);FX.pillar(P.x,P.y,80);SND.bless();},
  host(k){const [x,y]=aim(560),n=up('host',0)===1?32:22,R=205*ST.areaX*wideX('host'),D=k.dmg*brightX('host'),go=up('host',1)===1&&!(GC&&GC.tot);FX.ring(x,y,R,EL.holy.rgb);SND.host();for(let i=0;i<n;i++)after(.1+i*1.7/n,()=>{const [cx,cy]=go?aim(560):[x,y],l=[];query(cx,cy,R,m=>l.push(m));const m=l.length?pick(l):null,a=rnd(0,TAU),d=Math.sqrt(Math.random())*R*.9,X=m?m.x:cx+Math.cos(a)*d,Y=m?m.y:cy+Math.sin(a)*d;FX.pillar(X,Y,46);explode(X,Y,72*ST.areaX,D*.6*spiritX(),'holy',60,{quiet:true});sendSpirit(X-Math.cos(a)*40,Y-Math.sin(a)*40,m,{a,d:50,n:1,dmg:D,r:86,boom:ST.sp.shboom});SND.descend();});},
  hammer(k){const [x,y]=heavyAt(),r=heavyR('hammer');fall({x,y,r,dur:.3,stay:.6,kind:'hammer',land(){query(x,y,r,m=>stun(m,1.6));explode(x,y,r,k.dmg,'holy',330,{quiet:true});FX.hnova(x,y,r);FX.pillar(x,y,120);if(up('hammer',0)===2)lights.push({kind:'ground',x,y,r:r*.8,t:5,t0:5,age:0,tick:.1,dmg:PD('hground')});SND.quake();SND.heavy();rumble(.6);}});},
});
const SPARKMOST=110; // more than this and a phone cannot keep up: the oldest go out first
const sparksN=()=>4+Math.floor(liveAuras().length/2)+(up('sspark',1)===1?2:0)+extra('sspark');
const wideX2=id=>up(id,0)===1?1.18:1;
function stepSun(dt){
  if(P.bless>0)P.bless-=dt;if(P.bless>0)healP(.02*dt*(up('bless',1)===1?2:1));
  if(P.bar&&(P.bar.t-=dt)<=0)endBar();
  if(isSun()&&!calmTown()){
    if(P.gc>=1&&!(P.gcT>G.t)&&nearest(P.x,P.y,150))graceBurst();
    if(ST.sp.keepsp&&guards.length<maxGuards()&&(P.kpT=(P.kpT??.4)-dt)<=0){P.kpT=1.5;addGuard();}
    if(ST.sp.lday){let l=lights.find(q=>q.pet);if(!l)lights.push(l={kind:'ground',x:P.x,y:P.y,age:0,tick:0,pet:1,t0:9});l.t=9;l.r=115*ST.areaX;l.dmg=PD('hground')*.7;l.x=P.x;l.y=P.y;}else lights=lights.filter(l=>!l.pet);
    if(ST.sp.radi&&P.es>0&&(P.raT=(P.raT||0)-dt)<=0){P.raT=.5;query(P.x,P.y,205*ST.areaX,m=>hit(m,main()*.55,'holy',0,0,{noCrit:true,quietCrit:1}));}
  }else if(!isSun()&&(guards.length||lights.length)){guards=new Kept();lights=new Kept();}
  for(const l of lights){l.t-=dt;l.age+=dt;l.tick-=dt;if(byTot(l)){}else if(l.kind==='beam'&&l.main){const [ax,ay]=aim(640),dx=ax-l.x,dy=ay-l.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,430*dt);l.x+=dx/d*v;l.y+=dy/d*v;}else if(l.go){const v=Math.min(1,dt*5);l.x=lerp(l.x,P.x,v);l.y=lerp(l.y,P.y,v);}
    if(l.kind==='ground'){if(Math.hypot(P.x-l.x,P.y-l.y)<l.r)healP((l.pet?.012:.035)*dt);}
    if(l.tick<=0){l.tick=(l.kind==='beam'?.24:.4)/ST.castX;let n=0;query(l.x,l.y,l.r,m=>{n++;if(l.kind==='ground')m.sunT=G.t+.6;hit(m,l.dmg,'holy',0,0,{quietCrit:1});});if(l.heal&&n)healP(.012);if(l.kind==='beam'){smash(l.x,l.y,l.r*.8);if(n)SND.beamHit();}}}
  lights=lights.filter(l=>l.t>0);
  const N=guards.length;guards.forEach((g,i)=>{if(!ST.sp.keepsp)g.t-=dt;g.age+=dt;g.tick-=dt;if(g.out>0){g.out-=dt;}const a=G.t*.5+i/N*TAU,x=P.x+Math.cos(a)*74,y=P.y+Math.sin(a)*74,v=Math.min(1,dt*5);const mv=Math.hypot(x-g.x,y-g.y);g.go=mv>14;g.walk=(g.walk||0)+mv*v/42;if(mv>5)g.face=Math.atan2(y-g.y,x-g.x);g.x=lerp(g.x,x,v);g.y=lerp(g.y,y,v);
    if(g.tick<=0&&!(g.out>0)){const m=nearest(g.x,g.y,300);if(!m){g.tick=.2;return;}g.tick=.95/ST.castX/(ST.sp.hguide?2:1)/(P.bless>0?1.25:1)/(up('guardian',0)===1?1.4:1);g.out=.42;g.face=Math.atan2(m.y-g.y,m.x-g.x);sendSpirit(g.x,g.y,m,{n:2,dmg:PD('guardian')*.5*brightX('guardian'),r:84*(up('guardian',0)===2?1.18:1),boom:ST.sp.shboom,heal:ST.sp.keepsp});}});
  guards=guards.filter(g=>g.t>0);if(guards.length>maxGuards())guards.length=maxGuards();
}
function sunCast(id,k){const s=ST.sp,i=BU().k.indexOf(id);if(!k.again&&(s.echo&&i===1||s.twin&&i===2))after(.3,()=>{if(P.life>0)redo(id,{...k,again:true});});}
function sunKill(m){healP(.006);const s=ST.sp;if(s.souls&&Math.random()<.12&&shades.length<30)sendSpirit(m.x,m.y,nearest(m.x,m.y,300,new Set([m])),{n:2,dmg:PD('guardian')*.8,boom:s.shboom});
  if(s.sunrise&&(P.srN=(P.srN||0)+1)>=10){P.srN=0;beam(m.x,m.y,95*ST.areaX,1.2,PD('dawn')*.8);SND.descend();}if(s.lbless&&P.bless>0)P.bless=Math.min(12,P.bless+.35);}
const sunMore=m=>(P.bless>0?up('bless',1)===2?1.3:1.2:1)*(ST.sp.bshield&&P.es>0?1.2:1)*(ST.sp.hweak&&m.sunT>G.t?1.3:1);
const sunLess=()=>{const n=guards.length;return(ST.sp.bond?1-Math.min(.3,.06*n):1)*(ST.sp.mcoat?1-Math.min(.25,.05*n):1);};
function sunHurt(){if(ST.sp.rflct&&!(P.rfT>G.t)){P.rfT=G.t+.7;const r=170*ST.areaX;FX.hnova(P.x,P.y,r);explode(P.x,P.y,r,main()*1.8,'holy',240,{quiet:true});SND.grace();}}
function shieldBroke(){if(ST.sp.unbrk&&!(P.unT>G.t)){P.unT=G.t+8;const r=240*ST.areaX;P.es=ST.maxEs*.5;FX.hnova(P.x,P.y,r);explode(P.x,P.y,r,main()*4,'holy',420,{quiet:true});SND.barEnd();}}
function lastLight(){if(!ST.sp.lastl||P.llT>G.t)return false;P.llT=G.t+60;P.life=ST.maxLife*.5;P.es=ST.maxEs;P.ifr=2;FX.pillar(P.x,P.y,200);FX.hnova(P.x,P.y,300);explode(P.x,P.y,300,main()*5,'holy',600,{quiet:true});UI.banner('Last Light','You are back on your feet',EL.holy.c,2.2);SND.wrath();return true;}
// what four pieces of the Priest's sets do
function sunSet(k){
  if(k==='light'){const m=nearest(P.x,P.y,460);if(m){P.s4C=2;beam(m.x,m.y,90*ST.areaX,1.1,PD('dawn')*.8);SND.descend();}}
  else if(k==='aegis'&&P.es>0&&nearest(P.x,P.y,260)){P.s4C=1.5;const r=215*ST.areaX;FX.hnova(P.x,P.y,r);explode(P.x,P.y,r,PD('ray')*2.4,'holy',90,{quiet:true});SND.grace();}
  else if(k==='spirit'&&nearest(P.x,P.y,330)){P.s4C=3;const l=[];query(P.x,P.y,330,m=>l.push(m));for(let i=0;i<3;i++){const a=i*TAU/3;sendSpirit(P.x+Math.cos(a)*40,P.y+Math.sin(a)*40,l[i*7%l.length],{n:3,dmg:PD('guardian')*.7,boom:ST.sp.shboom});}SND.spirits();}}
