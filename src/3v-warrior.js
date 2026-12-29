// ============================================================ the Warrior in a fight: Rage, whirling, a shield that flies and blocks, and ground that breaks
let shieldsF=new Kept(),cracks=new Kept(); // shields in the air, and cracks that still hurt
// Skull Splitter breaks armour: every chop makes Physical Damage hurt more for 6 seconds
const ARMMAX=6,crackArm=m=>{m.armN=Math.min(ARMMAX,(m.armT>G.t?m.armN||0:0)+1);m.armT=G.t+6;},armN=m=>m.armT>G.t?m.armN:0,armX=m=>1+.08*armN(m);
const isWar=()=>prog.look==='war',wrg=()=>isWar()?(P.rage||0)/100:0,wElRgb=()=>EL[pEl('steel')].rgb;
function rageUp(n){if(!isWar())return;P.rage=Math.min(100,(P.rage||0)+n*(ST.sp.wboar?2:1));P.rgT=4;}
const warMore=m=>(isWar()?1+.3*wrg():1)*(P.ramp>0?up('rampage',1)===2?1.4:1.25:1)*(m.cryT>G.t?1.2:1)*(ST.sp.redmist&&P.rage>=99?1.3:1)*(ST.sp.fortr&&!P.moving?1.3:1)*(m.bldT>0&&auraOn('scent')?1+.14*AP('scent'):1);
const warLess=()=>{const s=ST.sp;return(s.scars?1-.25*wrg():1)*(s.fortr&&!P.moving?.7:1)*(s.bstone&&P.bsT>G.t?1-Math.min(.3,.05*(P.bsN||0)):1);};
const warCd=id=>(P&&ST.sp.fever?1/(1+.3*wrg()):1)*(P&&P.ramp>0?1/1.35:1)*(id==='wwind'&&up(id,0)===2?.75:1)*(id==='rampage'&&up(id,0)===2?.65:1)*(id==='eleap'?(up(id,0)===1?.75:1)*(ST.sp.dherd?.5:1):1);
// every 4th hit is taken by the shield. Says whether this one was
function warBlock(){if(!isWar())return false;rageUp(9);const s=ST.sp;let ok=auraOn('bastion')&&Math.random()<Math.min(.4,.12*AP('bastion'));
  if(s.iwall&&(P.blk=(P.blk||0)+1)>=(s.watchm?3:4)){P.blk=0;ok=true;}if(!ok)return false;
  P.ifr=Math.max(P.ifr,.25);FX.block(P.x,P.y,P.face);SND.block();if(s.rampart)healP(.08);if(s.iwall)wave360(180,main()*1.3);return true;}
function wave360(r,d,o={}){r*=Math.sqrt(ST.areaX);FX.ring(P.x,P.y,r,wElRgb());explode(P.x,P.y,r,d,'steel',o.kb||260,{quiet:true,proc:1});}
function warHurt(){if(!isWar())return;if((ST.sp.spiked||auraOn('spite'))&&!(P.spT>G.t)){P.spT=G.t+.6;const D=main()*((ST.sp.spiked?1.3:0)+(auraOn('spite')?1.3*AP('spite'):0));wave360(150,D,{kb:120});}}
// one blow on the ground. Aftershock lets it happen again
function slamAt(x,y,r,dmg,o={}){r*=o.raw?1:ST.areaX;const s=ST.sp;FX.breakGround(x,y,r,o.big);explode(x,y,r,dmg,'steel',o.kb??220,{quiet:true});if(o.stun||s.quarry)query(x,y,r,m=>stun(m,o.stun||.8));
  if(s.cracked&&!o.again){if(cracks.length>9)cracks.shift();cracks.push({x,y,r:r*.85,t:3,tick:.3,dmg:dmg*.11});}if(s.bstone){P.bsN=P.bsT>G.t?Math.min(6,(P.bsN||0)+1):1;P.bsT=G.t+6;}
  SND.quake2(o.big?1:.65);rumble(o.big?.32:.16);if(s.aftsh&&!o.again)after(.5,()=>slamAt(x,y,r*1.08,dmg*.5,{raw:1,again:1,big:o.big}));}
