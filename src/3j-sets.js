// ============================================================ what four pieces of a legendary set do, and the powers of the newer legendary items
const setOn=k=>ST.set4===k,main=()=>PD(BU().k[0]);
function setHit(m,crit,o){const s=ST.sp;if(!crit||o.proc)return;
  if(setOn('thunder')&&!(P.s4T>G.t)){P.s4T=G.t+.28;const x=m.x,y=m.y;after(.05,()=>{FX.bolt(x+22,y-22,280,x,y,14);explode(x,y,105*ST.areaX,PD('strike')*.45,'bolt',90,{proc:1,noCrit:true,quiet:true});SND.zap();});}
  if(s.stonesky&&!(P.ssT>G.t)&&Math.random()<.25){P.ssT=G.t+.5;smallMeteor(m.x,m.y,PD('meteor')*.35,90);}}
function setKill(m){const s=ST.sp,x=m.x,y=m.y;
  if(s.butcher){P.bu=P.buT>G.t?Math.min(10,(P.bu||0)+1):1;P.buT=G.t+4;}
  if(s.esky&&(P.esN=(P.esN||0)+1)>=10){P.esN=0;for(let i=0;i<8;i++)shoot(P.x,P.y,i*TAU/8,680,{life:.8,pierce:3,dmg:PD('vblades')*1.2,el:'void',wide:1});SND.throwK();}
  const k=ST.set4;if(!k||P.s4N>=6)return;
  if(k==='frost'&&(m.chill>0||m.frz>0)){P.s4N=(P.s4N||0)+1;after(.07,()=>{FX.nova(x,y,110*ST.areaX);explode(x,y,110*ST.areaX,PD('nova')*.55,'frost',120,{quiet:true,noCrit:true});});}
  else if(k==='burn'&&m.ign>0){P.s4N=(P.s4N||0)+1;after(.07,()=>{explode(x,y,105*ST.areaX,PD('combust')*.7,'fire',150,{noCrit:true});SND.pop();});}
  else if(k==='venom'&&m.psnT>0){P.s4N=(P.s4N||0)+1;after(.07,()=>{FX.venomBurst(x,y,105*ST.areaX,1);explode(x,y,105*ST.areaX,PD('vburst')*.4,'poison',90,{quiet:true,noCrit:true,psn:1.5});});}
  else if(k==='reaver'){P.s4N=(P.s4N||0)+1;healP(.012);if(projs.length<110){const S=new Set();for(let i=0;i<2;i++){const t=nearest(x,y,380,S);if(!t)break;S.add(t);shoot(x,y,Math.atan2(t.y-y,t.x-x),700,{life:.7,seek:1,pierce:0,dmg:main()*.8,el:'void',wide:1});}}}}
function setHurt(){if(setOn('warden')&&!(P.s4T>G.t)){P.s4T=G.t+.8;const n=7;for(let i=0;i<n;i++)FX.spikes(P.x+Math.cos(i*TAU/n)*105,P.y+Math.sin(i*TAU/n)*105,58*ST.areaX);explode(P.x,P.y,195*ST.areaX,PD('slam')*1.6,'void',260,{quiet:true});healP(.05);SND.harrow();}}
function setCast(id,k){if(id==='flash'&&setOn('blinker')&&!k.again)after(.11,()=>{if(P.life<=0)return;const r=115*ST.areaX;FX.lastCut(P.x,P.y,r);explode(P.x,P.y,r,PD('flash')*.55,'shade',60,{quiet:true});});}
const setLess=()=>{const s=ST.sp;let k=sunLess()*warLess()*necLess();if(s.bark)k*=1-Math.min(.3,.06*totems.length);if(s.wraps)k*=1-Math.min(.3,.02*blades.length);if(s.unmoved&&!P.moving)k*=.75;if(s.butcher&&P.buT>G.t)k*=1-.03*P.bu;return k;};
const setMore=m=>{const s=ST.sp;let k=1;if(ST.cold&&(m.chill>0||m.frz>0))k*=kindX('cold','frost');if(s.fsnow&&m.frz>0)k*=1.3;if(s.redhelm&&m.hp<m.maxhp*.3)k*=1.4;if(s.gate&&P.guard)k*=1.4;return k;};
function setStep(dt){P.s4N=0;const s=ST.sp,k=ST.set4;
  if(s.static&&(P.stT=(P.stT||0)-dt)<=0){P.stT=1;const S=new Set();for(let i=0;i<3;i++){const m=nearest(P.x,P.y,330,S);if(!m)break;S.add(m);FX.bolt(P.x,P.y,30,m.x,m.y,16);hit(m,PD('spark')*.9,'bolt',0,0,{proc:1});}if(S.size)SND.zap();}
  if(!k)return;P.s4C=(P.s4C||0)-dt;if(P.s4C>0)return;sunSet(k);warSet(k);necSet(k);
  if(k==='totem'&&totems.length){P.s4C=2;for(const t of totems){const m=nearest(t.x,t.y,430);if(!m)continue;FX.bolt(m.x+24,m.y-24,300,m.x,m.y,10);explode(m.x,m.y,95*ST.areaX,PD('totem')*2.6,'bolt',80,{quiet:true});}SND.zap();}
  else if(k==='sky'){const m=nearest(P.x,P.y,460);if(m){P.s4C=2;smallMeteor(m.x,m.y,PD('meteor')*.7,120);}}
  else if(k==='dance'&&nearest(P.x,P.y,300)){P.s4C=1;const a0=rnd(0,1);for(let i=0;i<12;i++)shoot(P.x,P.y,a0+i*TAU/12,560,{life:.6,pierce:2,dmg:PD('slash')*.8,el:'fire'});SND.wave();}
  else if(k==='caller'){const m=nearest(P.x,P.y,460);if(m){P.s4C=4;smallWell(m.x,m.y,PD('well')*.6);}}
  else if(k==='archer'){const m=nearest(P.x,P.y,460);if(m){P.s4C=3;rainOn(m.x,m.y,14,95*ST.areaX,PD('arain')*.7);}}
  else if(k==='shade'&&nearest(P.x,P.y,330)){P.s4C=3;callClones(P.x,P.y,4,PD('clones')*.8,{});SND.clones();}}
