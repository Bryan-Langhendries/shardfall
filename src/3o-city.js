// ============================================================ Lanternrest, a walled city. Every quarter has one job
// Places are given the way you see them: u across the screen, v down, in cells from the great lantern
const PLACES=[ // the list on the left of the screen, in the order you mostly need them
  {id:'way',  n:'Castle Court',    d:'Waygate'},
  {id:'stash',n:'Lantern Square',  d:'Your stash'},
  {id:'smith',n:'Forge Quarter',   d:'Crafting'},
  {id:'trade',n:'Market',          d:'Trader'},
  {id:'sage', n:'Library',         d:'Skills'},
  {id:'capt', n:'Barracks',        d:'Bounties, training'},
  {id:'altar',n:'South Square',    d:'The altar'},
  {id:'light',n:'Chapel',          d:'Blessings'},
  {id:'inn',  n:'Tavern',          d:'Boss drops'},
];
// what you can walk on: a circle, then boxes from corner to corner
const STREETS=[[-1.7,-10.6,1.7,-4.6],[-6.6,-17.3,6.6,-10.2],[-11,-2.6,-4.6,.1],[4.6,-2.6,11,.1],[-17,-7.8,-9.4,-.4],[9.4,-7.8,17,-.4],[-12.6,-1,-9.6,4.4],[9.6,-1,12.6,4.4],[-17,3.6,-9.4,10.2],[9.4,3.6,17,10.4],
  [-1.7,4.6,1.7,16.2],[-8.6,10.2,-1.2,15.2],[1.2,10.2,8.6,15.2],[-10.4,8,-7.8,11.6],[7.8,8,10.4,11.6]];
const WALLS=[[-8,-18.7],[8,-18.7],[18.7,-10.8],[18.7,11.2],[8.9,17.8],[-8.9,17.8],[-18.7,11.2],[-18.7,-10.8]]; // the corners of the city wall
const YARD=[10.6,5.4,16.9,10.3];
const inBox=(u,v,b,m=0)=>u>=b[0]-m&&u<=b[2]+m&&v>=b[1]-m&&v<=b[3]+m;
const inCity=(u,v,m=0)=>WALLS.every(([a,b],i)=>{const [c,d]=WALLS[(i+1)%WALLS.length],l=Math.hypot(c-a,d-b);return((c-a)*(v-b)-(d-b)*(u-a))/l>=m;});
const uvOf=(x,y)=>{const a=x/CELL-42.5,b=y/CELL-42.5;return[(a-b)*Math.SQRT1_2,(a+b)*Math.SQRT1_2];};

