// ============================================================ the Necromancer in a fight: minions that live next to her, corpses, and fields where everything rots
let mins=[],graves=[],withers=new Kept(),minNow=false; // minNow: a minion is doing the hitting
const MINSK={skel:'raise',mage:'smages',golem:'golem'},MINLOOK={skel:'legion',mage:'hexer',golem:'colossus'},MINLIFE={skel:.5,mage:.4,golem:2.4};
const isNec=()=>prog.look==='necro',minsOf=k=>mins.filter(q=>q.k===k&&!q.t);
const minMax=k=>{const s=ST.sp;if(k==='skel')return 3+Math.floor((prog.ranks.raise||0)/4)+(up('raise',0)===1?2:0)+(s.nk_army?2:0)+(s.nkw1?2:0)+(onPath('queen')?2:0);if(k==='mage')return 2+(up('smages',0)===1?1:0)+(s.nk_mage?1:0)+(onPath('queen',2)?1:0);return onPath('soul',2)?2:1;};
const pacted=()=>P.pactT>0;
// how hard and how fast a minion hits, next to the strength of its skill
const minX=q=>kindX('cln','bone')*(pacted()?up('pact',1)===2?1.45:1.3:1)*(auraOn('grim')?1+.2*AP('grim'):1)*(q.charge>0?1.5:1)*(q.k==='golem'?(ST.sp.nk_big?1.4:1)*(ST.sp.nkw3?1.5:1)*(onPath('soul')?1.5:1)*brightX('golem'):q.k==='mage'?brightX('smages'):up('raise',0)===2?1.35:1);
const minFast=q=>ST.castX**.6*(pacted()?1.3:1)*(ST.sp.nk_fast?1.2:1)*(q.k==='skel'?(up('raise',1)===1?1.3:1)*(ST.sp.nkg1?1.25:1):1);
const minLife=(k,s=ST)=>(s.maxLife+s.maxEs*.6)*(1+(s.mlife||0)/100)*MINLIFE[k]*(onPath('queen')?1.3:1)*(k==='skel'&&up('raise',1)===2?2:1)*(k==='golem'?(up('golem',0)===2?2:1)*(ST.sp.nk_big?1.5:1):1);
function addMin(k,x,y,t=0){const [u,v]=openNear(x,y,P.x,P.y),hp=minLife(k),q={k,type:MINLOOK[k],x:u,y:v,vx:0,vy:0,mx:0,my:0,r:k==='golem'?20:11,hp,max:hp,face:P.face,walk:0,wind:0,lunge:0,cd:rnd(.1,.5),think:0,born:0,id:uid++,t,m:null,seed:rnd(0,1),charge:0};mins.push(q);FX.raise(u,v,k==='golem');return q;}
const golems=()=>mins.filter(q=>q.k==='golem');
// one hit of a minion: it carries the shards of the skill that made it
function minHit(q,m,D,push=14,o){const id=MINSK[q.k],c=glOf(id)&&!q.t?{id,el:shardEl(id),sh:glKind(id,'shape'),fx:glKind(id,'fx'),D,n:0,b:0,ax:m.x,ay:m.y}:null,d=Math.hypot(m.x-q.x,m.y-q.y)||1,s=ST.sp,was=minNow;
  if(s.nk_mark&&m===G.foe)D*=1.3;D*=doomX(m);minNow=true;try{withGC(c,()=>hit(m,D,'bone',(m.x-q.x)/d*push,(m.y-q.y)/d*push,o));}finally{minNow=was;}
  if(m.dead)return;if(s.nk_bleed){m.bldD=Math.max(m.bldT>0?m.bldD||0:0,D*ST.mult.bone*.3);m.bldT=Math.max(m.bldT||0,3);}if(q.k==='golem'&&s.nkh3)stun(m,.6);if(q.k==='skel'&&up('raise',1)===2&&Math.random()<.12)stun(m,.6);if(s.nk_bond&&pacted())healP(.0012);}
