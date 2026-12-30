// ============================================================ the Rogue: poison that keeps ticking, shadow clones that fight for you, and flashing from enemy to enemy
let shades=new Kept(),gases=new Kept();
const isRogue=()=>prog.look==='rogue',kitAt=i=>BU().k[i],drain=(n,k=1)=>healP(.005*Math.min(6,n)*k);
const inSmoke=()=>gases.some(g=>g.smoke&&Math.hypot(g.x-P.x,g.y-P.y)<g.r);
// ---- poison: every hit adds a stack, up to six (more with a gem or a legendary), and starts the clock again. A stack does all of its damage in PSNT seconds
const PSNT=2.2,psnMax=()=>(ST.sp.axven?12:6)+gemV('bile');
function envenom(m,d,k=.55){if(m.dead)return;const T=PSNT/(ST.sp.quickp?2:1),dps=d*k*dotX('poison')*kindX('dot','poison')*(ST.sp.strongv?1.5:1)/T;m.psnD=Math.max(m.psnT>0?m.psnD:0,Math.min((m.psnT>0?m.psnD:0)+dps,dps*psnMax()));m.psnT=T;m.psnN=Math.min(psnMax(),(m.psnN||0)+1);}
// what ticks shows a number twice a second on bosses, leaders and straw men
function dotNum(m,d,el){if(m.type!=='boss'&&m.rar!=='rare'&&!m.dummy)return;m.dotA=(m.dotA||0)+d;if(G.t-(m.dotT||0)<.5)return;m.dotT=G.t;if(m.dotA>=1)FX.dotNum(m,m.dotA,el);m.dotA=0;}
function stepPoison(m,dt){m.psnT-=dt;const pd=m.psnD*dt*rotX(m);{const v=m.type==='boss'?bossTake(m,pd):pd;m.hp-=v;dotNum(m,v,'poison');}if(m.psnT<=0){m.psnN=0;m.psnD=0;}if(Math.random()<dt*5)FX.venom(m);if(m.hp<=0){kill(m,'poison');return true;}return false;}
// ---- a shadow: it runs from one place to an enemy, slashes n times and is gone
function sendShade(x,y,m,o){if(shades.length>=70)return;const a=m?Math.atan2(m.y-y,m.x-x):o.a??P.face,d=m?Math.hypot(m.x-x,m.y-y):o.d??70,k=m?Math.max(0,d-m.r-16):d;
  shades.push({x,y,x0:x,y0:y,tx:x+Math.cos(a)*k,ty:y+Math.sin(a)*k,m,a,t:-(o.wait||0),run:Math.max(.07,Math.min(.26,d/1500)),n:o.n||1,tick:0,cut:0,dmg:o.dmg*kindX('cln',o.el||'shade')*((o.el||'shade')==='shade'&&T1('shade.a')?1.15:1),el:o.el||'shade',r:(o.r||74)*ST.areaX,face:a,side:Math.random()<.5?1:-1,fade:0,boom:o.boom,heal:o.heal,id:uid++});}
// the talent Legion: twice as many clones, each a little weaker
const LEGX=.55;
// the talent Afterimage: every flash in Shadow leaves an image that cuts once more, and every 8th cuts everything around you
const flX=()=>skEl('flash')==='shade'?FLSHADE:1,FLSHADE=1.25,IMGX=.25,IMGBIG=1.5;
function imageCut(id,x,y,r,D){if(!T1('shade.y')||skEl(id)!=='shade'||!(D>0))return;const n=P.imN=(P.imN||0)+1;after(.1,()=>{if(P.life<=0)return;query(x,y,r,(m,d)=>hit(m,D*IMGX,'shade',0,0,{quietCrit:1}));FX.cutX(x,y,Math.min(r,90),0);
  if(n%8===0){const R=175*ST.areaX;query(P.x,P.y,R,m=>hit(m,D*IMGBIG,'shade',0,0,{quietCrit:1}));FX.lastCut(P.x,P.y,R);rumble(.12);}});}