function crackLine(x0,y0,a,n,dmg,o={}){const c=Math.cos(a),s=Math.sin(a),set=new Set();let far=0;for(let i=1;i<=n;i++){const x=x0+c*i*50,y=y0+s*i*50;if(!isOpen(x,y))break;far=i;after((o.wait||0)+i*.028,()=>{FX.erupt(x,y,50*ST.areaX,a);if(i%3===1)SND.quake2(.4);query(x,y,56*ST.areaX,m=>{if(set.has(m))return;set.add(m);hit(m,dmg,'steel',c*110,s*110);if(o.stun||ST.sp.quarry)stun(m,.9);});});}if(far)FX.riftLine(x0,y0,x0+c*far*50,y0+s*far*50,n*.03);}
const throwAxe=(a,v,o)=>shoot(P.x,P.y,a,v,{axe:1,wide:1,big3:1,el:'steel',pierce:99,...o});
// a cut from one hand. side -1 is the left
function warCut(R,half,side,dmg,o={}){const n=reach(R,half,(m,d)=>hit(m,dmg,'steel',(m.x-P.x)/d*(o.kb||110),(m.y-P.y)/d*(o.kb||110)));FX.warSwing(P.x,P.y,P.face,R,half,side,o.big);if(n){rageUp(1.2*Math.min(6,n));}return n;}
Object.assign(DO,{
  dstrike(k){const x3=up('dstrike',0)===2,R=112*ST.areaX*(up('dstrike',0)===1?1.18:1),D=k.dmg*brightX('dstrike'),f=up('dstrike',1)===1?2:1;P.swing=(P.swing||0)+1;const s=P.swing%2?1:-1,cross=x3&&P.swing%3===0;P.crossed=cross;
    const go=(q,v,x)=>{if(P.life<=0)return;const n=warCut(R,x?1.5:1.2,q,D*v,{big:x});healP(.0028*Math.min(6,n)*f);SND.steel(n);};if(cross){go(1,2,1);FX.warSwing(P.x,P.y,P.face,R,1.5,-1,1);if(!k.again)rumble(.06);}else{go(s,1);after(.1,()=>go(-s,1));if(ST.sp.bwraps)after(.19,()=>go(s,1));}
    const b=extra('dstrike');for(let i=0;i<b;i++)throwAxe(P.face+fan(i,b,.25*b),900,{life:.42,pierce:2,dmg:D,big3:.7});},
  wwind(k){const R=126*ST.areaX*(up('wwind',0)===1?1.18:1),pull=up('wwind',1)===1,D=k.dmg;P.spin=.4;let n=0;reach(R*(pull?1.6:1),9,(m,d)=>{if(pull&&m.type!=='boss'&&d>60){m.vx+=(P.x-m.x)/d*210;m.vy+=(P.y-m.y)/d*210;}if(d>R+m.r)return;n++;hit(m,D,'steel',-(m.y-P.y)/d*70,(m.x-P.x)/d*70);});
    FX.whirl(P.x,P.y,R);smash(P.x,P.y,R*.9);if(n){rageUp(1.2*Math.min(6,n));healP((up('wwind',1)===2?.004:.0014)*Math.min(6,n));}
    if(ST.sp.wsteel&&!k.again){const m=nearest(P.x,P.y,400);if(m)throwAxe(Math.atan2(m.y-P.y,m.x-P.x),820,{life:.5,pierce:2,dmg:D*.9,big3:.7});}SND.whirl(n);},
  faxes(k){const four=up('faxes',0)===1,n=(four?4:2)+2*SPN('rhail'),D=k.dmg*brightX('faxes')*(four?.6:1),g=up('faxes',0)===2?1.35:1,bl=up('faxes',1)===1;for(let i=0;i<n;i++)throwAxe(P.face+fan(i,n,Math.min(1.3,.3*n)),760,{life:1.1,ret:.56,dmg:D,big3:1.15*g,on:m=>{rageUp(.6);if(bl&&m.bldT>0)m.bldD*=1.6;}});SND.axes();rumble(.05);},
  rampage(k){P.ramp=up('rampage',0)===1?12:8;P.rage=100;P.rgT=6;FX.warRoar(P.x,P.y,170);query(P.x,P.y,170,(m,d)=>{m.vx+=(m.x-P.x)/(d||1)*300;m.vy+=(m.y-P.y)/(d||1)*300;});SND.roar();rumble(.25);},
  sbash(k){const h=ST.sp.hshield,R=122*ST.areaX*(up('sbash',0)===1?1.18:1)*(h?1.14:1),D=k.dmg*brightX('sbash')*(h?1.2:1),q=up('sbash',1)===1?.5:.25;P.swing=(P.swing||0)+1;
    const go=f=>{if(P.life<=0)return;const n=reach(R,1.15,(m,d)=>{hit(m,D*f,'steel',(m.x-P.x)/d*330,(m.y-P.y)/d*330);if(Math.random()<q)stun(m,1.1);});FX.bash(P.x,P.y,P.face,R);if(n){rageUp(2*Math.min(6,n));healP(.006*Math.min(6,n));G.hitstop=Math.max(G.hitstop,.03);}rumble(n?.14:.05);SND.bash(n);};
    go(1);if(ST.sp.ipromise)after(.22,()=>go(.7));if(up('sbash',0)===2)shoot(P.x,P.y,P.face,720,{life:.55,pierce:99,wide:1,wave2:1,el:'steel',dmg:D*.5});const b=extra('sbash');for(let i=0;i<b;i++)shoot(P.x,P.y,P.face+fan(i+(b===1?.5:0),b+(b===1?1:0),.3*b),720,{life:.45,pierce:3,wide:1,wave2:1,el:'steel',dmg:D*.4});},
  sthrow(k){const two=up('sthrow',0)===2,n=(up('sthrow',0)===1?10:6)+4*SPN('rico'),D=k.dmg*brightX('sthrow')*(two?.65:1),all=new Set();for(let i=0;i<(two?2:1);i++){const [x,y]=aim(520);let m=nearest(x,y,170,all)||nearest(P.x,P.y,430,all);if(m)all.add(m);shieldsF.push({x:P.x,y:P.y,tx:x,ty:y,m,n,hit:all,dmg:D,t:0,a:0});}SND.shieldThrow();},
  swall(k){const hp=ST.maxLife*.55*(up('swall',0)===1?1.6:1),t=up('swall',0)===2?8:5;P.wall={gc:GC,t,t0:t,hp,max:hp,dmg:k.dmg*(up('swall',1)===2?2:1),heal:up('swall',1)===1};query(P.x,P.y,360*Math.sqrt(ST.areaX),(m,d)=>{m.awake=true;if(m.pack)m.pack.awake=true;if(m.type==='boss')return;const v=Math.max(0,d-70)*5.6*(m.rar==='rare'?.6:1);m.vx=(P.x-m.x)/(d||1)*v;m.vy=(P.y-m.y)/(d||1)*v;m.chill=Math.max(m.chill,1);});rageUp(20);FX.warRoar(P.x,P.y,360*Math.sqrt(ST.areaX));SND.wallUp();rumble(.12);},
  fslam(k){const f=1+Math.min(1.6,ST.maxLife/1600),r=205*(up('fslam',0)===2?1.18:1),D=k.dmg*f*brightX('fslam'),x=P.x+Math.cos(P.face)*40,y=P.y+Math.sin(P.face)*40;slamAt(x,y,r,D,{big:1,stun:1.4,kb:360});if(up('fslam',0)===1)after(.35,()=>slamAt(x,y,r,D*.5,{big:1}));if(up('fslam',1)===1)healP(.15);G.hitstop=Math.max(G.hitstop,.045);},
  gcleave(k){const full=up('gcleave',0)===1,R=152*ST.areaX*(up('gcleave',0)===2?1.18:1)*(ST.sp.bigsw?1.3:1),D=k.dmg*brightX('gcleave');P.swing=(P.swing||0)+1;const n=warCut(R,full?9:1.5,P.swing%2?1:-1,D,{kb:240,big:1});healP(.005*Math.min(8,n)*(up('gcleave',1)===1?2:1));if(n){rumble(.09);G.hitstop=Math.max(G.hitstop,.025);}
    if(P.swing%3===0)after(.09,()=>slamAt(P.x+Math.cos(P.face)*R*.6,P.y+Math.sin(P.face)*R*.6,95,D*.8));const b=extra('gcleave');for(let i=0;i<b;i++)shoot(P.x,P.y,P.face+fan(i,b,.3*b),720,{life:.45,pierce:3,wide:1,wave2:1,el:'steel',dmg:D*.4});SND.greatSwing(n);},
  eleap(k){const D=k.dmg*brightX('eleap'),r=150*(up('eleap',0)===2?1.18:1),br=up('eleap',1)===1;jumpTo(up('eleap',0)===1?560:380,()=>{const again=k.again;slamAt(P.x,P.y,r,D,{big:1,kb:300});rageUp(8);let n=0;query(P.x,P.y,r*ST.areaX,()=>n++);healP(.008*Math.min(8,n));if(br)for(let i=0;i<5;i++)crackLine(P.x,P.y,P.face+i*TAU/5,5,D*.4);if(n&&!again)G.hitstop=Math.max(G.hitstop,.03);});},
  fissure(k){const three=up('fissure',0)===1,n=up('fissure',0)===2?14:9,D=k.dmg*(three?.55:1),l=three?[-.38,0,.38]:[0],o={stun:up('fissure',1)===2},f=up('fissure',1)===1?1:.6,x=P.x,y=P.y,a=P.face;if(ST.sp.wsplit)l.push(-.75,.75);for(const q of l){crackLine(x,y,a+q,n,D,o);crackLine(x,y,a+q,n,D*f,{...o,wait:.75});}rageUp(6);SND.quake2(1);rumble(.2);},
  cata(k){const n=up('cata',0)===1?6:4,w=up('cata',0)===2?1.18:1,D=k.dmg*brightX('cata'),x=P.x,y=P.y,st=up('cata',1)===1?1:0;for(let i=0;i<n;i++)after(i*.25,()=>slamAt(x,y,(115+i*52)*w,D*(i>3?.75:1),{big:1,stun:st,again:i>0,kb:120}));rageUp(20);},
  warcry(k){const r=330*Math.sqrt(ST.areaX)*(up('warcry',0)===1?1.18:1),t=up('warcry',0)===2?10:6;query(P.x,P.y,r,m=>{m.cryT=G.t+t;hit(m,k.dmg,'steel',0,0,{quietCrit:1});if(up('warcry',1)===1)m.chill=Math.max(m.chill,t);});rageUp(100);if(up('warcry',1)===2)healP(.1);FX.warRoar(P.x,P.y,r);SND.roar();rumble(.2);},
  splitter(k){const L=200*Math.sqrt(ST.areaX),w=48*ST.areaX*(up('splitter',0)===1?1.6:1),c=Math.cos(P.face),s=Math.sin(P.face),x=P.x,y=P.y;let n=0;P.swing=(P.swing||0)+1;for(const m of mobs){if(m.dead)continue;const al=(m.x-x)*c+(m.y-y)*s;if(al<-20||al>L+m.r||Math.abs((m.x-x)*s-(m.y-y)*c)>w+m.r)continue;n++;openUp(m);crackArm(m);hit(m,k.dmg,'steel',c*260,s*260);}
    FX.riftLine(x,y,x+c*L,y+s*L,.05);FX.breakGround(x+c*L*.7,y+s*L*.7,w*1.7);smash(x+c*L*.6,y+s*L*.6,w*1.5);if(ST.sp.aftsh)slamAt(x+c*L*.7,y+s*L*.7,90,k.dmg*.25);if(up('splitter',0)===2)crackLine(x+c*L*.8,y+s*L*.8,P.face,8,k.dmg*.35);const b=extra('splitter');for(let i=0;i<b;i++)shoot(x,y,P.face+fan(i,b,.3*b),720,{life:.45,pierce:3,wide:1,wave2:1,el:'steel',dmg:k.dmg*.35});
    if(n){rageUp(5*n);healP(.015*Math.min(5,n));G.hitstop=Math.max(G.hitstop,.05);}SND.greatSwing(n);SND.heavy(.7);rumble(.3);},
});
// ---- fighting in combos. Left click builds Rage, right click spends it on a harder blow, and three different skills in a row end in a Finisher
const RGCOST=40,RGPOW=.75,CMBT=4;
function warCombo(id,k){if(!isWar()||k.again||SKILLS[id].aura)return;const l=P.cmb||(P.cmb=[]);
  if(id===prog.skills.l&&nearest(P.x,P.y,300))rageUp(5);
  if(id===prog.skills.r&&SKILLS[id].dmg>0&&(P.rage||0)>=RGCOST&&nearest(P.x,P.y,420)){P.rage-=RGCOST;P.rgT=4;k.dmg*=1+RGPOW;P.rgX=G.t+.45;FX.ring(P.x,P.y,70,0xff6a2a);SND.clank&&SND.clank();}
  if(!l.includes(id)){l.push(id);P.cmbT=CMBT;if(l.length>=3){P.cmb=[];P.cmbF=G.t+1;after(.3,finisher);}}}
