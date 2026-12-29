// ============================================================ the town, and moving between places
// what the city looks like is in 3o-city.js. Places are given the way you see them: across the screen, then down, in cells from the middle
const seen2=(u,v)=>[(u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2],DOWN=Math.PI/4,look=(u,v)=>{const [x,y]=seen2(u,v);return Math.atan2(y,x);},toMid=(u,v)=>look(-u,-v);
const NPCS=[
  {id:'way',  at:[0,-14.8],   name:'The Waygate', role:'Choose where to go',  prop:'waygate'},
  {id:'smith',at:[-12.1,-4.5],name:'Orsa',        role:'Smith',           model:'n_smith',turn:-.3},
  {id:'trade',at:[13.0,-4.9], name:'Pell',        role:'Trader',          model:'n_trader',turn:.2},
  {id:'sage', at:[-12.9,6.6], name:'Maerin',      role:'Teacher',         model:'n_sage',turn:-.7},
  {id:'capt', at:[11.5,4.9],  name:'Captain Toll',role:'Bounties',        model:'n_captain'},
  {id:'stash',at:[3.0,2.3],   name:'Stash',       role:'Store your items',prop:'chest'},
  {id:'altar',at:[0,14.6],    name:'The Altar',   role:'Risk an item',    prop:'valtar'},
  {id:'light',at:[-5.2,11.1], name:'Sister Avenna',role:'Blessings',      model:'n_sister'},
  {id:'lamp', at:[-2.05,.75],name:'Hessa',       role:'Lantern keeper',  model:'n_keeper',turn:-.3},
  {id:'inn',  at:[5.4,11.0],  name:'Bram',        role:'Innkeeper',       model:'n_host'},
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
  for(const w of World.folk){if(w.own)continue;const d=Math.hypot(P.x-w.x,P.y-w.y);
    if(w.go){const dx=w.go[0]-w.x,dy=w.go[1]-w.y;if(d<46&&dx*(P.x-w.x)+dy*(P.y-w.y)>0)halt(w);else{const l=Math.hypot(dx,dy),s=62*dt;if(l<=s){w.go=null;w.t=rnd(2,7);}else{w.x+=dx/l*s;w.y+=dy/l*s;w.walk+=s*U;turnTo(w,Math.atan2(dy,dx),dt);}}}
    else if((w.t-=dt)<=0){const c=World.spots.filter(p=>Math.hypot(p[0]-w.x,p[1]-w.y)>60&&Math.hypot(p[0]-w.x,p[1]-w.y)<620&&clearWay(w.x,w.y,p[0],p[1])&&lampClear(w.x,w.y,p[0],p[1])&&!World.folk.some(o=>o!==w&&Math.hypot((o.go||[o.x,o.y])[0]-p[0],(o.go||[o.x,o.y])[1]-p[1])<40));w.go=c.length?pick(c):null;w.t=2;}
    else if(d<90)turnTo(w,Math.atan2(P.y-w.y,P.x-w.x),dt);}
}
const turnTo=(w,a,dt)=>{w.face+=Math.atan2(Math.sin(a-w.face),Math.cos(a-w.face))*Math.min(1,dt*7);};
const halt=w=>{w.go=null;w.t=rnd(1,2.5);};
// free for someone with shoulders, not only for a thin line
const clearWay=(x,y,X,Y)=>{const l=Math.hypot(X-x,Y-y)||1,a=-(Y-y)/l*23,b=(X-x)/l*23;return los(x+a,y+b,X+a,Y+b)&&los(x-a,y-b,X-a,Y-b);};
function enterTown(){G.blood=null;
  G.mode='town';G.realm=TOWN;G.info={name:TOWN.name};clearLists();genTown();lampTown();G.modIds=[];computeMod();refresh();P=newPlayer();P.flask=ST.flaskMax;P.x=World.start.x;P.y=World.start.y;P.face=-Math.PI/2;
  Object.assign(G,{boss:null,champ:null,bossAwake:false,cleared:false,portal:null,combo:0,comboT:0,slowT:0,timeScale:1,dim:0,hitstop:0,state:'play'});
  if(away)G.portal={x:World.back[0],y:World.back[1],t:0,back:true},G.portalLatch=false;FX.newMap();UI.town();
}
// a town portal keeps the level exactly as you left it
const G_KEEP=['level','pw','info','realm','modIds','mod','boss','champ','bossAwake','cleared','portal','kills','mapTotal','runTime','runDrops','lives','roam','roamN','skyN','tw','runKills','find','runEnd'];
function leaveLevel(){if(G.mode!=='level')return;bloodOut();mistBack();
  away={g:Object.fromEntries(G_KEEP.map(k=>[k,G[k]])),w:{...World,cells:World.cells.slice(),seen:World.seen.slice()},p:P,l:{mobs,fires,loot,events,timers,totems,boxes}};G.leaving=true;enterTown();G.leaving=false;}
function resumeLevel(){
  const a=away;if(!a)return;away=null;clearLists();({mobs,fires,loot,events,timers,totems,boxes}=a.l);const cells=World.cells,seen=World.seen,flow=World.flow;cells.set(a.w.cells);seen.set(a.w.seen);Object.assign(World,a.w,{cells,seen,flow});
  Object.assign(G,a.g,{mode:'level',state:'play',combo:0,comboT:0,slowT:0,timeScale:1});if(G.portal&&G.portal.town)G.portal=G.portal.prev||null;G.portalLatch=true;P=a.p;P.life=ST.maxLife;P.mana=ST.manaCap;P.ifr=2;P.goal=null;P.mx=P.my=0;refresh();buildFlow(P.x,P.y);FX.newMap();UI.resumed();}
// both portals work the same way: walk in, press F beside it, or click it from anywhere
function usePortal(){const p=G.portal;if(!p||p.t<0)return;P.goal=null;if(p.mist)UI.travel(mistBack);else if(p.back)UI.travel(resumeLevel);else if(p.town)UI.travel(()=>{leaveLevel();save();});else UI.enterPortal();}
// T tears open a way home beside you. It needs a moment to form, and nothing happens until you step in
const OPENING=1.6;
function openTown(){if(G.state!=='play'||G.mode!=='level')return;if(G.blood||inLair()&&!G.cleared){toast(G.blood?'No portal opens on this side':'There is no way back from here',1800);return;}const o=G.portal;if(o&&o.town){if(o.t<0)return;if(Math.hypot(P.x-o.x,P.y-o.y)<260){toast(`Step into the portal, or press ${kb('use')} beside it`,2000);return;}}
  let q=null;for(let i=0;i<16&&!q;i++){const a=P.face+(i%2?1:-1)*Math.ceil(i/2)*.4,x=P.x+Math.cos(a)*115,y=P.y+Math.sin(a)*115;if([[0,0],[30,0],[-30,0],[0,30],[0,-30]].every(([u,v])=>isOpen(x+u,y+v))&&los(P.x,P.y,x,y))q=[x,y];}q=q||[P.x,P.y];
  G.portal={x:q[0],y:q[1],t:-OPENING,town:true,mist:!!mist,prev:o?(o.town?o.prev:o):null};G.portalLatch=q[0]===P.x;SND.portal();}
function stepPortal(dt){const p=G.portal;G.nearPortal=false;if(!p||G.blood)return;p.t+=dt;if(p.t<0){if(p.town&&Math.hypot(P.x-p.x,P.y-p.y)<62)G.portalLatch=true;return;}const d=Math.hypot(P.x-p.x,P.y-p.y);G.nearPortal=p.t>(p.town?0:.3)&&d<150;p.inT=d<62?(p.inT||0)+dt:0;
  if(p.enter||(p.t>.6&&p.inT>(p.back?0:.2)&&!G.portalLatch)){p.enter=false;usePortal();}}
function stepTown(dt){
  let b=null,bd=92;for(const n of npcs){n.t+=dt;const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<bd){bd=d;b=n;}}G.nearNpc=b;
  stepPortal(dt);stepLamp(dt);stepFolk(dt);stepYard(dt);stepTrophies(dt);
}