const minDmg=q=>(q.t?PD('raise')*.8:SD(MINSK[q.k]))*minX(q);
function pushGrave(x,y,hp){if(graves.length>44)graves.shift();graves.push({x,y,hp,t:ST.sp.nk_chain?16:8,a:rnd(0,TAU)});}
function hurtMin(q,d){if(q.born<.5||q.leap)return;q.hp-=d*(1-ST.dr/200)*(q.k==='golem'?.5:.6);q.flash=1;if(q.hp<=0&&!q.gone){q.gone=1;minFall(q);}}
function strikeAt(Q,d,el,m){if(Q===P){hurt(d,el);return;}hurtMin(Q,d);if(Q.k==='golem'&&ST.sp.nk_thorn&&m&&!m.dead&&!(Q.thT>G.t)){Q.thT=G.t+.25;hit(m,main()*1.2,'bone',0,0,{noCrit:true});FX.boneBits(Q.x,Q.y,5);}}
function minFall(q){FX.boneBits(q.x,q.y,q.k==='golem'?26:10);SND.pop();pushGrave(q.x,q.y,0);const x=q.x,y=q.y;if(q.t)return;
  if(ST.sp.nk_burst){FX.corpse(x,y,95*ST.areaX);explode(x,y,95*ST.areaX,PD('cexp')*.9,'bone',160,{quiet:true,noCrit:true});}
  if(q.k==='skel'&&(ST.sp.nk_army||onPath('queen',1)))later(ST.sp.nk_army?4:5,()=>{if(P.life>0&&onBar('raise')&&minsOf('skel').length<minMax('skel'))addMin('skel',P.x+rnd(-60,60),P.y+rnd(-60,60));});}
// an area that hurts: everything of hers that stands in it
function minArea(t,d=t.dmg){for(const q of mins){let inside;if(t.k==='l'){const dx=t.x2-t.x,dy=t.y2-t.y,L=Math.hypot(dx,dy)||1,al=((q.x-t.x)*dx+(q.y-t.y)*dy)/L;inside=al>0&&al<L&&Math.abs((q.x-t.x)*dy-(q.y-t.y)*dx)/L<t.w+6;}else if(t.k==='c')inside=Math.hypot(q.x-t.x,q.y-t.y)<t.r+4;if(inside)hurtMin(q,d*.6);}}
function minShot(e){for(const q of mins)if((e.x-q.x)**2+(e.y-q.y)**2<(q.r+7)**2){hurtMin(q,e.dmg);return true;}return false;}
// who a monster goes for: her, or whatever of hers stands closer. The Golem draws them
function foeOf(m,dt){if(!m.awake)return P;m.foT=(m.foT||0)-dt;if(m.foe&&(m.foe.gone||m.foe!==P&&!mins.includes(m.foe)))m.foT=0;if(m.foe&&!m.foe.gone&&(m.foT>0||m.rush>0||m.rushW>0||m.wind>0))return m.foe;m.foT=rnd(.35,.6);
  let b=P,bd=Math.hypot(P.x-m.x,P.y-m.y);const far=up('golem',0)===2?.4:.6;for(const q of mins){const d=Math.hypot(q.x-m.x,q.y-m.y);if(d>340)continue;const v=d*(q.k==='golem'?far:.9);if(v<bd&&los(m.x,m.y,q.x,q.y)){bd=v;b=q;}}return m.foe=b;}
function minTarget(q){const dm=dooms.length&&doomOf(q);if(dm)return dm;const c=q.charge>0&&q.to,o=c?{x:q.to[0],y:q.to[1]}:q,R=c?300:q.k==='mage'?430:400;const f=G.foe;if(!c&&f&&!f.dead&&Math.hypot(f.x-P.x,f.y-P.y)<560&&Math.hypot(f.x-q.x,f.y-q.y)<460&&los(q.x,q.y,f.x,f.y)&&(q.seed<.6||q.k==='golem'))return f;
  let b=null,bv=1e9;query(o.x,o.y,R,(m,d)=>{if(m.dummy||m.type==='boss'&&!G.bossAwake||Math.hypot(m.x-P.x,m.y-P.y)>(c?800:520))return;const v=d+((m.id*7+q.id*13)%10)*9;if(v<bv&&los(q.x,q.y,m.x,m.y)){bv=v;b=m;}});return b;}
