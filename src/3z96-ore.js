// ============================================================ ore: veins in the walls of every map. You walk up and mine them yourself. Later your miners finish what you start, then start by themselves, and in the end nothing is left behind
ENC.vein={n:'Ore',c:'#c3ccd4',lv:4}; // it comes after ENCK was made, so it is on every map and never one of the three encounters
const VEINR=88,oreTop=()=>mapNo(topL()),veinsOf=()=>events.filter(e=>e.type==='vein'&&e.state==='idle'&&!e.deep);
const oreShare=(k,L=oreTop())=>{const l=OREK.filter(q=>ORE[q].odds&&ORE[q].lv<=L);return l.includes(k)?ORE[k].odds/l.reduce((s,q)=>s+ORE[q].odds,0):0;};
const starPer=()=>1+(digLv('pick')>=4?1:0),veinOre=(k,L=oreTop())=>k==='star'?starPer():ORE[k].per*PICKX[digLv('pick')]*(1+Math.min(1,L/90)); // pieces in one vein
const starOdds=(L=oreTop())=>L<ORE.star.lv?0:STARODDS[digLv('nose')]*(1+.8*clamp((L-ORE.star.lv)/20,0,1)); // only the hard maps have it
// ---- where they are: against a wall the camera can see, spread out, never in the hall of the boss
function placeVeins(){const L=mapNo(G.level);if(L<ORE.iron.lv||G.info.apex)return;const F=World.flow,C=World.cells,at=[];
  for(let i=GN+1;i<GN*GN-GN-1;i++){if(C[i]!==1||F[i]<9||F[i]>=65535)continue;const up=C[i-GN]===0,lf=C[i-1]===0;if(up===lf)continue;if(up?C[i-1]!==1||C[i+1]!==1:C[i-GN]!==1||C[i+GN]!==1)continue; // a straight piece of wall
    const x=(i%GN+.5)*CELL,y=(Math.floor(i/GN)+.5)*CELL;if(Math.hypot(x-World.boss.x,y-World.boss.y)<World.boss.r+60||World.fires.some(f=>Math.hypot(f.x-x,f.y-y)<80))continue;at.push([x-(lf?17:0),y-(up?17:0),up?0:1]);}
  at.sort(()=>Math.random()-.5);const spots=[],n=VEINS[digLv('nose')]+(Math.random()<starOdds(L)?1:0),star=n>VEINS[digLv('nose')];
  for(const far of [620,400,220]){for(const s of at){if(spots.length>=n)break;if(spots.every(q=>Math.hypot(q[0]-s[0],q[1]-s[1])>far)&&events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>130))spots.push(s);}if(spots.length>=n)break;}
  spots.forEach((s,i)=>{const k=star&&i===0?'star':wpick(OREK.filter(q=>ORE[q].odds&&ORE[q].lv<=L).map(q=>[q,ORE[q].odds]));
    events.push({type:'vein',ore:k,c:ORE[k].c,x:s[0],y:s[1],side:s[2],state:'idle',t:0,r:0,kills:0,wave:0,mobs:[],n:0,left:k==='star'?starPer():Math.max(1,Math.round(veinOre(k,L)*rnd(.8,1.2))),rot:rnd(-.25,.25),s:k==='star'?1.25:rnd(.95,1.15)});});}
// ---- one blow. A vein gives its ore bit by bit, so half a vein is not lost
// Starmetal is guarded: the first blow wakes what sleeps around it
function oreWake(e,a,b,c){if(e.woke===(e.deep||0))return;e.woke=e.deep||0;const n=5+Math.round(mapNo(G.level)/14)+2*(e.deep||0);SND.descend();G.trauma=Math.max(G.trauma,.4);UI.banner(a,b,c,2.2);const T=Object.entries(G.info.realm.mix).filter(q=>!['gnasher','wisp'].includes(q[0]));
  for(let i=0;i<n;i++){const a=i/n*TAU,q=openNear(e.x+Math.cos(a)*170,e.y+Math.sin(a)*170,P.x,P.y);after(.1+i*.07,()=>{const m=spawnMob(wpick(T),q[0],q[1],i===0?'rare':i<3?'magic':'normal',{awake:true});if(m)m.extra=true;FX.ring(q[0],q[1],50,0xb060ff);});}}
function veinHit(e,far){if(e.state!=='idle')return;if(e.ore==='star'&&!e.n&&!far&&!G.cleared)oreWake(e,'The Starmetal is guarded','Kill them first, or mine through it','#d592ff');const all=SWINGS[digLv('pick')];e.n++;e.shake=.2;const n=e.n>=all?e.left:Math.min(e.left,Math.max(1,Math.round(e.left/(all-e.n+1))));e.left-=n;prog.exp.ore[e.ore]+=n;e.got=(e.got||0)+n;
  if(!far){SND.mine(e.ore==='star');FX.smash(e.x,e.y,parseInt(ORE[e.ore].c.slice(1),16),e.left<=0&&e.ore==='star');texts.push({x:e.x+rnd(-10,10),y:e.y+rnd(-6,6),h:2,v:n,t:0,age:0,s:'+'+n,c:ORE[e.ore].c});}
  if(e.left>0)return;e.state=e.ore!=='star'&&(e.deep||0)<DEEPMAX?'deep':'done';e.auto=0;e.emptyAt=G.t;if(G.mine&&G.mine.e===e)G.mine=null;pushFeed(`<span style="color:${ORE[e.ore].c}">${num(e.got)} ${ORE[e.ore].n}</span>`);if(e.ore==='star'){SND.drop('shardTop');UI.banner('Starmetal','Put it on the ship. It draws wonders','#d592ff',2.6);}save();}
