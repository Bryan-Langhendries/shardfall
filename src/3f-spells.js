// ============================================================ the spells that came with the spellbook, so that every build plays with its own four
let balls=new Kept(),auras=new Kept();
const extra=k=>ST.xproj+(ST.sp.sparks?(k==='spark'?4:SKILLS[k].tags.includes('mel')?3:2):0); // extra projectiles of a free spell
const stun=(m,s)=>{if(m.type!=='boss'&&m.rar!=='rare'&&!m.dead)m.frz=Math.max(m.frz,s);};
const rumble=k=>{if(k>=.2)G.trauma=Math.min(1,Math.max(G.trauma,.25+k*.85));}; // only heavy skills shake the screen, and they really do
const fan=(i,n,w)=>n<2?0:(i/(n-1)-.5)*w;
// Sunspark: a spark turns at random, bounces off walls and never leaves the way it came for long. All sparks of one throw together can hit the same enemy once every .66 seconds, and fly through it until then
const ZIGWAIT=.66;
class ZigHits{constructor(){this.at=new Map();}has(m){return G.t-(this.at.get(m)??-9)<ZIGWAIT;}add(m){this.at.set(m,G.t);}clear(){this.at.clear();}get size(){return this.at.size;}}
function zigStep(p,dt){
  if((p.zt-=dt)<=0){p.zt=rnd(.06,.15);const m=nearest(p.x,p.y,190,p.hit);if(m)p.a0=Math.atan2(m.y-p.y,m.x-p.x);const v=Math.hypot(p.vx,p.vy),a=Math.atan2(p.vy,p.vx),back=Math.atan2(Math.sin(p.a0-a),Math.cos(p.a0-a)),n=a+rnd(-.85,.85)+back*(m?.5:.22);p.vx=Math.cos(n)*v;p.vy=Math.sin(n)*v;p.tr.push(p.x,p.y);if(p.tr.length>10)p.tr.splice(0,2);}
  const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;if(!isOpen(nx,ny)){const ox=isOpen(nx,p.y),oy=isOpen(p.x,ny);if(!ox||oy)p.vx*=-1;if(!oy||ox)p.vy*=-1;p.a0=Math.atan2(p.vy,p.vx);p.tr.push(p.x,p.y);if(!isOpen(p.x+p.vx*dt,p.y+p.vy*dt)){p.vx=p.vy=0;p.life=Math.min(p.life,.05);}}}
// many arrows of one shot can hit the same enemy: the first 4 in full, each one after that for a fifth
// arrows push softly, and only the first one of a volley pushes the same enemy
const pushOf=(p,m)=>!p.arrow?.16:p.few&&p.few.get(m)>1?0:p.big2?.1:.05;
function fewX(p,m){if(!p.few)return 1;const n=(p.few.get(m)||0)+1;p.few.set(m,n);return n>4?.2:1;}
function shoot(x,y,a,v,o){const p={x:x+Math.cos(a)*18,y:y+Math.sin(a)*18,vx:Math.cos(a)*v,vy:Math.sin(a)*v,pierce:0,hit:new Set(),...o};projs.push(p);return p;}
// everything in reach of a swing
function reach(R,half,cb){let n=0;query(P.x,P.y,R,(m,d)=>{const a=Math.atan2(m.y-P.y,m.x-P.x)-P.face;if(half<3&&d>26+m.r&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>half)return;n++;cb(m,d||1);});return n;}
function jumpTo(max,land){let dx=pend.ax-P.x,dy=pend.ay-P.y,L=Math.hypot(dx,dy)||1,d=Math.min(max,L);dx/=L;dy/=L;while(d>10&&!(isOpen(P.x+dx*d,P.y+dy*d)&&los(P.x,P.y,P.x+dx*d,P.y+dy*d)))d-=14;d=Math.max(0,d);
  const t=.24+d/360*.14;P.leap={gc:GC,t:0,dur:t,x0:P.x,y0:P.y,x1:P.x+dx*d,y1:P.y+dy*d,land};P.goal=null;P.ifr=Math.max(P.ifr,t+.2);SND.leap();FX.dash();}