const slotAt=(q,i,n)=>{const back=P.face+Math.PI,a=back+(i-(n-1)/2)*Math.min(.62,5/n),R=q.k==='golem'?70:q.k==='mage'?92:66+(i%2)*26;return[P.x+Math.cos(a)*R,P.y+Math.sin(a)*R];};
function stepMin(q,i,n,dt){const s=ST.sp;q.born+=dt;q.cd-=dt;q.lunge=Math.max(0,q.lunge-dt*4);q.flash=Math.max(0,(q.flash||0)-dt*8);q.charge-=dt;q.hp=Math.min(q.max,q.hp+q.max*.02*dt);if(q.t){q.t-=dt;if(q.t<=0){q.gone=1;FX.boneBits(q.x,q.y,6);return;}}if(q.born<.45)return;
  if(q.leap){const l=q.leap;l.t+=dt;const k=Math.min(1,l.t/l.dur);q.x=lerp(l.x0,l.x1,k);q.y=lerp(l.y0,l.y1,k);q.z=Math.sin(k*Math.PI)*3.4;if(k>=1){q.leap=null;q.z=0;l.land();}return;}
  if(Math.hypot(q.x-P.x,q.y-P.y)>760){const p=openNear(P.x+rnd(-70,70),P.y+rnd(-70,70),P.x,P.y);q.x=p[0];q.y=p[1];q.m=null;FX.raise(q.x,q.y);}
  if((q.think-=dt)<=0||q.m&&q.m.dead){q.think=rnd(.25,.4);q.m=minTarget(q);const mx=minLife(q.k);if(Math.abs(mx-q.max)>1){q.hp*=mx/q.max;q.max=mx;}}
  let gx=0,gy=0,v=ST.speed*1.12*(pacted()||q.charge>0?1.3:1)*(s.nk_fast?1.2:1);const m=q.m,F=minFast(q),far=q.k==='mage'?300:q.r+(q.k==='golem'?16:12);
  if(q.wind>0){q.wind-=dt;if(q.wind<=0){q.lunge=1;if(m&&!m.dead)minStrike(q,m);}}
  else if(m){const dx=m.x-q.x,dy=m.y-q.y,d=Math.hypot(dx,dy)||1;q.face=Math.atan2(dy,dx);if(d>far+m.r){gx=dx/d;gy=dy/d;}else if(q.cd<=0){q.cd=(q.k==='golem'?1.25:q.k==='mage'?1.15:.72)/F;q.wind=(q.k==='golem'?.34:.2)/F;}}
  else if(q.charge>0&&q.to&&Math.hypot(q.to[0]-q.x,q.to[1]-q.y)>40&&los(q.x,q.y,q.to[0],q.to[1])){const dx=q.to[0]-q.x,dy=q.to[1]-q.y,d=Math.hypot(dx,dy);gx=dx/d;gy=dy/d;}
  else{const [x,y]=slotAt(q,i,n),dx=x-q.x,dy=y-q.y,d=Math.hypot(dx,dy)||1;if(d>(q.go?14:42)){q.go=1;if(los(q.x,q.y,P.x,P.y)){gx=dx/d;gy=dy/d;}else[gx,gy]=flowDir(q.x,q.y);v*=clamp(d/70,.35,d>220?1.6:1);}else q.go=0;}
  let sx=0,sy=0;for(const o of mins){if(o===q)continue;const dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy),R=q.r+o.r;if(d<R&&d>.01){const k=(R-d)/R*(o.r>q.r?1.5:.9);sx+=dx/d*k;sy+=dy/d*k;}}
  if(gx||gy){if(!m)q.face=Math.atan2(gy,gx);q.walk+=dt*v/26;}q.mx=gx*v;q.my=gy*v;moveBy(q,(gx*v+sx*140)*dt,(gy*v+sy*140)*dt,q.r*.8);}
