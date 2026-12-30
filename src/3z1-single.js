// ============================================================ made for one enemy: every class has skills that put everything into a single target. They also break the guard of a Guardian (openUp), which shrugs off very high damage otherwise
Object.assign(SKILLS,{
  focus:   {n:'Focused Beam',   el:'bolt', tags:[],     mana:4, cd:.16,dmg:46,one:1,d:'Hold it on one enemy. The beam grows for 2.5 seconds, up to 3 times as strong, and also burns what stands close to that enemy. Letting go starts it over. It has the element you are strongest in: Fire, Frost or Lightning.'},
  impale:  {n:'Soul Blades',    el:'void', tags:['mel'],mana:7, cd:.45,dmg:96,one:1,d:'Drives a blade into one enemy and leaves it there. The 5th blade tears them all out in one huge hit.'},
  snipe:   {n:'Sniper Shot',    el:'steel',tags:['pro'],mana:9, cd:.3, dmg:840,one:1,wind:.85,d:'One perfect arrow into the first enemy it meets. Always a critical hit, and up to 50% stronger from far away.'},
  breaker: {n:'Bone Breaker',   el:'steel',tags:['mel'],mana:7, cd:.55,dmg:92,one:1,d:'A heavy blow on one enemy, with any weapon. Every blow on the same one hits 15% harder, up to 30 times. Stop for 4 seconds, or turn to another enemy, and it starts over.'},
  brand:   {n:'Sun Brand',      el:'holy', tags:[],     mana:11,cd:.9, dmg:48,one:1,d:'Burns a sign into one enemy. Light pours down on it for 5 seconds. An enemy can carry 3.'},
  sentence:{n:'Death Sentence', el:'bone', tags:[],     mana:16,cd:8,  dmg:420,one:1,d:'All your minions go for one enemy and hit it 60% harder for 6 seconds. Then the scythe falls, stronger for every minion you have.'},
});
for(const k of ['assn','mark','splitter','execute','viper'])SKILLS[k].one=1;
for(const [c,k] of [['storm','focus'],['void','impale'],['hunt','snipe'],['war','breaker'],['sun','brand'],['necro','sentence']]){SKILLS[k].cls=c;CLASSES[c].skills.push(k);}
NEEDS.snipe='bow';
Object.assign(COSTS,{focus:2.2,impale:5,snipe:7,breaker:4.5,brand:7,sentence:11});
Object.assign(ELNOUN,{focus:'Beam',impale:'Soul Blades',snipe:'Sniper Shot',breaker:'Breaker',brand:'Brand',sentence:'Sentence'});
GLSELF.push('brand','sentence','breaker','impale');
Object.assign(MODS,{
  focus:   [[['Second Beam','A 2nd enemy nearby gets half the damage'],['Quick Focus','Full strength after 1.2 seconds']],[['Hungry Beam','It heals you while it hits'],['Hot Core','Damage +35%']]],
  impale:  [[['Four Blades','The 4th blade already tears them out'],['Long Blade','Reaches 50% further']],[['Blood Pact','Tearing them out heals 8% of your Life'],['Cruel Edges','Damage +35%']]],
  snipe:   [[['Straight Through','Goes on through 3 more enemies'],['Exposed','What it hits takes 30% more damage for 3 seconds']],HARD_()],
  breaker: [[['Shock','Every 4th blow stuns'],['Long Arm','Reaches 40% further']],[['Second Wind','Every blow heals you'],['Heavy Hand','Damage +35%']]],
  brand:   [[['Long Brand','Lasts 5 → 8 seconds'],['Fourth Sign','An enemy can carry 4']],[['Warm Light','Heals you while it burns'],STRONGL]],
  sentence:[[['Long Sentence','6 → 9 seconds'],['Two at Once','It falls on a 2nd enemy too']],[['Harvest','Ready at once if the enemy dies'],['Heavy Scythe','The scythe hits 60% harder']]],
});
for(const [k,s] of [['focus',['Clear Aim','Better critical hits',null,{cmul:25}]],['impale',['Fast Hands','Faster skills',null,{cast:12}]],['snipe',['Clear Aim','Better critical hits',null,{cmul:25}]],['breaker',['Fast Hands','Faster skills',null,{cast:12}]],['brand',['Quick Prayer','Faster skills',null,{cast:12}]],['sentence',['Strong Bond','Stronger minions',null,{cln:20}]]]){POW3[k]=[MOREP,s];MODS[k].push(POW3[k].map(o=>[o[0],statLine(o)]));}
// ---- a Guardian that is hit by one of these cannot shrug off your damage for 3 seconds
const OPENT=3,opened=m=>m.openT>G.t;
function openUp(m){if(m.type!=='boss'||!G.bossAwake||bossSafe(m))return;if(!opened(m)){FX.ring(m.x,m.y,m.r*2.4,0xffe08a);SND.shatter();}m.openT=G.t+OPENT;}
let brands=new Kept(),dooms=new Kept();
const doomOf=q=>{for(const d of dooms)if(!d.m.dead&&Math.hypot(d.m.x-q.x,d.m.y-q.y)<900)return d.m;return null;},doomX=m=>dooms.some(d=>d.m===m)?1.6:1;
// the enemy you point at, or else the nearest one you can see
const oneAt=(max,near=150)=>{let b=null,bd=1e9;const [x,y]=[pend.ax,pend.ay];query(P.x,P.y,max,m=>{if(m.dummy&&G.mode!=='town'||!los(P.x,P.y,m.x,m.y))return;const a=Math.hypot(m.x-x,m.y-y)-m.r,d=a<near?a-(m.type==='boss'||m.rar==='rare'?40:0):400+Math.hypot(m.x-P.x,m.y-P.y);if(d<bd){bd=d;b=m;}});return b;};
const oneFront=R=>{let b=null,bd=1e9;query(P.x,P.y,R,(m,d)=>{const a=Math.abs(Math.atan2(Math.sin(Math.atan2(m.y-P.y,m.x-P.x)-P.face),Math.cos(Math.atan2(m.y-P.y,m.x-P.x)-P.face)));if(a>1.25&&d>m.r+24)return;const v=d-m.r+a*40-(m.type==='boss'||m.rar==='rare'?30:0);if(v<bd){bd=v;b=m;}});return b;};
const dirTo=m=>{const d=Math.hypot(m.x-P.x,m.y-P.y)||1;return[(m.x-P.x)/d,(m.y-P.y)/d];};
const BRKMAX=30,BRKX=.15,BRKT=4; // Bone Breaker: how many blows count, what each adds, and how long you may pause
const FOCR=100; // how far around its enemy the beam burns
Object.assign(DO,{
  focus(k){const m=oneAt(560);const F=P.fc||(P.fc={h:0,at:-9});const gap=G.t-F.at,fresh=gap>.45||F.m!==m;
    // a very fast caster is quicker than the pictures on the screen. What falls between two of them is added to the next hit
    const late=fresh?1:clamp(gap/skCd('focus'),1,4);if(fresh)F.h=0;F.at=G.t;F.m=m;
    if(!m){let L=0;const c=Math.cos(P.face),s=Math.sin(P.face);while(L<420&&isOpen(P.x+c*(L+16),P.y+s*(L+16)))L+=16;FX.focus(P.x,P.y,P.x+c*L,P.y+s*L,.2);SND.beamHit();return;}
    P.face=Math.atan2(m.y-P.y,m.x-P.x);F.h=Math.min(1,F.h+(fresh?.02:gap)/(up('focus',0)===2?1.2:2.5));const D=k.dmg*(1+2*F.h)*brightX('focus')*late,[c,s]=dirTo(m);openUp(m);hit(m,D,'bolt',c*20,s*20);FX.focus(P.x,P.y,m.x,m.y,.35+.65*F.h);query(m.x,m.y,FOCR*Math.sqrt(ST.areaX),q=>{if(q!==m&&!q.dead)hit(q,D*.25,'bolt',0,0,{quietCrit:1});});if(up('focus',1)===1)healP(.004);
    const n=(up('focus',0)===1?1:0)+extra('focus');if(n){const S=new Set([m]);for(let i=0;i<n;i++){const q=nearest(m.x,m.y,240,S);if(!q)break;S.add(q);FX.focus(m.x,m.y,q.x,q.y,.25);hit(q,D*.5,'bolt');}}SND.beamHit();if(F.h>=1&&Math.random()<.2)SND.zap();},
  impale(k){const m=oneFront(120*(up('impale',0)===2?1.5:1)*Math.sqrt(ST.areaX));P.swing=(P.swing||0)+1;if(!m){FX.swing(P.x,P.y,P.face,100,.5,P.swing%2?1:-1);SND.shade(0);return;}
    const [c,s]=dirTo(m),D=k.dmg*brightX('impale'),need=up('impale',0)===1?4:5;openUp(m);hit(m,D,'void',c*60,s*60);FX.spikes(m.x,m.y,30);healP(.008);if(m.dead)return;if(!(m.impT>G.t))m.impN=0;m.impN=(m.impN||0)+1;m.impT=G.t+6;(m.impA=m.impN>1&&m.impA||[]).push(P.face+Math.PI+rnd(-.9,.9));SND.shade(1);
    if(m.impN>=need){const n=m.impN;m.impN=0;m.impA=null;withGC(GC,()=>after(.12,()=>{if(m.dead)return;hit(m,D*n*1.35,'void',0,0);for(let i=0;i<6;i++)FX.spikes(m.x+Math.cos(i*TAU/6)*m.r,m.y+Math.sin(i*TAU/6)*m.r,46);FX.cutX(m.x,m.y,130,1);FX.blast(m.x,m.y,110,'void',true);SND.katana();SND.heavy(.8);rumble(.28);G.hitstop=Math.max(G.hitstop,.05);if(up('impale',1)===1)healP(.08);}));}},
  snipe(k){const n=1+extra('snipe'),cast={n:0,m:2};for(let i=0;i<n;i++){const D=k.dmg*(i?.25:1),x0=P.x,y0=P.y;shoot(P.x,P.y,P.face+fan(i,n,.12*n),1900,{arrow:1,big2:1,sn:1,life:.5,cast,pierce:up('snipe',0)===1?3:0,dmg:0,el:'steel',on:(m,p)=>{if(m.dead)return;openUp(m);const d=Math.hypot(m.x-x0,m.y-y0);if(up('snipe',0)===2)m.weak=Math.max(m.weak||0,G.t+3);hit(m,D*(1+.5*clamp((d-120)/420,0,1)),'steel',p.vx*.2,p.vy*.2,{sure:1,front:1});FX.cutX(m.x,m.y,80,1);SND.arrowHit();SND.heavy(.45);G.hitstop=Math.max(G.hitstop,.04);}});}
    FX.muzzle(EL.steel.rgb);SND.bow(1);rumble(.16);},
  breaker(k){const m=oneFront(125*(up('breaker',0)===2?1.4:1)*Math.sqrt(ST.areaX));P.swing=(P.swing||0)+1;if(!m){FX.swing(P.x,P.y,P.face,110,.6,P.swing%2?1:-1,true);SND.greatSwing(0);return;}
    if(!(m.brkT>G.t))m.brkN=0;const n=m.brkN||0,q=n*8/BRKMAX,top=n===BRKMAX-1,[c,s]=dirTo(m);openUp(m);hit(m,k.dmg*(1+BRKX*n)*brightX('breaker'),'steel',c*160,s*160);m.brkN=Math.min(BRKMAX,n+1);m.brkT=G.t+BRKT;P.brkC=(P.brkC||0)+1;if(up('breaker',0)===1&&P.brkC%4===0)stun(m,1.2);if(up('breaker',1)===1)healP(.02);rageUp(4);
    FX.swing(P.x,P.y,P.face,110,.7,P.swing%2?1:-1,true);FX.breakGround(m.x,m.y,46+9*q,top||n>=BRKMAX&&P.brkC%4===0?1:0);SND.greatSwing(1);if(q>=4)SND.heavy(.2+.05*q);rumble(top?.3:.08+.01*q);if(top){FX.ring(m.x,m.y,120,0xffa040);SND.shatter();}},
  brand(k){const m=oneAt(600);if(!m)return false;const l=brands.filter(q=>q.m===m),t=up('brand',0)===1?8:5;if(l.length>=(up('brand',0)===2?4:3))l.sort((a,b)=>a.t-b.t)[0].t=0;brands.push({m,t,t0:t,tick:.05,dmg:k.dmg*brightX('brand')});FX.pillar(m.x,m.y,60);SND.descend();},
  sentence(k){const n=up('sentence',0)===2?2:1,[x,y]=aim(640),l=pickMarks(x,y,n);if(!l.length)return false;const t=up('sentence',0)===1?9:6;for(const m of l){dooms.push({m,t,dmg:k.dmg*(up('sentence',1)===2?1.6:1)});m.awake=true;if(m.pack)m.pack.awake=true;openUp(m);FX.ring(m.x,m.y,90,EL.bone.rgb);}for(const q of mins){q.think=0;q.charge=Math.max(q.charge,.6);q.to=[l[0].x,l[0].y];}SND.shade(1);SND.spirits();},
});
function stepSingle(dt){
  for(const q of brands){q.t-=dt;if(q.m.dead||!mobs.includes(q.m)){q.t=0;continue;}q.tick-=dt;if(q.tick<=0){q.tick=.3/ST.castX;openUp(q.m);hit(q.m,q.dmg,'holy',0,0,{quietCrit:1});if(up('brand',1)===1)healP(.004);SND.beamHit();}}
  if(brands.length)brands=brands.filter(q=>q.t>0);
  for(const d of dooms){const m=d.m;d.t-=dt;if(!mobs.includes(m)||m.dead){if(m.dead&&!d.end&&up('sentence',1)===1)quicken('sentence',99);d.t=-9;continue;}if(d.t<1.2)openUp(m);
    if(d.t<=0){d.end=1;d.t=-9;const D=d.dmg*(1+.2*Math.min(15,mins.length));hit(m,D,'bone',0,0,{sure:1});FX.corpse(m.x,m.y,120);FX.cutX(m.x,m.y,140,1);FX.blast(m.x,m.y,120,'bone',true);SND.katana();SND.heavy();rumble(.35);G.hitstop=Math.max(G.hitstop,.05);if(m.dead&&up('sentence',1)===1)quicken('sentence',99);}}
  if(dooms.length)dooms=dooms.filter(d=>d.t>-5);
}
// ---- how it looks: blades that stick out of the enemy, light from above, a scythe that hangs over the condemned
function drawSingle(t,put,ground){
  for(const m of mobs){if(m.dead||!m.impN||!m.impA||!(m.impT>G.t))continue;const s=Math.max(.8,(m.r||16)/22);for(const a of m.impA){const x=m.x*U,z=m.y*U,c=Math.cos(a),q=Math.sin(a);put({bA:[x+c*.2*s,1*s,z+q*.2*s],bB:[x+c*2.1*s,2.2*s,z+q*2.1*s],bC:[1.1,.45,1.9,1.3],bW:[.3,2]});put({bA:[x+c*1.7*s,1.5*s,z+q*1.7*s],bB:[x+c*1.7*s,2.5*s,z+q*1.7*s],bC:[1.6,1.1,2,1],bW:[.16,1]});}}
  for(const m of mobs){if(m.dead||!m.brkN||!(m.brkT>G.t))continue;const n=Math.ceil(m.brkN*8/BRKMAX),R=(m.r||16)*1.8+10;for(let i=0;i<n;i++){const a=i/8*TAU-Math.PI/2;ground(m.x+Math.cos(a)*R,m.y+Math.sin(a)*R,7,7,0,0,m.brkN>=BRKMAX?[2,.7,.2]:[1.5,1,.5],1.1);}}
  brands.forEach((q,i)=>{const m=q.m,c=tint('holy'),k=Math.min(1,q.t*2)*(.75+.25*Math.sin(t*14+i)),a=t*.9+i*2.1,o=(m.r||16)*.35,x=(m.x+Math.cos(a)*o)*U,z=(m.y+Math.sin(a)*o)*U;put({bA:[x,.1,z],bB:[x+.4,11,z-.6],bC:[c[0]*.8,c[1]*.8,c[2]*.8,.8*k],bW:[.75,1]});put({bA:[x,.1,z],bB:[x+.4,11,z-.6],bC:[1.9,1.7,1.2,1.1*k],bW:[.2,1]});ground(m.x,m.y,(m.r||16)*1.9,(m.r||16)*1.9,7,0,c,.7*k);});
  for(const d of dooms){const m=d.m,c=tint('bone'),s=Math.max(1,(m.r||16)/24),x=m.x*U,z=m.y*U,f=d.t<.35?1-d.t/.35:0,y=(5.2-3.6*f)*s,L=(a,b,W,k=1)=>put({bA:a,bB:b,bC:[c[0]*k,c[1]*k,c[2]*k,1.2],bW:[W,1]});ground(m.x,m.y,(m.r||16)*2.4,(m.r||16)*2.4,7,0,c,1);L([x+1.1*s,y-1.2*s,z],[x-.2*s,y+1.6*s,z],.16);for(let i=0;i<5;i++){const p=j=>{const a=1.9+j*.36;return[x-.2*s+Math.cos(a)*1.9*s+.6*s,y+1.6*s+Math.sin(a)*1.9*s-1.8*s,z];};L(p(i),p(i+1),(.46-.075*i)*s,1.6);}}
}