function finisher(){if(P.life<=0||G.state!=='play')return;const c=Math.cos(P.face),s=Math.sin(P.face),x=P.x+c*60,y=P.y+s*60,D=main()*7;slamAt(x,y,230,D,{big:1,stun:1.6,kb:420,again:1});for(let i=0;i<6;i++)crackLine(x,y,P.face+i*TAU/6,5,D*.25);FX.warRoar(x,y,260);healP(.1);rageUp(25);SND.heavy(1);rumble(.55);G.hitstop=Math.max(G.hitstop,.07);}
function warCast(id,k){warCombo(id,k);const s=ST.sp,i=BU().k.indexOf(id);P.ck={wwind:'spin',faxes:'both',rampage:'both',sbash:'bash',sthrow:'bash',swall:'cast',warcry:'both'}[id]||chainCastKind[id]||(id==='clash'?P.swing%2?'att':'att2':id==='dstrike'?P.crossed?'both':P.swing%2?'att':'att2':NEEDS[id]||SKILLS[id].tags.includes('mel')?'att':'cast');
  P.castD={gcleave:.38,splitter:.3,sbash:.3,fslam:.36,wwind:.4,eleap:.4,fissure:.36,cata:.4}[id]||.24;if(!k.again&&(s.echo&&i===1||s.twin&&i===2))after(.3,()=>{if(P.life>0&&!P.leap)redo(id,{...k,again:true});});}