function minStrike(q,m){const D=minDmg(q),s=ST.sp;
  if(q.k==='mage'){const a=Math.atan2(m.y-q.y,m.x-q.x);mageBolt(q,a,D);return;}
  if(Math.hypot(m.x-q.x,m.y-q.y)>q.r+m.r+46)return;
  if(q.k==='skel'){minHit(q,m,D);FX.minCut(q);if(s.nkh1){const o=nearest(q.x,q.y,80,new Set([m]));if(o)minHit(q,o,D);}let n=0;query(q.x+Math.cos(q.face)*26,q.y+Math.sin(q.face)*26,46,t=>{if(t!==m&&n<2&&!t.dead){n++;(q.sw=q.sw||[]).push(t);}});if(n){for(const t of q.sw)minHit(q,t,D*.55);q.sw=null;}return;}
  const go=()=>{const x=q.x+Math.cos(q.face)*34,y=q.y+Math.sin(q.face)*34,wide=up('golem',0)===1,r=(wide?120:68)*Math.sqrt(ST.areaX)*(s.nk_big?1.15:1),l=[];query(wide?q.x:x,wide?q.y:y,r,t=>l.push(t));if(!l.includes(m))l.push(m);for(const t of l)minHit(q,t,t===m?D:D*.7,80);FX.golemHit(x,y,r);SND.quake2(.45);
    if(s.nk_quake){FX.breakGround(x,y,110*ST.areaX);withGC(passC('golem'),()=>explode(x,y,110*ST.areaX,D*.4,'bone',120,{quiet:true,noCrit:true}));}};
  go();if(s.nk_twice&&pacted())after(.22,()=>{if(!q.gone)go();});}
function mageBolt(q,a,D){const slow=up('smages',1)===1,jump=up('smages',0)===2;shoot(q.x,q.y,a,640,{nbolt:1,wide:1,life:.8,el:'bone',dmg:0,seek:1,on:m=>{minHit(q,m,D,50);if(slow)m.chill=Math.max(m.chill,2);if(jump){const o=nearest(m.x,m.y,190,new Set([m]));if(o){FX.boneLine(m.x,m.y,o.x,o.y);minHit(q,o,D*.6,20);}}}});SND.ghostBolt();}
// the Golem comes down on a place
function golemSlam(q,D){const r=135*ST.areaX*(ST.sp.nk_big?1.15:1),x=q.x,y=q.y;FX.breakGround(x,y,r,1);const l=[];query(x,y,r,m=>l.push(m));for(const m of l){minHit(q,m,D,130);stun(m,1.2);m.foe=q;m.foT=2.5;}smash(x,y,r*.8);SND.quake2(1);rumble(.24);}
function golemTo(q,x,y,D){const d=Math.hypot(x-q.x,y-q.y);q.wind=0;q.leap={x0:q.x,y0:q.y,x1:x,y1:y,t:0,dur:clamp(d/900,.28,.55),land:()=>golemSlam(q,D)};q.face=Math.atan2(y-q.y,x-q.x);}
// ---- corpses
function blowCorpse(g,D,r,o={}){const x=g.x,y=g.y,s=ST.sp;FX.corpse(x,y,r);const l=[];query(x,y,r,m=>l.push(m));for(const m of l){const d=Math.hypot(m.x-x,m.y-y)||1;hit(m,D,'bone',(m.x-x)/d*120,(m.y-y)/d*120);if(!m.dead&&g.hp)rawDmg(m,Math.min(g.hp*.07,m.maxhp*.25),'bone');if(m.dead)continue;if(s.nk_dust){m.chill=Math.max(m.chill,2);m.weak=Math.max(m.weak||0,G.t+2);}if(s.nkg2)witherOn(m,3);}
  smash(x,y,r*.8);if(!o.echo){if(up('cexp',1)===1){healP(.008);spend('',2);}if(s.nka2)healP(.01);if(s.nk_spl)for(let i=0;i<3;i++)shoot(x,y,rnd(0,TAU),760,{nshard:1,el:'bone',life:.4,pierce:1,dmg:D*.3});}}
