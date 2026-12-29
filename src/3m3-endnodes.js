// ============================================================ the last talents of the elements, and the ones between two of them. Each changes how you fight, and each does something for a single great enemy too
const isBig=m=>m.type==='boss'||m.rar==='rare';
// ---- Living Fire: burning piles up, and the whole fire leaps on when its enemy dies
const LFMAX=5;
function burnOn(m,add){if(infStep.on)return;if(!T1('fire.z')){m.ignD=Math.max(m.ign>0?m.ignD:0,add);m.ign=BURNT;return;}if(!(m.ign>0))m.ignD=m.ignM=0;m.ignM=Math.max(m.ignM||0,add);m.ignD=Math.min(m.ignD+add,Math.max(m.ignD,m.ignM*LFMAX));m.ign=BURNT;}
// a burn that leaps over as it is, and never grows on the way
function burnSet(m,D,M){if(!(m.ign>0))m.ignD=m.ignM=0;m.ignD=Math.max(m.ignD,D);m.ignM=Math.max(m.ignM||0,M||0);m.ign=BURNT;}
// ---- Inferno: burning enemies heat you up. The hotter you are the harder you hit, and at full heat you erupt and set everything alight
function infStep(dt){if(!T1('fire.y')){P.infH=0;return;}let n=0,top=0,tm=0;const R=430;query(P.x,P.y,R,m=>{if(m.dead||!(m.ign>0)||m.type==='boss'&&!G.bossAwake)return;n+=isBig(m)?4:1;if(m.ignD>top){top=m.ignD;tm=m.ignM;}});
  P.infH=clamp((P.infH||0)+(n?dt/5*Math.min(1,.4+n*.15):-dt/3),0,1);for(let i=0,k=Math.round(P.infH*5);i<k;i++){const a=rnd(0,TAU);spark((P.x+Math.cos(a)*22)*U,rnd(.1,.8),(P.y+Math.sin(a)*22)*U,0,rnd(1.4,3),0,rnd(.3,.6),rnd(.25,.5),[2,.7,.14],0,.8);}
  if(P.infH<1)return;P.infH=0;const r=250*ST.areaX;FX.blast(P.x,P.y,r,'fire',true);FX.ring(P.x,P.y,r,0xff8a3a);SND.boom(.6);rumble(.25);infStep.on=1;try{explode(P.x,P.y,r,main()*INFX,'fire',120,{quiet:true});}finally{infStep.on=0;}query(P.x,P.y,r,m=>{if(!m.dead&&!(m.type==='boss'&&!G.bossAwake))burnSet(m,top,tm);});}
const INFX=1,infX=()=>1+.25*(T1('fire.y')?P.infH||0:0);
// ---- Thunderhead: Lightning hits charge you. A full charge goes through everything in front of you
const THFULL=12;
function thHit(m){if(thHit.on||!(P.thT<=G.t||P.thT===undefined))return;P.thT=G.t+.14;P.thC=(P.thC||0)+1;if(P.thC<THFULL)return;P.thC=0;const a=Math.atan2(m.y-P.y,m.x-P.x),c=Math.cos(a),s=Math.sin(a),x0=P.x,y0=P.y;
  after(.05,()=>{if(P.life<=0)return;let L=0;while(L<700&&isOpen(x0+c*(L+16),y0+s*(L+16)))L+=16;thHit.on=true;try{for(const q of mobs){if(q.dead||q.type==='boss'&&!G.bossAwake)continue;const dx=q.x-x0,dy=q.y-y0,al=dx*c+dy*s;if(al<0||al>L+q.r||Math.abs(dx*s-dy*c)>52+q.r)continue;hit(q,main()*3.4,'bolt',c*160,s*160);q.shk=2.5;}}finally{thHit.on=false;}
    for(let i=0;i<4;i++){const w=rnd(-26,26);FX.bolt(x0,y0,34,x0+c*L-s*w,y0+s*L+c*w,16);}FX.lance(x0,y0,x0+c*L,y0+s*L,34);SND.zap();SND.boom(.55);rumble(.22);});}
// ---- Lightning Step: a dodge is a bolt of lightning. It strikes all it passes through, and loads the next skill
function boltStep(x0,y0){if(!T1('bolt.y'))return;P.lsT=G.t+2.2;FX.ring(x0,y0,46,0x9fd8ff);after(.14,()=>{if(P.life<=0)return;const x1=P.x,y1=P.y,dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1,l=[];for(const m of mobs){if(m.dead||m.type==='boss'&&!G.bossAwake)continue;const u=clamp(((m.x-x0)*dx+(m.y-y0)*dy)/L,0,1);if(Math.hypot(m.x-x0-dx*u,m.y-y0-dy*u)<78*ST.areaX+m.r)l.push(m);}
  for(const m of l){hit(m,main()*2.6,'bolt',0,0);if(!m.dead)m.shk=2.5;}for(let i=0;i<3;i++)FX.bolt(x0+rnd(-14,14),y0+rnd(-14,14),18,x1+rnd(-14,14),y1+rnd(-14,14),18);l.slice(0,6).forEach(m=>FX.bolt(m.x+rnd(-20,20),m.y-20,220,m.x,m.y,16));FX.ring(x1,y1,60,0x9fd8ff);SND.zap();if(l.length)rumble(.15);});}
