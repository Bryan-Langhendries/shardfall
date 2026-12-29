// ============================================================ dungeon: a grid of open cells carved from rooms and corridors
const CELL=50, GN=94, WIDE=1.12; // WIDE: how much roomier a level is than the shapes are drawn
const World={cells:new Uint8Array(GN*GN),seen:new Uint8Array(GN*GN),flow:new Uint16Array(GN*GN),rooms:[],start:null,boss:null,pillars:[],fires:[],floorCount:0};
const ci=(x,y)=>Math.floor(y/CELL)*GN+Math.floor(x/CELL);
const isOpen=(x,y)=>x>0&&y>0&&x<GN*CELL&&y<GN*CELL&&World.cells[ci(x,y)]===1;
function genMap(want0=10,shape='cave'){
  const C=World.cells;let made=false;World.area=shape==='arena'||shape==='mist'?1:WIDE*WIDE;if(shape!=='cave')for(let i=0;i<30&&!made;i++)made=carve(shape,clamp((want0-3)/5,.4,1));
  if(!made)for(let tries=0;;tries++){
    C.fill(0);const rooms=[];const want=want0+ri(0,1);
    for(let t=0;t<600&&rooms.length<want;t++){const x=ri(12,GN-13),y=ri(12,GN-13);if(rooms.every(r=>Math.hypot(r.x-x,r.y-y)>15.5*WIDE))rooms.push({x,y,r:rnd(5,7.8)*WIDE,links:[]});}
    if(rooms.length<Math.min(want0,8))continue;
    // minimum spanning tree, then the two rooms farthest apart become start and boss
    const inT=[0],edges=[];while(inT.length<rooms.length){let b=null;for(const i of inT)for(let j=0;j<rooms.length;j++)if(!inT.includes(j)){const d=Math.hypot(rooms[i].x-rooms[j].x,rooms[i].y-rooms[j].y);if(!b||d<b.d)b={i,j,d};}inT.push(b.j);edges.push(b);rooms[b.i].links.push([b.j,b.d]);rooms[b.j].links.push([b.i,b.d]);}
    const far=s=>{const D=Array(rooms.length).fill(-1);D[s]=0;const q=[s];while(q.length){const a=q.pop();for(const [b,d] of rooms[a].links)if(D[b]<0){D[b]=D[a]+d;q.push(b);}}let m=0;D.forEach((d,i)=>{if(d>D[m])m=i;});return m;};
    const a=far(0),b=far(a);if(a===b)continue;rooms[a].r=5.2*WIDE;rooms[b].r=9.6*WIDE;
    // one or two shortcuts make loops
    const extra=[];for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)if(i!==b&&j!==b&&!rooms[i].links.some(l=>l[0]===j))extra.push({i,j,d:Math.hypot(rooms[i].x-rooms[j].x,rooms[i].y-rooms[j].y)});
    extra.sort((p,q)=>p.d-q.d);edges.push(...extra.slice(0,2));
    const open=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>2&&y>2&&x<GN-3&&y<GN-3)C[y*GN+x]=1;};
    for(const r of rooms){const p=rnd(0,TAU),q=rnd(0,TAU);for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const an=Math.atan2(y,x);if(Math.hypot(x,y)<r.r*(1+.14*Math.sin(3*an+p)+.09*Math.sin(5*an+q)))open(r.x+x,r.y+y);}}
    for(const e of edges){const A=rooms[e.i],B=rooms[e.j],w=rnd(1.5,2.3)*WIDE,bend=rnd(-5,5),nx=-(B.y-A.y)/e.d,ny=(B.x-A.x)/e.d;
      for(let k=0;k<=1;k+=.012){const o=Math.sin(k*Math.PI)*bend,x=lerp(A.x,B.x,k)+nx*o,y=lerp(A.y,B.y,k)+ny*o;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(Math.hypot(dx,dy)<=w)open(x+dx,y+dy);}}
    // pillars stand alone inside the larger rooms
    World.pillars=[];
    rooms.forEach((r,i)=>{if(r.r<5.8*WIDE||i===a)return;const n=i===b?6:ri(2,5);for(let k=0;k<n;k++){const an=k/n*TAU+(i===b?0:rnd(-.3,.3)),d=i===b?6.3*WIDE:r.r*rnd(.45,.65),x=Math.round(r.x+Math.cos(an)*d),y=Math.round(r.y+Math.sin(an)*d);
      let ok=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(C[(y+dy)*GN+x+dx]!==1)ok=false;if(ok){C[y*GN+x]=2;World.pillars.push({x:(x+.5)*CELL,y:(y+.5)*CELL,h:rnd(.5,1),s:Math.random()});}}});
    const P2=r=>({x:(r.x+.5)*CELL,y:(r.y+.5)*CELL,r:r.r*CELL});
    World.rooms=rooms.map(P2);World.start=P2(rooms[a]);World.boss=P2(rooms[b]);
    break;
  }
  World.floorCount=0;World.fires=[];World.props=[];
  for(let y=1;y<GN-1;y++)for(let x=1;x<GN-1;x++){const i=y*GN+x;if(C[i]!==1)continue;World.floorCount++;
    // braziers sit against the far walls, where the camera sees them
    if((C[i-GN]===0||C[i-1]===0)&&Math.random()<.09){const px=(x+.5)*CELL,py=(y+.5)*CELL;if(World.fires.every(f=>Math.hypot(f.x-px,f.y-py)>260))World.fires.push({x:px-(C[i-1]===0?14:0),y:py-(C[i-GN]===0?14:0),s:Math.random()});}}
  World.seen.fill(0);
}
const _q=new Int32Array(GN*GN);
function buildFlow(x,y,out=World.flow){
  out.fill(65535);const s=ci(x,y);if(World.cells[s]!==1)return;let h=0,t=0;_q[t++]=s;out[s]=0;const C=World.cells;
  while(h<t){const c=_q[h++],d=out[c]+1;for(const n of [c-1,c+1,c-GN,c+GN])if(C[n]===1&&out[n]>d){out[n]=d;_q[t++]=n;}}
}
function flowDir(x,y){ // unit vector toward the player along open cells
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL),C=World.cells,F=World.flow;let b=F[cy*GN+cx],bx=0,by=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const n=(cy+dy)*GN+cx+dx;if(C[n]!==1)continue;if(dx&&dy&&(C[cy*GN+cx+dx]!==1||C[(cy+dy)*GN+cx]!==1))continue;if(F[n]<b||(F[n]===b&&b<65535&&!bx&&!by&&false)){b=F[n];bx=dx;by=dy;}}
  if(!bx&&!by)return[0,0];const tx=(cx+bx+.5)*CELL-x,ty=(cy+by+.5)*CELL-y,l=Math.hypot(tx,ty)||1;return[tx/l,ty/l];
}
const _tf=new Uint16Array(GN*GN);let _tg=null;
function flowTo(o){ // walk around things toward a goal
  if(_tg!==o){_tg=o;buildFlow(o.x,o.y,_tf);}const keep=World.flow;World.flow=_tf;const v=flowDir(P.x,P.y);World.flow=keep;return v;}