const auraR=id=>({field:195,inferno:225,cyclone:165})[id]*ST.areaX*(id==='field'&&up('field',0)===1?1.35:id==='inferno'&&up('inferno',0)===1?1.3:id==='cyclone'?(up('cyclone',0)===2?1.35:1)*(ST.sp.thirteen?1.3:1)*(ST.sp.moreblades?1.25:1):1);
const inAura=id=>auras.some(a=>a.id===id);
function boltDown(x,y,dmg,r){FX.strike(x,y,r);explode(x,y,r,dmg,'bolt',170,{quiet:true});SND.strike();rumble(.12);}
Object.assign(DO,{
  strike(k){const [x,y]=aim(640),a0=up('strike',0),a1=up('strike',1),r=92*ST.areaX*(a0===2?1.18:1),D=k.dmg*(a1===2?1.5:1);
    after(.09,()=>{boltDown(x,y,D,r);if(a1===1||ST.sp.fork){const t=nearest(x,y,r+60);if(t)bolt(t,a1===1?4:1,D*.4,x,y,16);}});
    if(a0===1)after(.3,()=>{const m=nearest(x,y,200);boltDown(m?m.x:x+rnd(-40,40),m?m.y:y+rnd(-40,40),D,r);});},
  fbolt(k){const a0=up('fbolt',0),n=1+(a0===1?2:0)+extra('fbolt'),cast={n:0,m:3},f=a0===1?.55:1,ice=up('fbolt',1);
    for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,Math.min(.7,.16*n)),760,{life:.75,pierce:a0===2?5:1,cast,dmg:k.dmg*f,el:'frost',ice:1,on:(m,p)=>{if(ice===2&&Math.random()<.3)stun(m,1.5);if(ice===1&&!p.kid){const a=Math.atan2(p.vy,p.vx);for(const o of [-.55,0,.55])shoot(p.x,p.y,a+o,640,{life:.32,dmg:p.dmg*.45,el:'frost',kid:1,hit:new Set([m])});}}});
    SND.fbolt();FX.muzzle(EL.frost.rgb);},
  blizzard(k){const [x,y]=aim(620);addStorm(x,y,k.dmg,up('blizzard',1)===1?8:5,{ice:1,r:215*ST.areaX*(up('blizzard',0)===2?1.18:1)});SND.nova();SND.tempest();},
  ball(k){const two=up('ball',0)===1,n=1+(two?1:0)+extra('ball');for(let i=0;i<n;i++){const a=P.face+fan(i,n,Math.min(1.1,.35*n));balls.push({x:P.x+Math.cos(a)*22,y:P.y+Math.sin(a)*22,vx:Math.cos(a)*265,vy:Math.sin(a)*265,t:1.5*(up('ball',1)===2?1.6:1),tick:.05,n:up('ball',0)===2?5:3,mp:3,dmg:k.dmg*(two?.65:1),boom:up('ball',1)===1});}
    while(balls.length>9)balls.shift();SND.ball();FX.muzzle(EL.bolt.rgb);},
  field(k){startAura('field',k.dmg,up('field',0)===2?8:5);SND.arc();SND.guard();FX.ring(P.x,P.y,auraR('field'),EL.bolt.rgb);},
  colossus(k){const [x,y]=aim(340);totems=totems.filter(t=>!t.big);totems.push({big:true,x,y,t:up('colossus',0)===1?12:8,t0:up('colossus',0)===1?12:8,tick:.35,dmg:k.dmg,a:rnd(0,TAU)});SND.totem();SND.crash();rumble(.25);FX.ring(x,y,120,EL.bolt.rgb);},
  flame(k){const wide=up('flame',0)===2,n=1+(wide?2:0)+extra('flame'),far=up('flame',0)===1?1.4:1,cast={n:3,m:1},hot=up('flame',1);
    for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,Math.min(.9,.24*n))+rnd(-.07,.07),620,{life:.4*far,pierce:6,cast:i?null:cast,dmg:k.dmg*(wide?.5:1)*(hot===1?1.35:1),el:'fire',flame:1,on:(m,p)=>{if(hot===2&&!p.lit&&fires.length<26&&Math.random()<.2){p.lit=1;fires.push({x:p.x,y:p.y,r:42*ST.areaX,t:2*(ST.sp.scorch?2:1),tick:.2,dmg:9});}}});SND.flame();},
  rain(k){const [x0,y0]=aim(620),n=up('rain',0)===1?20:14,R=175*ST.areaX,big=(up('rain',0)===2?1.35:1),D=k.dmg*(up('rain',1)===2?1.35:1);
    for(let i=0;i<n;i++)after(.05+i*1.7/n,()=>{const [cx,cy]=up('rain',1)===1?aim(620):[x0,y0],m=i%3===0?nearest(cx,cy,R):null,a=rnd(0,TAU),d=Math.sqrt(Math.random())*R,[x,y]=m?[m.x,m.y]:openNear(cx+Math.cos(a)*d,cy+Math.sin(a)*d,cx,cy);meteors.push({x,y,t:0,dur:.36,r:80*ST.areaX*big,dmg:D,small:true});});SND.meteorFall();SND.wave();},
  slash(k){const full=up('slash',0)===1,R=110*ST.areaX*(up('slash',0)===2?1.4:1),half=full?Math.PI:1.15;P.swing=(P.swing||0)+1;
    const n=reach(R,half,(m,d)=>hit(m,k.dmg,'fire',(m.x-P.x)/d*150,(m.y-P.y)/d*150));healP((up('slash',1)===2?.007:.002)*Math.min(8,n));if(n)rumble(.05);
    const b=extra('slash')+(up('slash',1)===1&&P.swing%3===0?1:0);for(let i=0;i<b;i++)shoot(P.x,P.y,P.face+fan(i,b,.2*b),620,{life:.7,dmg:k.dmg*.7,el:'fire',boom:64*ST.areaX});FX.swing(P.x,P.y,P.face,R,half,P.swing%2?1:-1,false,'fire');if(ST.sp.cthief&&P.swing%3===0)waves.push({x:P.x,y:P.y,a:P.face,d:20,w:95*ST.areaX,t:0,tick:0,hit:new Set(),dmg:k.dmg*1.6,kb:240});SND.cleave(n);SND.cinder();},
  fjump(k){const r=140*ST.areaX*(up('fjump',0)===2?1.18:1),a1=up('fjump',1),boom=(x,y,f)=>{explode(x,y,r,k.dmg*f,'fire',420,{big:true});SND.boom(.6*f);rumble(.28);};if(a1===2)boom(P.x,P.y,.7);
    jumpTo(380,()=>{boom(P.x,P.y,1);fires.push({x:P.x,y:P.y,r:r*.6,t:(a1===1?4:1.4)*(ST.sp.scorch?2:1),tick:.2,dmg:a1===1?26:9,big:true});});},
  inferno(k){startAura('inferno',k.dmg*(up('inferno',1)===1?1.4:1),up('inferno',0)===2?8:5);SND.boom(.8);SND.wave();rumble(.3);FX.ring(P.x,P.y,auraR('inferno'),EL.fire.rgb);},
  slam(k){P.swing=(P.swing||0)+1;const third=up('slam',1)===1&&P.swing%3===0,r=100*ST.areaX*(up('slam',0)===1?1.18:1),x=P.x+Math.cos(P.face)*66,y=P.y+Math.sin(P.face)*66;let n=0;P.slamT=.2;
    query(x,y,r,m=>{n++;if(up('slam',1)===2&&Math.random()<.22)stun(m,.9);});explode(x,y,r,k.dmg*(third?2:1),'void',190,{quiet:true});FX.slam(x,y,r,third);healP(.007*Math.min(8,n));rumble(n?.1:.04);if(up('slam',0)===2)spikeLine(P.face,5,k.dmg*.5);if(ST.sp.gbreak&&P.swing%3===0)for(let i=0;i<6;i++)spikeLine(P.face+i*TAU/6,4,k.dmg*.7);
    const b=extra('slam');for(let i=0;i<b;i++)shadowBlade(P.face+fan(i,b,.2*b),k.dmg*.5);SND.slam(n);},
  grip(k){const r=350*ST.areaX*(up('grip',0)===1?1.35:1),l=[];query(P.x,P.y,r,(m,d)=>l.push([m,d]));for(const [m,d] of l){m.awake=true;if(m.pack)m.pack.awake=true;hit(m,k.dmg,'void');if(m.dead)continue;if(up('grip',1)===1)m.weak=G.t+4;if(m.type==='boss')continue;const v=Math.max(0,d-58)*7.2*(m.rar==='rare'?.6:1);m.vx=(P.x-m.x)/(d||1)*v;m.vy=(P.y-m.y)/(d||1)*v;m.chill=1.5;stun(m,.35);}
    if(up('grip',1)===2)healP(.01*Math.min(12,l.length));FX.grip(P.x,P.y,l.slice(0,26).map(q=>q[0]),r);SND.grip();rumble(.16);},
  quake(k){const n=up('quake',0)===1?5:3,w=up('quake',0)===2?1.12:1,D=k.dmg*(up('quake',1)===2?1.4:1),x=P.x,y=P.y;for(let i=0;i<n;i++)after(i*.24,()=>{const r=(125+i*62)*ST.areaX*w;query(x,y,r,m=>{if(up('quake',1)===1)stun(m,1);});explode(x,y,r,D*(i>2?.7:1),'void',150,{quiet:true});FX.slam(x,y,r,true);SND.quake();rumble(.22);});},
  vblades(k){const n=3+(up('vblades',0)===1?2:0)+extra('vblades'),back=up('vblades',0)===2,cast={n:0,m:2};for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+fan(i,n,Math.min(1.3,.23*n)),740,{life:back?.95:.55,ret:back?.5:0,seek:up('vblades',1)===1,pierce:up('vblades',1)===2?7:2,cast,dmg:k.dmg,el:'void',wide:1,on:()=>healP(.0012)});SND.blades();},
  swarm(k){const n=up('swarm',0)===1?12:8,T=up('swarm',0)===2?5:3,a1=up('swarm',1);for(let i=0;i<n;i++)shoot(P.x,P.y,P.face+i/n*TAU,480,{life:T+rnd(-.2,.2),hunt:1,pierce:99,dmg:k.dmg*(a1===2?1.4:1),el:'void',wide:1,on:()=>{if(a1===1)healP(.002);}});SND.blades();SND.guard();},
});
function startAura(id,dmg,t){auras=auras.filter(a=>a.id!==id);auras.push({id,dmg,t,tick:0,age:0});}
// the Walking Pyre: strong and always on, paid with your own Life. It stops eating at 15%, so it never kills you
function stepPyre(a,dt){a.t-=dt;a.age+=dt;const hot=up('cyclone',0)===1,pool=ST.ci?ST.maxEs:ST.maxLife,eat=pool*(hot?.03:.02)*dt;if(canFight()){if(ST.ci)P.es=Math.max(0,P.es-eat);else if(P.life>ST.maxLife*.15)P.life-=eat;}
  a.tick-=dt;if(a.tick>0)return;a.tick=.25/spX('cyclone');const r=auraR('cyclone'),D=(a.dmg+pool*.02)*(hot?1.35:1)*(ST.sp.thirteen?1.3:1)*(ST.sp.dervish&&P.moving?1.6:1)*kindX('dot','fire');let n=0;query(P.x,P.y,r,m=>{n++;hit(m,D,'fire',0,0,{noCrit:true});});if(n){SND.burn();if(up('cyclone',1)===2)healP(.003*Math.min(8,n));}
  if(up('cyclone',1)===1&&(a.th=(a.th||0)-.25)<=0){a.th=1;const S=new Set();for(let i=0;i<2;i++){const m=nearest(P.x,P.y,420,S);if(!m)break;S.add(m);shoot(P.x,P.y,Math.atan2(m.y-P.y,m.x-P.x),640,{life:.7,dmg:a.dmg*4,el:'fire',boom:60*ST.areaX});}}}
