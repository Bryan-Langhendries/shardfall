// ============================================================ the town, and moving between places
const NPCS=[
  {id:'way',  x:0,   y:-6.2,name:'The Waygate',      role:'Choose a level',      prop:'waygate'},
  {id:'smith',x:-5.4,y:-2.4,name:'Orsa',             role:'Smith',               model:'n_smith', face:.6},
  {id:'trade',x:5.2, y:-2.6,name:'Pell',             role:'Trader',              model:'n_trader',face:2.2},
  {id:'sage', x:-5,  y:3,   name:'Maerin',           role:'Teacher',             model:'n_sage',  face:-.3},
  {id:'capt', x:4.6, y:2.4, name:'Captain Toll',     role:'Bounties',            model:'n_captain',face:-2.6},
  {id:'stash',x:.2,  y:6,   name:'Stash',            role:'Store your items',    prop:'chest'},
];
let away=null; // the level left behind while you are in town
function genTown(){
  const C=World.cells,c=42;C.fill(0);World.pillars=[];World.fires=[];World.props=[];
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const a=Math.atan2(y,x);if(Math.hypot(x,y)<9.3+.7*Math.sin(3*a+1)+.4*Math.sin(5*a))C[(c+y)*GN+c+x]=1;}
  const at=(x,y)=>[(c+x+.5)*CELL,(c+y+.5)*CELL],block=(x,y)=>{C[(c+Math.round(y))*GN+c+Math.round(x)]=2;};
  const prop=(k,x,y,r=0,s=1,b=true)=>{const p=at(x,y);World.props.push({k,x:p[0],y:p[1],r,s});if(b)block(x,y);};
  World.rooms=[];World.start={x:at(0,0)[0],y:at(0,-2)[1],r:200};World.boss={x:at(0,0)[0],y:at(0,0)[1],r:60};
  npcs=NPCS.map(n=>{const p=at(n.x,n.y);return{...n,x:p[0],y:p[1],npc:true,t:rnd(0,9)};});
  prop('campfire',0,0);prop('waygate',0,-7.4,Math.PI/2,1);for(const x of [-1,1])block(x,-7.4);prop('chest',.2,7);
  prop('forge',-7,-2.6,0);prop('anvil',-5.8,-4,.4);prop('stall',6.9,-3.2,Math.PI);block(7,-4);block(7,-2);prop('crate',5.4,-5,.3);prop('barrel',5.9,-5.6,.3);prop('barrel',7.4,-.6,1.4);
  prop('tent',-7,3.8,-.4);prop('shelf',-5.9,5.3,.8);prop('tent',6.6,3.8,2.6);prop('rack',5.6,4.8,2.2);prop('cauldron',-4.2,4.9,.5);
  prop('crate',-3.4,-5.8,1);prop('rack',2.9,-5.6,1.5);prop('wood',-7.6,1.2,.2);prop('cart',7.6,.9,.9);prop('barrel',2.6,6.9,2);prop('hay',3.4,6.5,2);prop('well',-2.6,2.9,.7,.85);
  prop('smithy',-11.6,-5.2,0,1,false);prop('house',-6.2,-11.8,-Math.PI/2,1,false);prop('house',6.4,-11.6,-Math.PI/2,1,false);prop('house',-12.2,3.4,0,1,false);
  for(const [x,y] of [[-3,-7],[3,-7],[-8,.4],[8,1.2],[-3.4,7],[3.8,6.8]])prop('lamp',x,y);
  for(const [x,y] of [[-3,-7],[3,-7],[-8,.4],[8,1.2],[-3.4,7],[3.8,6.8],[0,0],[-7,-2.6]]){const p=at(x,y);World.fires.push({x:p[0],y:p[1],s:Math.random(),bare:true,h:x||y?3.2:.5});}
  World.seen.fill(1);
}
function enterTown(){
  G.mode='town';G.realm=TOWN;G.info={name:TOWN.name};clearLists();genTown();G.modIds=[];computeMod();refresh();P=newPlayer();P.flask=ST.flaskMax;P.x=World.start.x;P.y=World.start.y;P.face=-Math.PI/2;
  Object.assign(G,{boss:null,champ:null,bossAwake:false,cleared:false,portal:null,combo:0,comboT:0,slowT:0,timeScale:1,dim:0,hitstop:0,state:'play'});
  if(away)G.portal={x:World.start.x+140,y:World.start.y+10,t:0,back:true},G.portalLatch=false;FX.newMap();UI.town();
}
// a town portal keeps the level exactly as you left it
const G_KEEP=['level','pw','info','realm','modIds','mod','boss','champ','bossAwake','cleared','portal','kills','mapTotal','runTime','runDrops','roam','roamN','skyN'];
function leaveLevel(){
  away={g:Object.fromEntries(G_KEEP.map(k=>[k,G[k]])),w:{...World,cells:World.cells.slice(),seen:World.seen.slice()},p:P,l:{mobs,fires,loot,events,timers,totems,boxes}};G.leaving=true;enterTown();G.leaving=false;}