function genTown(){
  const C=World.cells,c=42;C.fill(0);World.pillars=[];World.fires=[];World.props=[];World.strings=[];World.pools=[];
  const at=(u,v)=>{const [x,y]=seen2(u,v);return[(c+x+.5)*CELL,(c+y+.5)*CELL];};
  // 1 = street, 3 = a raised block with houses, 4 = a raised garden. Nobody walks on blocks and gardens
  for(let y=-34;y<=34;y++)for(let x=-34;x<=34;x++){const u=(x-y)*Math.SQRT1_2,v=(x+y)*Math.SQRT1_2;if(!inCity(u,v)&&!inBox(u,v,[-9.5,-22,9.5,-18]))continue;C[(c+y)*GN+c+x]=Math.hypot(u,v)<6||STREETS.some(b=>inBox(u,v,b))?1:3;}
  const shut=(u,v,w,h)=>{for(let y=-30;y<=30;y++)for(let x=-30;x<=30;x++){const a=(x-y)*Math.SQRT1_2,b=(x+y)*Math.SQRT1_2;if(Math.abs(a-u)<=w&&Math.abs(b-v)<=h&&C[(c+y)*GN+c+x]===1)C[(c+y)*GN+c+x]=2;}};
  const green=(...b)=>{for(let y=-30;y<=30;y++)for(let x=-30;x<=30;x++){const i=(c+y)*GN+c+x;if(C[i]===3&&inBox((x-y)*Math.SQRT1_2,(x+y)*Math.SQRT1_2,b))C[i]=4;}};
  const prop=(k,u,v,r=DOWN,s=1,w=0,h=w)=>{const p=at(u,v),on=C[ci(p[0],p[1])];World.props.push({k,x:p[0],y:p[1],r,s:s/1.12,h:k.startsWith('trophy')?1.1:on>2?.3:0});if(w)shut(u,v,w,h);};
  const fire=(u,v,h,o)=>{const p=at(u,v);World.fires.push({x:p[0],y:p[1],s:Math.random(),bare:true,h,...o});},pool=(u,v,r,a=.5,k=[1,.55,.2])=>{const p=at(u,v);World.pools.push([p[0],p[1],r,k,a]);};
  const mid=at(0,0),st=at(0,2.5);World.rooms=[];World.start={x:st[0],y:st[1],r:200};World.boss={x:mid[0],y:mid[1],r:60};World.back=at(-2.1,3.2);
  npcs=NPCS.map(n=>{const p=at(...n.at);return{...n,x:p[0],y:p[1],face:DOWN+(n.turn||0),npc:true,t:rnd(0,9)};});
  green(-9.4,.2,-2,9.9);green(2,.2,9.4,9.9);green(-19,-.4,-12.7,5);green(12.7,-.4,19,5);green(-19,15,19,18);green(-19,10,-9,18);green(9,10,19,18);

  // ---- Lantern Square: your stash, the way back to a level, and the people
  prop('biglantern',0,0,DOWN,1,1.05);fire(0,0,6.6,{calm:true,i:1.15,d:34});pool(0,0,330,.2);
  prop('slab',3.4,2.8,DOWN,1);prop('chest',3.4,2.8,look(-.4,1),1,.5,.35);pool(3.4,2.7,100,.45);
  prop('waterwell',-3.9,2.6,DOWN+.4,1,.55);pool(-3.9,2.7,80,.25);prop('bench',-3.4,-3.5,DOWN+.7,1,.4,.3);prop('bench',3.4,-3.5,DOWN-.7,1,.4,.3);
  const top=at(0,0),string=(a,b,ha=4.6,hb=4.6,sag=1.2)=>{const p=at(...a),q=at(...b);World.strings.push([p[0],ha,p[1],q[0],hb,q[1],sag]);};
  const post=(u,v,r)=>{prop('post',u,v,r===undefined?toMid(u,v):r,1,.25);pool(u,v+.2,85,.42);};
  for(const [u,v] of [[-2.6,-5.2],[2.6,-5.2],[-5.6,-1.0],[5.6,-1.0],[-4.2,4.3],[4.2,4.3]]){post(u,v);const p=at(u,v);World.strings.push([top[0],8.2,top[1],p[0],4.6,p[1],1.5]);}

  // ---- Castle Court: the Waygate, and what is left of every act boss
  World.gate=at(0,-16);prop('waygate',0,-16,DOWN,1,1.6,.6);pool(0,-15.4,170,.5,[.2,.6,1.2]);prop('keep',0,-19.9,DOWN,1);fire(0,-14.6,2.6,{calm:true,i:.8,d:20});
  const lit=prog.seen.trophies|0;World.trophies=REALMS.map((r,i)=>{const q=i<3?-1:1,k=i<3?2-i:i-3,u=q*(3.1+k*1.45),v=-14.9+k*1.0,p=at(u,v),t=look(-u*.12,1);prop(i<lit?'lit'+(i+1):'plinth',u,v,t,1,.36);if(i<lit)prop('trophy'+(i+1),u,v,t,1);return{i,x:p[0],y:p[1],on:i<lit};});
  World.trophies.forEach(q=>{if(q.on)glowOf(q);});G.lightT=1.5;
  for(const q of [-1,1]){prop('flag',q*2.7,-10.9,DOWN,1,.25);prop('flag',q*6.1,-11.2,DOWN,1,.25);prop('statue',q*4.4,-10.9,look(0,1),1,.4);post(q*2.1,-8.1,q<0?look(1,0):look(-1,0));fire(q*2.1,-8.1,4.2,{calm:true,i:.7});}

  // ---- the Forge Quarter
  const F=[-8.8,-2.1],f=(u,v)=>[u+F[0],v+F[1]];
  prop('hearth',...f(-4.7,-3.9),look(.35,1),1,1,.5);prop('shed',...f(-4.7,-3.9),look(.35,1),1);prop('anvil',...f(-3.9,-2.3),DOWN,1,.3);prop('rack',...f(-6.4,-2.2),DOWN+.8,1,.4);prop('rack',...f(-1.7,-4.9),DOWN+.1,1,.4,.3);prop('barrel',...f(-2.7,-5),0,1,.3);prop('barrel',...f(-7.6,.6),1,1,.3);prop('crate',...f(-7.5,-.4),.4,1,.3);prop('wood',...f(-7.3,-3.7),DOWN+1.2,1,.5);prop('arms',...f(-5.6,.9),DOWN+2.6,1,.3);
  fire(...f(-4.6,-3.3),1.6,{i:1.35});pool(...f(-4.4,-3),130,.6,[1.2,.45,.12]);post(-10.1,-7.2);post(-16.3,-1.2);string([-10.1,-7.2],[-16.3,-1.2]);
  prop('house2',-15.2,-10.6,DOWN+.1,1);prop('house',-9.6,-10.3,DOWN-.06,1);

  // ---- the Market
  prop('stall',13.4,-6.3,look(-.3,1)-Math.PI/2,1.05,1,.55);prop('cloths',11.6,-6.8,DOWN-.3,1,.4,.3);prop('stall',15.9,-3.4,look(-1,.25)-Math.PI/2,1,.6,.9);prop('cart',10.3,-4.6,DOWN-1.2,1,.5);prop('crate',15.4,-6.6,.5,1,.3);prop('crate',16.3,-6.1,.9,.9,.3);prop('pack',14.9,-5.4,1.2,1.1);prop('bags',16.2,-1.4,1,1,.3);prop('hay',10.4,-7,1,1,.4);prop('barrel',14.6,-1.1,1,1,.3);
  fire(13.2,-5.5,3,{calm:true});pool(13.1,-5.2,130,.42);pool(15.1,-3.2,90,.35);post(10.1,-2.9);post(16.4,-4.9);string([10.1,-2.9],[16.4,-4.9]);
  prop('house2',14.9,-10.4,DOWN-.05,1);prop('house',9.8,-10.2,DOWN+.08,1);

  // ---- the Library
  prop('study',-14.2,6.7,look(1,.45),1);for(const [u,v] of [[-15.25,5.8],[-15.45,6.75],[-15.25,7.7]])prop('shelf',u,v,look(1,(6.7-v)*.5)+.1+Math.PI,.95,.35);prop('desk',-14.1,7.7,DOWN+.9,1,.4,.3);prop('candles',-14.4,5.5,0,1);prop('lectern',-12.2,4.4,DOWN+Math.PI/2,1,.3);prop('shelf',-13.6,4.1,DOWN+Math.PI/2,.95,.5,.3);prop('candles',-10.4,9.4,0,1,.2);
  fire(-14.1,6.6,3,{calm:true});pool(-14,6.7,140,.45);post(-10,4.6);pool(-10.4,9.4,70,.4);
  // ---- the Barracks, with a yard where your skills work
  prop('board',12.9,4.5,look(-.2,1),1,.6,.4);prop('arms',14.6,4.4,DOWN,1,.3);prop('guard',16.2,4.7,look(-1,.6),1,.35);prop('barrel',11.4,11,1,1);prop('flag',9.9,4.3,DOWN,1,.25);fire(12.6,5.1,3.6,{calm:true,i:.9});pool(12.4,5.3,120,.42);post(16.5,6.2);
  World.dummies=[];for(const [u,v] of [[13.9,8.1],[12.7,9.2],[14.9,9.3],[15.9,7.7],[13.8,9.9]]){const p=at(u,v);World.dummies.push(p);pool(u,v+.1,62,.3,[1,.4,.2]);}fire(14.2,8.4,4,{calm:true,i:.9});
  prop('fence',11.6,5.55,DOWN,1,0);

  // ---- the Chapel and its garden
  prop('chapel',-5.2,8.5,DOWN,1);prop('statue',-7.7,11.2,look(.4,1),1,.4);prop('bed',-3,11,DOWN+Math.PI/2,1,.3,.5);prop('bed',-3,13.6,DOWN+Math.PI/2,1,.3,.5);prop('bed',-7.6,13.6,DOWN+Math.PI/2,1,.3,.5);prop('candles',-6.7,10.5,0,1,.2);prop('candles',-3.9,10.5,0,1,.2);prop('bench',-5.2,14.6,DOWN+Math.PI,1,.5,.3);
  fire(-5.2,10.8,2.8,{calm:true,i:1.1});pool(-5.2,11,150,.5,[1.1,.75,.35]);
  // ---- the Tavern
  prop('inn',5.4,8.2,DOWN,.86);prop('sign',2.4,10.5,DOWN,1,.2);prop('feast',4.1,13.2,DOWN+.12,1,.8,.4);prop('feast',7,12.7,DOWN-.3,1,.8,.4);prop('barrel',9.2,12.6,1,1);prop('barrel',9.3,13.5,2,1);prop('campfire',5.4,14.7,0,1,.4);fire(5.4,14.6,1.4,{i:1.1});pool(5.4,14.6,130,.5,[1.2,.5,.15]);pool(4.1,13.1,90,.3);pool(5.4,11,110,.4);
  // ---- the south street, the altar in the middle of its square, and the closed gate
  prop('valtar',0,11.9,DOWN,.82,1.25,1.05);pool(0,12.1,130,.3,[.9,.12,.08]);fire(0,11.9,2.6,{calm:true,i:.35,c:0xff5a40,d:15});World.altar=at(0,11.9);
  prop('cgate',0,17.5,DOWN,1);for(const v of [7.6,12.4])for(const q of [-1,1])if(v<10||q>0)post(q*2.0,v,q<0?look(1,0):look(-1,0));fire(0,8.4,4,{calm:true,i:.6});fire(0,15.6,3,{calm:true,i:.8});pool(0,15.8,120,.35);

  // ---- homes and gardens between the quarters. Houses stand above a street and never hide one
  prop('house2',-5.6,-8,DOWN+.06,.92);prop('house2',5.6,-8,DOWN-.06,.92);prop('house',-7.6,-4.6,DOWN,.8);prop('house',7.6,-4.6,DOWN,.8);prop('belltower',12.2,-13.1,DOWN-.1,1);prop('house',-12.2,-13.3,DOWN+.1,.95);
  for(const q of [-1,1]){for(const [u,v,s] of [[7.4,2.0,1],[8.6,4.8,1.1],[6.3,4.3,.85],[8.8,7.2,1],[17.6,1.5,1],[14.2,1.7,1.05],[13,13,1.1],[10.6,14.6,1],[15.8,11.6,1]])prop('oak',q*(u+(q<0?.12:0)),v,u*7+q,s);
    prop('hedge',q*15.6,3.1,DOWN,1);prop('hedge',q*16.7,3.1,DOWN,1);prop('hedge',q*13.7,.5,DOWN,1);prop('hedge',q*14.8,.5,DOWN,1);prop('hedge',q*2.6,9.7,DOWN,1);prop('bed',q*15.7,1.7,DOWN,1);prop('bed',q*7,3.2,DOWN+q*.5,.9);prop('hedge',q*2.3,6.7,DOWN+Math.PI/2,1);prop('hedge',q*2.3,8.6,DOWN+Math.PI/2,1);}

  // the wall: one piece for every two cells, and a tower on every corner
  WALLS.forEach(([a,b],i)=>{const [d,e]=WALLS[(i+1)%WALLS.length],l=Math.hypot(d-a,e-b),n=Math.round(l/2),t=look(-(e-b),d-a);if(i!==0)for(let k=0;k<n;k++){const q=(k+.5)/n,u=lerp(a,d,q),v=lerp(b,e,q);if(i===4&&Math.abs(u)<2.2)continue;prop('cwall',u,v,t,1);}prop('ctower',a,b,DOWN,1);if(i===2||i===6)prop('ctower',(a+d)/2,(b+e)/2,DOWN,1);});

  // people walk from place to place. More of them come as the levels below get safer
  World.spots=[[-2.7,-.9],[2.8,-1],[-1.7,-3.4],[1.9,-3.3],[-2.6,4.2],[2,4],[0,-7.5],[-.6,-12],[2.6,-12.4],[-7.4,-1.2],[7.4,-1.2],[-11,-1.6],[11,-1.6],[-10.8,2],[10.8,2],[-11.4,7.6],[11.2,-4.9],[14,-4.2],[-.5,7.2],[.4,9.4],[-4.6,12.6],[5.6,12],[2.6,14.4],[-1,14.6],[-9.2,9.8],[9.2,9.8]].map(p=>at(...p));
  World.folk=Array.from({length:Math.min(12,6+actsDown())},(_,i)=>{const p=World.spots[(i*7+5)%World.spots.length];return{m:'v_'+'badc'[i%4],x:p[0],y:p[1],face:rnd(0,TAU),t:rnd(.5,4),s:Math.random(),walk:0,go:null};});
  World.smoke=[[...at(-13.48,-6.15),7.2],[...at(5.4,14.7),1.4]];World.show=at(0,-12.4);
  // corners behind the furniture that nobody can walk to are closed, so that nothing can land there
  const open=new Set(),go=[Math.floor(st[1]/CELL)*GN+Math.floor(st[0]/CELL)];while(go.length){const i=go.pop();if(C[i]!==1||open.has(i))continue;open.add(i);go.push(i+1,i-1,i+GN,i-GN);}
  for(let i=0;i<C.length;i++)if(C[i]===1&&!open.has(i))C[i]=2;
  World.seen.fill(1);G.yard=false;G.dl=[];G.dps=G.dpsTop=0;G.lb=[];
  mobs=World.dummies.map((p,i)=>newMob({id:uid++,type:'dummy',dummy:true,x:p[0],y:p[1],x0:p[0],y0:p[1],vx:0,vy:0,face:DOWN,r:20,scale:1,maxhp:1e15,hp:6e14,sp:0,dmg:0,rar:'normal',pack:null,awake:true,flash:0,wob:0,atk:0,wind:0,cd:9,chill:0,frz:0,shk:0,ign:0,ignD:0,walk:0,dead:false,mods:[],los:true,losT:9,ward:0,born:9,lunge:0}));
}