function callClones(x,y,n,dmg,o={}){const l=[];query(x,y,o.R||330,m=>l.push(m));const legion=T1('shade.z'),sharp=(ST.sp.sharpsh?1.35:1)*(legion?LEGX:1),tot=(ST.sp.bmirror?n*2:n)*(legion?2:1);
  for(let i=0;i<tot;i++){const m=l.length?l[(i*7+(o.salt||0))%l.length]:null,a=i/tot*TAU+.4;sendShade(P.x+Math.cos(a)*26,P.y+Math.sin(a)*26,m,{n:o.n||3,dmg:dmg*sharp*(ST.sp.bmirror&&i%2?.3:1),wait:i*.035,r:o.r,a:m?undefined:Math.atan2(y-P.y,x-P.x)+(i-(tot-1)/2)*.35,d:Math.min(260,Math.hypot(x-P.x,y-P.y)),boom:ST.sp.shboom||o.boom,heal:o.heal});}}
// ---- flash to an enemy and cut everything around it
function flashTo(m,dmg,r,big){const x0=P.x,y0=P.y,a=Math.atan2(m.y-y0,m.x-x0),[x,y]=openNear(m.x+Math.cos(a)*(m.r+22),m.y+Math.sin(a)*(m.r+22),m.x,m.y);
  if(los(m.x,m.y,x,y)){P.x=x;P.y=y;}else{P.x=m.x;P.y=m.y;}P.vx=P.vy=P.mx=P.my=0;P.goal=null;P.swing=(P.swing||0)+1;P.flA=Math.atan2(m.y-P.y,m.x-P.x);P.flN=G.t-(P.flAt??-9)<.7?(P.flN||0)+1:0;P.flAt=G.t;let n=0;
  FX.flash(x0,y0,P.x,P.y,m.x,m.y,r,big);query(m.x,m.y,r,(q,d)=>{n++;if(dmg)hit(q,dmg,'shade',(q.x-m.x)/(d||1)*90,(q.y-m.y)/(d||1)*90);});return n;}
const flashAim=(f=1)=>{const R=(ST.sp.stepless?560:400)*f,skip=P.flSeen||(P.flSeen=[]),S=new Set(skip.slice(-4)),ok=m=>m&&Math.hypot(m.x-P.x,m.y-P.y)<R&&los(P.x,P.y,m.x,m.y)?m:null;
  const [ax,ay]=aim(R);return ok(nearest(ax,ay,170,S))||ok(nearest(P.x,P.y,R,S))||ok(nearest(ax,ay,170))||ok(nearest(P.x,P.y,R));};