function resumeLevel(){
  const a=away;away=null;clearLists();({mobs,fires,loot,events,timers,totems,boxes}=a.l);const cells=World.cells,seen=World.seen,flow=World.flow;cells.set(a.w.cells);seen.set(a.w.seen);Object.assign(World,a.w,{cells,seen,flow});
  Object.assign(G,a.g,{mode:'level',state:'play',combo:0,comboT:0,slowT:0,timeScale:1});if(G.portal&&G.portal.town)G.portal=G.portal.prev||null;G.portalLatch=true;P=a.p;P.life=ST.maxLife;P.mana=ST.maxMana;P.ifr=2;P.goal=null;P.mx=P.my=0;refresh();buildFlow(P.x,P.y);FX.newMap();UI.resumed();}
// both portals work the same way: walk in, press F beside it, or click it from anywhere
function usePortal(){const p=G.portal;if(!p||p.t<0)return;P.goal=null;if(p.back)UI.travel(resumeLevel);else if(p.town)UI.travel(()=>{leaveLevel();save();});else UI.enterPortal();}
// T tears open a way home beside you. It needs a moment to form, and nothing happens until you step in
const OPENING=1.6;
function openTown(){if(G.state!=='play'||G.mode!=='level')return;const o=G.portal;if(o&&o.town){if(o.t<0)return;if(Math.hypot(P.x-o.x,P.y-o.y)<260){toast('Step into the portal, or press <span class="kb">F</span> beside it',2000);return;}}
  let q=null;for(let i=0;i<16&&!q;i++){const a=P.face+(i%2?1:-1)*Math.ceil(i/2)*.4,x=P.x+Math.cos(a)*115,y=P.y+Math.sin(a)*115;if([[0,0],[30,0],[-30,0],[0,30],[0,-30]].every(([u,v])=>isOpen(x+u,y+v))&&los(P.x,P.y,x,y))q=[x,y];}q=q||[P.x,P.y];
  G.portal={x:q[0],y:q[1],t:-OPENING,town:true,prev:o?(o.town?o.prev:o):null};G.portalLatch=q[0]===P.x;SND.portal();}
function stepPortal(dt){const p=G.portal;G.nearPortal=false;if(!p)return;p.t+=dt;if(p.t<0){if(p.town&&Math.hypot(P.x-p.x,P.y-p.y)<62)G.portalLatch=true;return;}const d=Math.hypot(P.x-p.x,P.y-p.y);G.nearPortal=p.t>(p.town?0:.3)&&d<150;p.inT=d<62?(p.inT||0)+dt:0;
  if(p.enter||(p.t>.6&&p.inT>(p.back?0:.2)&&!G.portalLatch)){p.enter=false;usePortal();}}
function stepTown(dt){
  let b=null,bd=92;for(const n of npcs){n.t+=dt;const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<bd){bd=d;b=n;}}G.nearNpc=b;
  stepPortal(dt);
}