// ---- the training yard: skills work here and the straw men count the damage
const calmTown=()=>G.mode==='town'&&!G.yard,canFight=()=>G.mode==='level'||G.mode==='town'&&!!G.yard;
function stepYard(dt){
  const [u,v]=uvOf(P.x,P.y),was=G.yard;G.yard=inBox(u,v,YARD,was?.4:0);
  if(G.yard&&!was){UI.banner('Training yard','Your skills work here. The straw men count your damage','#ffd9a0',2.4);if(!G.dl.length)G.dpsTop=0;}
  if(!G.yard&&was){for(const s of ['l','r','e','f'])pend[s]=false;P.mana=ST.manaCap;}
  let sum=0;for(const m of mobs){m.flash=Math.max(0,m.flash-dt*9);m.wob*=Math.exp(-dt*3.2);m.chill-=dt;m.shk-=dt;m.frz-=dt;
    if(m.ign>0){m.ign-=dt;const bd=m.ignD*dt/BURNT;m.hp-=bd;dotNum(m,bd,'fire');if(Math.random()<dt*7)FX.ember(m);}
    if(m.psnT>0)stepPoison(m,dt);if(m.bldT>0)stepBleed(m,dt);
    const d=6e14-m.hp;if(d>.05){sum+=d;if(d>1)m.wob=Math.min(1,m.wob+.35);}m.hp=6e14;m.x=m.x0;m.y=m.y0;m.vx=m.vy=0;
    const dx=P.x-m.x,dy=P.y-m.y,l=Math.hypot(dx,dy);if(l<26&&l>.1&&!(P.dashT>0||P.rush||P.fz||P.leap)){P.x=m.x+dx/l*26;P.y=m.y+dy/l*26;}}
  if(sum>0){if(!G.dl.length||G.t-G.dl[G.dl.length-1][0]>3){G.dl=[];G.dl0=G.t;G.dpsTop=0;}G.dl.push([G.t,sum]);}
  while(G.dl.length>1&&G.t-G.dl[0][0]>4)G.dl.shift();while(G.lb&&G.lb.length&&G.t-G.lb[0][0]>4)G.lb.shift();
  if(G.dl.length&&G.t-G.dl[G.dl.length-1][0]<1.2){G.dps=G.dl.reduce((s,e)=>s+e[1],0)/clamp(G.t-G.dl0,1,4);if(G.t-G.dl0>1)G.dpsTop=Math.max(G.dpsTop,G.dps);}
}
const bigNum=v=>v>=1e9?(v/1e9).toFixed(1)+' billion':v>=1e6?(v/1e6).toFixed(1)+' million':v>=1e4?(v/1e3).toFixed(0)+'k':Math.round(v).toLocaleString('en-US');
function drawYard(c){
  if(!World.dummies||!G.dl||!G.dps||Math.hypot(P.x-World.dummies[0][0],P.y-World.dummies[0][1])>520)return;const [x,y]=project(World.dummies[0][0],World.dummies[0][1],5.2),a=bigNum(G.dps)+' damage per second',b='Best this round '+bigNum(G.dpsTop||G.dps),f='700 22px '+FONT,back=[0,0];for(const [,k,n] of G.lb||[])back[k]+=n/clamp(G.t-G.dl0,1,4);
  const l=[back[0]>=.5?bigNum(back[0])+(ST.ci?' Energy Shield':' Life'):'',back[1]>=.5?bigNum(back[1])+' Mana':''].filter(Boolean).join(' and '),h=l?'Gives you back '+l+' per second':'',g='500 15px '+FONT,H=h?72:52,w=Math.max(tw(a,f),150,h?tw(h,g):0)+28;
  c.fillStyle='#0d0c0bd9';c.fillRect(x-w/2,y-H,w,H);c.font=f;c.fillStyle='#ffe2ac';c.fillText(a,x,y-H+18);c.font=g;c.fillStyle='#cfc6b4';c.fillText(b,x,y-H+39);if(h){c.fillStyle='#a8f0b0';c.fillText(h,x,y-13);}
}

