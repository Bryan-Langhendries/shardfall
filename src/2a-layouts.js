// ============================================================ the shape of a level. Each one plays differently: long roads, open fields, rings, islands
// a shape paints open cells and names its rooms. The first room is where you arrive, the last is where the Guardian waits
const SHAPES={
  // one round room for a great boss, with a short way in
  arena(d,s){const a=rnd(0,TAU),S={x:42+Math.cos(a)*21,y:42+Math.sin(a)*21,r:4.4};d.disc(42,42,12.5);d.disc(S.x,S.y,4.4);d.road([[S.x,S.y],[42,42]],2);return[S,{x:42,y:42,r:11}];},
  // straight halls and square rooms
  halls(d,s){const n=4,g=16.5,rooms=[],id=(x,y)=>y*n+x,C=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)C.push({x:17+x*g+rnd(-1.5,1.5),y:17+y*g+rnd(-1.5,1.5),w:ri(4,6),h:ri(4,6)});
    const seen=new Set([0]),st=[0],way=[];while(seen.size<n*n&&st.length){const c=st[st.length-1],x=c%n,y=c/n|0,o=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&!seen.has(id(a,b)));if(!o.length){st.pop();continue;}const q=pick(o),k=id(...q);seen.add(k);way.push([c,k]);st.push(k);}
    const links=C.map(()=>[]);for(const [a,b] of way){links[a].push(b);links[b].push(a);}const far=[-1];const go=(k,p,l)=>{if(l>far[0]){far[0]=l;far[1]=k;}for(const q of links[k])if(q!==p)go(q,k,l+1);};go(0,-1,0);const B=far[1];C[0].w=C[0].h=4;C[B].w=C[B].h=8;
    // dead ends are left out until the level has the right size
    let drop=Math.round((1-s)*7)+2;for(let t=0;t<9&&drop>0;t++)for(let k=1;k<n*n&&drop>0;k++)if(k!==B&&links[k].length===1){const q=links[k][0];links[q]=links[q].filter(v=>v!==k);links[k]=[];C[k].off=true;drop--;}
    C.forEach((r,k)=>{if(r.off)return;d.box(r.x-r.w,r.y-r.h,r.x+r.w,r.y+r.h);if(k&&k!==B&&r.w>4&&r.h>4)for(const [a,b] of [[-1,-1],[1,1],[-1,1],[1,-1]])d.pillar(r.x+a*2.6,r.y+b*2.6);for(const q of links[k])if(q>k)d.road([[r.x,r.y],Math.random()<.5?[C[q].x,r.y]:[r.x,C[q].y],[C[q].x,C[q].y]],1.7);});
    return[{x:C[0].x,y:C[0].y,r:4},...C.filter((r,k)=>k&&k!==B&&!r.off).map(r=>({x:r.x,y:r.y,r:5})),{x:C[B].x,y:C[B].y,r:8}];},
  // one great open field with rocks to run around
  field(d,s){const R=19+4.5*s,p=rnd(0,TAU),a=rnd(0,TAU);d.blob(42,42,R,p,.1);const S={x:42+Math.cos(a)*(R-3),y:42+Math.sin(a)*(R-3),r:5},B={x:42-Math.cos(a)*(R-1),y:42-Math.sin(a)*(R-1),r:9};d.disc(S.x,S.y,5);d.disc(B.x,B.y,9);
    const rocks=[];for(let t=0;t<200&&rocks.length<13;t++){const b=rnd(0,TAU),l=Math.sqrt(Math.random())*(R-4),x=42+Math.cos(b)*l,y=42+Math.sin(b)*l,r=rnd(1.4,3.1);if(Math.hypot(x-S.x,y-S.y)<9||Math.hypot(x-B.x,y-B.y)<13||rocks.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+r+4))continue;rocks.push([x,y,r]);d.hole(x,y,r);}return[S,{x:42,y:42,r:8},B];},
  // a road all the way around, and the Guardian in the middle
  ring(d,s){const R=21+3*s,w=2.7+s,a=rnd(0,TAU),at=b=>({x:42+Math.cos(b)*R,y:42+Math.sin(b)*R}),rooms=[];d.arc(42,42,R,0,TAU,w);d.disc(42,42,9.2);for(let i=1;i<6;i++){const q=at(a+i*TAU/6);d.disc(q.x,q.y,rnd(4.6,6));rooms.push({...q,r:5});}
    const S={...at(a),r:4.6};d.disc(S.x,S.y,4.6);const e=at(a+Math.PI);d.road([[e.x,e.y],[42,42]],2);return[S,...rooms,{x:42,y:42,r:9.2}];},
  // one long winding road with places to rest beside it
  road(d,s){const n=s>.85?5:4,rows=[],flip=Math.random()<.5,L=[];for(let i=0;i<n;i++){const y=15+i*(54/(n-1)),a=[15,y],b=[69,y];rows.push(i%2?[b,a]:[a,b]);}const pts=rows.flat().map(([x,y])=>{x+=rnd(-2,2);y+=rnd(-1.5,1.5);return flip?[y,x]:[x,y];});
    d.road(pts,2.35,.9);const S={x:pts[0][0],y:pts[0][1],r:4.6},e=pts[pts.length-1],B={x:e[0],y:e[1],r:8.4};d.disc(S.x,S.y,4.6);d.disc(B.x,B.y,8.4);
    for(let i=0;i<pts.length-1;i++){const k=rnd(.35,.65),x=lerp(pts[i][0],pts[i+1][0],k),y=lerp(pts[i][1],pts[i+1][1],k);if(Math.hypot(x-B.x,y-B.y)>14){d.disc(x,y,rnd(4,5));L.push({x,y,r:4.5});}}return[S,...L,B];},
  // round islands with narrow bridges between them
  isles(d,s){const n=Math.round(7+4*s),I=[];for(let t=0;t<3000&&I.length<n;t++){const x=rnd(15,69),y=rnd(15,69),r=rnd(5,6.8);if(I.every(q=>Math.hypot(q.x-x,q.y-y)>15.5))I.push({x,y,r});}
    const inT=[0],E=[];while(inT.length<I.length){let b=null;for(const i of inT)for(let j=0;j<I.length;j++)if(!inT.includes(j)){const l=Math.hypot(I[i].x-I[j].x,I[i].y-I[j].y);if(!b||l<b[2])b=[i,j,l];}inT.push(b[1]);E.push(b);}
    const far=k=>{const D=I.map(()=>-1);D[k]=0;const q=[k];while(q.length){const a=q.pop();for(const [i,j,l] of E)for(const [u,v] of [[i,j],[j,i]])if(u===a&&D[v]<0){D[v]=D[a]+l;q.push(v);}}return D.indexOf(Math.max(...D));},a=far(0),b=far(a);I[a].r=4.8;I[b].r=8.8;for(const r of I)d.disc(r.x,r.y,r.r);for(const [i,j] of E)d.road([[I[i].x,I[i].y],[I[j].x,I[j].y]],1.25);
    return[I[a],...I.filter((_,i)=>i!==a&&i!==b),I[b]];},
  // a cathedral: one long nave between pillars, with chapels on both sides
  nave(d,s){const flip=Math.random()<.5,L=26+5*s,q=(x,y)=>flip?[y,x]:[x,y],box=(a,b,c,e)=>{const [x0,y0]=q(a,b),[x1,y1]=q(c,e);d.box(x0,y0,x1,y1);},rooms=[],pt=(x,y,r)=>{const [a,b]=q(x,y);return{x:a,y:b,r};};box(42-L,37,42+L-6,47);
    for(let x=42-L+7;x<42+L-13;x+=6)for(const y of [39,45]){const [a,b]=q(x,y);d.pillar(a,b);}
    for(let x=42-L+9,i=0;x<42+L-14;x+=13,i++)for(const e of [-1,1]){if(s<.85&&(i+(e>0))%3===2)continue;const y=42+e*13.5,w=rnd(3.8,4.8);box(x-w,y-4.6,x+w,y+4.6);const[a,b]=q(x,42),[c,f]=q(x,y);d.road([[a,b],[c,f]],1.6);rooms.push(pt(x,y,4.5));}
    const S=pt(42-L+4,42,4.6),B=pt(42+L-7,42,9);d.disc(S.x,S.y,5);d.disc(B.x,B.y,9);return[S,...rooms,B];},
  // a road that curls inward
  spiral(d,s){const a0=rnd(0,TAU),dir=Math.random()<.5?1:-1,turns=1.55+.3*s,pts=[],R=25;for(let k=0;k<=1.0001;k+=.02){const a=a0+dir*k*turns*TAU,r=lerp(R,4,k);pts.push([42+Math.cos(a)*r,42+Math.sin(a)*r]);}d.road(pts,2.5);const L=[];for(let i=7;i<34;i+=7){d.disc(pts[i][0],pts[i][1],3.6);L.push({x:pts[i][0],y:pts[i][1],r:4});}d.disc(pts[0][0],pts[0][1],4.8);d.disc(42,42,8);return[{x:pts[0][0],y:pts[0][1],r:4.8},...L,{x:42,y:42,r:8}];},
};
// the ten levels of every act, chosen to go with their names. Caves are the winding rooms the game always had
const ACTSHAPE=[
  ['cave','cave','halls','field','cave','road','halls','ring','road','nave'],
  ['cave','nave','road','halls','isles','road','cave','ring','spiral','isles'],
  ['cave','field','halls','isles','ring','cave','road','spiral','field','isles'],
  ['cave','spiral','halls','ring','field','road','cave','isles','road','ring'],
  ['halls','road','cave','nave','field','road','isles','field','spiral','ring'],
  ['cave','road','ring','field','nave','isles','field','road','halls','spiral'],
];
const SHAPEN={cave:'Winding caves',halls:'Halls and chambers',field:'Open field',ring:'Ring road',road:'Long road',isles:'Islands and bridges',nave:'Great cathedral',spiral:'Spiral',arena:'One great arena'};
const shapeOf=I=>I.shape||(I.rift?Object.keys(SHAPEN)[(I.rift*5+3)%8]:ACTSHAPE[I.act][(I.L-1)%10]);
// paints a shape into the grid. Returns false when the Guardian cannot be reached, so that another try follows
function carve(kind,s){
  const C=World.cells;C.fill(0);World.pillars=[];const IN=(x,y)=>x>8&&y>8&&x<GN-9&&y<GN-9,set=(x,y,v)=>{if(IN(x,y))C[y*GN+x]=v;},col=[];
  const each=(x,y,r,f)=>{for(let b=Math.floor(y-r);b<=y+r;b++)for(let a=Math.floor(x-r);a<=x+r;a++)f(a,b,Math.hypot(a-x,b-y));};
  // shapes are drawn around 42,42. Here they get their real place and size
  const K=kind==='arena'||kind==='mist'?1:WIDE,M=GN/2,at=v=>M+(v-42)*K;
  const d={disc:(x,y,r)=>each(at(x),at(y),r*K,(a,b,l)=>{if(l<=r*K)set(a,b,1);}),hole:(x,y,r)=>each(at(x),at(y),r*K,(a,b,l)=>{if(l<=r*K)set(a,b,0);}),
    blob:(x,y,r,p,k)=>each(at(x),at(y),r*K*1.3,(a,b,l)=>{const t=Math.atan2(b-at(y),a-at(x));if(l<=r*K*(1+k*Math.sin(3*t+p)+k*.6*Math.sin(5*t+p*2)))set(a,b,1);}),
    box:(x0,y0,x1,y1)=>{for(let y=Math.round(at(y0));y<=at(y1);y++)for(let x=Math.round(at(x0));x<=at(x1);x++)set(x,y,1);},pillar:(x,y)=>col.push([Math.round(at(x)),Math.round(at(y))]),
    road:(p,w,wob=0)=>{const o=rnd(0,9);for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,e]=p[i],l=Math.hypot(c-a,e-b),n=Math.ceil(l*2);for(let k=0;k<=n;k++)d.disc(lerp(a,c,k/n),lerp(b,e,k/n),w+wob*Math.sin(o+i*3+k*.16));}},
    arc:(x,y,r,a,b,w)=>{for(let t=a;t<=b;t+=.4/r)d.disc(x+Math.cos(t)*r,y+Math.sin(t)*r,w);}};
  const rooms=SHAPES[kind](d,s).map(r=>({x:at(r.x),y:at(r.y),r:r.r*K})),B=rooms[rooms.length-1];for(let i=0;i<6;i++)if(kind!=='spiral'&&kind!=='arena')col.push([Math.round(B.x+Math.cos(i*TAU/6)*6*K),Math.round(B.y+Math.sin(i*TAU/6)*6*K)]);
  for(const [x,y] of col){let ok=true;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(C[(y+b)*GN+x+a]!==1)ok=false;if(ok){C[y*GN+x]=2;World.pillars.push({x:(x+.5)*CELL,y:(y+.5)*CELL,h:rnd(.5,1),s:Math.random()});}}
  const P2=r=>({x:(Math.round(r.x)+.5)*CELL,y:(Math.round(r.y)+.5)*CELL,r:r.r*CELL});World.rooms=rooms.map(P2);World.start=World.rooms[0];World.boss=World.rooms[World.rooms.length-1];
  if(!isOpen(World.start.x,World.start.y)||!isOpen(World.boss.x,World.boss.y))return false;const F=new Uint16Array(GN*GN);buildFlow(World.start.x,World.start.y,F);
  for(let i=0;i<C.length;i++)if(C[i]===1&&F[i]===65535)C[i]=0;return F[ci(World.boss.x,World.boss.y)]>(kind==='arena'||kind==='mist'?6:24)&&F[ci(World.boss.x,World.boss.y)]<65535;
}
// ---- side maps: special places at the Waygate, always as hard as the furthest level you reached
const SIDE={
  pit:  {n:'The Swarm Pit',     d:'The most monsters, all on one open field',lv:8, cost:1,shape:'field',m:{size:1.2,quant:15}},
  vault:{n:'The Buried Vault',  d:'Few monsters, crates and cursed chests everywhere',lv:12,cost:2,shape:'halls',m:{size:.3,quant:20},boxes:4,cache:3},
  torn: {n:'The Torn Ground',   d:'Six fissures wait to be closed',lv:18,cost:2,shape:'isles',m:{size:.7,fiss:5}},
  kings:{n:'Hall of Champions', d:'Many more rare leaders, and richer loot',lv:25,cost:3,shape:'nave',m:{elite:3.8,rar:40}},
};