const knife=(x,y,a,v,o)=>shoot(x,y,a,v,{knife:1,...o});
// how much of the poison Venom Burst pops: half, and 1% more for every level of the skill
const popOf=()=>Math.min(.9,.5+.01*(prog.ranks.vburst||0)+(up('vburst',1)===2?.2:0));
Object.assign(DO,{
  pblades(k){const b=P.pbl||(P.pbl={n:0,tick:0,a:0});b.n=Math.min(pblMax(),b.n+2);b.t=PBT;b.dmg=k.dmg;b.gc=GC;FX.ring(P.x,P.y,pblR(),EL[skEl('pblades')].rgb);SND.throwK();},
  fangs(k){const four=up('fangs',0)===1,n=four?4:2,R=98*ST.areaX*(up('fangs',0)===2?1.4:1),f=(four?.6:1)*.62,deep=up('fangs',1)===1?1.6:1;P.swing=(P.swing||0)+1;const s0=P.swing;
    for(let i=0;i<n;i++)after(i*.075,()=>{const c=reach(R,.95,(m,d)=>hit(m,k.dmg*f,'poison',(m.x-P.x)/d*60,(m.y-P.y)/d*60,{psn:deep}));FX.stab(P.x,P.y,P.face+(i%2?.22:-.22),R,'poison');if(!i){drain(c,up('fangs',1)===2?2:1);if(c)rumble(.03);}SND.stab(c);});
    const b=extra('fangs');for(let i=0;i<b;i++)knife(P.x,P.y,P.face+fan(i,b,.2*b),900,{life:.45,dmg:k.dmg*.5,el:'poison'});},
  knives(k){const n=16+(up('knives',0)===1?8:0)+8*SPN('moreknives'),back=up('knives',0)===2,p=up('knives',1),ring=(m,f,v)=>{for(let i=0;i<m;i++)knife(P.x,P.y,P.face+(i+.5*(f<1))/m*TAU,v,{life:back?.8:.42,ret:back?.4:0,pierce:p===1?5:1,dmg:k.dmg*f,el:'poison',spin:1});};
    ring(n,1,840);if(p===2)after(.16,()=>ring(Math.round(n*.6),.6,700));FX.knifeRing(P.x,P.y);SND.knives();},
  gas(k){const [x,y]=aim(600),long=(up('gas',1)===1?8:5)*(ST.sp.pcoat?2:1);gases.push({x,y,r:165*ST.areaX*(up('gas',0)===2?1.18:1),t:long,age:0,tick:0,dmg:k.dmg,choke:up('gas',1)===2,go:up('gas',0)===1,on:ST.sp.pcoat});if(gases.filter(g=>!g.smoke&&!g.pet).length>3)gases.splice(gases.findIndex(g=>!g.smoke&&!g.pet),1);FX.flask2(x,y);SND.gas();},
  vburst(k){const l=[],keep=up('vburst',0)===2,r=74*ST.areaX*(up('vburst',0)===1?1.18:1),D=k.dmg,n0=G.totalKills;query(P.x,P.y,620,m=>{if(m.psnT>0)l.push(m);});
    if(!l.length){const [x,y]=aim(480);explode(x,y,130*ST.areaX,D*.7,'poison',60,{big:true,psn:2});SND.vburst(.6);return;}
    const pop=popOf(),x3=rawPow('vburst')*elX('vburst');l.sort((a,b)=>b.psnD*b.psnT-a.psnD*a.psnT);l.forEach((m,i)=>after(Math.min(.4,i*.018),()=>{if(m.dead||!(m.psnT>0))return;const d=m.psnD*m.psnT*pop*x3,x=m.x,y=m.y;if(!keep)m.psnT*=1-pop;FX.venomBurst(x,y,r,i);
      if(i<14)query(x,y,r,q=>{if(q===m||q.dead)return;if(ST.sp.vcoil)envenom(q,d*.3);rawDmg(q,d*.1,'poison');});if(!m.dead){FX.hit(m,d,false,'poison');rawDmg(m,d,'poison');}if(up('vburst',1)===1)spend('',3);}));
    SND.vburst(1);rumble(.25);if(ST.sp.epidemic)after(.5,()=>{if(G.totalKills-n0>=4){quicken('vburst',99);FX.ring(P.x,P.y,60,EL.poison.rgb);}});},
  sslash(k){const full=up('sslash',0)===1,R=108*ST.areaX*(up('sslash',0)===2?1.4:1),half=full?Math.PI:1.15;P.swing=(P.swing||0)+1;const n=reach(R,half,(m,d)=>hit(m,k.dmg,'shade',(m.x-P.x)/d*120,(m.y-P.y)/d*120));drain(n,up('sslash',1)===2?2:1);if(n)rumble(.04);
    FX.swing(P.x,P.y,P.face,R,half,P.swing%2?1:-1,false,'shade');SND.cleave(n);const legion=T1('shade.z'),w=(1+(up('sslash',1)===1?1:0)+SPN('hands2'))*(legion?2:1);for(let i=0;i<w;i++){const s=i%2?-1:1,a=P.face+s*1.5;sendShade(P.x+Math.cos(a)*34,P.y+Math.sin(a)*34,null,{a:P.face,d:44+i*22,n:1,dmg:k.dmg*.55*(legion?LEGX:1),wait:.07+i*.09,r:R/ST.areaX*.92});}
    if(ST.sp.secshade&&P.swing%3===0)callClones(pend.ax,pend.ay,1,PD('clones')*.8,{n:2,salt:P.swing});const b=extra('sslash');for(let i=0;i<b;i++)knife(P.x,P.y,P.face+fan(i,b,.2*b),900,{life:.5,dmg:k.dmg*.5,el:'shade'});},
  clones(k){const [x,y]=aim(520),n=4+(up('clones',0)===1?2:0)+2*SPN('moreclones');callClones(x,y,n,k.dmg,{n:up('clones',0)===2?5:3,boom:up('clones',1)===1,heal:up('clones',1)===2,salt:P.swing=(P.swing||0)+1});FX.puff(P.x,P.y,1);SND.clones();},
  smoke(k){const long=up('smoke',0)===2?8:5,r=190*ST.areaX*(up('smoke',0)===1?1.18:1);gases=gases.filter(g=>!g.smoke);gases.push({x:P.x,y:P.y,r,t:long,age:0,tick:0,dmg:k.dmg,smoke:1,stun:up('smoke',1)===2});if(ST.sp.vanish)P.ifr=Math.max(P.ifr,1.5);explode(P.x,P.y,r*.8,k.dmg*1.5,'shade',260,{quiet:true});if(up('smoke',1)===1)callClones(P.x,P.y,2,PD('clones'),{});FX.smokeBomb(P.x,P.y,r);SND.smoke();},
  myriad(k){const [x,y]=aim(480),n=(up('myriad',0)===1?36:24)+12*SPN('hoodm'),L2=T1('shade.z')?2:1,R=235*ST.areaX*(up('myriad',0)===2?1.18:1),D=k.dmg*(up('myriad',1)===2?1.4:1),go=up('myriad',1)===1;FX.night(x,y,R);SND.myriad();rumble(.3);
    for(let i=0;i<n*L2;i++)after(.12+i*1.5/n/L2,()=>{const [cx,cy]=go?aim(520):[x,y],l=[];query(cx,cy,R,m=>l.push(m));const m=l.length?pick(l):null,a=rnd(0,TAU),d=rnd(130,230),mx=m?m.x:cx+rnd(-.6,.6)*R,my=m?m.y:cy+rnd(-.6,.6)*R;sendShade(mx+Math.cos(a)*d,my+Math.sin(a)*d,m,{a:a+Math.PI,d:d+60,n:1,dmg:D*(ST.sp.sharpsh?1.35:1)*(L2>1?LEGX:1),r:92,boom:ST.sp.shboom});});},
  tknife(k){const n=3+(up('tknife',0)===1?2:0)+extra('tknife'),back=up('tknife',0)===2,p=up('tknife',1),cast={n:0,m:2};for(let i=0;i<n;i++)knife(P.x,P.y,P.face+fan(i,n,Math.min(1,.13*n)),1080,{life:back?.85:.5,ret:back?.45:0,pierce:p===2?5:1,cast,dmg:k.dmg,el:'shade',on:p===1?(m,q)=>{if((q.jump||0)<2){const t=nearest(m.x,m.y,240,q.hit);if(t){q.jump=(q.jump||0)+1;const a=Math.atan2(t.y-q.y,t.x-q.x);q.vx=Math.cos(a)*1080;q.vy=Math.sin(a)*1080;q.life=.35;q.pierce=Math.max(q.pierce,1);}}}:null});SND.throwK();},
  flash(k){const m=flashAim();if(!m)return false;const x0=P.x,y0=P.y,a0=up('flash',0),r=72*ST.areaX*(a0===1?1.2:1)*(ST.sp.widecut?1.3:1),two=a0===2;imageCut('flash',m.x,m.y,r,k.dmg*(two?1.3:1));P.flSeen.push(m);if(P.flSeen.length>6)P.flSeen.shift();P.fstep=false;
    const n=flashTo(m,k.dmg*(two?.65:1),r),drink=up('flash',1)===1?2:1;if(two){const cx=P.x,cy=P.y;after(.08,()=>{if(m.dead&&!nearest(cx,cy,120))return;query(cx,cy,r*1.25,q=>hit(q,k.dmg*.65,'shade',0,0));FX.cutX(cx,cy,r,1);});}
    drain(n,drink);if(ST.sp.momentum)P.mom=Math.min(20,(P.mom||0)+1),P.momT=2.5;if(ST.sp.crest&&(P.crestN=(P.crestN||0)+1)%4===3)P.sure=true;if(ST.sp.quickh)for(let i=0;i<3;i++)knife(P.x,P.y,P.face+fan(i,3,.5),1000,{life:.42,dmg:k.dmg*.6,el:'shade'});if(ST.sp.afterimg)sendShade(x0,y0,m,{n:1,dmg:k.dmg*.5,wait:.1});SND.flash(P.flN);rumble(.04+.02*Math.min(1,P.flN/12));},
  srush(k){const max=360*(up('srush',0)===1?1.5:1);let dx=pend.ax-P.x,dy=pend.ay-P.y,L=Math.hypot(dx,dy)||1,d=0;dx/=L;dy/=L;while(d<max&&isOpen(P.x+dx*(d+18),P.y+dy*(d+18)))d+=12;if(d<30)return false;const x0=P.x,y0=P.y,x1=x0+dx*d,y1=y0+dy*d,w=60*ST.areaX,bleed=up('srush',1)===2;
    const line=f=>{for(const m of mobs){if(m.dead)continue;const al=(m.x-x0)*dx+(m.y-y0)*dy;if(al<-20||al>d+30||Math.abs((m.x-x0)*dy-(m.y-y0)*dx)>w+m.r)continue;after(Math.max(0,al/d)*.13,()=>{if(m.dead)return;if(bleed)m.weak=G.t+4;hit(m,k.dmg*f,'shade',dx*140,dy*140);FX.cutX(m.x,m.y,46,0);});}};
    line(1);imageCut('srush',x1,y1,110*ST.areaX,k.dmg);P.rush={x0,y0,x1,y1,t:0,dur:.14};P.goal=null;P.ifr=Math.max(P.ifr,.4);FX.rush(x0,y0,x1,y1,w);SND.rush();rumble(.1);if(up('srush',1)===1)after(.34,()=>{line(.6);FX.rush(x1,y1,x0,y0,w,1);SND.rush();});},
  frenzy(k){if(!nearest(P.x,P.y,240))return false;P.fz={gc:GC,n:(up('frenzy',0)===1?22:14)+10*SPN('hbreath'),tick:0,dmg:k.dmg,r:150*ST.areaX*(up('frenzy',0)===2?1.2:1)};P.ifr=Math.max(P.ifr,.5);SND.frenzy();},
});
// the ring of Poison Blades. All blades strike together, as one hit that grows with their number
const pblR=()=>94*ST.areaX*(up('pblades',0)===2?1.16:1);
function stepBlades(dt){const b=P.pbl;if(!b)return;b.t-=dt;b.a+=dt*5.2;if(b.t<=0){P.pbl=null;return;}b.tick-=dt;if(b.tick>0)return;b.tick=.3/ST.atkX;const D=b.dmg*b.n/10,psn=up('pblades',1)===1?1.5:1;let n=0;
  withGC(b.gc,()=>query(P.x,P.y,pblR()+14,(m,d)=>{n++;hit(m,D,'poison',(m.x-P.x)/(d||1)*12,(m.y-P.y)/(d||1)*12,{psn,quietCrit:1});}));if(n){drain(n,.4);}}
