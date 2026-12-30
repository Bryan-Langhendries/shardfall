// ============================================================ the Mist Ship in town: she hangs over a pool of mist beside Hessa, larger with every step of the hold. You see her leave, the place stays empty while she is out, and you see her come in. Drawn in 5l-lantern-town.js
const sqAt=(u,v)=>{const [x,y]=seen2(u,v);return[(42+x+.5)*CELL,(42+y+.5)*CELL];}; // cells from the great lantern, the way you see them
const DOCK=[-4.75,1.25],QUAY=[['crate',-1.2,.62,.55,0,.4],['bags',-.8,.78,.5,0,1.2],['barrel',1.22,.5,.7,0,0]];
let lampYd=null,shipK=1; // shipK: 1 at the quay, 0 gone into the mist
const shipIn=()=>{const t=theShip();return !t||t.st==='home';}; // at the quay
// the villagers of the town walk around this place, and not through it
const lampClear=(x,y,X,Y)=>{if(!lampYd)return true;const [a,b]=sqAt(-4,.9),R=2*CELL;if(Math.hypot(x-a,y-b)<R)return true;const dx=X-x,dy=Y-y,k=clamp(((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x+dx*k-a,y+dy*k-b)>R;};
function lampTown(){lampYd=null;if(!lampOpen())return;const [x,y]=sqAt(...DOCK),t=theShip();lampYd={x,y};shipK=t&&t.st==='home'&&!t.met?0:shipIn()?1:0;
  World.props.push(...QUAY.map(([k,a,b,s,h,r])=>{const p=sqAt(DOCK[0]+a,DOCK[1]+b);return{k,x:p[0],y:p[1],r:DOWN+r,s,h};}));R3.propX=1e9;
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const u=(x-y)*Math.SQRT1_2,v=(x+y)*Math.SQRT1_2,i=(42+y)*GN+42+x;if(World.cells[i]===1&&Math.abs(u-DOCK[0])<=1.2&&Math.abs(v-DOCK[1])<=.6)World.cells[i]=2;} // nobody walks through it
  for(let y=34;y<51;y++)for(let x=34;x<51;x++){const C=World.cells,i=y*GN+x;if(C[i]===1&&[1,-1,GN,-GN].every(d=>C[i+d]!==1))C[i]=2;}} // and no pocket is left behind it
function stepLamp(dt){if(G.mode!=='town')return;if(!lampYd){if(lampOpen())lampTown();return;}const on=shipIn(),was=shipK;shipK=clamp(shipK+(on?dt/3.2:-dt/3.2),0,1);const t=theShip();
  if(on&&t&&!t.met&&shipK>=1){t.met=1;FX.ring(lampYd.x,lampYd.y,150,0xffc060);SND.trophy();if(!anyOpen())UI.banner('Your ship is home','Talk to Hessa','#ffd890',3);}}