function stepSpellbook(dt){
  stepAuras(dt);
  for(const a of auras){if(a.id==='cyclone'){stepPyre(a,dt);continue;}a.t-=dt;a.age+=dt;a.tick-=dt;if(a.tick>0)continue;const r=auraR(a.id),f=a.id==='field';a.tick=(f?.36:.3)/spX(a.id);const l=[];query(P.x,P.y,r,(m,d)=>l.push([m,d||1]));
    l.sort((p,q)=>p[1]-q[1]).forEach(([m,d],i)=>{if(f){if(i<5)FX.bolt(P.x,P.y,24,m.x,m.y,16*m.scale);if(up('field',1)===2&&Math.random()<.12)stun(m,.8);}hit(m,a.dmg,f?'bolt':'fire',(m.x-P.x)/d*30,(m.y-P.y)/d*30);});
    if(!f&&up('inferno',1)===2)healP(.006);if(l.length)f?SND.zap():SND.burn();}
  auras=auras.filter(a=>a.t>0);
  for(const b of balls){b.t-=dt;b.tick-=dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(isOpen(nx,ny)){b.x=nx;b.y=ny;}else b.t=Math.min(b.t,.25);
    if(b.tick<=0){b.tick=.22/ST.castX;const s=new Set();for(let i=0;i<b.n;i++){const m=nearest(b.x,b.y,150*Math.sqrt(ST.areaX),s);if(!m)break;s.add(m);FX.bolt(b.x,b.y,26,m.x,m.y,16*m.scale);hit(m,b.dmg,'bolt',(m.x-b.x)*.3,(m.y-b.y)*.3);}if(s.size)SND.zap();}
    if(b.t<=0&&b.boom){explode(b.x,b.y,120*ST.areaX,b.dmg*4,'bolt',240,{big:true});SND.pop();}}
  balls=balls.filter(b=>b.t>0);
  for(const p of projs){if(p.ret&&p.life<p.ret){p.ret=0;p.vx*=-1;p.vy*=-1;p.hit.clear();}
    if(p.hunt){let m=p.mk;if(!m||m.dead||p.hit.has(m)){if((p.lk=(p.lk||0)-dt)<=0){p.lk=.12;m=nearest(p.x,p.y,330,p.hit);if(!m&&p.hit.size){p.hit.clear();m=nearest(p.x,p.y,330);}p.mk=m;}else m=null;}
      const tx=m?m.x:P.x+Math.cos(G.t*3+p.dmg+p.life)*110,ty=m?m.y:P.y+Math.sin(G.t*3+p.dmg+p.life)*110,a=Math.atan2(p.vy,p.vx),b=Math.atan2(ty-p.y,tx-p.x),n=a+clamp(Math.atan2(Math.sin(b-a),Math.cos(b-a)),-11*dt,11*dt);p.vx=Math.cos(n)*520;p.vy=Math.sin(n)*520;
      if(!isOpen(p.x+p.vx*dt*1.5,p.y+p.vy*dt*1.5)){p.vx*=-1;p.vy*=-1;}}}
}
function stepColossus(t,dt){t.t-=dt;t.tick-=dt;if(t.tick>0)return;t.tick=.95/ST.castX/(up('colossus',1)===1?1.4:1);const r=225*ST.areaX*(up('colossus',0)===2?1.15:1);
  if(up('colossus',1)===2)query(t.x,t.y,r*1.25,(m,d)=>{if(m.type==='boss')return;const v=Math.max(0,d-60)*3.5;m.vx=(t.x-m.x)/(d||1)*v;m.vy=(t.y-m.y)/(d||1)*v;});
  explode(t.x,t.y,r,t.dmg,'bolt',up('colossus',1)===2?0:120,{quiet:true});FX.slam(t.x,t.y,r,false,'bolt');let i=0;query(t.x,t.y,r,m=>{if(i++<6)FX.bolt(t.x,t.y,110,m.x,m.y,16*m.scale);});SND.strike();rumble(.1);}
