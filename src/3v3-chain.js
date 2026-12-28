// ============================================================ the Chain Master in a fight
COSTS.clash=1.8;COSTS.hookc=7;COSTS.shackle=11;COSTS.cstorm=13;COSTS.cball=9;
Object.assign(ELNOUN,{clash:'Chain Lash',hookc:'Hook',shackle:'Shackles',cstorm:'Storm',cball:'Ball'});GLSELF.push('cstorm','shackle','cball');
POW3.cball=[MOREP,['Heavy Links','More damage and size',null,{pdmg:20,area:10}]];MODS.cball.push(POW3.cball.map(o=>[o[0],statLine(o)]));
let whips=[],gangs=[]; // whips: chains you can see in the air. gangs: enemies that are shackled together
const chainL=()=>Math.sqrt(ST.areaX)*(onPath('chainm',1)?1.2:1)*(ST.sp.longch?1.2:1);
const addWhip=o=>{if(whips.length<26)whips.push({t:0,dur:.24,...o});};
// ---- the Chain Master path: what you hit stays on your chain
const chained=()=>P&&P.chn||[];
function chainOn(m){if(m.dead||m.dummy||!onPath('chainm'))return;const l=P.chn||(P.chn=[]),q=l.find(c=>c.m===m);if(q){q.t=4;return;}if(l.length>=5){const w=l.reduce((a,b)=>a.t<b.t?a:b);if(m.type!=='boss'&&w.t>2.6)return;l.splice(l.indexOf(w),1);}l.push({m,t:4,a:rnd(0,TAU)});}
const chainN=()=>{const l=chained();return l.some(c=>c.m.rar==='boss'||c.m.rar==='rare'||c.m.elite)?5:l.length;}; // one strong enemy pulls as hard as five weak ones
const chainMore=()=>1+.08*chainN(),chainLess=()=>1-.03*chainN()-(ST.sp.thlinks&&P.cst?.2:0);
const cHit=(m,D,kx,ky,o)=>{hit(m,D,'steel',kx,ky,o);chainOn(m);};
// ---- shackles: a hit on one is felt by the rest
let gangBusy=false;
function gangHit(m,d){if(gangBusy||!gangs.length||m.gangT>G.t)return;for(const g of gangs){if(!g.l.includes(m))continue;m.gangT=G.t+.2;gangBusy=true;try{for(const q of g.l)if(q!==m&&!q.dead&&!(q.gangS>G.t)){q.gangS=G.t+.2;rawDmg(q,d*g.f,pEl('steel'));}}finally{gangBusy=false;}g.lit=.18;return;}}
function chainKill(m){
  if(onPath('chainm',2)&&chained().some(c=>c.m===m)&&!(P.cwT>G.t)){P.cwT=G.t+.15;const x=m.x,y=m.y;after(.05,()=>{const S=new Set([m]);for(let i=0;i<3;i++){const q=nearest(x,y,260,S);if(!q)break;S.add(q);addWhip({k:'line',x,y,x2:q.x,y2:q.y});hit(q,main()*.8,'steel',0,0,{noCrit:true});}if(S.size>1)SND.chain(.5);});}
  if(ST.sp.pbreak&&!gangBusy)for(const g of gangs)if(g.l.includes(m)){gangBusy=true;const D=m.maxhp*.2;after(.04,()=>{for(const q of g.l)if(!q.dead)rawDmg(q,D,'steel');});gangBusy=false;g.lit=.2;break;}
  if(ST.sp.rollt)quicken('cstorm',.4);}