// ---- the chapel: one blessing at a time, for the next three maps
const BOONS={
  life:{n:'Spare Life',d:'One more life on every map',p:'guardian',c:'#e0605a'},
  ward:{n:'Warm Cloak',d:'+20% to all resistances',p:'guard',c:'#e09a4a'},
  luck:{n:'Bright Eyes',d:'35% increased item rarity',p:'halo',c:'#e8c878'},
  swift:{n:'Light Feet',d:'12% increased move speed and 10% increased attack and cast speed',p:'leap',c:'#7fc89a'},
};
const boonCost=()=>Math.round(18+G.maxLevel*1.6),huntCost=()=>Math.round(25+G.maxLevel*2);
function boonOn(k){return !!prog.boon&&prog.boon.id===k;}
function boonStats(s){if(boonOn('ward'))s.ares+=20;if(boonOn('luck'))s.rar+=35;if(boonOn('swift')){s.move+=12;s.cast+=10;}}
function boonStart(){const b=prog.boon;if(!b)return;if(b.n<=0)prog.boon=null;else b.n--;refresh();if(boonOn('life'))G.lives++;} // called once for every new map
const boonLeft=()=>{const n=prog.boon.n+(G.mode==='level'?1:0);return n===1?G.mode==='level'?'this map':'1 map':n+' maps';};
const boonText=()=>[prog.boon&&(prog.boon.n>0||G.mode==='level')?`${BOONS[prog.boon.id].n}, ${boonLeft()}`:'',prog.hunt?`Hunting ${SLOTN[prog.hunt].toLowerCase()}`:''].filter(Boolean).join('. ');
// ---- the tavern: a hunter's tip about what the next boss carries
let huntSlot=null;
function huntPay(b){const s=prog.hunt;if(!s)return;prog.hunt=null;after(1.7,()=>{huntSlot=s;const t=relicPool().filter(hereToo).some(r=>r.slot===s&&relFits(r,ILVL()))&&Math.random()<.1?'relic':'rare';dropOf(b,t);huntSlot=null;toast(`The tip was good: ${s==='armor'||s==='gloves'||s==='boots'?'':'a '}${SLOTN[s].toLowerCase()}`,3500);});}