function warKill(m){rageUp(2);chainKill(m);healP(.002);const s=ST.sp;if(P.ramp>0)P.ramp=Math.min(14,P.ramp+.3);if(s.norest)quicken('rampage',.5);
  if(s.equake&&(P.eqN=(P.eqN||0)+1)>=8){P.eqN=0;const x=P.x,y=P.y;after(.08,()=>slamAt(x,y,190,main()*1.5,{big:1,again:1}));}}
const warOnHit=()=>{if(P.ramp>0&&up('rampage',1)===1)healP(.0012);};
function stepWar(dt){
  stepChain(dt);  P.castD=isWar()?P.castD:0;if(P.ramp>0)P.ramp-=dt;P.rgT=(P.rgT||0)-dt;if(P.cmb&&P.cmb.length&&(P.cmbT-=dt)<=0)P.cmb=[];if(P.rage>0&&P.rgT<=0)P.rage=Math.max(0,P.rage-dt*12);
  if(P.spin>0){P.spin-=dt;P.spA=(P.spA||0)+dt*21;}else P.spA=0;
  const w=P.wall;if(w){w.t-=dt;if(w.heal)healP(.03*dt);if(w.t<=0)endWall();}
  for(const q of shieldsF){q.t+=dt;q.a+=dt*19;const back=!q.m&&!q.go,T=q.m||(q.go?{x:q.tx,y:q.ty}:P);if(q.m&&q.m.dead&&q.n>0){next(q);continue;}const dx=T.x-q.x,dy=T.y-q.y,d=Math.hypot(dx,dy)||1,v=1050*dt;if(d<=v+(q.m?q.m.r:14)){q.x=T.x;q.y=T.y;
      if(q.m){const m=q.m;hit(m,q.dmg,'steel',dx/d*160,dy/d*160);rageUp(1);if(up('sthrow',1)===1)stun(m,1);if(ST.sp.mdoor)explode(m.x,m.y,95*ST.areaX,q.dmg*.55,'steel',140,{quiet:true,skip:new Set([m])});FX.shieldHit(m.x,m.y,ST.sp.mdoor);SND.shieldHit();q.n--;next(q);}
      else if(q.go)q.go=0;else{q.done=1;if(q.t>.3)SND.shieldBack();}}else{q.x+=dx/d*v;q.y+=dy/d*v;}if(q.t>6)q.done=1;}
  shieldsF=shieldsF.filter(q=>!q.done);
  for(const c of cracks){c.t-=dt;c.tick-=dt;if(c.tick<=0){c.tick=.35;query(c.x,c.y,c.r,m=>hit(m,c.dmg,'steel',0,0,{noCrit:true,quietCrit:1}));}}cracks=cracks.filter(c=>c.t>0);
  if(!isWar()&&(P.wall||P.rage||shieldsF.length)){P.wall=null;P.rage=0;shieldsF=new Kept();}}
function next(q){if(q.n<=0){q.m=null;return;}q.m=nearest(q.x,q.y,280,q.hit);if(q.m)q.hit.add(q.m);}
function endWall(){const w=P.wall;P.wall=null;if(!w)return;const r=190;FX.breakGround(P.x,P.y,r*ST.areaX,1);withGC(w.gc,()=>explode(P.x,P.y,r*ST.areaX,w.dmg,'steel',430,{quiet:true}));SND.bash(5);SND.quake2(.8);rumble(.25);}
function warSet(k){
  if(k==='twin'&&nearest(P.x,P.y,420)){P.s4C=1;const S=new Set();for(let i=0;i<2;i++){const m=nearest(P.x,P.y,420,S);if(!m)break;S.add(m);throwAxe(Math.atan2(m.y-P.y,m.x-P.x),820,{life:.6,pierce:3,dmg:main()*2});}SND.axes();}
  else if(k==='bulwark'&&nearest(P.x,P.y,230)){P.s4C=2;wave360(230,main()*1.9);SND.bash(3);}
  else if(k==='chains')chainSet();
  else if(k==='quaker'){const m=nearest(P.x,P.y,460);if(m){P.s4C=2;slamAt(m.x,m.y,120,main()*1.4,{again:1});}}}