// leaders and Guardians are too heavy: the chain pulls you to them instead
function reelTo(m){const d0=Math.hypot(m.x-P.x,m.y-P.y),n=Math.min(12,Math.ceil((d0-m.r-55)/28));for(let i=0;i<n;i++)after(i*.016,()=>{if(P.life<=0||P.leap||m.dead)return;const d=Math.hypot(m.x-P.x,m.y-P.y)||1;if(d<m.r+55)return;moveBy(P,(m.x-P.x)/d*28,(m.y-P.y)/d*28,P.r);});}
function lash(side,half,R,D,k){const a=P.face;reach(R,half,(m,d)=>{const far=d>R*.5,bl=up('clash',1)===1;cHit(m,D*(far?1.5:1),(m.x-P.x)/d*40-(m.y-P.y)/d*70*side,(m.y-P.y)/d*40+(m.x-P.x)/d*70*side);if(bl&&m.bldT>0&&!(m.cbT>G.t)){m.cbT=G.t+1.5;m.bldD*=1.6;}k.n++;});smash(P.x+Math.cos(a)*R*.7,P.y+Math.sin(a)*R*.7,60);addWhip({k:'arc',a,half:Math.min(half,3.1),side,R,dur:half>2?.34:.24});}
Object.assign(DO,{
  clash(k){const R=205*chainL()*(up('clash',0)===1?1.25:1),D=k.dmg*brightX('clash'),c={n:0};P.swing=(P.swing||0)+1;const s=P.swing%2?1:-1;if(up('clash',0)===2&&P.swing%3===0){lash(1,9,R,D,c);lash(-1,9,R*.8,D*.6,c);}else lash(s,1.05,R,D,c);
    if(ST.sp.dwarden)after(.13,()=>{if(P.life>0)lash(-s,1.05,R,D*.7,{n:0});});const b=extra('clash');for(let i=0;i<b;i++)throwAxe(P.face+fan(i+(b===1?.5:0),b+(b===1?1:0),.3*b),900,{life:.34,pierce:3,dmg:D*.4,big3:.6});
    if(c.n){rageUp(1.4*Math.min(6,c.n));healP(.003*Math.min(6,c.n));}SND.chain(c.n?1:.6,c.n);},
  hookc(k){const L=430*chainL()*(up('hookc',0)===2?1.4:1),n=(up('hookc',0)===1?3:1)+2*SPN('fisher')+Math.min(4,extra('hookc')),D=k.dmg*brightX('hookc')*(up('hookc',0)===1?.6:1),got=new Set();let big=null;
    for(let i=0;i<n;i++){const a=P.face+fan(i,n,Math.min(1.5,.26*n)),c=Math.cos(a),s=Math.sin(a);let far=0;while(far<L&&isOpen(P.x+c*(far+16),P.y+s*(far+16)))far+=16;addWhip({k:'line',x:P.x,y:P.y,x2:P.x+c*far,y2:P.y+s*far,hook:1,back:1,dur:.34});
      for(const m of mobs){if(m.dead||got.has(m))continue;const dx=m.x-P.x,dy=m.y-P.y,al=dx*c+dy*s;if(al<0||al>far+m.r+20||Math.abs(dx*s-dy*c)>34+m.r)continue;got.add(m);}}
    for(const m of got){const d=Math.hypot(m.x-P.x,m.y-P.y)||1,heavy=m.type==='boss'||m.rar==='rare';m.awake=true;if(m.pack)m.pack.awake=true;cHit(m,D,0,0);if(m.dead)continue;if(ST.sp.undertow)m.utT=G.t+3;if(heavy){if(!big||m.type==='boss')big=m;continue;}const v=Math.max(0,d-62)*6;m.vx=(P.x-m.x)/d*v;m.vy=(P.y-m.y)/d*v;if(up('hookc',1)===1)after(.22,()=>stun(m,1));}
    if(big&&Math.hypot(big.x-P.x,big.y-P.y)>150&&![...got].some(m=>m!==big&&!m.dead))reelTo(big);if(got.size){rageUp(1.5*Math.min(8,got.size));rumble(.08);}SND.chain(.9,got.size);},
  shackle(k){const [x,y]=aim(560),R=230*Math.sqrt(ST.areaX),n=(up('shackle',0)===1?12:8)+4*SPN('jailer'),l=[];query(x,y,R,m=>{if(!m.dummy)l.push(m);});l.sort((a,b)=>(b.type==='boss')-(a.type==='boss')||b.maxhp-a.maxhp);l.length=Math.min(l.length,n);if(!l.length){FX.ring(x,y,R,wElRgb());SND.chain(.6);return;}
    for(const m of l){m.awake=true;if(m.pack)m.pack.awake=true;cHit(m,k.dmg,0,0);}if(gangs.length>2)gangs.shift();const t=(up('shackle',0)===2?10:6)+3*SPN('jailer');gangs.push({l,t,t0:t,f:up('shackle',1)===1?.55:.35,slow:up('shackle',1)===2,lit:.3,x,y});FX.ring(x,y,R,wElRgb());SND.chain(1,l.length);SND.quake2(.4);},
  cstorm(k){const t=(up('cstorm',0)===1?6:4)+2*SPN('ironw');P.cst={gc:GC,t,t0:t,tick:0,a:0,dmg:k.dmg*brightX('cstorm'),R:180*chainL()*(up('cstorm',0)===2?1.18:1),drag:up('cstorm',1)===1};SND.roar();rumble(.1);},
  cball(k){const [x,y]=aim(330*chainL()),r=112*(up('cball',0)===2?1.18:1);query(x,y,r*ST.areaX,m=>{openUp(m);chainOn(m);});slamAt(x,y,r,k.dmg,{big:1,kb:180});P.ball={gc:GC,x,y,t:up('cball',0)===1?8:4,tick:.3,dmg:k.dmg*.13,r:46*(up('cball',0)===2?1.18:1)*Math.sqrt(ST.areaX),a:0};rageUp(6);SND.chain(1,4);SND.heavy(.7);rumble(.24);G.hitstop=Math.max(G.hitstop,.035);},
});
const chainCastKind={clash:0,hookc:'att',shackle:'both',cstorm:'both',cball:'both'};
function stepChain(dt){if(!P)return;
  for(const w of whips)w.t+=dt;if(whips.length)whips=whips.filter(w=>w.t<w.dur);
  const L=P.chn;if(L&&L.length){const hold=onPath('chainm',1);for(const c of L){c.t-=dt;const m=c.m;if(m.dead||!mobs.includes(m)){c.t=0;continue;}const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;if(d>520)c.t=0;else if(hold&&d>250&&m.type!=='boss'){m.vx+=dx/d*620*dt;m.vy+=dy/d*620*dt;}}P.chn=L.filter(c=>c.t>0);}
  if(gangs.length){for(const g of gangs){g.t-=dt;g.lit-=dt;g.l=g.l.filter(m=>!m.dead&&mobs.includes(m));if(g.l.length<1||g.l.length<2&&g.t<g.t0-.6){g.t=0;continue;}let x=0,y=0;for(const m of g.l){x+=m.x;y+=m.y;}g.x=x/g.l.length;g.y=y/g.l.length;for(const m of g.l){if(g.slow)m.chill=Math.max(m.chill,.2);if(m.type==='boss')continue;const dx=g.x-m.x,dy=g.y-m.y,d=Math.hypot(dx,dy)||1;if(d>95){m.vx+=dx/d*560*dt;m.vy+=dy/d*560*dt;}}}gangs=gangs.filter(g=>g.t>0);}
  const c=P.cst;if(c){c.t-=dt;c.tick-=dt;c.a+=dt*8.5;const R=c.R*Math.min(1,(c.t0-c.t)*3+.35);c.r=R;if(c.tick<=0){c.tick=.24/Math.min(3,ST.atkX);withGC(c.gc,()=>{let n=0;query(P.x,P.y,R,(m,d)=>{n++;const u=(d||1);cHit(m,c.dmg,-(m.y-P.y)/u*60-(c.drag&&d>90?(m.x-P.x)/u*150:0),(m.x-P.x)/u*60-(c.drag&&d>90?(m.y-P.y)/u*150:0),{proc:1});});if(n)rageUp(.6*Math.min(6,n));SND.whirl(n);});smash(P.x,P.y,R*.8);if(Math.random()<.4)SND.chain(.35);}
    if(c.t<=0){P.cst=null;const s=1.2+c.a;withGC(c.gc,()=>{for(const o of [0,Math.PI]){const x=P.x+Math.cos(s+o)*R*.6,y=P.y+Math.sin(s+o)*R*.6;if(isOpen(x,y))slamAt(x,y,125,c.dmg*3.2,{big:1});}});}}
  const b=P.ball;if(b){b.t-=dt;b.tick-=dt;const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;if(d>120){const v=Math.min(d-120,520*dt);b.x+=dx/d*v;b.y+=dy/d*v;b.a+=v*.03;b.mv=1;}else b.mv=0;if(d>700)b.t=0;if(b.tick<=0){b.tick=.22;withGC(b.gc,()=>query(b.x,b.y,b.r,m=>cHit(m,b.dmg*(b.mv?1:.5),dx/d*30,dy/d*30,{proc:1})));}if(b.t<=0)P.ball=null;}
  if(!isWar()&&(P.cst||P.ball||gangs.length)){P.cst=P.ball=null;gangs=[];}}
function chainSet(){const S=new Set();for(let i=0;i<2;i++){const m=nearest(P.x,P.y,320*chainL(),S);if(!m)break;S.add(m);addWhip({k:'line',x:P.x,y:P.y,x2:m.x,y2:m.y});cHit(m,main()*1.7,0,0,{proc:1});}if(S.size){P.s4C=1;SND.chain(.6,1);}}