const LSX=1.8;function boltLoad(k){if(!(P.lsT>G.t)||!(k.dmg>0)||!T1('bolt.y'))return k;P.lsT=0;FX.ring(P.x,P.y,50,0xcfeaff);return{...k,dmg:k.dmg*LSX};}
// ---- Absolute Zero: cold builds up on great enemies until they freeze as well
function coldUp(m){if(!isBig(m)||m.frz>0||m.czT>G.t)return;m.czT=G.t+.12;m.cz=(m.cz||0)+1;if(m.cz<20||m.czW>G.t)return;m.cz=0;m.czW=G.t+12;m.frz=m.type==='boss'?1.5:2;if(m.type==='boss')m.ice=1.5;FX.ring(m.x,m.y,m.r+60,0xbfeaff);FX.nova(m.x,m.y,m.r+70);SND.shatter();}
// ---- Shatterpoint: a hit on a frozen enemy breaks the ice. Great enemies crack once enough cold has hit them
function shatterHit(m,d,el){const big=isBig(m),T=G.t;if(m.shT>T)return;let D=0;if(m.frz>0){if(!m.shS||T-m.shS>4){m.shS=T;return;}if(T-m.shS<.25)return;D=Math.max(d*2,main()*2.4);}else{m.shS=0;if(big&&el==='frost'&&!(m.crT>T)){m.crT=T+.12;m.crN=(m.crN||0)+1;m.crD=(m.crD||0)+d;if(m.crN>=12)D=m.crD*SHX;}}
  if(!D)return;m.shS=m.crN=m.crD=0;m.frz=0;m.ice=0;m.chill=2;m.shT=T+.5;const x=m.x,y=m.y,S=new Set([m]);FX.nova(x,y,m.r+44);FX.ring(x,y,m.r+50,0xdff4ff);if(!(P.shS>T)){P.shS=T+.12;SND.shatter();}
  bridgeHit.on=true;try{for(let i=0;i<4;i++){const q=nearest(x,y,250,S);if(!q)break;S.add(q);if(q.type==='boss'&&!G.bossAwake)continue;FX.lance(x,y,q.x,q.y,9);rawDmg(q,Math.max(D*.4,d*1.1),'frost');q.chill=2;}rawDmg(m,D,'frost');}finally{bridgeHit.on=false;}}
const SHX=.36;
// ---- Flashfire: a shocked enemy burns up in one flash, and the fire leaps on
function flashHit(m){if(m.ffT>G.t||!(m.ign>0))return;m.ffT=G.t+1;const D=Math.max(m.ignD*m.ign/BURNT*FFX,main()*.8),b=m.ignD,bm=m.ignM,x=m.x,y=m.y,S=new Set([m]);FX.blast(x,y,70,'fire');FX.bolt(x+14,y-20,170,x,y,16);if(!(P.ffS>G.t)){P.ffS=G.t+.15;SND.pop();}
  bridgeHit.on=true;try{for(let i=0;i<2;i++){const q=nearest(x,y,260,S);if(!q)break;S.add(q);if(q.type==='boss'&&!G.bossAwake)continue;burnSet(q,b,bm);FX.spread(x,y,q.x,q.y);}m.ign=0;rawDmg(m,D,'fire');}finally{bridgeHit.on=false;}}
const FFX=3;
// ---- Superconductor: cold and shocked enemies are one circuit
function linkHit(m,d){if(P.lkT>G.t&&P.lkE===m){P.lkD+=d;return;}const D=(P.lkE===m?P.lkD||0:0)+d;P.lkE=m;P.lkD=0;P.lkT=G.t+.15;const S=new Set([m]);let n=0;bridgeHit.on=true;try{for(let i=0;i<5;i++){const q=nearest(m.x,m.y,280,S);if(!q)break;S.add(q);if(q.type==='boss'&&!G.bossAwake||!(q.chill>0||q.frz>0||q.shk>0))continue;n++;FX.bolt(m.x,m.y,16,q.x,q.y,16);rawDmg(q,D*.35,'bolt');q.shk=Math.max(q.shk||0,1);q.chill=Math.max(q.chill||0,1);}
  if(!n&&!m.dead){FX.bolt(m.x+20,m.y-20,90,m.x,m.y,16);rawDmg(m,D*.2,'bolt');}}finally{bridgeHit.on=false;}}
// ---- Alloy: a cast in another element than the one before is stronger
function alloyX(id){if(!Object.keys(BRIDGES).some(b=>T1(b+'.m'))||!(SKILLS[id].dmg>0))return 1;const e=isTri(id)?'tri':skEl(id),was=P.alE;P.alE=e;return e==='tri'||was&&was!==e?1.25:1;}