function stepRogue(dt){
  stepBlades(dt);
  if((P.momT=(P.momT||0)-dt)<=0)P.mom=0;
  if(P.rush){const r=P.rush;r.t+=dt;const k=Math.min(1,r.t/r.dur);P.x=lerp(r.x0,r.x1,k);P.y=lerp(r.y0,r.y1,k);if(k>=1)P.rush=null;}
  const f=P.fz;if(f)withGC(f.gc,()=>{P.ifr=Math.max(P.ifr,.35);f.tick-=dt;if(f.tick<=0){f.tick=.072;const live=nearest(P.x,P.y,f.r*2.2);
      if(!live&&f.i>3||f.n--<=0){P.fz=null;SND.frenzyEnd();FX.lastCut(P.x,P.y,f.r*1.5);rumble(.22);G.hitstop=Math.max(G.hitstop,.05);if(up('frenzy',1)===1){explode(P.x,P.y,190*ST.areaX,f.dmg*1.6,'shade',300,{big:true});SND.boom(.6);rumble(.3);}}else{f.i=(f.i||0)+1;f.a=(f.a||P.face)+2.4;P.swing=(P.swing||0)+1;P.flN=f.i;const D=f.dmg*(.7+.05*f.i);imageCut('frenzy',P.x,P.y,f.r,D);let c=0;query(P.x,P.y,f.r,(q,d)=>{hit(q,D,'shade',(q.x-P.x)/(d||1)*30,(q.y-P.y)/(d||1)*30);if(c++<4)FX.cutX(q.x,q.y,34,0);});P.face=f.a;FX.swing(P.x,P.y,f.a,f.r,1.7,f.i%2?1:-1,false,'shade');P.castT=.16;if(up('frenzy',1)===2){healP(.02);spend('',3);}SND.flash(P.flN,1);rumble(.06);}}});
  if(isRogue()&&!calmTown()){
    if(ST.sp.alone&&(P.palT=(P.palT||0)-dt)<=0){const m=nearest(P.x,P.y,280);if(m){P.palT=.6/ST.atkX;const q=P.pal||P;sendShade(q.x,q.y,m,{n:2,dmg:PD('clones')*.75});}}
    if(ST.sp.alone){const q=P.pal||(P.pal={x:P.x,y:P.y}),a=P.face+2.4,x=P.x+Math.cos(a)*48,y=P.y+Math.sin(a)*48,v=Math.min(1,dt*6);q.go=Math.hypot(x-q.x,y-q.y)>6;q.walk=(q.walk||0)+Math.hypot(x-q.x,y-q.y)*v/42;q.x=lerp(q.x,x,v);q.y=lerp(q.y,y,v);q.face=P.face;}
    if(ST.sp.fen&&P.moving&&(P.fenT=(P.fenT||0)-dt)<=0){P.fenT=.3;gases.push({x:P.x,y:P.y,r:62*ST.areaX,t:2.2,age:0,tick:.1,dmg:PD('gas')*.35,fen:1});}
    if(ST.sp.beak)query(P.x,P.y,270,m=>{if(m.psnT>0)m.fogT=G.t+.1;});
    if(ST.sp.miasma||ST.sp.pcoat){let g=gases.find(q=>q.pet);if(!g)gases.push(g={x:P.x,y:P.y,r:0,age:0,tick:0,pet:1});g.t=9;g.r=120*ST.areaX;g.dmg=PD('gas')*((ST.sp.miasma?.6:0)+(ST.sp.pcoat?.9:0));g.x=lerp(g.x,P.x,Math.min(1,dt*5));g.y=lerp(g.y,P.y,Math.min(1,dt*5));}else gases=gases.filter(g=>!g.pet);
  }
  for(const g of gases){g.t-=dt;g.age+=dt;g.tick-=dt;if(byTot(g)){}else if(g.on){const v=Math.min(1,dt*3);g.x=lerp(g.x,P.x,v);g.y=lerp(g.y,P.y,v);}else if(g.go){const dx=pend.ax-g.x,dy=pend.ay-g.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,240*dt);g.x+=dx/d*v;g.y+=dy/d*v;}
    if(g.tick<=0){g.tick=.33/ST.castX;query(g.x,g.y,g.r,m=>{if(g.choke)m.weak=G.t+.6;if(g.smoke){m.chill=Math.max(m.chill,.6);if(g.stun&&Math.random()<.1)stun(m,1);}hit(m,g.dmg*(g.smoke?1:kindX('dot','poison')),g.smoke?'shade':'poison',0,0,{quietCrit:1,noCrit:true});});}}
  gases=gases.filter(g=>g.t>0);
  for(const s of shades){s.t+=dt;if(s.t<0)continue;if(s.fade>0){s.fade+=dt;continue;}
    if(s.t<s.run){const k=s.t/s.run;if(s.m&&!s.m.dead){const a=Math.atan2(s.m.y-s.y0,s.m.x-s.x0),d=Math.max(0,Math.hypot(s.m.x-s.x0,s.m.y-s.y0)-s.m.r-16);s.tx=s.x0+Math.cos(a)*d;s.ty=s.y0+Math.sin(a)*d;s.face=a;}s.x=lerp(s.x0,s.tx,k);s.y=lerp(s.y0,s.ty,k);continue;}
    if(!s.cut){s.x=s.tx;s.y=s.ty;}s.tick-=dt;if(s.tick>0)continue;
    if(s.cut>=s.n){s.fade=.001;if(s.boom){explode(s.x,s.y,86*ST.areaX,s.dmg*.9,s.el,140,{});SND.pop();}continue;}
    let t=s.m;if(!t||t.dead){t=nearest(s.x,s.y,150);s.m=t;}if(t&&s.cut){s.face=Math.atan2(t.y-s.y,t.x-s.x);const d=Math.hypot(t.x-s.x,t.y-s.y);if(d>50){s.x+=Math.cos(s.face)*(d-40);s.y+=Math.sin(s.face)*(d-40);}}
    s.cut++;s.tick=.15;s.side*=-1;let n=0;query(s.x+Math.cos(s.face)*26,s.y+Math.sin(s.face)*26,s.r,m=>{n++;hit(m,s.dmg,s.el,Math.cos(s.face)*50,Math.sin(s.face)*50,{quietCrit:1});});if(s.heal&&n)healP(.004);FX.shadeCut(s);SND.shade(n);}
  shades=shades.filter(s=>s.fade<.4);
}
// ---- what the Rogue's Relics and passive do
function rogueCast(id,k){const s=ST.sp,i=BU().k.indexOf(id);P.ck=['arrow','sarrow','earrow','multi','arain'].includes(id)?'cast':['knives','tknife','gas','smoke'].includes(id)?'throw':(P.swing||0)%2?'att':'cast';
  if(!k.again&&(s.echo&&i===1||s.twin&&i===2))after(.28,()=>{if(P.life>0&&!P.fz&&!P.rush)redo(id,{...k,again:true});});
  if(!SKILLS[id].tags.includes('mel')&&i!==0)return;P.atkN=(P.atkN||0)+1;const a=id==='flash'&&P.flA!==undefined?P.flA:P.face;
  if(s.rakes&&P.atkN%3===0){shoot(P.x,P.y,a,640,{life:1.1,ret:.55,pierce:99,dmg:PD(kitAt(0))*1.6,el:CL().el,glaive:1});SND.throwK();}
  if(s.katana&&P.atkN%5===0){const D=PD(kitAt(0))*3.2,c=Math.cos(a),q=Math.sin(a),x=P.x,y=P.y;for(const m of mobs){if(m.dead)continue;const al=(m.x-x)*c+(m.y-y)*q;if(al<-10||al>470||Math.abs((m.x-x)*q-(m.y-y)*c)>54*ST.areaX+m.r)continue;hit(m,D,CL().el,c*180,q*180,{quietCrit:1});}FX.draw(x,y,a,470);SND.katana();}}