// ---- an empty vein can be dug deeper, three times. Better ore each time, and each time more likely that something wakes up. Only you can do that, never the miners
const DEEPMAX=3,DEEPX=[1.3,1.8,2.6],DEEPWAKE=[30,55,80];
function digDeeper(e){const i=e.deep||0,L=mapNo(G.level),up={iron:'silver',silver:'glass',glass:'glass'}[e.ore];e.deep=i+1;e.n=0;e.got=0;e.state='idle';e.auto=0;
  if(i===2&&L>=ORE.star.lv&&Math.random()<.12){e.ore='star';e.left=starPer();}else{if(L>=ORE[up].lv&&Math.random()<.6)e.ore=up;e.left=Math.max(1,Math.round(veinOre(e.ore,L)*DEEPX[i]*rnd(.85,1.15)));}e.c=ORE[e.ore].c;
  SND.boom(.6);if(Math.random()*100<DEEPWAKE[i])oreWake(e,'Something heard you','It was sleeping behind the rock','#ff9a70');}
// ---- you: press the key beside a vein, or click it. Any other move stops you
// deep: you asked for the deeper dig. A vein that ran empty while you walked to it, or a moment ago, does not count
function mineStart(e,deep=e&&e.state==='deep'){if(!e||e.state==='done'||P.life<=0||G.blood||G.mine&&G.mine.e===e)return;P.goal=null;if(e.state==='deep'){if(!deep||G.t-(e.emptyAt||-9)<.6)return;digDeeper(e);}else if(digLv('crew')>=1&&!e.deep)e.auto=1;G.mine={e,t:.12};}
const MINEGAP=.44;
function stepOre(dt){G.nearVein=null;if(G.blood){G.mine=null;return;}let b=null,bd=VEINR;const C=digLv('crew'),see=[0,0,190,330,330,330][C],gap=C>=3?.28:.55;
  for(const e of events){if(e.type!=='vein'||e.state==='done')continue;const d=Math.hypot(P.x-e.x,P.y-e.y);if(e.shake>0)e.shake-=dt;
    if(!e.said&&d<330&&!prog.seen.vein&&World.seen[ci(e.x,e.y)]){e.said=1;prog.seen.vein=1;toast(touchOn?'<b>Ore in the wall.</b> Walk up to it and tap Mine. Hessa in town wants it':`<b>Ore in the wall.</b> Walk up to it and press ${kb('use')}. Hessa in town wants it`,9000);}
    if(see&&d<see&&e.ore!=='star'&&!e.auto&&!e.deep&&e.state==='idle'){e.auto=1;e.at=gap;}
    if(e.auto&&e.state==='idle'&&!(G.mine&&G.mine.e===e)&&(e.at=(e.at||gap)-dt)<=0){e.at=gap;veinHit(e,d>620);continue;}
    if(d<bd&&!e.auto){bd=d;b=e;}}
  G.nearVein=b;const M=G.mine;if(!M)return;const e=M.e,d=Math.hypot(P.x-e.x,P.y-e.y);
  if(e.state!=='idle'||!events.includes(e)||P.life<=0||d>VEINR+30||pend.mx||pend.my||pend.dash||pend.l||pend.r||pend.e||pend.f||P.wind){G.mine=null;return;}
  G.nearVein=e;P.face=Math.atan2(e.y-P.y,e.x-P.x);if((M.t-=dt)<=0){M.t=MINEGAP;P.castT=P.castD=.3;P.ck='att';P.swing=(P.swing||0)+1;veinHit(e);}}
{const f=updateEvents;updateEvents=dt=>{f(dt);stepOre(dt);};}
{const f=clearLists;clearLists=()=>{G.mine=G.nearVein=null;f();};}
XEV.vein=()=>{};
// when a map is cleared the miners fetch what you left
{const f=areaDone;areaDone=(b,t)=>{f(b,t);if(digLv('crew')<4)return;const l=veinsOf();for(const e of l)while(e.state==='idle')veinHit(e,true);if(l.length)after(.6,()=>SND.mine());};}
// ---- a click on a vein, when nothing is after you
function veinAt(x,y){if(G.mode!=='level'||G.blood||G.bossAwake||anyOpen())return null;for(const e of events)if(e.type==='vein'&&e.state!=='done'&&!e.auto){const [a,b]=project(e.x,e.y,.8);if(Math.abs(a-x)<42&&Math.abs(b-y)<46)return mobs.some(m=>!m.dead&&m.awake&&Math.hypot(m.x-P.x,m.y-P.y)<700)?null:e;}return null;}
const veinGo=e=>{if(Math.hypot(P.x-e.x,P.y-e.y)<VEINR)mineStart(e);else P.goal={x:e.x,y:e.y,vein:e,deep:e.state==='deep'};};