const witherX=()=>1+(up('wither',1)===2?.35:.2)+(ST.sp.nkh2?.15:0)+(onPath('gwitch',2)?.2:0),witherOn=(m,t)=>{m.wiT=Math.max(m.wiT||0,G.t+t);m.chill=Math.max(m.chill,.5);};
const boneShards=(x,y,a,n,D,o={})=>{const c={n:0,m:o.m||0};for(let i=0;i<n;i++)shoot(x,y,a+fan(i,n,Math.min(1.1,.15*n))+rnd(-.02,.02),rnd(880,960),{nshard:1,el:'bone',life:.62,pierce:o.pierce||0,cast:o.m?c:undefined,dmg:D,on:o.on});};
Object.assign(DO,{
  bshard(k){const more=up('bshard',0)===1,rich=up('bshard',1)===1;boneShards(P.x,P.y,P.face,3+(more?2:0)+extra('bshard'),k.dmg*brightX('bshard'),{pierce:up('bshard',0)===2?3:1,m:rich?3:1.5,on:m=>{if(rich)healP(.002);if(ST.sp.nk_fresh&&!m.dead&&Math.random()<.14)pushGrave(m.x+rnd(-30,30),m.y+rnd(-30,30),Math.min(m.maxhp*.5,MT.husk.hp*hpScale(G.pw)));}});SND.knives();},
  raise(k){const have=minsOf('skel'),max=minMax('skel');if(have.length<max){for(let i=0;i<Math.min(3,max-have.length);i++){const [x,y]=aim(240);addMin('skel',x+rnd(-50,50),y+rnd(-50,50));}SND.summon();return;}
    const [x,y]=aim(620);for(const q of mins)if(q.k==='skel'){q.charge=3;q.to=[x,y];q.think=0;q.hp=Math.min(q.max,q.hp+q.max*.15);}FX.ring(x,y,110,EL[pEl('bone')].rgb);SND.leap();},
  cexp(k){const s=ST.sp,[x,y]=aim(640),n=5+(up('cexp',0)===2?3:0)+(s.nk_chain?3:0)+(s.nkw2?3:0)+(onPath('gwitch')?2:0),r=112*ST.areaX*(up('cexp',0)===1?1.18:1),D=k.dmg*brightX('cexp')*(onPath('gwitch')?1.35:1),l=graves.map(g=>[g,Math.hypot(g.x-x,g.y-y)]).filter(e=>e[1]<240).sort((a,b)=>a[1]-b[1]).slice(0,n).map(e=>e[0]);
    if(!l.length)l.push({x,y,hp:0,none:1});else graves=graves.filter(g=>!l.includes(g));l.forEach((g,i)=>{const go=(f,o)=>{if(P.life<=0)return;blowCorpse(g,D*f*(g.none?.75:1),r,o);if(i<5)SND.corpse(i);};after(.03+i*.06,()=>go(1));if(s.nk_echo)after(.5+i*.06,()=>go(.4,{echo:1}));});if(l.length>3)rumble(.14);},
  golem(k){const g=golems(),[x,y]=aim(560),D=k.dmg*2*minX({k:'golem',charge:0});if(g.length<minMax('golem')){const q=addMin('golem',x,y);q.born=.45;q.x=x;q.y=y;later(.05,()=>golemSlam(q,D*.6));SND.summon();return;}
    g.forEach((q,i)=>{q.hp=Math.min(q.max,q.hp+q.max*.25);const p=i?openNear(x+rnd(-90,90),y+rnd(-90,90),x,y):[x,y];golemTo(q,p[0],p[1],D);});SND.leap();},
  smages(k){const have=minsOf('mage'),max=minMax('mage');if(have.length<max){for(let i=have.length;i<max;i++)addMin('mage',P.x+rnd(-70,70),P.y+rnd(-70,70));SND.summon();return;}
    const [x,y]=aim(620);for(const q of have){q.hp=Math.min(q.max,q.hp+q.max*.2);q.lunge=1;const a=q.face=Math.atan2(y-q.y,x-q.x),D=minDmg(q),n=3+extra('smages');for(let i=0;i<n;i++)after(i*.05,()=>mageBolt(q,a+fan(i,n,.5),D));}},
  pact(k){if(up('pact',0)!==2){if(ST.ci)P.es=Math.max(1,P.es-ST.maxEs*.1);else P.life=Math.max(1,P.life-ST.maxLife*.1);}P.pactT=(up('pact',0)===1?12:8)+(ST.sp.nkg3?5:0);for(const q of mins){q.hp=Math.min(q.max,q.hp+q.max*.4);FX.pact(q.x,q.y);if(up('pact',1)===1){const x=q.x,y=q.y;after(.1,()=>{FX.corpse(x,y,95*ST.areaX);explode(x,y,95*ST.areaX,k.dmg,'bone',140,{quiet:true});});}}FX.pact(P.x,P.y,1);SND.spirits();},
  wither(k){const [x,y]=aim(600);while(withers.length>3)withers.shift();withers.push({x,y,r:165*ST.areaX*(up('wither',0)===1?1.18:1),t:up('wither',0)===2?8:5,age:0,tick:.05,dmg:k.dmg*(up('wither',1)===1?2:1)*(ST.sp.nk_rot?1.6:1)});SND.grip();},
  bspear(k){const L=640*Math.sqrt(ST.areaX),w=30*ST.areaX*(up('bspear',0)===1?1.6:1),c=Math.cos(P.face),s=Math.sin(P.face),x=P.x,y=P.y;let e=0;while(e<L&&isOpen(x+c*e,y+s*e))e+=20;let n=0;for(const m of [...mobs]){if(m.dead)continue;const al=(m.x-x)*c+(m.y-y)*s;if(al<-10||al>e+m.r||Math.abs((m.x-x)*s-(m.y-y)*c)>w+m.r)continue;n++;hit(m,k.dmg,'bone',c*200,s*200);}
    FX.spear(x,y,x+c*e,y+s*e,w);if(up('bspear',0)===2)boneShards(x+c*(e-20),y+s*(e-20),P.face+Math.PI,6,k.dmg*.2,{pierce:1});const b=extra('bspear');if(b)boneShards(x,y,P.face,b*2,k.dmg*.15,{pierce:1});if(n)G.hitstop=Math.max(G.hitstop,.035);SND.heavy(.55);SND.bash(n);rumble(.24);},
});
function necCast(id,k){const s=ST.sp,i=BU().k.indexOf(id);P.ck='cast';P.castD={bspear:.32,golem:.34,raise:.3,cexp:.3}[id]||.24;if(!k.again&&(s.echo&&i===1||s.twin&&i===2))after(.3,()=>{if(P.life>0)redo(id,{...k,again:true});});}
function necKill(m){const x=m.x,y=m.y,s=ST.sp;if(G.foe===m)G.foe=null;pushGrave(x,y,m.maxhp);
  if(mins.filter(q=>q.t).length<(s.nk_call?8:5)&&Math.random()<(s.nk_call?.24:.12))later(.35,()=>{if(P.life>0&&G.mode==='level'&&mins.filter(q=>q.t).length<(ST.sp.nk_call?8:5))addMin('skel',x,y,10);});
  if(auraOn('harvest')){healP(.004*AP('harvest'));spend('',.8*AP('harvest'));for(const q of mins)q.hp=Math.min(q.max,q.hp+q.max*.02*AP('harvest'));}
  if(!m.pyred&&(s.nk_pit&&m.wiT>G.t||onPath('gwitch',1)&&Math.random()<.2)){const g={x,y,hp:0};later(.08,()=>{if(P.life>0){blowCorpse(g,PD('cexp')*.6,100*ST.areaX,{echo:1});SND.corpse(3);}});}}