function los(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/18);for(let i=1;i<n;i++)if(!isOpen(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true;}
function collide(e,r){ // push a circle out of blocked cells
  const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<GN&&Y<GN&&World.cells[Y*GN+X]===1)continue;
    const x0=X*CELL,y0=Y*CELL,nx=clamp(e.x,x0,x0+CELL),ny=clamp(e.y,y0,y0+CELL);let ox=e.x-nx,oy=e.y-ny,d=Math.hypot(ox,oy);
    if(d>=r)continue;
    if(d>.001){e.x=nx+ox/d*r;e.y=ny+oy/d*r;}
    else{const l=e.x-x0,rr=x0+CELL-e.x,t=e.y-y0,b=y0+CELL-e.y,m=Math.min(l,rr,t,b);if(m===l)e.x=x0-r;else if(m===rr)e.x=x0+CELL+r;else if(m===t)e.y=y0-r;else e.y=y0+CELL+r;}}
}
function moveBy(e,dx,dy,r){ // long steps are split so nothing tunnels through a wall
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/18));for(let i=0;i<n;i++){const ox=e.x,oy=e.y;e.x+=dx/n;e.y+=dy/n;collide(e,r);if(!isOpen(e.x,e.y)){e.x=ox;e.y=oy;break;}}
}
function openNear(x,y,sx,sy){ // nearest open point on the way back to a safe source
  for(let k=0;k<=1;k+=.1){const a=lerp(x,sx,k),b=lerp(y,sy,k);if(isOpen(a,b))return[a,b];}return[sx,sy];}
function reveal(x,y){const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++)if(dx*dx+dy*dy<100){const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<GN&&Y<GN)World.seen[Y*GN+X]=1;}}
