// ============================================================ the town, and moving between places
// Lanternrest is one round square around the great lantern. Places are given the way you see them: across the screen, then down, in cells from the middle
const seen2=(u,v)=>[(u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2],DOWN=Math.PI/4,look=(u,v)=>{const [x,y]=seen2(u,v);return Math.atan2(y,x);},toMid=(u,v)=>look(-u,-v);
const NPCS=[
  {id:'way',  at:[0,-4.1],   name:'The Waygate', role:'Choose a level',  prop:'waygate'},
  {id:'smith',at:[-3.3,-2.2],name:'Orsa',        role:'Smith',           model:'n_smith'},
  {id:'trade',at:[3.5,-2.1], name:'Pell',        role:'Trader',          model:'n_trader'},
  {id:'sage', at:[-3.9,1.7], name:'Maerin',      role:'Teacher',         model:'n_sage'},
  {id:'capt', at:[4.4,.3],   name:'Captain Toll',role:'Bounties',        model:'n_captain'},
  {id:'stash',at:[3.0,2.3],    name:'Stash',       role:'Store your items',prop:'chest'},
];
let away=null; // the level left behind while you are in town
// how many act bosses are down
const actsDown=()=>REALMS.filter((_,i)=>i<REALMS.length-1?G.maxLevel>(i+1)*10:G.riftMax>0).length;
const ACT_GLOW=[[1.2,.3,.22],[.25,.9,1],[1.2,.5,.12],[.5,1.1,.3],[.45,.75,1.2],[.75,.35,1.2]];
const glowOf=q=>World.pools.push([q.x,q.y,62,ACT_GLOW[q.i],.55]);
// a boss that fell since you were last here gets its trophy, and its lantern is lit while you watch
function stepTrophies(dt){
  if((G.lightT-=dt)>0)return;const q=World.trophies[prog.seen.trophies|0];if(!q||q.i>=actsDown()){G.lightT=1e9;return;}
  prog.seen.trophies=q.i+1;q.on=true;G.lightT=.8;const old=World.props.find(p=>p.k==='plinth'&&p.x===q.x&&p.y===q.y);old.k='lit'+(q.i+1);World.props.push({...old,k:'trophy'+(q.i+1),h:1.1});glowOf(q);
  FX.trophy(q,ACT_GLOW[q.i]);SND.trophy();const more=q.i+1<actsDown();if(!more)UI.banner('A new lantern burns',BOSSES[REALMS[q.i].boss].name,'#ffd9a0',3.4);save();
}
function stepFolk(dt){
  for(const w of World.folk){const d=Math.hypot(P.x-w.x,P.y-w.y);
    if(w.go){const dx=w.go[0]-w.x,dy=w.go[1]-w.y;if(d<46&&dx*(P.x-w.x)+dy*(P.y-w.y)>0)halt(w);else{const l=Math.hypot(dx,dy),s=62*dt;if(l<=s){w.go=null;w.t=rnd(2,7);}else{w.x+=dx/l*s;w.y+=dy/l*s;w.walk+=s*U;turnTo(w,Math.atan2(dy,dx),dt);}}}
    else if((w.t-=dt)<=0){const c=World.spots.filter(p=>Math.hypot(p[0]-w.x,p[1]-w.y)>60&&clearWay(w.x,w.y,p[0],p[1])&&!World.folk.some(o=>o!==w&&Math.hypot((o.go||[o.x,o.y])[0]-p[0],(o.go||[o.x,o.y])[1]-p[1])<40));w.go=c.length?pick(c):null;w.t=2;}
    else if(d<90)turnTo(w,Math.atan2(P.y-w.y,P.x-w.x),dt);}
}
const turnTo=(w,a,dt)=>{w.face+=Math.atan2(Math.sin(a-w.face),Math.cos(a-w.face))*Math.min(1,dt*7);};
const halt=w=>{w.go=null;w.t=rnd(1,2.5);};
// free for someone with shoulders, not only for a thin line
const clearWay=(x,y,X,Y)=>{const l=Math.hypot(X-x,Y-y)||1,a=-(Y-y)/l*23,b=(X-x)/l*23;return los(x+a,y+b,X+a,Y+b)&&los(x-a,y-b,X-a,Y-b);};
function genTown(){
  const C=World.cells,c=42;C.fill(0);World.pillars=[];World.fires=[];World.props=[];World.strings=[];World.pools=[];
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++)if(Math.hypot(x,y)<6.9)C[(c+y)*GN+c+x]=1;
  const at=(u,v)=>{const [x,y]=seen2(u,v);return[(c+x+.5)*CELL,(c+y+.5)*CELL];};
  // nobody walks through things: every cell whose middle lies in the box around the piece is closed
  const shut=(u,v,w,h)=>{for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const a=(x-y)*Math.SQRT1_2,b=(x+y)*Math.SQRT1_2;if(Math.abs(a-u)<=w&&Math.abs(b-v)<=h&&C[(c+y)*GN+c+x]===1)C[(c+y)*GN+c+x]=2;}};
  const prop=(k,u,v,r=DOWN,s=1,w=0,h=w)=>{const p=at(u,v);World.props.push({k,x:p[0],y:p[1],r,s:s/1.12,h:k.startsWith('trophy')?1.1:0});if(w)shut(u,v,w,h);};
  const fire=(u,v,h,o)=>{const p=at(u,v);World.fires.push({x:p[0],y:p[1],s:Math.random(),bare:true,h,...o});},pool=(u,v,r,a=.5,c=[1,.55,.2])=>{const p=at(u,v);World.pools.push([p[0],p[1],r,c,a]);};
  const mid=at(0,0),st=at(0,2.5);World.rooms=[];World.start={x:st[0],y:st[1],r:200};World.boss={x:mid[0],y:mid[1],r:60};World.back=at(-2.1,3.2);
  npcs=NPCS.map(n=>{const p=at(...n.at);return{...n,x:p[0],y:p[1],face:look(-n.at[0],Math.max(1.5,3-n.at[1])),npc:true,t:rnd(0,9)};});
  prop('biglantern',0,0,DOWN,1,1.05);fire(0,0,6.6,{pin:1,calm:true,i:1.15,d:34});pool(0,0,330,.2);
  World.gate=at(0,-5.3);prop('waygate',0,-5.3,DOWN,1,1.6,.6);pool(0,-4.8,150,.5,[.2,.6,1.2]);
  // Orsa's forge
  prop('hearth',-4.7,-3.5,look(.35,1),1,1,.5);prop('shed',-4.7,-3.5,look(.35,1),1);prop('anvil',-3.9,-1.9,DOWN,1,.3);prop('rack',-5.7,-1.7,DOWN+1,1,.4);prop('barrel',-2.6,-4.6,0,1,.3);fire(-4.6,-3,1.6,{pin:2,i:1.35});pool(-4.4,-2.7,120,.6,[1.2,.45,.12]);
  // Pell's market
  prop('stall',4.8,-3.1,look(-.5,1)-Math.PI/2,1.05,1,.55);prop('cloths',3.0,-3.9,DOWN-.3,1,.4,.3);prop('cart',5.9,-1.3,DOWN-1.9,1,.5);prop('crate',3.5,-4.7,.5,1,.3);prop('pack',4.1,-4.4,1.2,1.1);fire(4.4,-2.6,3,{pin:4,calm:true});pool(4.3,-2.4,120,.4);
  // Maerin's study
  prop('study',-4.7,1.9,look(1,.45),1);for(const [u,v] of [[-5.75,1.0],[-5.95,1.95],[-5.75,2.9]])prop('shelf',u,v,toMid(u,v)+.1+Math.PI,.95,.35);prop('desk',-4.6,2.9,DOWN+.9,1,.4,.3);prop('candles',-4.9,.75,0,1);fire(-4.6,1.8,3,{pin:3,calm:true});pool(-4.5,1.9,130,.45);
  // the captain's corner
  prop('board',5.6,.7,look(-1,.8),1,.6,.4);prop('guard',5.4,2.7,toMid(5.4,2.7),1,.35);prop('arms',4.6,3.6,toMid(4.6,3.6),1,.3);prop('barrel',-3.3,5.3,1,1,.3);pool(4.8,1.6,110,.4);
  // your stash
  prop('slab',3.4,2.8,DOWN,1);prop('chest',3.4,2.8,look(-.4,1),1,.5,.35);pool(3.4,2.7,100,.45);
  // around the lantern: a place for what is left of every act boss
  const lit=prog.seen.trophies|0;World.trophies=REALMS.map((r,i)=>{const a=Math.PI*(1.06-i*1.12/5),u=Math.cos(a)*1.72,v=Math.sin(a)*1.72,p=at(u,v);prop(i<lit?'lit'+(i+1):'plinth',u,v,look(u*.35,1),1,.36);if(i<lit)prop('trophy'+(i+1),u,v,look(u*.35,1),1);return{i,x:p[0],y:p[1],on:i<lit};});
  World.trophies.forEach(q=>{if(q.on)glowOf(q);});G.lightT=1.5;
  // the lower end of the square belongs to the people who live here. More of them come as the levels below get safer
  prop('waterwell',-1.8,5.2,DOWN+.4,1,.55);prop('feast',1.3,5.2,DOWN+.12,1,.8,.4);pool(1.3,5.2,90,.35);pool(-1.9,5.3,80,.25);
  World.spots=[[-2.7,-.9],[2.8,-1],[-1.7,-3.4],[1.9,-3.3],[-2.9,3.6],[-.3,4.4],[2,4],[3.5,-.1],[-1,3.6],[-.3,5.6]].map(p=>at(...p));
  World.folk=Array.from({length:Math.min(6,2+actsDown())},(_,i)=>{const p=World.spots[(i*3+5)%10];return{m:'v_'+'badc'[i%4],x:p[0],y:p[1],face:rnd(0,TAU),t:rnd(.5,4),s:Math.random(),walk:0,go:null};});
  World.smoke=[[...at(-4.68,-3.65),7.2]];
  // six posts carry the strings of lanterns
  const top=at(0,0);for(const [u,v] of [[-2.7,-5.5],[2.7,-5.5],[-6.2,-.4],[6.2,-.4],[-4.2,4.5],[4,4.8]]){prop('post',u,v,toMid(u,v),1,.25);pool(u*.94,v*.94,85,.45);const p=at(u,v);World.strings.push([top[0],8.2,top[1],p[0],4.6,p[1],1.5]);}
  // roofs behind the wall, with someone at home
  prop('inn',-3.4,-9.6,DOWN+.2,1);prop('smithy',-7.8,-7.1,DOWN+.5,1);prop('belltower',1.2,-10.6,DOWN,1);prop('house2',5.2,-9,DOWN-.3,1);prop('house',8.9,-5.6,DOWN-.7,1);prop('house3',-10.4,-2.6,DOWN+1,1);prop('house2',10.4,-1.2,DOWN-1.2,1);prop('house',-10.6,2.6,DOWN+1.3,1);
  // corners behind the furniture that nobody can walk to are closed, so that nothing can land there
  const open=new Set(),go=[Math.floor(st[1]/CELL)*GN+Math.floor(st[0]/CELL)];while(go.length){const i=go.pop();if(C[i]!==1||open.has(i))continue;open.add(i);go.push(i+1,i-1,i+GN,i-GN);}
  for(let i=0;i<C.length;i++)if(C[i]===1&&!open.has(i))C[i]=2;
  World.seen.fill(1);
}
function enterTown(){
  G.mode='town';G.realm=TOWN;G.info={name:TOWN.name};clearLists();genTown();G.modIds=[];computeMod();refresh();P=newPlayer();P.flask=ST.flaskMax;P.x=World.start.x;P.y=World.start.y;P.face=-Math.PI/2;
  Object.assign(G,{boss:null,champ:null,bossAwake:false,cleared:false,portal:null,combo:0,comboT:0,slowT:0,timeScale:1,dim:0,hitstop:0,state:'play'});
  if(away)G.portal={x:World.back[0],y:World.back[1],t:0,back:true},G.portalLatch=false;FX.newMap();UI.town();
}
// a town portal keeps the level exactly as you left it
const G_KEEP=['level','pw','info','realm','modIds','mod','boss','champ','bossAwake','cleared','portal','kills','mapTotal','runTime','runDrops','roam','roamN','skyN'];
function leaveLevel(){
  away={g:Object.fromEntries(G_KEEP.map(k=>[k,G[k]])),w:{...World,cells:World.cells.slice(),seen:World.seen.slice()},p:P,l:{mobs,fires,loot,events,timers,totems,boxes}};G.leaving=true;enterTown();G.leaving=false;}