const necOnHit=m=>{if(!minNow&&!m.dead)G.foe=m;};
const necMore=m=>m.wiT>G.t?witherX():1,necPathMore=m=>onPath('queen',2)?1+.015*Math.min(20,mins.length):1;
const necLess=()=>{if(!mins.length)return 1;const n=mins.length,s=ST.sp;return(auraOn('bonearm')?1-Math.min(.35,.02*n*AP('bonearm')):1)*(s.nka1?1-Math.min(.2,.02*n):1)*(s.nk_friend&&golems().length?.85:1);};
// what the Golem takes for her
function necShare(d){if(!mins.length)return d;const f=(onPath('soul')?.25:0)+(ST.sp.nka3?.2:0);if(!f)return d;const g=golems()[0];if(!g)return d;hurtMin(g,d*f);FX.boneLine(P.x,P.y,g.x,g.y);return d*(1-f);}
const necCd=id=>(id==='golem'&&up('golem',1)===1?.6:1)*(id==='pact'&&ST.sp.nk_debt?.7:1);
function necDash(){const x=P.x,y=P.y;for(const [t,u,v] of [[.3,0,0],[.36,34,18],[.42,-28,26]])after(t,()=>{const r=88*ST.areaX;FX.corpse(x+u,y+v,r);explode(x+u,y+v,r,PD('bshard')*1.1,'bone',130,{quiet:true});});FX.boneBits(x,y,8);SND.step();}
// between levels and in town she remembers what she had
function keepMins(){const c={};for(const q of mins)if(!q.t)c[q.k]=(c[q.k]||0)+1;if(mins.length)G.minMem=c;mins=[];graves=[];withers=new Kept();G.foe=null;}
function stepNec(dt){
  if(!isNec()){if(mins.length||graves.length||withers.length||G.minMem){mins=[];graves=[];withers=new Kept();G.minMem=null;}return;}if(G.mode!=='level')return;P.pactT=Math.max(0,(P.pactT||0)-dt);
  if(G.minMem){for(const k in G.minMem)if(onBar(MINSK[k]))for(let i=0;i<Math.min(minMax(k),G.minMem[k]);i++)addMin(k,P.x+rnd(-80,80),P.y+rnd(-80,80));G.minMem=null;}
  if((P.miT=(P.miT||0)-dt)<=0){P.miT=.5;for(const k in MINSK){const l=minsOf(k),max=onBar(MINSK[k])?minMax(k):0;for(let i=max;i<l.length;i++){l[i].gone=1;FX.boneBits(l[i].x,l[i].y,5);}}}
  const n=mins.length;for(let i=0;i<mins.length;i++)if(!mins[i].gone)stepMin(mins[i],i,n,dt);mins=mins.filter(q=>!q.gone);
  for(const g of graves)g.t-=dt;if(graves.length&&graves[0].t<=0)graves=graves.filter(g=>g.t>0);
  for(const w of withers){w.t-=dt;w.age+=dt;w.tick-=dt;if(w.tick<=0){w.tick=.4;const l=[];query(w.x,w.y,w.r,(m,d)=>l.push([m,d]));for(const [m,d] of l){witherOn(m,.8);if(ST.sp.nk_rot&&m.type!=='boss'&&d>40)moveBy(m,(w.x-m.x)/d*16,(w.y-m.y)/d*16,m.r);hit(m,w.dmg*kindX('dot','bone'),'bone',0,0,{noCrit:true,quietCrit:1});}}}
  withers=withers.filter(w=>w.t>0);}
