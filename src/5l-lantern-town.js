// ============================================================ the ship, the ore in the walls, and the small lantern your miners put down. No real light: each has a glow of its own and a warm patch on the ground
MODELS.crook=()=>{const o=blank(),m='#3a332e';limb(o,[0,0,0],[0,1.5,0],.05,.04,'#4a3b30');limb(o,[0,1.46,0],[.34,1.58,0],.03,.025,m);part(o,CONE4,m,{p:[.34,1.36,0],s:[.2,.16,.2],r:[0,.785,0]});part(o,BOX,'#ffffff',{p:[.34,1.12,0],s:[.2,.32,.2],e:1});part(o,BOX,m,{p:[.34,.94,0],s:[.27,.06,.27]});return o;};
// a vein: broken rock at the foot of the wall, and what shines in it. It looks along x
MODELS.vein=()=>{const o=blank(),R=['#4d4a50','#3f3d44','#5a565c'];for(const [x,y,z,s,k] of [[-.25,.45,0,.85,0],[-.2,.35,.75,.62,1],[-.2,.3,-.8,.58,2],[-.4,1.2,.25,.62,1],[-.42,1.1,-.45,.52,0],[.25,.1,.45,.32,2],[.3,.08,-.4,.28,1]])part(o,ICO,R[k],{p:[x,y,z],s:[s*.75,s,s],r:[x*7,z*3,y*5]});
  for(const [x,y,z,l,w,a,b] of [[.28,.85,.05,.95,.2,-.75,.1],[.2,1.35,.4,.72,.16,-.5,.35],[.2,1.3,-.45,.66,.15,-.55,-.4],[.32,.5,.62,.6,.15,-1,.5],[.34,.45,-.62,.55,.14,-1.05,-.5],[0,1.85,.05,.5,.12,-.2,.1],[.5,.32,.1,.36,.11,-1.2,.1]])part(o,OCT,'#ffffff',{p:[x,y,z],s:[w,l*.62,w],r:[b,0,a],e:1});return o;};
// the hull is drawn over ribs: how far along, half as wide as, how deep, and how high its edge is
MODELS.mship=()=>{const o=blank(),W=['#5b3c24','#4a301c','#6d4a2c'],D='#33241a',B='#b08a48',S=[[-2.5,.62,.75,1.55],[-1.9,.86,1.05,1.2],[-1,1,1.2,1],[0,1.02,1.25,.95],[1,.9,1.15,1.02],[1.9,.52,.85,1.28],[2.65,.06,.3,1.75]];
  const q=(a,b,c,d,k)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));part(o,g,k);};
  const rib=([x,w,d,h])=>[[x,h,-w],[x,h-d*.5,-w*.92],[x,h-d,-w*.4],[x,h-d,w*.4],[x,h-d*.5,w*.92],[x,h,w]];
  for(let i=0;i<S.length-1;i++){const a=rib(S[i]),b=rib(S[i+1]);for(let j=0;j<5;j++)q(a[j],b[j],b[j+1],a[j+1],W[(i+j*2)%3]);
    for(const s of [0,5])limb(o,a[s],b[s],.07,.07,B);}
  {const a=rib(S[0]);q(a[0],a[1],a[4],a[5],D);q(a[1],a[2],a[3],a[4],D);limb(o,a[0],a[5],.07,.07,B);} // the stern
  part(o,BOX,D,{p:[-.2,.78,0],s:[3.6,.06,1.7]});part(o,BOX,W[2],{p:[-1.95,1.35,0],s:[.9,.08,1.45]});part(o,BOX,W[0],{p:[-1.95,1.05,0],s:[.8,.6,1.2]});
  limb(o,[-.35,.7,0],[-.35,4.1,0],.09,.06,D);limb(o,[-.35,3.5,-1.25],[-.35,3.5,1.25],.05,.05,D);for(let i=0;i<6;i++){const z=-1.05+i*.42;part(o,ICO,'#8d8570',{p:[-.3,3.36+(i%2)*.04,z],s:[.17,.17,.26]});} // a rolled sail
  for(const z of [-.9,.9]){limb(o,[-.35,3.9,0],[-.9,1.05,z],.015,.015,D);limb(o,[-.35,3.9,0],[.5,1,z],.015,.015,D);}limb(o,[-.35,4,0],[2.55,1.8,0],.015,.015,D);
  limb(o,[2.3,1.35,0],[3.15,2.35,0],.07,.05,D);limb(o,[3.15,2.35,0],[3.4,2.3,0],.04,.03,D);part(o,CONE4,B,{p:[3.4,2.12,0],s:[.32,.24,.32],r:[0,.785,0]});part(o,BOX,'#ffffff',{p:[3.4,1.72,0],s:[.34,.58,.34],e:1});part(o,BOX,B,{p:[3.4,1.4,0],s:[.44,.07,.44]}); // her lantern
  for(const x of [-1.4,-.6,.3,1.1])for(const s of [-1,1])part(o,OCT,'#ffffff',{p:[x,.62,s*(x>1?.86:1)],s:[.09,.09,.05],e:1});return o;};