function resumeLevel(){
  const a=away;away=null;clearLists();({mobs,fires,loot,events,timers,totems,boxes}=a.l);const cells=World.cells,seen=World.seen,flow=World.flow;cells.set(a.w.cells);seen.set(a.w.seen);Object.assign(World,a.w,{cells,seen,flow});
  Object.assign(G,a.g,{mode:'level',state:'play',combo:0,comboT:0,slowT:0,timeScale:1});if(G.portal&&G.portal.town)G.portal=G.portal.prev||null;G.portalLatch=true;P=a.p;P.life=ST.maxLife;P.mana=ST.manaCap;P.ifr=2;P.goal=null;P.mx=P.my=0;refresh();buildFlow(P.x,P.y);FX.newMap();UI.resumed();}
// both portals work the same way: walk in, press F beside it, or click it from anywhere
function usePortal(){const p=G.portal;if(!p||p.t<0)return;P.goal=null;if(p.back)UI.travel(resumeLevel);else if(p.town)UI.travel(()=>{leaveLevel();save();});else UI.enterPortal();}
// T tears open a way home beside you. It needs a moment to form, and nothing happens until you step in
const OPENING=1.6;
function openTown(){if(G.state!=='play'||G.mode!=='level')return;const o=G.portal;if(o&&o.town){if(o.t<0)return;if(Math.hypot(P.x-o.x,P.y-o.y)<260){toast(`Step into the portal, or press ${kb('use')} beside it`,2000);return;}}
  let q=null;for(let i=0;i<16&&!q;i++){const a=P.face+(i%2?1:-1)*Math.ceil(i/2)*.4,x=P.x+Math.cos(a)*115,y=P.y+Math.sin(a)*115;if([[0,0],[30,0],[-30,0],[0,30],[0,-30]].every(([u,v])=>isOpen(x+u,y+v))&&los(P.x,P.y,x,y))q=[x,y];}q=q||[P.x,P.y];
  G.portal={x:q[0],y:q[1],t:-OPENING,town:true,prev:o?(o.town?o.prev:o):null};G.portalLatch=q[0]===P.x;SND.portal();}
function stepPortal(dt){const p=G.portal;G.nearPortal=false;if(!p)return;p.t+=dt;if(p.t<0){if(p.town&&Math.hypot(P.x-p.x,P.y-p.y)<62)G.portalLatch=true;return;}const d=Math.hypot(P.x-p.x,P.y-p.y);G.nearPortal=p.t>(p.town?0:.3)&&d<150;p.inT=d<62?(p.inT||0)+dt:0;
  if(p.enter||(p.t>.6&&p.inT>(p.back?0:.2)&&!G.portalLatch)){p.enter=false;usePortal();}}
function stepTown(dt){
  let b=null,bd=92;for(const n of npcs){n.t+=dt;const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<bd){bd=d;b=n;}}G.nearNpc=b;
  stepPortal(dt);stepFolk(dt);stepTrophies(dt);
}
