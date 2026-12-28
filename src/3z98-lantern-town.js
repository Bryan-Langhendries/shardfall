// ============================================================ the expedition in town. Beside Hessa stands its cart, with one lantern for each trip you can have out: it burns when somebody is home,
// is dark while they are away, and flickers red when they did not come back. You see them leave through the Waygate with a light, and come home and set down what they found. Drawn in 5l-lantern-town.js
const sqAt=(u,v)=>{const [x,y]=seen2(u,v);return[(42+x+.5)*CELL,(42+y+.5)*CELL];}; // cells from the great lantern, the way you see them
const YARDAT=[-4.95,1.05],SPOTAT=[[-3.3,.5],[-2.75,-.75],[-2.95,1.5],[-3.7,-1.5]],PILEAT=[[-.5,.28],[-.58,-.12],[.55,.25],[-.6,-.1]]; // the cart, where people stand, and where their pile lies beside them
const lampPole=i=>sqAt(-5.15+.55*i,-.25); // the lanterns stand in a row behind the cart
// what stands there for every step of the cart: model, place from the middle, size, height, turn
const YARDS=[
  [['crate',-.1,0,.62,0,.3],['bags',.38,-.08,.5,0,1]],
  [['cart',0,0,1.05,0,0],['crate',.02,.55,.5,0,.5]],
  [['cart',0,0,1.15,0,0],['crate',.05,.6,.55,0,.4],['bags',.55,.5,.5,0,1.2],['pack',-.06,-.02,.7,.86,.5]],
  [['cart',0,0,1.28,0,0],['crate',-.05,.66,.6,0,.4],['bags',.5,.6,.55,0,1.2],['barrel',-.55,.5,.72,0,0],['pack',-.2,0,.72,.95,.4],['crate',.14,0,.42,.95,.2]],
  [['cart',0,0,1.4,0,0],['crate',-.05,.7,.66,0,.4],['crate',-.03,.7,.42,1.13,.9],['bags',.52,.64,.6,0,1.2],['barrel',-.6,.55,.78,0,0],['pack',-.22,0,.78,1.04,.4],['crate',.12,.02,.46,1.04,.2]],
  [['cart',0,0,1.42,0,0],['crate',-.05,.74,.7,0,.4],['crate',-.03,.74,.46,1.2,.9],['bags',.54,.68,.66,0,1.2],['barrel',-.6,.58,.8,0,0],['barrel',-.86,.3,.72,0,1],['pack',-.26,0,.82,1.06,.4],['crate',.06,.02,.5,1.06,.2],['chest',.3,.03,.4,1.06,.2]]];
// what they set down, by what it is worth
const HAULS=[[0,[['pack',0,0,.8,0,.6]]],[300,[['pack',0,0,.85,0,.6],['bags',-.22,.2,.42,0,.2]]],[1500,[['crate',0,0,.55,0,.4],['pack',.1,.32,.8,0,.9],['bags',-.3,.24,.45,0,.2]]],
  [6000,[['crate',0,0,.62,0,.4],['crate',.02,0,.4,1.06,.9],['pack',.12,.36,.85,0,.9],['bags',-.34,.28,.5,0,.2]]],[20000,[['crate',0,0,.68,0,.4],['chest',0,.02,.62,1.16,0],['barrel',-.38,.08,.68,0,0],['pack',.14,.4,.9,0,.9],['bags',-.3,.42,.55,0,.2]]]];