const LGLOW=[2.9,1.75,.62],LRED=[2.7,.5,.1],SHIPS=[.74,.8,.87,.94,1.01,1.08],oreGlow=(k,x=1.5)=>H3(parseInt(ORE[k].c.slice(1),16)).map(v=>(v*v*1.1+.06)*x);
function drawLampTown(put,ground,t,dt){const M=(k,n)=>R3[k]||(R3[k]=new Crowd(k,n,{tint:true,shadow:k!=='crook'})),C=M('crook',12),S=M('mship',1),O=M('vein',14);C.begin();S.begin();O.begin();const near=(x,y,d=760)=>Math.hypot(x-camTarget.x,y-camTarget.y)<d;
  if(G.mode==='town'&&lampYd&&G.state!=='title'){const {x,y}=lampYd,e=theShip(),lost=e&&['lost','ready'].includes(e.st),k=shipK*shipK*(3-2*shipK),s=SHIPS[digLv('hold')];
    for(let i=0;i<6;i++){const a=i*TAU/6+t*.13;ground(x+Math.cos(a)*62,y+Math.sin(a)*62,118,96,0,0,lost?[.6,.12,.08]:[.3,.42,.55],.32,a,.06+i*.008);} // the mist she lies on
    if(k>.01){const go=1-k,f=lost?0:1+.06*Math.sin(t*6),[gx,gy]=seen2(-1,-.3),[u,v]=[x+gx*go*go*620,y+gy*go*go*620],bob=Math.sin(t*1.1)*.09;S.put(u*U,.3+bob+go*5,v*U,look(-1,-.12)+(shipIn()?go*3.1:0)+.03*Math.sin(t*.7),s*(.35+.65*k),null,[...LGLOW.map(c=>c*f*(.4+.6*k)),1]);
      ground(u-95,v+75,130*k,130*k,0,0,[1.1,.62,.22],.5*f*k);if(go>.05)for(let i=0;i<3;i++)ground(u-gx*i*40,v-gy*i*40,90,90,0,0,[.4,.5,.6],.3*k*go*4);
      if(e&&e.st==='home'){ground(x,y,150,150,0,0,[1.2,.75,.25],.4+.15*Math.sin(t*2.4));if(Math.random()<dt*6)spark(x*U+rnd(-2,2),rnd(1,2),y*U+rnd(-1,1),0,rnd(.5,1.2),0,rnd(.8,1.5),rnd(.14,.26),LGLOW,0,.3,0,1.6);}}
    const p=sqAt(DOCK[0]+1.35,DOCK[1]-.1),b=lost?.55+.3*Math.sin(t*9)+.22*Math.sin(t*23.7):1,c=lost?LRED:LGLOW;C.put(p[0]*U,0,p[1]*U,look(.55,.85),1.5,null,[...c.map(q=>q*b),1]);ground(p[0]+14,p[1]+22,90,90,0,0,lost?[1.3,.2,.04]:[1,.55,.2],.45*b);}
  if(G.mode==='level')for(const e of events){if(e.type!=='vein'||!near(e.x,e.y,900))continue;const n=G.nearVein===e,c=oreGlow(e.ore,e.state==='done'?.04:e.state==='deep'?.22+(n?.25:0):1.25+(n?.7:0)+(e.ore==='star'?.6:e.ore==='iron'?-.75:0)+.15*Math.sin(t*2+e.x)),z=e.shake>0?Math.sin(t*90)*.05:0;O.put(e.x*U+z,0,e.y*U+z,(e.side?0:Math.PI/2)+e.rot,e.s*1.05,null,[...c,1]);
    if(e.auto&&e.state==='idle'){const a=e.side?0:Math.PI/2,X=e.x+Math.cos(a)*34-Math.sin(a)*38,Y=e.y+Math.sin(a)*34+Math.cos(a)*38;C.put(X*U,0,Y*U,.6,1,null,[...LGLOW,1]);ground(X,Y,64,64,0,0,[1,.55,.2],.5);}}
  C.end();S.end();O.end();}
// the light a vein throws on the ground, and the key that mines it
{const f=drawEnc;drawEnc=(e,t,gput)=>{if(e.type!=='vein'){f(e,t,gput);return;}if(e.state==='done')return;const c=oreGlow(e.ore,e.ore==='iron'?.45:.9),n=G.nearVein===e;gput(e.x+(e.side?16:0),e.y+(e.side?0:16),78,78,0,0,c,e.state==='deep'?.18:n?.85:.5);if(e.ore==='star')gput(e.x,e.y,120,120,5,0,c,.35);if(n&&!(G.mine&&G.mine.e===e))gput(e.x+(e.side?20:0),e.y+(e.side?0:20),46,46,7,0,c,.9);};}

{const f=drawEncText;drawEncText=c=>{f(c);const e=G.nearVein;if(!e||e.state==='done'||G.mode!=='level'||anyOpen())return;const M=G.mine&&G.mine.e===e,E=ORE[e.ore],[x,y0]=project(e.x,e.y,3),D=e.state==='deep',a=D?'Dig deeper':E.n,b=D?`More and better ore. ${DEEPWAKE[e.deep||0]}% wakes monsters`:M||e.auto?`${e.left} left`:touchOn?'Tap Mine':`Press ${keyOf('use')} or click`,F=`700 17px ${FONT}`,g=`500 14px ${FONT}`,w=Math.max(tw(a,F),tw(b,g))+22,X=clamp(x,w/2+6,innerWidth-w/2-6),y=Math.max(46,y0);
  c.fillStyle='#0d0c0bdd';c.fillRect(X-w/2,y-42,w,42);c.textAlign='center';c.font=F;c.fillStyle=E.c;c.fillText(a,X,y-29);c.font=g;c.fillStyle='#dad3c4';c.fillText(b,X,y-11);if(M){c.fillStyle=E.c;c.fillRect(X-w/2,y-3,w*e.n/SWINGS[digLv('pick')],3);}};}