function rogueHit(m,d,el,crit,o){const s=ST.sp;if(s.coldl){m.chill=2;}
  if(s.thund&&!rogueHit.on&&Math.random()<.09&&G.t-(P.thT||0)>.12){P.thT=G.t;after(.02,()=>{const t=m.dead?nearest(m.x,m.y,200):m;if(!t)return;rogueHit.on=true;FX.bolt(t.x+20,t.y-20,260,t.x,t.y,16);bolt(t,5,PD(kitAt(0))*1.1,t.x+20,t.y-20,260);rogueHit.on=false;SND.zap();});}
  if(s.gshard&&crit&&!o.proc&&G.t-(P.gsT||0)>.05&&projs.length<120){P.gsT=G.t;const x=m.x,y=m.y,a=rnd(0,TAU);after(.01,()=>{for(let i=0;i<3;i++)shoot(x,y,a+i*TAU/3+rnd(-.3,.3),620,{life:.6,seek:1,pierce:0,hit:new Set([m]),dmg:PD(kitAt(0))*.55,el:CL().el,glass:1,o:{proc:1}});});}}
function rogueKill(m,el){const s=ST.sp;P.sure=true;
  if(m.psnT>0&&s.plague){const S=new Set([m]);for(let i=0;i<3;i++){const t=nearest(m.x,m.y,190,S);if(!t)break;S.add(t);t.psnD=Math.max(t.psnT>0?t.psnD:0,m.psnD*.85);t.psnT=PSNT;t.psnN=Math.max(t.psnN||0,1);FX.spread(m.x,m.y,t.x,t.y);}}
  if(s.army&&Math.random()<.09&&shades.length<30)callClones(m.x,m.y,1,PD('clones')*.9,{n:2,salt:G.kills});
  if(s.hawk)quicken('arain',.25);if(s.endfrenzy)quicken('frenzy',.22);if(up('flash',1)===2)P.fstep=true;}

{const d=SKILLS.flash.d;Object.defineProperty(SKILLS.flash,'d',{get:()=>farFlash('flash')?'Your shadows flash to 3 enemies at once, and you stay where you are. Cuts and kills give Life.':d});}