let homers=[],lampYd=null,lampHook=[]; // lampHook: which trip each lantern stands for
const lampPut=(u,v,L)=>{const l=L.map(([k,a,b,s,h,r])=>{const p=sqAt(u+a,v+b);return{k,x:p[0],y:p[1],r:(k==='cart'?look(1,.12):DOWN+r),s,h};});World.props.push(...l);R3.propX=1e9;return l;};
const lampDrop=l=>{if(l&&l.length){World.props=World.props.filter(p=>!l.includes(p));R3.propX=1e9;}};
// the villagers of the town walk around this place, and not through it
const lampClear=(x,y,X,Y)=>{if(!lampYd)return true;const [a,b]=sqAt(-3.3,.3),R=1.9*CELL;if(Math.hypot(x-a,y-b)<R)return true;const dx=X-x,dy=Y-y,k=clamp(((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x+dx*k-a,y+dy*k-b)>R;};
function lampYard(){const n=clamp(prog.exp.cart|0,0,YARDS.length-1);if(lampYd&&lampYd.n===n&&World.props.includes(lampYd.l[0]))return;const grew=lampYd&&World.props.includes(lampYd.l[0]);if(grew)lampDrop(lampYd.l);else lampNow.length=0;
  lampYd={n,l:lampPut(...YARDAT,YARDS[n])};const w=n?.75:.5,h=n?.5:.4; // nobody walks through it
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const u=(x-y)*Math.SQRT1_2,v=(x+y)*Math.SQRT1_2,i=(42+y)*GN+42+x;if(World.cells[i]===1&&Math.abs(u-YARDAT[0])<=w&&Math.abs(v-YARDAT[1])<=h)World.cells[i]=2;}
  for(let y=34;y<51;y++)for(let x=34;x<51;x++){const C=World.cells,i=y*GN+x;if(C[i]===1&&[1,-1,GN,-GN].every(d=>C[i+d]!==1))C[i]=2;} // and no pocket is left behind it
  if(grew){const p=sqAt(...YARDAT);FX.ring(p[0],p[1],110,0xffc060);}}
function lampTown(){homers=homers.filter(h=>World.folk.includes(h));if(!lampOpen()&&!prog.exp.trips.length){lampYd=null;return;}lampYard();lampHooks();
  for(const e of prog.exp.trips)if(e.st==='home'&&!homers.some(h=>h.trip===e)){const old=homers.find(h=>h.who===e.who);if(old)lampGone(old);
    const spot=[0,1,2,3].find(i=>!homers.some(h=>h.spot===i))||0,n=homers.filter(h=>h.road.length).length,to=SPOTAT[spot],p=sqAt(...e.met?to:[0,-7.4-1.3*n]); // one behind the other, never inside each other
    const h={m:CREW[e.who].m,who:e.who,own:1,x:p[0],y:p[1],face:DOWN,t:1e9,s:.4+.2*spot,walk:0,go:null,trip:e,spot,light:e.met?0:1,road:e.met?[]:[[-.3,-5],[-2,-2.5],[-2.6,-1.3],to].map(q=>sqAt(...q))};homers.push(h);World.folk.push(h);if(e.met)lampPack(h);}}
const lampGone=h=>{lampDrop(h.pile);homers=homers.filter(q=>q!==h);World.folk=World.folk.filter(w=>w!==h);};
// a legendary or anything rarer shines through the cloth
function haulGlow(l){let g=null;for(const q of l){const r=q.k==='item'&&q.it?q.it.rarity:'';if(q.k==='shard'?DEEPONLY.includes(q.id):r==='star'||!['item','glim','prism','shard','key'].includes(q.k))return[1.7,.16,.14];if(r==='relic'||q.it&&q.it.affixes&&q.it.affixes.some(a=>a.bx))g=[1.6,.42,.06];}return g;}
function lampPack(h){if(h.pile)lampDrop(h.pile);const e=h.trip,v=(e.val||0)*(e.part?.35:1),[a,b]=SPOTAT[h.spot],[c,d]=PILEAT[h.spot];h.loot=e.loot;h.pile=lampPut(a+c,b+d,HAULS.filter(q=>v>=q[0]).pop()[1]);h.pack=h.pile[0];h.glow=haulGlow(e.loot);}
// every trip keeps its own lantern until it is over
function lampHooks(){const T=prog.exp.trips;for(let i=0;i<lampHook.length;i++)if(lampHook[i]&&!T.includes(lampHook[i]))lampHook[i]=null;for(const t of T)if(!lampHook.includes(t)){const i=[0,1,2,3].find(i=>!lampHook[i]);if(i!==undefined)lampHook[i]=t;}}
const lampBurn=t=>!t?1:t.st==='away'?0:t.st==='home'?t.met||!homers.some(h=>h.trip===t)?1:0:2; // 0 dark, 1 burning, 2 something is wrong
// one step along the road. They go around you, so you can never hold them up
function lampWalk(w,dt){while(w.road.length&&Math.hypot(w.road[0][0]-w.x,w.road[0][1]-w.y)<8)w.road.shift();const g=w.go=w.road[0]||null;if(!g)return true;let dx=g[0]-w.x,dy=g[1]-w.y,l=Math.hypot(dx,dy);dx/=l;dy/=l;const px=P.x-w.x,py=P.y-w.y,d=Math.hypot(px,py);
  if(d<60&&dx*px+dy*py>0){if(l<60)w.road.shift();else{const s=dx*py-dy*px>0?1:-1,k=1.6*(1-d/60)+.5;[dx,dy]=[dx+dy*s*k,dy-dx*s*k];const n=Math.hypot(dx,dy);dx/=n;dy/=n;}}
  const s=Math.min(62*dt,l);w.x+=dx*s;w.y+=dy*s;w.walk+=s*U;turnTo(w,Math.atan2(dy,dx),dt);return false;}
function stepLamp(dt){if(G.mode!=='town'||!lampYd)return;lampYard();lampHooks();
  for(const w of World.folk.slice())if(w.own&&!homers.includes(w)&&lampWalk(w,dt)){FX.ring(w.x,w.y,90,0x80b0ff);SND.portal();World.folk=World.folk.filter(q=>q!==w);}
  for(const h of homers){const e=h.trip;
    if(e&&(!prog.exp.trips.includes(e)||e.st!=='home')){lampDrop(h.pile);h.pile=h.pack=h.glow=h.trip=null;h.road=[];h.go=null;h.light=0;continue;} // unpacked. They stay by the cart until they are sent again
    if(e&&h.pile&&h.loot!==e.loot)lampPack(h);
    if(lampWalk(h,dt)){if(e&&!e.met){e.met=1;h.light=0;lampPack(h);FX.ring(h.x,h.y,90,0xffc060);SND.trophy();UI.banner(`${CREW[e.who].n} is home`,e.full?'Safe, and with everything':'Talk to Hessa at the great lantern','#ffd890',3);}
      turnTo(h,Math.hypot(P.x-h.x,P.y-h.y)<110?Math.atan2(P.y-h.y,P.x-h.x):DOWN-.2,dt*.6);}}}
// you see them go: they take the light and walk out through the Waygate
function lampLeave(k){const old=homers.find(h=>h.who===k),i=old?old.spot:[0,1,2,3].find(i=>!homers.some(h=>h.spot===i))||0,p=old?[old.x,old.y]:sqAt(...SPOTAT[i]);if(old)lampGone(old);
  const w={m:CREW[k].m,who:k,own:1,light:1,x:p[0],y:p[1],face:DOWN,t:1e9,s:.4,walk:0,go:null,road:[[-2.6,-1.3],[-2,-2.5],[-.3,-5],[0,-14.2]].map(q=>sqAt(...q))};World.folk.push(w);lampHooks();after(.1,()=>FX.ring(w.x,w.y,60,0xffc060));}