function necSet(k){
  if(k==='army'){const l=minsOf('skel').slice(0,8);if(!l.length)return;let n=0;for(const q of l){const m=nearest(q.x,q.y,320);if(!m)continue;n++;shoot(q.x,q.y,Math.atan2(m.y-q.y,m.x-q.x),820,{nshard:1,el:'bone',life:.45,pierce:1,dmg:main()*.9});}if(n){P.s4C=2;SND.knives();}}
  else if(k==='grave'){const m=nearest(P.x,P.y,440);if(m){P.s4C=1;blowCorpse({x:m.x,y:m.y,hp:0},PD('cexp')*.7,105*ST.areaX,{echo:1});SND.corpse(2);}}
  else if(k==='binder'){const g=golems()[0];if(g&&!g.leap&&nearest(g.x,g.y,190)){P.s4C=3;golemSlam(g,PD('golem')*1.4*minX(g));}}}
const necBuff=s=>{if(!isNec())return '';const n=mins.filter(q=>q.k==='skel').length,m=minsOf('mage').length,g=golems()[0];return(onBar('raise')||n?s(`${n} skeleton${n===1?'':'s'}`,n>=minMax('skel')):'')+(m?s(`${m} mages`,true):'')+(g?s(`Golem ${Math.ceil(g.hp/g.max*10)*10}%`,g.hp>g.max*.4):'')+(P.pactT>0?s(`Pact ${Math.ceil(P.pactT)}`,true):'')+(onBar('cexp')&&graves.length?s(`${graves.length} corpse${graves.length===1?'':'s'}`,true):'');};
