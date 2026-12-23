// ============================================================ renderer (three.js). Reads the simulation, never changes it
const U=1/20; // world units to scene units
const R3={ok:false};
let scene,cam,ren;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

const hex=(h)=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];};const hexC={};const H3=h=>hexC[h]||(hexC[h]=hex(h));
const camTarget={x:0,y:0},shake={x:0,y:0};

// ---- low-poly models: parts merged into one geometry; aE = glow, aL = leg swing
function part(out,geo,col,o={}){
  let g=geo.index?geo.toNonIndexed():geo.clone();const m=new THREE.Matrix4();const e=new THREE.Euler(...(o.r||[0,0,0]));
  m.compose(V(...(o.p||[0,0,0])),o.q||new THREE.Quaternion().setFromEuler(e),V(...(typeof o.s==='number'?[o.s,o.s,o.s]:o.s||[1,1,1])));g.applyMatrix4(m);g.computeVertexNormals();
  const n=g.attributes.position.count,c=new THREE.Color(col),pos=g.attributes.position.array,nor=g.attributes.normal.array;
  for(let i=0;i<n;i++){out.p.push(pos[i*3],pos[i*3+1],pos[i*3+2]);out.n.push(nor[i*3],nor[i*3+1],nor[i*3+2]);const j=o.e?1:.88+.24*((Math.floor(i/3)*7919%17)/17);out.c.push(c.r*j,c.g*j,c.b*j);const L=typeof o.l==='function'?o.l(pos[i*3],pos[i*3+1],pos[i*3+2]):o.l||0,W=typeof o.w==='function'?o.w(pos[i*3],pos[i*3+1],pos[i*3+2]):o.w||0;out.x.push(o.e||0,L);out.w.push(W,o.h||0);}
  return out;
}
const blank=()=>({p:[],n:[],c:[],x:[],w:[]});
function toGeo(o){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));g.setAttribute('aX',new THREE.Float32BufferAttribute(o.x,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(o.w,2));return g;}
let ICO,ICO1,BOX,CONE,CONE4,CYL,OCT,TET,SPH;
function primitives(){ICO=new THREE.IcosahedronGeometry(1,0);ICO1=new THREE.IcosahedronGeometry(1,1);BOX=new THREE.BoxGeometry(1,1,1);CONE=new THREE.ConeGeometry(1,1,7);CONE4=new THREE.ConeGeometry(1,1,4);CYL=new THREE.CylinderGeometry(1,1,1,7);OCT=new THREE.OctahedronGeometry(1,0);TET=new THREE.TetrahedronGeometry(1,0);SPH=new THREE.SphereGeometry(1,10,7);}
// ---- people. One skeleton, dressed differently: h = moves with the raised hand, w = cloth that trails and sways
const UP=()=>V(0,1,0);
function limb(o,a,b,r0,r1,col,x={}){const A=V(...a),B=V(...b),d=A.clone().sub(B),l=d.length();return part(o,new THREE.CylinderGeometry(r0,r1,l,x.seg||8),col,{...x,p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],q:new THREE.Quaternion().setFromUnitVectors(UP(),d.normalize())});}
// a shell turned around the body. open = gap at the front, back = only this much of the back
function shell(o,pts,col,x={}){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),x.seg||14,x.back?Math.PI*1.5-x.back/2:Math.PI/2+(x.open||0)/2,x.back||TAU-(x.open||0));return part(o,g,col,{...x,s:x.s||[1,1,1.18]});}
const swing=(z,hip=.95)=>(x,y)=>z*clamp((hip-y)/hip,0,1)*1.25;
function human(k){
  const o=blank(),w=k.wide||1,g=k.trim||'#d8ab55',cl=(x,y)=>clamp((1.05-y)/.8,0,1);
  for(const z of [-1,1]){const l=swing(z);
    limb(o,[0,.98,z*.115*w],[.035,.52,z*.135*w],.125*w,.088,k.pants,{l});limb(o,[.035,.56,z*.135*w],[-.01,.1,z*.14*w],.1,.078,k.boots,{l});part(o,ICO1,k.boots,{p:[.075,.075,z*.14*w],s:[.175,.082,.09],l});
    limb(o,[.035,.6,z*.135*w],[.03,.5,z*.135*w],.125,.112,k.cuff||g,{l});if(k.greaves)part(o,ICO1,k.greaves,{p:[.1,.5,z*.135*w],s:[.075,.13,.09],l});}
  // body
  shell(o,[[.19,.88],[.175,1.02],[.225,1.24],[.245,1.4],[.17,1.53],[.08,1.59]].map(p=>[p[0]*w,p[1]]),k.top,{s:[.86,1,1.16]});
  if(k.chest)shell(o,[[.2,1.06],[.25,1.22],[.268,1.4],[.2,1.52]].map(p=>[p[0]*w,p[1]]),k.chest,{s:[.88,1,1.17],seg:9});
  if(k.lapel)for(const z of [-1,1])limb(o,[.17*w,1.5,z*.1],[.2*w,1.05,z*.045],.035,.022,k.lapel,{seg:4});
  shell(o,[[.198*w,1.08],[.212*w,1.04],[.212*w,.98],[.198*w,.95]],k.belt||'#3a281c',{s:[.88,1,1.17]});part(o,BOX,g,{p:[.19*w,1.015,0],s:[.05,.1,.12]});
  if(k.pouch)for(const z of k.pouch)part(o,ICO1,'#5a3f28',{p:[.05,.93,z*.27*w],s:[.09,.1,.07]});
  // coat, with a slit so the legs show
  if(k.coat){const H=k.long||.3,s=[1,1,1.14],op=k.open??.9;shell(o,[[.2*w,1.04],[.27*w,.8],[.345*w,.52],[.4*w,H]],k.coat,{open:op,w:cl,s});shell(o,[[.402*w,H+.05],[.41*w,H],[.4*w,H-.012]],g,{open:op,w:cl,s});
    for(const z of [-1,1]){const a=op/2,f=(r,y)=>[r*Math.cos(a)*1.005,y,z*r*Math.sin(a)*1.14];limb(o,f(.2*w,1.03),f(.27*w,.8),.014,.016,g,{seg:4,w:cl});limb(o,f(.27*w,.8),f(.345*w,.52),.016,.018,g,{seg:4,w:cl});limb(o,f(.345*w,.52),f(.4*w,H),.018,.02,g,{seg:4,w:cl});}}
  if(k.apron){part(o,BOX,k.apron,{p:[.215*w,1.2,0],s:[.05,.42,.34*w],r:[0,0,-.03]});part(o,BOX,k.apron,{p:[.24*w,.74,0],s:[.045,.56,.42*w],r:[0,0,.1],w:cl});}
  // arms: the right hand holds the tool, the left swings
  for(const z of [-1,1]){const R=z>0,h=R&&k.tool?1:0,l=R&&k.tool?0:(x,y)=>-z*clamp((1.46-y)/.6,0,1)*.7,x={h,l};const el=R&&k.tool?[.02,1.2,.4*w]:[-.06,1.19,z*.385*w],hd=R&&k.tool?[.32,1.13,.4*w]:[.08,.93,z*.4*w];
    part(o,ICO1,k.top,{p:[0,1.43,z*.27*w],s:[.115,.12,.12],...x});limb(o,[0,1.44,z*.28*w],el,.095,.078,k.sleeve||k.top,x);limb(o,el,hd,.082,k.flare?.125:.066,k.sleeve||k.top,x);
    if(k.brace){const m=el.map((v,i)=>v+(hd[i]-v)*.35),n=el.map((v,i)=>v+(hd[i]-v)*.9);limb(o,m,n,.096,.08,k.brace,x);}else if(k.flare){const n=el.map((v,i)=>v+(hd[i]-v)*.9);limb(o,n,hd,.127,.13,g,x);}
    part(o,ICO1,k.glove||k.skin,{p:hd,s:[.075,.07,.062],...x});
    if(k.pad){part(o,ICO1,k.pad,{p:[0,1.52,z*.32*w],s:[.19,.13,.18],r:[z*.35,0,0],...x});shell(o,[[.185,.02],[.2,0],[.185,-.03]],g,{p:[0,1.485,z*.335*w],s:[1,1,.95],r:[z*.35,0,0],seg:10,...x});if(k.pad2){part(o,ICO1,k.pad2,{p:[0,1.42,z*.385*w],s:[.15,.1,.13],r:[z*.5,0,0],...x});part(o,CONE4,g,{p:[0,1.66,z*.4*w],s:[.045,.24,.045],r:[z*.55,0,0],...x});}}}
  // head
  limb(o,[.01,1.68,0],[0,1.52,0],.07,.085,k.skin);part(o,ICO1,k.skin,{p:[.02,1.8,0],s:[.15,.178,.143]});part(o,ICO1,k.skin,{p:[.06,1.72,0],s:[.1,.09,.095]});
  if(!k.mask){part(o,CONE4,k.skin,{p:[.175,1.785,0],s:[.026,.07,.026],r:[0,0,-.25]});for(const z of [-1,1]){part(o,ICO,k.eye||'#1a1420',{p:[.152,1.822,z*.058],s:[.02,.024,.024],e:k.eyeE||0});part(o,BOX,k.brow||k.hair||'#3a2a22',{p:[.158,1.862,z*.06],s:[.03,.018,.062],r:[z*-.15,0,0]});part(o,ICO,k.skin,{p:[.01,1.8,z*.148],s:[.035,.045,.025]});}}
  if(k.hair){part(o,ICO1,k.hair,{p:[-.025,1.86,0],s:[.172,.165,.168]});part(o,ICO1,k.hair,{p:[-.075,1.77,0],s:[.115,.17,.15]});}
  if(k.locks){for(const [x,z,y,r] of [[-.14,0,1.2,.1],[-.1,.12,1.26,.075],[-.1,-.12,1.26,.075],[.06,.155,1.38,.045],[.06,-.155,1.38,.045]])limb(o,[x*.75,1.86,z*.9],[x*1.3,y,z*1.15],r,r*.35,k.hair,{w:(a,b)=>clamp((1.7-b)/.7,0,1)*.5});}
  if(k.bun)part(o,ICO1,k.hair,{p:[-.13,1.99,0],s:[.085,.085,.085]});
  if(k.beard){part(o,ICO1,k.beard,{p:[.085,1.68,0],s:[.1,.12,.115]});part(o,CONE,k.beard,{p:[.11,1.55,0],s:[.09,.24,.1],r:[Math.PI,0,0]});for(const z of [-1,1])part(o,ICO,k.beard,{p:[.15,1.735,z*.035],s:[.04,.024,.05],r:[z*.3,0,0]});}
  if(k.hood){shell(o,[[.16,1.54],[.215,1.66],[.222,1.82],[.17,1.97],[.05,2.06],[0,2.07]],k.hood,{open:1.5,s:[1.02,1,.98],p:[-.02,0,0]});part(o,CONE,k.hood,{p:[-.15,1.98,0],s:[.115,.27,.12],r:[0,0,.95]});shell(o,[[.175,1.52],[.25,1.55],[.27,1.46],[.245,1.42]],k.hood,{s:[.95,1,1.2]});
    for(const z of [-1,1]){const a=.75;limb(o,[-.02+.225*Math.cos(a)*1.02,1.66,z*.222*Math.sin(a)],[-.02+.228*Math.cos(a)*1.02,1.83,z*.225*Math.sin(a)],.014,.014,g,{seg:4});limb(o,[-.02+.228*Math.cos(a)*1.02,1.83,z*.225*Math.sin(a)],[.1,1.975,z*.08],.014,.012,g,{seg:4});}}
  if(k.mask){part(o,ICO1,k.mask,{p:[.045,1.79,0],s:[.145,.17,.135]});for(const z of [-1,1])part(o,ICO,k.eye,{p:[.172,1.815,z*.056],s:[.022,.02,.036],r:[z*.35,0,0],e:5});}
  if(k.cape){const c=(x,y)=>clamp((1.5-y)/1.2,0,1);const H=k.capeH||.34;shell(o,[[.2*w,1.54],[.285*w,1.42],[.32*w,1.05],[.4*w,.68],[.47*w,H]],k.cape,{back:2.5,w:c,s:[.95,1,1.1]});shell(o,[[.472*w,H+.05],[.482*w,H],[.47*w,H-.01]],g,{back:2.5,w:c,s:[.95,1,1.1]});shell(o,[[.215*w,1.56],[.25*w,1.5],[.262*w,1.42]],k.capeTop||k.cape,{s:[.9,1,1.18]});part(o,OCT,g,{p:[.22*w,1.47,0],s:[.03,.06,.06]});}
  return o;}
// every model faces +x and stands on y=0
const MODELS={
  gnasher(){const o=blank(),a='#7d8a4a',b='#474f2a',w='#e9e2c4';
    part(o,ICO1,a,{p:[-.05,.52,0],s:[.62,.36,.38]});part(o,ICO1,b,{p:[-.38,.5,0],s:[.34,.3,.32]});part(o,ICO1,a,{p:[.5,.62,0],s:[.32,.27,.28]});
    part(o,BOX,b,{p:[.72,.46,0],s:[.34,.1,.3],r:[0,0,-.25]});for(const z of [-.1,.1])for(const x of [.66,.8])part(o,CONE4,w,{p:[x,.56,z],s:[.04,.14,.04]});
    for(let i=0;i<4;i++)part(o,CONE4,w,{p:[.22-i*.24,.88-i*.05,0],s:[.07,.3-.03*i,.07],r:[0,0,.45]});
    for(const z of [-1,1]){part(o,ICO,'#ff6a2a',{p:[.68,.72,z*.15],s:.06,e:2.5});part(o,CYL,b,{p:[.32,.22,z*.3],s:[.075,.46,.075],l:z});part(o,CYL,b,{p:[-.38,.22,z*.3],s:[.09,.46,.09],l:-z});}
    part(o,CONE4,b,{p:[-.82,.6,0],s:[.09,.6,.09],r:[0,0,1.2]});return o;},
  husk(){const o=blank(),a='#a99bbd',b='#6d5a86',c='#3f3254';
    part(o,CONE,c,{p:[0,.62,0],s:[.42,1.2,.4]});part(o,ICO1,b,{p:[.05,1.2,0],s:[.36,.42,.44]});for(let i=0;i<3;i++)part(o,BOX,a,{p:[.3,1.04+i*.13,0],s:[.1,.05,.46-.05*i]});
    part(o,ICO1,a,{p:[.3,1.72,0],s:[.24,.27,.22]});part(o,BOX,c,{p:[.36,1.54,0],s:[.2,.08,.2]});for(const z of [-1,1]){part(o,ICO,'#ffd860',{p:[.48,1.76,z*.09],s:.05,e:3});part(o,CYL,a,{p:[.34,1.18,z*.48],s:[.065,.75,.065],r:[0,0,.9]});part(o,CONE4,'#e8dcc8',{p:[.74,.92,z*.48],s:[.09,.34,.09],r:[0,0,-1.9]});part(o,CYL,c,{p:[0,.18,z*.16],s:[.09,.36,.09],l:z});}
    part(o,CONE,c,{p:[.2,1.92,0],s:[.3,.42,.3],r:[0,0,.35]});return o;},
  spitter(){const o=blank(),a='#3b7f7a',b='#21494a';
    part(o,ICO1,a,{p:[0,.56,0],s:[.5,.4,.48]});part(o,ICO1,b,{p:[.38,.5,0],s:[.3,.24,.28]});part(o,ICO1,'#b8ff5a',{p:[-.12,1.02,0],s:[.4,.42,.4],e:.5});part(o,CYL,b,{p:[.62,.6,0],s:[.1,.34,.1],r:[0,0,1.25]});part(o,ICO,'#d8ff80',{p:[.78,.66,0],s:.09,e:2.5});
    for(let i=0;i<6;i++){const a2=i/6*TAU+.5,z=Math.sin(a2),x=Math.cos(a2);part(o,CYL,b,{p:[x*.55,.3,z*.55],s:[.05,.66,.05],r:[z*.7,0,-x*.7],l:i%2?1:-1});}for(const z of [-1,1])part(o,ICO,'#ffe070',{p:[.56,.72,z*.15],s:.06,e:2.5});return o;},
  brute(){const o=blank(),a='#96543f',b='#5f3127',c='#e6d6b4';
    part(o,ICO1,a,{p:[0,1.62,0],s:[.78,.82,1.02]});part(o,ICO1,b,{p:[-.08,.98,0],s:[.6,.55,.72]});part(o,ICO1,b,{p:[.62,1.9,0],s:[.36,.36,.34]});part(o,BOX,'#4d1f16',{p:[.86,1.74,0],s:[.24,.14,.42]});
    for(const z of [-1,1]){part(o,CONE,c,{p:[.62,2.34,z*.42],s:[.13,.72,.13],r:[z*.75,0,-.35]});part(o,CONE4,c,{p:[.98,1.86,z*.15],s:[.05,.2,.05]});part(o,ICO,'#ffb030',{p:[.92,1.99,z*.15],s:.07,e:3});
      part(o,ICO1,a,{p:[.05,1.95,z*1.02],s:[.44,.42,.4]});part(o,CYL,b,{p:[.24,1.34,z*1.2],s:[.24,.95,.24],r:[0,0,.35],l:z*.5});part(o,ICO1,a,{p:[.42,.82,z*1.22],s:[.36,.34,.33],l:z*.5});part(o,CYL,b,{p:[0,.36,z*.4],s:[.25,.72,.25],l:-z});}
    for(let i=0;i<4;i++)part(o,CONE4,c,{p:[-.52-.06*i,2.3-i*.36,0],s:[.1,.42,.1],r:[0,0,1]});return o;},
  bloater(){const o=blank();part(o,ICO1,'#c9b43a',{p:[0,.86,0],s:[.7,.72,.7]});part(o,ICO1,'#ffe75a',{p:[.16,.98,0],s:[.58,.52,.58],e:.4});for(let i=0;i<7;i++){const a=i*2.4;part(o,ICO,'#ff8a2a',{p:[Math.cos(a)*.58,.75+.42*Math.sin(i*1.7),Math.sin(a)*.58],s:.15,e:2});}
    part(o,ICO1,'#8a7a28',{p:[.5,1.4,0],s:[.24,.22,.22]});for(const z of [-1,1]){part(o,CYL,'#6d6020',{p:[0,.2,z*.3],s:[.14,.42,.14],l:z});part(o,ICO,'#ff4020',{p:[.68,1.45,z*.1],s:.055,e:3});}return o;},
  hexer(){const o=blank(),a='#7a3a9c',b='#43205e';
    part(o,CONE,b,{p:[0,.92,0],s:[.46,1.4,.46]});part(o,CONE,a,{p:[0,1.38,0],s:[.34,.8,.34]});part(o,ICO1,'#e8dcf0',{p:[.1,1.88,0],s:[.2,.25,.19]});part(o,CONE,a,{p:[-.02,2.1,0],s:[.3,.62,.3],r:[0,0,.18]});for(const z of [-1,1]){part(o,ICO,'#ff60ff',{p:[.27,1.9,z*.08],s:.05,e:4});part(o,CYL,a,{p:[.28,1.45,z*.4],s:[.07,.62,.07],r:[0,0,1.1]});}
    part(o,CYL,'#5a4030',{p:[.6,1.25,.42],s:[.045,1.9,.045]});part(o,OCT,'#ff70ff',{p:[.6,2.4,.42],s:[.15,.24,.15],e:2.5});for(let i=0;i<5;i++){const t=i/5*TAU;part(o,TET,'#c070ff',{p:[Math.cos(t)*.8,1.1+.15*Math.sin(t*2),Math.sin(t)*.8],s:.12,e:1.6});}return o;},
  regent(){const o=blank(),a='#6a4a9c',b='#2c1c48',g='#ffd070';
    part(o,CONE,b,{p:[0,1.7,0],s:[1.1,3.3,1]});for(let i=0;i<11;i++){const t=i/11*TAU;part(o,CONE4,i%2?a:'#241539',{p:[Math.cos(t)*.72,1.35,Math.sin(t)*.72],s:[.34,2.7,.2],r:[Math.sin(t)*.2,-t,-Math.cos(t)*.2]});}part(o,BOX,'#1c1030',{p:[-.85,2.1,0],s:[.16,3.4,1.9],r:[0,0,-.16]});for(const z of [-1,1])part(o,ICO1,g,{p:[1.05,2.35,z*1.32],s:.24});part(o,ICO1,a,{p:[.05,3.1,0],s:[.95,.95,1.15]});part(o,BOX,g,{p:[.75,3.05,0],s:[.18,.9,.5],r:[0,0,.15]});part(o,ICO,'#ff50e8',{p:[.9,3.15,0],s:.2,e:3});
    part(o,ICO1,'#d8cce8',{p:[.35,4.25,0],s:[.42,.52,.4]});for(let i=0;i<7;i++){const t=(i/6-.5)*2.6;part(o,CONE4,g,{p:[.3-.42*Math.cos(t)*.2,4.8+.12*Math.cos(t*2),Math.sin(t)*.44],s:[.08,.8-.12*Math.abs(t),.08],r:[Math.sin(t)*.5,0,.1],e:.35});}
    for(const z of [-1,1]){part(o,ICO,'#ff70f0',{p:[.72,4.3,z*.15],s:.08,e:5});part(o,ICO1,g,{p:[0,3.65,z*1.15],s:[.5,.34,.42]});for(let i=0;i<3;i++)part(o,CONE4,g,{p:[-.1,4,z*(1+i*.22)],s:[.09,.7-.12*i,.09],r:[z*.4,0,.2]});part(o,CYL,a,{p:[.55,2.8,z*1.3],s:[.2,1.4,.2],r:[0,0,.9]});}
    part(o,BOX,'#8f86b0',{p:[1.75,2.4,1.35],s:[.14,3.6,.42],r:[0,0,-.55]});part(o,BOX,'#ff50e8',{p:[1.78,2.4,1.35],s:[.05,3.4,.1],r:[0,0,-.55],e:2});part(o,BOX,g,{p:[.78,.95,1.35],s:[.22,.2,.95],r:[0,0,-.55]});return o;},
  choir(){const o=blank(),a='#2f8798',b='#174652';
    part(o,ICO1,a,{p:[0,2.2,0],s:[1.15,1.3,1.15]});part(o,CONE,b,{p:[0,1,0],s:[1.2,2.1,1.2],r:[Math.PI,0,0]});for(let i=0;i<8;i++){const t=i/8*TAU;part(o,CONE,b,{p:[Math.cos(t)*1.05,.9,Math.sin(t)*1.05],s:[.2,2,.2],r:[Math.PI+Math.sin(t)*.45,0,Math.cos(t)*.45],l:i%2?.8:-.8});}
    const heads=[[.75,3.5,0,.55],[.35,3.2,.95,.42],[.35,3.2,-.95,.42],[-.4,3.6,.5,.36],[-.4,3.6,-.5,.36]];for(const [x,y,z,s] of heads){part(o,CYL,a,{p:[x*.7,y-.6,z*.75],s:[s*.4,1,s*.4],r:[z*.4,0,-x*.3]});part(o,ICO1,'#d6f4f4',{p:[x,y,z],s:[s*.8,s,s*.75]});part(o,ICO,'#0a2a30',{p:[x+s*.62,y-s*.35,z],s:[s*.25,s*.42,s*.3]});for(const e of [-1,1])part(o,ICO,'#7ff8ff',{p:[x+s*.65,y+s*.2,z+e*s*.3],s:s*.16,e:4});}
    for(let i=0;i<10;i++){const t=i/10*TAU;part(o,OCT,'#70f0ff',{p:[Math.cos(t)*2,2.3+.3*Math.sin(t*3),Math.sin(t)*2],s:[.12,.32,.12],e:1.8});}return o;},
  maw(){const o=blank(),a='#8f3a20',b='#4a1d14',c='#ecd9b0';
    part(o,ICO1,a,{p:[-.5,1.9,0],s:[1.8,1.35,1.4]});part(o,ICO1,b,{p:[-1.7,1.6,0],s:[1.1,.95,1.05]});part(o,ICO1,a,{p:[1.35,2.35,0],s:[1,.62,.95]});part(o,ICO1,b,{p:[1.35,1.35,0],s:[1,.42,.85],r:[0,0,-.22]});part(o,ICO1,'#ff8020',{p:[1.1,1.85,0],s:[.8,.42,.7],e:2.2});
    for(let i=0;i<7;i++){const t=(i/6-.5)*2.1;part(o,CONE4,c,{p:[1.35+Math.cos(t)*.85,1.95,Math.sin(t)*.8],s:[.1,.5,.1],r:[Math.PI,0,0]});part(o,CONE4,c,{p:[1.35+Math.cos(t)*.88,1.6,Math.sin(t)*.74],s:[.09,.42,.09]});}
    for(const z of [-1,1]){part(o,ICO,'#ffd040',{p:[1.95,2.75,z*.45],s:.13,e:4});part(o,CONE,c,{p:[1,3.1,z*.75],s:[.2,1.3,.2],r:[z*.6,0,-.5]});for(const x of [.6,-1.5]){part(o,CYL,b,{p:[x,.7,z*1.15],s:[.36,1.4,.36],l:x>0?z:-z});part(o,ICO1,a,{p:[x+.15,.22,z*1.2],s:[.5,.25,.4],l:x>0?z:-z});}}
    for(let i=0;i<7;i++){part(o,CONE4,'#ff9a40',{p:[.6-i*.45,3.15-Math.abs(i-2)*.16,0],s:[.18,.9-.06*i,.18],r:[0,0,.55],e:.9});}return o;},
  // the three heroes
  h_storm(){const g='#e2b65c',o=human({skin:'#c99673',mask:'#0b1620',eye:'#8df0ff',top:'#254f8c',chest:'#3266a8',coat:'#1d4079',cape:'#142a55',capeTop:'#28549a',capeH:.3,hood:'#26508f',pants:'#1a2733',boots:'#3a2a22',cuff:g,trim:g,pad:'#4a7cbc',brace:'#6a4a30',glove:'#241c1a',tool:1,pouch:[-1],open:1.15}),h=1;
    limb(o,[.34,2.2,.42],[.32,.12,.42],.026,.03,'#6b482c',{h});for(const y of [1.02,1.24])limb(o,[.32,y+.025,.42],[.32,y-.025,.42],.04,.04,g,{h});
    for(const z of [-1,1]){limb(o,[.34,2.18,.42],[.34,2.34,.42+z*.16],.03,.026,g,{h,seg:5});limb(o,[.34,2.34,.42+z*.16],[.34,2.62,.42+z*.07],.026,.006,g,{h,seg:5});}part(o,OCT,'#9deaff',{p:[.34,2.42,.42],s:[.085,.17,.085],e:3.6,h});for(let i=0;i<3;i++){const t=i*2.1;part(o,OCT,'#9deaff',{p:[.34+Math.cos(t)*.2,2.42+.1*Math.sin(t*2),.42+Math.sin(t)*.2],s:[.022,.05,.022],e:3,h});}return o;},
  h_ember(){const g='#f0b04a',o=human({skin:'#e6b592',hair:'#c2481c',brow:'#8a3212',locks:1,eye:'#ffb040',eyeE:2,top:'#8e2430',lapel:'#f2d9a8',coat:'#a02a30',long:.36,open:1.5,cape:'#5a1424',capeTop:'#7a1c2a',capeH:.5,pants:'#33202a',boots:'#4a2620',cuff:'#6e2c26',trim:g,flare:1,glove:'#2c1a1c',belt:'#2c1a1c',tool:1,pouch:[1]}),h=1;
    shell(o,[[0,1.985],[.24,1.965],[.43,1.93],[.445,1.945],[.25,1.99],[.185,2.0]],'#5e1624',{r:[0,0,-.1],s:[1,1,1]});shell(o,[[.196,1.97],[.2,2.05],[.185,2.055]],g,{r:[0,0,-.1],s:[1,1,1]});limb(o,[-.04,2.32,0],[-.0,1.97,0],.1,.182,'#6e1a28');limb(o,[-.2,2.52,.02],[-.045,2.3,0],.035,.1,'#6e1a28');part(o,ICO1,'#6e1a28',{p:[-.04,2.32,0],s:.1});part(o,ICO,g,{p:[-.24,2.52,.02],s:.045,e:1});
    limb(o,[.33,2.1,.42],[.31,.12,.42],.026,.032,'#3c2520',{h});for(let i=0;i<4;i++){const t=i*Math.PI/2,x=Math.cos(t),z=Math.sin(t);limb(o,[.33,2.06,.42],[.33+x*.15,2.24,.42+z*.15],.022,.02,g,{h,seg:5});limb(o,[.33+x*.15,2.24,.42+z*.15],[.33+x*.1,2.42,.42+z*.1],.02,.006,g,{h,seg:5});}part(o,ICO1,'#ff9a3a',{p:[.33,2.29,.42],s:.105,e:3.2,h});part(o,CONE4,'#ffd070',{p:[.33,2.47,.42],s:[.07,.24,.07],e:3.4,h});return o;},
  h_void(){const g='#b58cff',d='#2a2438',o=human({skin:'#b9a2b0',mask:'#120c1c',eye:'#d58aff',top:'#231b34',chest:'#3b3352',coat:'#2b1d46',long:.42,open:1.7,cape:'#37195c',capeH:.24,pants:'#1c1826',boots:'#2c2638',cuff:'#574c74',greaves:'#574c74',trim:g,pad:'#4a4164',pad2:'#3a3350',brace:'#574c74',glove:'#1a1622',belt:'#17111f',wide:1.14,tool:1}),h=1;
    shell(o,[[.17,1.63],[.2,1.72],[.2,1.86],[.15,1.99],[0,2.04]],'#4a4164',{open:.55,s:[1,1,.94]});part(o,BOX,'#4a4164',{p:[.185,1.86,0],s:[.05,.2,.035]});limb(o,[.17,1.93,0],[-.17,1.93,0],.03,.03,g,{seg:4});for(const z of [-1,1]){limb(o,[-.0,1.93,z*.15],[-.05,2.05,z*.3],.055,.045,'#d8cfe4',{seg:6});limb(o,[-.05,2.05,z*.3],[.02,2.32,z*.35],.045,.006,'#d8cfe4',{seg:6});}
    limb(o,[.33,2.35,.46],[.31,.1,.46],.03,.034,'#191322',{h});for(const y of [.98,1.28,2.2])limb(o,[.32,y+.03,.46],[.32,y-.03,.46],.045,.045,g,{h});for(let i=0;i<6;i++){const a=i*.27,b=(i+1)*.27,R=.62,p=t=>[.33+Math.sin(t)*R*.95,1.83+Math.cos(t)*R*.9,.46];const A=p(a),B=p(b);part(o,BOX,i>3?'#c9b6ee':'#8d7bb4',{p:[(A[0]+B[0])/2,(A[1]+B[1])/2,.46],s:[.18,.19-.028*i,.028],r:[0,0,-(a+b)/2],h});}part(o,OCT,'#d08aff',{p:[.33,2.42,.46],s:[.08,.14,.08],e:3.4,h});
    for(let i=0;i<4;i++){const t=i/4*TAU+.6;part(o,OCT,'#c67aff',{p:[-.2+Math.cos(t)*.42,1.75+.16*Math.sin(t*2),Math.sin(t)*.58],s:[.035,.085,.035],e:2.4,w:.5});}return o;},
  leaper(){const o=blank(),a='#6a5684',b='#3a2c4e',w='#e2d8ea';
    part(o,ICO1,a,{p:[0,.72,0],s:[.55,.3,.3]});part(o,ICO1,b,{p:[.42,.86,0],s:[.3,.26,.27]});part(o,CONE4,w,{p:[.72,.78,0],s:[.09,.36,.12],r:[0,0,-1.7]});for(const z of [-1,1]){part(o,CONE4,b,{p:[.36,1.16,z*.15],s:[.07,.34,.07],r:[z*.3,0,.4]});part(o,ICO,'#ff70c0',{p:[.62,.93,z*.12],s:.055,e:3});
      part(o,CYL,a,{p:[-.3,.6,z*.38],s:[.08,.72,.08],r:[z*.35,0,.7],l:z});part(o,CYL,b,{p:[-.52,.24,z*.46],s:[.06,.6,.06],r:[0,0,-.6],l:z});part(o,CYL,b,{p:[.34,.35,z*.3],s:[.06,.68,.06],l:-z});part(o,CONE4,w,{p:[.4,.06,z*.3],s:[.09,.3,.08],r:[0,0,-1.4],l:-z});}
    for(let i=0;i<4;i++)part(o,CONE4,'#ff70c0',{p:[.12-i*.2,1.02-i*.03,0],s:[.05,.3,.05],r:[0,0,.7],e:.7});part(o,CONE4,b,{p:[-.85,.82,0],s:[.07,.8,.07],r:[0,0,1.25]});return o;},
  archer(){const o=blank(),a='#c4b898',b='#6e6248',c='#3a3a4a';
    part(o,CYL,a,{p:[0,.95,0],s:[.08,.6,.08]});for(let i=0;i<4;i++)part(o,BOX,a,{p:[.05,1.02+i*.12,0],s:[.26-.02*i,.05,.4-.03*i]});part(o,BOX,c,{p:[0,.72,0],s:[.3,.2,.4]});part(o,ICO1,a,{p:[.06,1.68,0],s:[.2,.23,.18]});part(o,CONE,c,{p:[0,1.86,0],s:[.28,.36,.27],r:[0,0,.2]});
    for(const z of [-1,1]){part(o,ICO,'#ffcf60',{p:[.22,1.7,z*.08],s:.045,e:4});part(o,CYL,a,{p:[0,.34,z*.14],s:[.05,.68,.05],l:z});part(o,CYL,a,{p:[.3,1.32,z*.26],s:[.045,.6,.045],r:[0,z*.5,1.2]});}
    for(let i=0;i<7;i++){const t=(i/6-.5)*2.2;part(o,BOX,b,{p:[.42+Math.cos(t)*.32,1.3+Math.sin(t)*.72,.2],s:[.06,.28,.06],r:[0,0,t*1.05]});}part(o,BOX,'#ffe0a0',{p:[.52,1.3,.2],s:[.9,.03,.03],e:1.2});part(o,BOX,b,{p:[-.2,1.25,-.1],s:[.14,.7,.2],r:[0,0,.25]});return o;},
  shaman(){const o=blank(),a='#5f7a3c',b='#3a4a26',c='#8a6a44';
    part(o,CONE,b,{p:[0,.8,0],s:[.5,1.5,.5]});part(o,ICO1,a,{p:[.05,1.45,0],s:[.34,.36,.4]});part(o,ICO1,'#d8ceb0',{p:[.3,1.72,0],s:[.22,.3,.24]});for(const z of [-1,1]){part(o,CONE4,c,{p:[.2,2.1,z*.25],s:[.06,.7,.06],r:[z*.6,0,.1]});part(o,CONE4,c,{p:[.2,2.3,z*.48],s:[.04,.36,.04],r:[z*1.3,0,0]});part(o,ICO,'#90ff60',{p:[.48,1.76,z*.09],s:.055,e:4});part(o,CYL,a,{p:[.28,1.3,z*.42],s:[.07,.6,.07],r:[0,0,1]});}
    part(o,CYL,c,{p:[.58,1.1,.44],s:[.045,2,.045]});part(o,ICO1,'#d8ceb0',{p:[.58,2.15,.44],s:[.16,.18,.15]});for(let i=0;i<4;i++)part(o,OCT,'#90ff60',{p:[.58+Math.cos(i*1.57)*.28,2.15,.44+Math.sin(i*1.57)*.28],s:.07,e:2.6});return o;},
  wisp(){const o=blank();part(o,OCT,'#bfe8ff',{p:[0,.95,0],s:[.26,.4,.26],e:1.5});for(let i=0;i<4;i++)part(o,CONE4,'#6ab0e8',{p:[-.16-i*.17,.9-.05*i,0],s:[.2-.035*i,.42,.2-.035*i],r:[0,0,1.5],e:.8-i*.15});for(const z of [-1,1]){part(o,CONE4,'#bfe8ff',{p:[.05,1,z*.34],s:[.06,.44,.1],r:[z*1.3,0,0],e:.9});part(o,ICO,'#ffffff',{p:[.2,1.02,z*.08],s:.04,e:4});}return o;},
  weaver(){const o=blank(),a='#8f9a80',b='#3d4a34',g='#a8ff70';
    part(o,ICO1,b,{p:[-1.5,2.1,0],s:[1.55,1.3,1.35]});for(let i=0;i<6;i++)part(o,ICO,g,{p:[-1.5+Math.cos(i*1.05)*1.1,2.5+.5*Math.sin(i*2),Math.sin(i*1.05)*1],s:.2,e:1.8});part(o,ICO1,a,{p:[.2,1.75,0],s:[.8,.6,.75]});part(o,CONE,a,{p:[.5,2.7,0],s:[.5,1.7,.45]});part(o,ICO1,'#dfe4cf',{p:[.62,3.75,0],s:[.32,.42,.32]});part(o,CONE,b,{p:[.5,4.2,0],s:[.42,.9,.42],r:[0,0,.3]});
    for(const z of [-1,1]){for(let k=0;k<3;k++)part(o,ICO,g,{p:[.9,3.68+k*.14,z*(.08+k*.05)],s:.06,e:5});part(o,CYL,a,{p:[.9,2.9,z*.6],s:[.09,1.1,.09],r:[0,0,1]});part(o,CONE4,'#e8f0d8',{p:[1.5,2.7,z*.6],s:[.1,.7,.1],r:[0,0,-1.7]});
      for(let i=0;i<4;i++){const x=.7-i*.55,t=(i-1.5)*.28;part(o,CYL,b,{p:[x+.3*-t,2.2,z*1.45],s:[.11,1.9,.11],r:[z*1.05,0,t],l:i%2?z*.7:-z*.7});part(o,CONE4,a,{p:[x+.9*-t,1.3,z*2.5],s:[.13,2.9,.13],r:[Math.PI+z*.28,0,0],l:i%2?z*.7:-z*.7});}}return o;},
  colossus(){const o=blank(),a='#8aa4ba',b='#51677c',g='#bff0ff';
    part(o,ICO,a,{p:[0,3.1,0],s:[1.5,1.35,1.8]});part(o,ICO,b,{p:[-.1,1.9,0],s:[1.1,.9,1.25]});part(o,OCT,g,{p:[1.05,3,0],s:[.35,.6,.4],e:2.2});part(o,ICO,b,{p:[.75,4.35,0],s:[.55,.5,.55]});for(const z of [-1,1]){part(o,ICO,g,{p:[1.2,4.4,z*.2],s:.11,e:5});part(o,ICO,a,{p:[0,3.85,z*1.9],s:[.95,.85,.85]});part(o,ICO,b,{p:[.35,2.5,z*2.25],s:[.55,.95,.55],l:z*.4});part(o,ICO,a,{p:[.7,1.15,z*2.3],s:[.75,.85,.75],l:z*.4});part(o,ICO,b,{p:[0,.7,z*.75],s:[.6,.85,.6],l:-z*.6});
      for(let i=0;i<4;i++)part(o,OCT,g,{p:[-.3-.2*i,4.6-.2*i,z*(1.3+i*.3)],s:[.17,.7-.1*i,.17],r:[z*.4,0,.3],e:.9});}for(let i=0;i<5;i++)part(o,OCT,g,{p:[-1.1,4.2-i*.5,(i%2-.5)*.7],s:[.2,.75,.2],r:[0,0,.8],e:.8});return o;},
  sovereign(){const o=blank(),a='#2a2244',b='#120e22',g='#e0b0ff';
    part(o,CONE,b,{p:[0,2,0],s:[1.2,4,1.2],r:[0,0,0]});for(let i=0;i<14;i++){const t=i/14*TAU;part(o,CONE4,i%2?a:b,{p:[Math.cos(t)*.9,1.5,Math.sin(t)*.9],s:[.3,3.2,.16],r:[Math.sin(t)*.32,-t,-Math.cos(t)*.32]});}part(o,ICO1,a,{p:[.05,3.6,0],s:[.8,.85,1.05]});part(o,OCT,'#ffffff',{p:[.75,3.6,0],s:[.22,.4,.22],e:4});part(o,ICO1,'#0a0814',{p:[.2,4.75,0],s:[.42,.55,.42]});
    for(const z of [-1,1]){part(o,ICO,'#ffffff',{p:[.55,4.8,z*.15],s:.075,e:6});part(o,CYL,a,{p:[.6,3.5,z*1.25],s:[.16,1.6,.16],r:[z*.3,0,1.1]});part(o,OCT,g,{p:[1.4,3.9,z*1.4],s:[.2,.34,.2],e:3});part(o,CONE4,a,{p:[-.2,4.3,z*1.15],s:[.14,1.3,.3],r:[z*.8,0,.3]});}
    for(let i=0;i<16;i++){const t=i/16*TAU;part(o,OCT,i%4?g:'#ffffff',{p:[-.35,4.9+Math.sin(t)*1.35,Math.cos(t)*1.35],s:i%4?[.08,.2,.08]:[.13,.42,.13],r:[t,0,0],e:2.4});}return o;},
  n_smith(){const o=human({skin:'#c0825c',hair:'#a5401d',bun:1,brow:'#7a2c12',top:'#d9c6a4',sleeve:'#c0825c',apron:'#5a3a26',pants:'#4a3d3a',boots:'#2e211b',cuff:'#5a3a26',brace:'#4a3020',glove:'#3a2a20',trim:'#c98d44',belt:'#2e211b',pouch:[-1,1],wide:1.22,tool:1}),h=1;
    limb(o,[.62,1.36,.49],[.12,.96,.49],.028,.032,'#7a5434',{h});part(o,BOX,'#9aa2b2',{p:[.66,1.4,.49],s:[.19,.2,.36],r:[0,0,.65],h});part(o,BOX,'#ff9a4a',{p:[.66,1.4,.685],s:[.17,.18,.04],r:[0,0,.65],e:1.2,h});for(const z of [-1,1])part(o,ICO1,'#7a5a3c',{p:[0,1.5,z*.33],s:[.13,.09,.12]});return o;},
  n_trader(){const g='#f0c050',o=human({skin:'#d9a47c',beard:'#e8e2d4',brow:'#e8e2d4',top:'#e8dcc0',coat:'#2f7a56',long:.34,open:1.2,sleeve:'#2f7a56',flare:1,lapel:g,cape:'#235c42',capeH:.75,pants:'#5a4a6a',boots:'#6a4428',trim:g,belt:'#8a3a44',pouch:[-1,1],wide:1.24});
    for(let i=0;i<3;i++)shell(o,[[.165-.02*i,1.9+i*.085],[.215-.03*i,1.945+i*.085],[.15-.03*i,1.99+i*.085]],i%2?'#f2e6c8':'#d0563c',{s:[1,1,1]});part(o,OCT,'#70e0c0',{p:[.2,1.96,0],s:[.03,.055,.045],e:1.4});limb(o,[.2,2.02,0],[.1,2.3,0],.012,.03,'#f2e6c8',{seg:4});
    part(o,BOX,'#8a6238',{p:[-.36,1.22,0],s:[.32,.62,.56]});part(o,BOX,'#6a4826',{p:[-.36,1.55,0],s:[.35,.09,.6]});limb(o,[-.36,1.67,-.42],[-.36,1.67,.42],.105,.105,'#c86a44');limb(o,[-.5,2.05,.2],[-.4,1.5,.2],.03,.03,'#d8c8a0');part(o,ICO1,'#ffcf70',{p:[-.42,1.02,.36],s:[.075,.1,.075],e:2.4});return o;},
  n_sage(){const g='#b79af0',o=human({skin:'#8d5f49',hair:'#efeaf6',locks:1,brow:'#efeaf6',eye:'#c9a2ff',eyeE:1.6,top:'#efe9fa',coat:'#e2d9f4',long:.1,open:.5,flare:1,cape:'#7c5fc0',capeTop:'#8f72d2',capeH:.2,pants:'#6a5a8a',boots:'#4a3a66',trim:g,belt:'#7c5fc0',wide:.96,tool:1}),h=1;
    limb(o,[.34,2.3,.4],[.32,.1,.4],.024,.028,'#d9cdb8',{h});shell(o,[[.17,-.02],[.19,0],[.17,.02]],g,{p:[.34,2.47,.4],r:[Math.PI/2,0,Math.PI/2],s:[1,1,1],h});part(o,OCT,'#d8b0ff',{p:[.34,2.47,.4],s:[.07,.11,.07],e:3.4,h});for(let i=0;i<7;i++){const t=(i/6-.5)*2.1;limb(o,[-.03-.17*Math.cos(t)*.4,1.97,Math.sin(t)*.17],[-.06-.2*Math.cos(t)*.4,2.1+.07*Math.cos(t),Math.sin(t)*.22],.014,.004,'#f0d080',{seg:4});}return o;},
  n_captain(){const g='#d9b25a',o=human({skin:'#c9966f',hair:'#2e2320',beard:'#2e2320',top:'#7f8898',chest:'#a9b2c2',coat:'#7a2430',long:.5,open:1.5,cape:'#8e2430',capeH:.26,pants:'#3a4258',boots:'#2f2a2e',cuff:'#a9b2c2',greaves:'#a9b2c2',pad:'#a9b2c2',pad2:'#8d96a8',brace:'#a9b2c2',glove:'#3a3038',trim:g,wide:1.18,tool:1}),h=1;
    limb(o,[.34,2.5,.46],[.31,.08,.46],.027,.03,'#6a4830',{h});part(o,CONE4,'#dfe6f0',{p:[.34,2.7,.46],s:[.075,.42,.035],h});limb(o,[.34,2.5,.46],[.34,2.42,.46],.05,.05,g,{h});part(o,BOX,'#a02c38',{p:[.34,2.2,.3],s:[.02,.4,.3],h,w:.25});return o;},
  waygate(){const o=blank(),a='#8c8494';for(let i=0;i<13;i++){const t=(i/12)*Math.PI*1.16-.25;part(o,BOX,a,{p:[0,2.35+Math.sin(t)*2.2,Math.cos(t)*2.2],s:[.75,.68,.52],r:[-t,0,0]});if(i%2)part(o,OCT,'#80e0ff',{p:[.42,2.35+Math.sin(t)*2.2,Math.cos(t)*2.2],s:[.05,.2,.14],e:3});}part(o,BOX,a,{p:[0,.16,0],s:[2.2,.32,5.8]});part(o,BOX,a,{p:[.4,.06,0],s:[2.8,.14,6.6]});for(const z of [-1,1])part(o,BOX,a,{p:[0,.9,z*2.35],s:[.95,1.6,.8]});return o;},
  chest(){const o=blank();part(o,BOX,'#6a4428',{p:[0,.42,0],s:[1.05,.75,1.7]});part(o,CYL,'#7d5232',{p:[0,.8,0],s:[.52,1.7,.52],r:[Math.PI/2,0,0]});for(const z of [-.62,0,.62])part(o,BOX,'#b8a070',{p:[0,.6,z],s:[1.12,1.25,.12]});part(o,BOX,'#ffd070',{p:[.56,.72,0],s:[.08,.26,.24],e:.5});return o;},
  forge(){const o=blank(),a='#7a7078';part(o,BOX,a,{p:[0,.6,0],s:[2,1.2,2.4]});part(o,BOX,'#ff8a30',{p:[.55,1.22,0],s:[.9,.1,1.5],e:3});part(o,CONE4,a,{p:[-.3,2.5,0],s:[1.3,1.6,1.5],r:[0,.785,0]});part(o,BOX,a,{p:[-.5,3.7,0],s:[.8,2.2,.9]});for(const z of [-1,1])part(o,BOX,a,{p:[-.1,1.6,z*1.05],s:[1.6,1,.25]});part(o,BOX,'#ff8a30',{p:[1.01,.5,0],s:[.04,.4,.8],e:2.4});return o;},
  anvil(){const o=blank();part(o,CYL,'#6a4a30',{p:[0,.3,0],s:[.42,.6,.42]});part(o,BOX,'#4c505c',{p:[0,.72,0],s:[.35,.3,.3]});part(o,BOX,'#6a7080',{p:[0,.96,0],s:[.95,.22,.42]});part(o,CONE,'#6a7080',{p:[.66,.98,0],s:[.16,.5,.16],r:[0,0,-1.57]});return o;},
  stall(){const o=blank();for(const x of [-.9,.9])for(const z of [-1.6,1.6])part(o,CYL,'#6a4a30',{p:[x,1.3,z],s:[.07,2.6,.07]});for(let i=0;i<8;i++)part(o,BOX,i%2?'#d8c8a0':'#a8443a',{p:[.1,2.75,-1.75+i*.5],s:[2.7,.07,.5],r:[0,0,-.22]});part(o,BOX,'#7d5a3a',{p:[.9,.55,0],s:[.7,1.1,3.3]});const c=['#c05040','#d8a040','#5a8ac0','#70a050','#b070c0'];for(let i=0;i<9;i++)part(o,i%3?ICO:OCT,c[i%5],{p:[.85+.15*(i%2),1.22,-1.4+i*.35],s:.14,e:.12});return o;},
  crates(){const o=blank();part(o,BOX,'#7d5a3a',{p:[0,.4,0],s:[.8,.8,.8]});part(o,BOX,'#8a6644',{p:[.1,1.08,.05],s:[.6,.56,.6],r:[0,.4,0]});part(o,CYL,'#6a4a30',{p:[-.1,.45,.95],s:[.36,.9,.36]});for(const y of [.2,.7])part(o,CYL,'#4c505c',{p:[-.1,y,.95],s:[.385,.07,.385]});return o;},
  tent(){const o=blank();part(o,CONE4,'#b89868',{p:[0,1.35,0],s:[1.9,2.7,1.9],r:[0,.785,0]});part(o,CONE4,'#8f3a34',{p:[0,2.45,0],s:[.62,.85,.62],r:[0,.785,0]});part(o,CONE4,'#2a1c18',{p:[.62,.8,0],s:[.85,1.6,.65],r:[0,.785,0]});part(o,CYL,'#6a4a30',{p:[0,2.9,0],s:[.05,.8,.05]});return o;},
  books(){const o=blank();part(o,BOX,'#6a4a30',{p:[0,.45,0],s:[.9,.9,1.5]});const c=['#8a3a3a','#3a5a8a','#6a8a4a','#c8a050','#7a5aa0'];for(let i=0;i<9;i++)part(o,BOX,c[i%5],{p:[-.1+.1*(i%3),.97+.12*(i%3),-.5+.45*Math.floor(i/3)],s:[.5,.11,.36],r:[0,i,0]});part(o,OCT,'#d8a0ff',{p:[.2,1.7,.1],s:[.16,.28,.16],e:2});return o;},
  rack(){const o=blank();part(o,BOX,'#6a4a30',{p:[0,.9,0],s:[.14,.14,1.8]});part(o,BOX,'#6a4a30',{p:[0,.1,0],s:[.6,.14,1.9]});for(const z of [-.85,.85])part(o,BOX,'#6a4a30',{p:[0,.6,z],s:[.14,1.2,.14]});for(let i=0;i<4;i++){const z=-.55+i*.37;part(o,CYL,'#8a6644',{p:[.1,1,z],s:[.03,1.9,.03],r:[0,0,.12]});part(o,CONE4,'#c0c8d4',{p:[-.02,2.1,z],s:[.08,.4,.04],r:[0,0,.12]});}return o;},
  lamp(){const o=blank();part(o,CYL,'#4a3e38',{p:[0,1.4,0],s:[.07,2.8,.07]});part(o,CYL,'#4a3e38',{p:[0,.1,0],s:[.26,.2,.26]});part(o,OCT,'#ffb858',{p:[0,3.02,0],s:[.2,.3,.2],e:3});part(o,CONE4,'#4a3e38',{p:[0,3.42,0],s:[.3,.26,.3]});return o;},
  campfire(){const o=blank();for(let i=0;i<8;i++){const t=i/8*TAU;part(o,ICO,'#7d7a88',{p:[Math.cos(t)*.85,.12,Math.sin(t)*.85],s:[.24,.2,.24]});}for(let i=0;i<4;i++)part(o,CYL,'#5a3a24',{p:[0,.25,0],s:[.09,1.3,.09],r:[1.2,i*.8,0]});part(o,ICO1,'#ff9a30',{p:[0,.32,0],s:[.42,.26,.42],e:2.6});return o;},
  rock(){const o=blank();part(o,ICO1,'#4a2a1c',{s:[1,.9,1]});for(let i=0;i<8;i++){const t=i*2.4;part(o,ICO,'#ff7a20',{p:[Math.cos(t)*.72,Math.sin(i*1.9)*.6,Math.sin(t)*.72],s:.32,e:3});}return o;},
  gem(){const o=blank();part(o,OCT,'#ffffff',{p:[0,.42,0],s:[.22,.36,.22],e:.6});return o;},
  satchel(){const o=blank();part(o,BOX,'#5a4634',{p:[0,.24,0],s:[.62,.36,.42]});part(o,BOX,'#ffffff',{p:[0,.46,0],s:[.66,.1,.46],e:.9});part(o,BOX,'#ffffff',{p:[.32,.28,0],s:[.05,.16,.14],e:1.4});return o;},
  totem(){const o=blank();part(o,CYL,'#3a4458',{p:[0,.16,0],s:[.5,.32,.5]});part(o,CYL,'#566480',{p:[0,1,0],s:[.2,1.6,.2]});for(let i=0;i<3;i++)part(o,CYL,'#8fd0ff',{p:[0,.7+i*.42,0],s:[.26,.06,.26],e:2});part(o,OCT,'#b8e4ff',{p:[0,2.5,0],s:[.3,.52,.3],e:2.6});for(const z of [-1,1])part(o,CONE4,'#566480',{p:[0,2,z*.32],s:[.08,.8,.08],r:[z*.4,0,0]});return o;},
  shrine(){const o=blank();part(o,CYL,'#5a5870',{p:[0,.2,0],s:[1.15,.4,1.15]});part(o,CYL,'#6e6c88',{p:[0,.5,0],s:[.85,.3,.85]});for(let i=0;i<4;i++){const t=i/4*TAU+.78;part(o,CONE4,'#6e6c88',{p:[Math.cos(t)*.75,1.4,Math.sin(t)*.75],s:[.16,1.9,.16],r:[-Math.sin(t)*.18,0,Math.cos(t)*.18]});}part(o,OCT,'#ffffff',{p:[0,1.75,0],s:[.42,.7,.42],e:1.6});return o;},
  cache(){const o=blank();part(o,BOX,'#4d3524',{p:[0,.45,0],s:[1,.8,1.6]});part(o,CYL,'#5e4430',{p:[0,.86,0],s:[.5,1.6,.5],r:[Math.PI/2,0,0]});for(const z of [-.6,0,.6])part(o,BOX,'#d8a848',{p:[0,.62,z],s:[1.08,1.3,.12]});part(o,ICO,'#ff5a3a',{p:[.56,.72,0],s:.17,e:3});return o;},
  pillar(){const o=blank(),a='#8c8a98';part(o,BOX,a,{p:[0,.3,0],s:[2,.6,2]});part(o,CYL,a,{p:[0,2.3,0],s:[.74,3.6,.74]});for(const y of [.8,4])part(o,CYL,a,{p:[0,y,0],s:[.92,.3,.92]});part(o,BOX,a,{p:[0,4.4,0],s:[1.9,.5,1.9]});return o;},
  stump(){const o=blank(),a='#8c8a98';part(o,BOX,a,{p:[0,.3,0],s:[2,.6,2]});part(o,CYL,a,{p:[0,1.2,0],s:[.74,1.5,.74]});part(o,CYL,a,{p:[0,.8,0],s:[.92,.3,.92]});part(o,CONE,a,{p:[.12,2.1,.1],s:[.6,.7,.6],r:[.25,0,.3]});part(o,ICO,a,{p:[1.2,.3,.6],s:.38});return o;},
  brazier(){const o=blank();part(o,CYL,'#3c3440',{p:[0,.45,0],s:[.1,.9,.1]});part(o,CONE,'#4a4250',{p:[0,1,0],s:[.42,.5,.42],r:[Math.PI,0,0]});part(o,CYL,'#5c5364',{p:[0,1.24,0],s:[.45,.1,.45]});part(o,ICO1,'#ffffff',{p:[0,1.32,0],s:[.32,.2,.32],e:2.4});part(o,CYL,'#3c3440',{p:[0,.06,0],s:[.32,.12,.32]});return o;},
  candles(){const o=blank();for(let i=0;i<6;i++){const t=i*2.4,q=.12+.07*i,h=.16+.09*((i*5)%4);part(o,CYL,'#cfc4a4',{p:[Math.cos(t)*q,h/2,Math.sin(t)*q],s:[.055,h,.055]});part(o,CONE4,'#ffffff',{p:[Math.cos(t)*q,h+.08,Math.sin(t)*q],s:[.03,.13,.03],e:3});}return o;},
  bones(){const o=blank(),w='#b9ae92';part(o,ICO1,w,{p:[0,.17,0],s:[.2,.17,.16]});part(o,BOX,w,{p:[.14,.07,0],s:[.14,.07,.13]});for(const z of [-1,1])part(o,ICO,'#15101a',{p:[.15,.18,z*.065],s:.045});for(let i=0;i<5;i++){const t=i*1.9;part(o,CYL,w,{p:[-.35+Math.cos(t)*.3,.05,Math.sin(t)*.38],s:[.032,.55,.032],r:[Math.PI/2,0,t]});}for(let i=0;i<4;i++)part(o,CYL,w,{p:[-.55+i*.12,.16,.3],s:[.02,.32,.02],r:[.5,0,.2]});return o;},
  statue(){const o=blank(),a='#8c8a98';part(o,BOX,a,{p:[0,.35,0],s:[1.3,.7,1.3]});part(o,BOX,a,{p:[0,.78,0],s:[1.05,.16,1.05]});part(o,CONE,a,{p:[0,1.9,0],s:[.5,2.3,.5]});part(o,ICO1,a,{p:[0,2.6,0],s:[.36,.42,.46]});part(o,CONE,a,{p:[.02,3.25,0],s:[.3,.66,.3],r:[0,0,-.15]});part(o,ICO1,'#17131c',{p:[.13,3.1,0],s:[.18,.2,.17]});for(const z of [-1,1])part(o,CYL,a,{p:[.3,2.35,z*.28],s:[.1,.8,.1],r:[z*.5,0,1.1]});part(o,BOX,a,{p:[.55,1.95,0],s:[.12,2.3,.1]});part(o,BOX,a,{p:[.55,2.7,0],s:[.13,.12,.56]});return o;},
  banner(){const o=blank();part(o,CYL,'#6a5238',{p:[.12,2.9,0],s:[.04,1.5,.04],r:[Math.PI/2,0,0]});part(o,BOX,'#ffffff',{p:[.1,1.95,0],s:[.04,1.8,1.15]});for(const z of [-.38,0,.38])part(o,CONE4,'#ffffff',{p:[.1,.88-(z?0:.12),z],s:[.03,.5,.2],r:[Math.PI,0,0]});part(o,OCT,'#d8b060',{p:[.14,2.15,0],s:[.03,.36,.26],e:.25});part(o,BOX,'#d8b060',{p:[.13,1.2,0],s:[.02,.06,1.1],e:.15});return o;},
  crystal(){const o=blank();for(let i=0;i<5;i++){const t=i*2.3;part(o,OCT,'#ffffff',{p:[Math.cos(t)*.3,.35+.12*(i%3),Math.sin(t)*.3],s:[.14,.6+.2*(i%3),.14],r:[Math.sin(t)*.4,0,-Math.cos(t)*.4],e:.55});}return o;},
  rubble(){const o=blank();part(o,ICO,'#7d7a88',{p:[0,.14,0],s:[.4,.24,.34]});part(o,ICO,'#7d7a88',{p:[.45,.09,.2],s:.18});part(o,BOX,'#7d7a88',{p:[-.3,.1,.35],s:[.3,.2,.24],r:[.3,.5,.2]});return o;},
};
// ---- instanced crowd of one model
class Crowd{
  constructor(name,max,opt2={}){const g=toGeo(MODELS[name]());this.max=max;this.n=0;
    this.a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.a.setUsage(THREE.DynamicDrawUsage);this.b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',this.a);g.setAttribute('iB',this.b);
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:opt2.rough??.72,metalness:opt2.metal??.05,side:opt2.double?THREE.DoubleSide:THREE.FrontSide});const tintAll=opt2.tint?'1.':'0.';
    mat.customProgramCacheKey=()=>'crowd'+tintAll+(opt2.tintBody?1:0);// variants must not share one compiled program
    mat.onBeforeCompile=s=>{
      s.vertexShader='attribute vec2 aX;attribute vec2 aW;attribute vec4 iA;attribute vec4 iB;varying float vE;varying vec4 vA;varying vec4 vB;varying vec3 vR0;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vR0=position;
        float sw=iA.x<0.?0.:sin(iA.x);if(abs(aX.y)>.01){transformed.x+=aX.y*sw*.3;transformed.y+=max(0.,aX.y*cos(iA.x))*.16;}else{transformed.y+=abs(sw)*.07;}
        transformed.x+=iA.y*.35*smoothstep(0.,1.4,position.y);if(iA.x<0.)transformed.y+=.014*sin(iA.x)*smoothstep(.5,1.5,position.y);if(aW.x>.01){transformed.x-=aW.x*(abs(sw)*.05+iA.y*.55+.03*sin(iA.x*.7+position.z*4.));transformed.z+=aW.x*.035*sin(iA.x+position.y*5.);}if(aW.y>.5){transformed.y+=iA.y*.34;transformed.x+=iA.y*.16;}vE=aX.x;vA=iA;vB=iB;`);
      s.fragmentShader='varying float vE;varying vec4 vA;varying vec4 vB;varying vec3 vR0;\n'+N3+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec4 g1=nz(vR0*4.4),g2=nz(vR0*15.);float gg=g1.x*.55+g2.x*.45;diffuseColor.rgb*=mix(.74,1.1,smoothstep(.25,.78,gg))*step(vE,.01)+step(.01,vE);if(${tintAll}>.5&&(vE>.01||${opt2.tintBody?'true':'false'}))diffuseColor.rgb*=vB.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.36,.52),vA.w*.72);`)
        .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vE*(1.-vA.w*.7);float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);
        ${opt2.tint?'':'totalEmissiveRadiance+=vB.rgb*vB.a*(fr*1.8+.05);'}totalEmissiveRadiance+=vec3(1.,.9,.75)*vA.z*(.16+fr*.7)+vec3(.3,.7,1.)*vA.w*fr*.42;`);};
    this.m=new THREE.InstancedMesh(g,mat,max);this.m.frustumCulled=false;this.m.castShadow=opt2.shadow!==false;this.m.receiveShadow=true;this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(this.m);}
  begin(){this.n=0;}
  put(x,y,z,rot,s,A,B,quat){if(this.n>=this.max)return;const i=this.n++,e=this.m.instanceMatrix.array,o=i*16;
    if(quat){const t=Crowd.t;t.compose(Crowd.v.set(x,y,z),quat,Crowd.s.set(s,s,s));t.toArray(e,o);}
    else{const c=Math.cos(rot)*s,n=Math.sin(rot)*s;e[o]=c;e[o+1]=0;e[o+2]=n;e[o+3]=0;e[o+4]=0;e[o+5]=s;e[o+6]=0;e[o+7]=0;e[o+8]=-n;e[o+9]=0;e[o+10]=c;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;}
    const a=this.a.array,b=this.b.array;for(let k=0;k<4;k++){a[i*4+k]=A?A[k]:0;b[i*4+k]=B?B[k]:0;}}
  end(){this.m.count=this.n;this.m.visible=this.n>0;if(this.n){this.m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true;this.b.needsUpdate=true;}}
}
// ---- instanced quads with shaders: ground effects, splats, ribbons
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
`;
class Quads{
  constructor(max,vs,fs,attrs,order=2,ring=false){this.max=max;this.n=0;this.head=0;this.ring=ring;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    this.at={};for(const k in attrs){const a=new THREE.InstancedBufferAttribute(new Float32Array(max*attrs[k]),attrs[k]);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);this.at[k]=a;}
    this.u={uT:{value:0},uCam:{value:V(0,0,0)}};const mat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:this.u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
    this.g=g;g.instanceCount=0;this.m=new THREE.Mesh(g,mat);this.m.frustumCulled=false;this.m.renderOrder=order;scene.add(this.m);}
  begin(){this.n=0;}
  put(vals){let i;if(this.ring){i=this.head;this.head=(this.head+1)%this.max;this.n=Math.min(this.max,this.n+1);}else{if(this.n>=this.max)return;i=this.n++;}for(const k in vals){const a=this.at[k],v=vals[k];for(let j=0;j<a.itemSize;j++)a.array[i*a.itemSize+j]=v[j];}this.dirty=true;}
  end(){this.g.instanceCount=this.n;if(this.dirty||!this.ring)for(const k in this.at)this.at[k].needsUpdate=true;this.dirty=false;}
}
const GROUND_VS=`attribute vec4 gP;attribute vec4 gS;attribute vec4 gC;varying vec2 vU;varying vec4 vS;varying vec4 vC;varying vec2 vW;void main(){vU=position.xy;vS=gS;vC=gC;float c=cos(gP.w),s=sin(gP.w);vec2 p=position.xy*gS.xy;p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);vec3 w=vec3(gP.x+p.x,gP.y,gP.z+p.y);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// type: 0 glow, 1 shockwave, 2 danger circle, 3 danger line, 4 fire, 5 fissure, 6 well, 7 rune ring
const GROUND_FS=`uniform float uT;varying vec2 vU;varying vec4 vS;varying vec4 vC;varying vec2 vW;${NOISE}
void main(){float r=length(vU),k=vS.w;int t=int(vS.z+.5);vec3 c=vC.rgb;float a=0.,solid=0.;
if(t==0){a=pow(max(0.,1.-r),2.);}
else if(t==1){float e=.25+.75*k;float w=.16*(1.-k)+.02;a=exp(-pow((r-e)/w,2.))*(1.-k)*1.5+pow(max(0.,r/e),5.)*step(r,e)*.14*(1.-k);a*=step(r,1.);}
else if(t==2){float aa=fwidth(r)*1.5;float edge=smoothstep(1.,1.-aa,r)*smoothstep(1.-aa*3.5,1.-aa*2.,r);a=edge*1.6+step(r,k)*.34*(.5+.5*r)+step(r,1.)*.12;solid=step(r,1.)*.25;}
else if(t==3){vec2 q=abs(vU);float ed=max(smoothstep(.86,.95,q.y),smoothstep(.985,.995,q.x));a=ed*1.1+.14+step(q.y,k)*.32;solid=.25;}
else if(t==4){float n=fbm(vW*1.1+vec2(uT*.25,-uT*.6));float m=smoothstep(1.,.35,r+(n-.5)*.7);a=m*smoothstep(.32,.8,n)*1.5+m*.15;c=mix(c,vec3(1.5,.75,.2),smoothstep(.6,.88,n)*m);a*=k;solid=m*.42*k;}
else if(t==5){float an=atan(vU.y,vU.x);float n=fbm(vec2(an*3.,uT*.8)+vU*2.);float ed=1.-(n*.14);float x=r/ed;a=exp(-pow((x-.965)/.03,2.))*2.4+step(x,.97)*(.1+.35*smoothstep(.55,.8,fbm(vW*.5+uT*.15)));solid=step(x,.97)*.72;}
else if(t==6){float an=atan(vU.y,vU.x);float sp=sin(an*3.+r*9.+uT*9.)*.5+.5;a=(1.-r)*(.35+sp*.7)*step(r,1.)+exp(-pow((r-.16)/.06,2.))*1.6;solid=smoothstep(.22,.05,r)+step(r,1.)*(1.-r)*.55;}
else{float an=atan(vU.y,vU.x)+uT*.4;float ring=exp(-pow((r-.92)/.018,2.))+exp(-pow((r-.74)/.014,2.))*.8;float tick=step(.55,fract(an*12./6.28318))*smoothstep(.76,.78,r)*smoothstep(.9,.88,r);a=ring+tick*.7+max(0.,1.-r)*.12;a*=step(r,1.);}
a*=vC.a;solid*=vC.a;gl_FragColor=vec4(c*a,clamp(solid,0.,1.));}`;
const SPLAT_FS=`uniform float uT;varying vec2 vU;varying vec4 vS;varying vec4 vC;varying vec2 vW;${NOISE}void main(){float an=atan(vU.y,vU.x),r=length(vU);float n=fbm(vec2(cos(an),sin(an))*2.2+vS.z*17.);float m=smoothstep(.62+n*.4,.4+n*.34,r);m=max(m,step(.78,vn(vU*7.+vS.z*31.))*smoothstep(1.,.75,r));float a=m*vC.a*clamp(1.-(uT-vS.w)/26.,0.,1.);if(a<.01)discard;gl_FragColor=vec4(vC.rgb*a*(.7+.5*vn(vU*5.)),a);}`;
const RIB_VS=`attribute vec3 bA;attribute vec3 bB;attribute vec4 bC;attribute vec2 bW;uniform vec3 uCam;varying vec2 vU;varying vec4 vC;varying float vM;void main(){vec3 d=normalize(bB-bA);float y=position.y*.5+.5;vec3 p=mix(bA,bB,y);vec3 s=normalize(cross(d,uCam-p));p+=s*position.x*bW.x;vU=vec2(position.x,y);vC=bC;vM=bW.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const RIB_FS=`uniform float uT;varying vec2 vU;varying vec4 vC;varying float vM;void main(){float x=abs(vU.x);float core=exp(-x*x*22.),halo=exp(-x*x*4.)*(1.-x);float f=1.;if(vM>.5&&vM<1.5)f=pow(1.-vU.y,1.4)*smoothstep(0.,.02,vU.y+.01);else if(vM>1.5)f=vU.y;vec3 c=vC.rgb*halo*.8+mix(vC.rgb,vec3(1.),.75)*core;gl_FragColor=vec4(c*f*vC.a,0.);}`;

// ---- particles: one draw call, additive and smoky in the same buffer
const PN=6500;const PT={n:0,h:0,x:new Float32Array(PN),y:new Float32Array(PN),z:new Float32Array(PN),vx:new Float32Array(PN),vy:new Float32Array(PN),vz:new Float32Array(PN),l:new Float32Array(PN),m:new Float32Array(PN),s:new Float32Array(PN),g:new Float32Array(PN),d:new Float32Array(PN),r:new Float32Array(PN),gr:new Float32Array(PN),b:new Float32Array(PN),k:new Float32Array(PN)};
// x,z are ground axes and y is height, all in scene units. k: 0 glow, 1 smoke
function spark(x,y,z,vx,vy,vz,life,size,c,g=0,drag=2,k=0,br=1){const i=PT.h;PT.h=(PT.h+1)%PN;PT.x[i]=x;PT.y[i]=y;PT.z[i]=z;PT.vx[i]=vx;PT.vy[i]=vy;PT.vz[i]=vz;PT.l[i]=PT.m[i]=life;PT.s[i]=size;PT.g[i]=g;PT.d[i]=drag;PT.r[i]=c[0]*br;PT.gr[i]=c[1]*br;PT.b[i]=c[2]*br;PT.k[i]=k;}
let pgeo,pmesh;
function burst(x,y,h,n,c,sp,o={}){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.25,1)*sp;spark(x*U,h,y*U,Math.cos(a)*s,rnd(o.u0??.2,o.u1??1)*sp*(o.up??.7),Math.sin(a)*s,rnd(.5,1)*(o.life||.5),rnd(.6,1.2)*(o.size||.35),c,o.g??-9,o.drag??2.2,o.k||0,o.br||1);}}

// ---- gibs and thrown bodies
const GN_=1000,gib=[];let gibI=0,gibMesh;const corpses=[];
function addGib(x,h,y,vx,vh,vy,s,c){const g={a:rnd(.6,1.5),x:x*U,h,y:y*U,vx,vh,vy,s,c,t:rnd(5,9),rx:rnd(0,6),ry:rnd(0,6),wx:rnd(-14,14),wy:rnd(-14,14),rest:false};if(gib.length<GN_)gib.push(g);else{gib[gibI]=g;gibI=(gibI+1)%GN_;}}
const transient=[];// short-lived lights
function light(x,y,h,c,i,r,t){transient.push({x:x*U,y:y*U,h,c:H3(c),i,r,t,m:t});if(transient.length>10)transient.shift();}
const swings=[],thorns=[],rings=[],bolts=[],texts=[],slashes=[];
function ringFx(x,y,r,c,dur=.4,a=1){rings.push({x,y,r,c:H3(c),t:0,dur,a});if(rings.length>120)rings.shift();}
const splat=(x,y,r,c,a=.75)=>R3.splats.put({gP:[x*U,.025+Math.random()*.012,y*U,rnd(0,TAU)],gS:[r*U,r*U*rnd(.7,1),Math.random(),R3.time],gC:[...c,a]});
const BLOOD={leaper:[.075,.008,.006],archer:[.035,.03,.024],shaman:[.06,.01,.006],wisp:[.012,.03,.045],gnasher:[.04,.045,.008],husk:[.055,.01,.008],spitter:[.045,.035,.008],brute:[.085,.008,.006],bloater:[.055,.05,.008],hexer:[.035,.03,.024],boss:[.07,.006,.01]};
const ELC={bolt:0x7cc4ff,frost:0x9aecff,fire:0xff8a30,void:0xb85cff,acid:0xd8e840};

const RFX={
  newMap(){buildMap();swings.length=thorns.length=corpses.length=gib.length=rings.length=bolts.length=texts.length=slashes.length=transient.length=0;gibI=0;PT.l.fill(0);R3.splats.n=R3.splats.head=0;camTarget.x=P.x;camTarget.y=P.y;},
  hit(m,d,crit,el){ // one number per monster: quick hits add up instead of piling on top of each other
    if(opt.numbers){let x=m.txt;if(x&&x.t<.32&&x.age<.9){x.v+=d;x.t=Math.min(x.t,.06);}else if(texts.length<24)texts.push(x=m.txt={x:m.x+rnd(-7,7),y:m.y+rnd(-7,7),h:1.5*m.scale+rnd(0,.4),v:d,t:0,age:0});else x=null;
      if(x){const v=x.v;x.s=v<1000?Math.round(v):v<1e6?(v/1e3).toFixed(v<1e4?1:0)+'k':(v/1e6).toFixed(1)+'M';x.crit=x.crit||crit;x.c=x.crit?'#ffe45a':EL[el]?EL[el].c:'#fff';}}
    if(PT.busy<700)burst(m.x,m.y,.8*m.scale,crit?4:2,H3(ELC[el]||0xffffff),7,{life:.26,size:.24,br:1.1});},
  smash(x,y,c,big){const w=H3(c);for(let i=0;i<(big?16:9);i++){const a=rnd(0,TAU),s=rnd(1.5,6);addGib(x+rnd(-9,9),rnd(.2,.9),y+rnd(-9,9),Math.cos(a)*s,rnd(3,8),Math.sin(a)*s,rnd(.09,.2),w);}burst(x,y,.4,8,[.16,.13,.1],4,{life:.7,size:1.3,k:1,g:1,drag:2});if(big){ringFx(x,y,90,0xffc040,.4,.9);burst(x,y,.6,22,H3(0xffc040),9,{life:.7,size:.3,br:1.3});}},
  death(m,el,kx,ky,over){const c=H3(MT[m.type].gib),n=frameKills>26?2:frameKills>12?3:m.type==='brute'?10:m.type==='boss'?60:5,l=Math.hypot(kx,ky)||1,p=Math.min(l,520)/52,dx=kx/l*p,dy=ky/l*p;
    const ice=m.frz>0||(el==='frost'&&m.chill>1.6&&Math.random()<.5);const gc=ice?[.4,.65,.85]:BLOOD[m.type].map((v,i)=>v*rnd(1.2,2.4)+c[i]*.05);
    if(over||ice||m.type==='bloater'||m.type==='boss'||corpses.length>70||Math.random()<.12)for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(1,6.5);addGib(m.x+rnd(-6,6),rnd(.3,1.2)*m.scale,m.y+rnd(-6,6),Math.cos(a)*s+dx*rnd(.3,1),rnd(3,10),Math.sin(a)*s+dy*rnd(.3,1),rnd(.07,.17)*Math.sqrt(m.r/12),gc);}
    else corpses.push({type:Object.keys(TYPES).find(k=>TYPES[k]===skinOf(m)),pf:m.pf,pk:m.pk,x:m.x*U,y:m.y*U,h:.1,vx:dx*1.25+rnd(-1,1),vy:dy*1.25+rnd(-1,1),vh:rnd(1.5,4),face:m.face,ang:0,w:rnd(5,11),ax:Math.atan2(-kx||rnd(-1,1),ky||rnd(-1,1)),t:0,s:m.scale,walk:m.walk,tint:rimOf(m)});
    burst(m.x,m.y,.8,frameKills>20?4:9,H3(ELC[el]||0xffe0a0),9,{life:.38,size:.34,br:1.8});burst(m.x,m.y,.7,frameKills>20?1:3,gc.map(v=>v*.35),2.2,{life:.8,size:1.5,k:1,g:.5,drag:2.5});
    if(!ice)splat(m.x+dx*3,m.y+dy*3,m.r*rnd(1.3,2.3),BLOOD[m.type],.62);if(m.rar==='rare'){light(m.x,m.y,2,0xffd060,3,12,.5);ringFx(m.x,m.y,120,0xffd060,.5);}},
  blast(x,y,r,el,big){const c=ELC[el]||0xffffff;const vo=el==='void'?.5:1;ringFx(x,y,r*1.1,c,big?.5:.32,(big?1.6:1)*vo);if(big){if(transient.length<3)light(x,y,2.5,c,.6*vo*vo,r*U*1.4+3,.25);burst(x,y,.5,30,H3(c),r*U*2.6,{life:.6,size:.42,br:1.2});burst(x,y,.5,14,[.05,.045,.05],r*U*1.1,{life:1.6,size:2.8,k:1,g:1,drag:1.6});}else if(PT.busy<1100)burst(x,y,.6,r>60?7:3,H3(c),r*U*2.4,{life:.28,size:.28,br:1.1});},
  ring(x,y,r,c){ringFx(x,y,r,c,.45);burst(x,y,.3,6,H3(c),3,{life:.5,size:.3,g:1,br:1.6});},
  nova(x,y,r){ringFx(x,y,r*1.06,0x6fc8f0,.42,1.5);light(x,y,1.5,0x80e0ff,1.5,r*U*1.7,.3);for(let i=0;i<54;i++){const a=i/54*TAU,s=r*U*rnd(3.2,4.6);spark(x*U,rnd(.15,.7),y*U,Math.cos(a)*s,rnd(.5,3),Math.sin(a)*s,rnd(.3,.6),rnd(.25,.5),[.6,.95,1.4],-6,3.4);}},
  bolt(x0,y0,z0,x1,y1,z1){const n=Math.max(3,Math.ceil(Math.hypot(x1-x0,y1-y0)/26)),pts=[];for(let i=0;i<=n;i++){const k=i/n,j=i&&i<n?11:0;pts.push([(lerp(x0,x1,k)+rnd(-j,j))*U,(lerp(z0,z1,k)+rnd(-j,j))*U,(lerp(y0,y1,k)+rnd(-j,j))*U]);}bolts.push({pts,t:.16,m:.16,w:.3,c:[.45,.75,1.5]});if(bolts.length>70)bolts.shift();burst(x1,y1,z1*U,4,[.6,.9,1.6],8,{life:.25,size:.28});if(transient.length<5)light(x1,y1,1.4,0x7cc4ff,1.2,7,.14);},
  lance(x0,y0,x1,y1,w){bolts.push({pts:[[x0*U,1.1,y0*U],[x1*U,1.1,y1*U]],t:.3,m:.3,w:w*U*1.5,c:[1.1,.45,1.9]});light((x0+x1)/2,(y0+y1)/2,1.6,0xb85cff,4,22,.3);const n=Math.hypot(x1-x0,y1-y0)/9;for(let i=0;i<n;i++){const k=i/n;spark(lerp(x0,x1,k)*U,1.1,lerp(y0,y1,k)*U,rnd(-2,2),rnd(-1,3),rnd(-2,2),rnd(.3,.7),rnd(.2,.42),[1.1,.5,1.9],1,2);}burst(x1,y1,1,18,[1,.5,1.8],8,{});},
  muzzle(c){light(P.x+Math.cos(P.face)*14,P.y+Math.sin(P.face)*14,1.8,c,1.6,8,.09);},
  meteorHit(x,y,r){ringFx(x,y,r*1.35,0xffc070,.6,1.6);light(x,y,3,0xff8a30,1.1,r*U*1.8,.4);splat(x,y,r*.85,[.012,.008,.006],.92);for(let i=0;i<22;i++){const a=rnd(0,TAU),s=rnd(3,10);addGib(x,.4,y,Math.cos(a)*s,rnd(5,13),Math.sin(a)*s,rnd(.12,.34),[.1,.07,.06]);}for(let i=0;i<40;i++){const a=rnd(0,TAU),s=rnd(1,5);spark(x*U,.4,y*U,Math.cos(a)*s,rnd(6,17),Math.sin(a)*s,rnd(.5,1.2),rnd(.25,.6),[2.4,1,.25],-13,.6);}},
  dash(){const c=CL().rgb;ringFx(P.x,P.y,46,c,.3);burst(P.x,P.y,.8,14,H3(c),5,{life:.4,br:1.6});},
  swing(x,y,a,r,half,dir,hard){swings.push({x,y,a,r,half:Math.min(half,Math.PI),dir,t:0,dur:.2,hard});if(transient.length<3)light(x+Math.cos(a)*40,y+Math.sin(a)*40,1.4,0xb85cff,.5,7,.12);},
  spikes(x,y,r){thorns.push({x,y,r,t:0,s:Array.from({length:5},()=>{const a=rnd(0,TAU),d=rnd(0,.75);return[Math.cos(a)*d*r*U,Math.sin(a)*d*r*U,rnd(1.6,3.1),rnd(-.5,.5),rnd(-.5,.5)];})});burst(x,y,.2,6,[.9,.4,1.6],6,{life:.5,size:.35,up:1.6});splat(x,y,r*.6,[.02,.008,.035],.6);},
  dashTrail(){for(let i=0;i<4;i++)spark(P.x*U+rnd(-.4,.4),rnd(.2,1.9),P.y*U+rnd(-.4,.4),0,0,0,rnd(.2,.42),rnd(.4,.8),{storm:[.3,.9,1.5],ember:[1.8,.6,.12],void:[.8,.3,1.4]}[prog.look],0,1);},
  flask(){burst(P.x,P.y,.4,26,[1.7,.25,.2],2.4,{life:.9,g:3,size:.4,up:1.4});light(P.x,P.y,1.4,0xff5040,3,9,.5);},
  levelUp(){ringFx(P.x,P.y,240,0xffe08a,.9,1.8);ringFx(P.x,P.y,120,0xffffff,.6,1.5);light(P.x,P.y,3,0xffdf90,7,24,1.2);for(let i=0;i<90;i++){const a=rnd(0,TAU),r=rnd(.3,1.7);spark(P.x*U+Math.cos(a)*r,rnd(0,.6),P.y*U+Math.sin(a)*r,0,rnd(3,10),0,rnd(.7,1.5),rnd(.25,.5),[2,1.5,.6],0,1);}},
  playerHit(){burst(P.x,P.y,1.1,8,[1.6,.15,.1],5,{life:.35});},
  playerDeath(){for(let i=0;i<34;i++){const a=rnd(0,TAU),s=rnd(1,6);addGib(P.x,rnd(.4,1.6),P.y,Math.cos(a)*s,rnd(4,10),Math.sin(a)*s,rnd(.12,.24),[.05,.17,.22]);}burst(P.x,P.y,1,60,[.4,1,1.6],7,{life:1.2,size:.5});ringFx(P.x,P.y,190,0x80dcff,.8,1.6);light(P.x,P.y,2,0x80dcff,7,20,1);},
  bossWake(b){ringFx(b.x,b.y,420,b.def.glow,1.1,1.5);light(b.x,b.y,4,b.def.glow,8,34,1.3);burst(b.x,b.y,1.5,90,H3(b.def.glow),13,{life:1.2,size:.6,br:1.6});},
  vanish(m){burst(m.x,m.y,.8,10,[.9,.35,1.5],3,{life:.5,g:3,size:.45});},
  ember(m){spark(m.x*U+rnd(-.3,.3),rnd(.4,1.4)*m.scale,m.y*U+rnd(-.3,.3),rnd(-.4,.4),rnd(1.5,3.4),rnd(-.4,.4),rnd(.3,.6),rnd(.3,.55),[2,.75,.15],0,1);},
  slash(b){burst(b.x,b.y,1,3,[2,.9,.2],6,{life:.25,size:.3});},
  land(L){const T=RARITY[L.tier];if(!T.beam)return;const c=H3(T.rgb);ringFx(L.x,L.y,L.tier==='star'?420:L.tier==='relic'?130:70,T.rgb,L.tier==='star'?1.3:.6,1.5);light(L.x,L.y,2,T.rgb,L.tier==='star'?12:4,L.tier==='star'?40:12,L.tier==='star'?2:.6);const n=L.tier==='star'?220:L.tier==='relic'?50:18;for(let i=0;i<n;i++){const col=L.tier==='star'?hue(Math.random()):c.map(v=>v*1.8),a=rnd(0,TAU),s=rnd(1,L.tier==='star'?16:6);spark(L.x*U,.3,L.y*U,Math.cos(a)*s,rnd(2,L.tier==='star'?18:9),Math.sin(a)*s,rnd(.5,1.6),rnd(.25,.6),col,-7,1.4);}},
  teleHit(t){if(t.k==='c'){ringFx(t.x,t.y,t.r*1.1,t.c,.4,1.4);burst(t.x,t.y,.3,t.big?34:14,H3(t.c),t.r*U*1.8,{life:.55,size:.42,br:1.7});if(t.big||t.rock){light(t.x,t.y,2,t.c,5,t.r*U*2.6,.35);splat(t.x,t.y,t.r*.8,[.015,.01,.015],.8);}if(t.sky)bolts.push({pts:Array.from({length:9},(_,i)=>[t.x*U+(i<8?rnd(-.5,.5):0),(8-i)*2,t.y*U+(i<8?rnd(-.5,.5):0)]),t:.22,m:.22,w:.45,c:[.7,.95,1.7]});}
    else{const n=26;for(let i=0;i<n;i++){const k=i/n;burst(lerp(t.x,t.x2,k),lerp(t.y,t.y2,k),.3,2,H3(t.c),5,{life:.5,size:.45,br:1.8,up:1.5});}bolts.push({pts:[[t.x*U,.5,t.y*U],[t.x2*U,.5,t.y2*U]],t:.3,m:.3,w:t.w*U*1.7,c:H3(t.c).map(v=>v*1.6)});}},
};
const hue=h=>{const f=n=>{const k=(n+h*6)%6;return 1-Math.max(0,Math.min(k,4-k,1));};return[f(5)*1.6+.2,f(3)*1.6+.2,f(1)*1.6+.2];};
function rimOf(m){if(m.void)return[.7,.25,1.3,1];if(m.rar==='magic')return[.2,.45,1.5,1.1];if(m.rar==='rare')return[1.6,1.05,.2,1.3];return null;}

// ---- stone textures drawn once
let mapGroup=null,scenery={};
function buildMap(){
  if(mapGroup){scene.remove(mapGroup);mapGroup.traverse(o=>{if(o.geometry)o.geometry.dispose();});}mapGroup=new THREE.Group();scene.add(mapGroup);
  const C=World.cells,S=CELL*U,rl=G.realm,solid=(x,y)=>x<0||y<0||x>=GN||y>=GN||C[y*GN+x]===0;
  R3.fu.uR.value=rl.town?6:REALMS.indexOf(rl);{const a=new THREE.Color(rl===REALMS[2]?0xff6a18:rl.acc);R3.fu.uA.value.set(a.r,a.g,a.b).multiplyScalar(1.6);}R3.mFloor.color.set(rl.floor);R3.mWall.color.set(rl.wall).multiplyScalar(2.9);const gd=GROUND[R3.fu.uR.value],sf=R3.surf;R3.fu.tA.value=sf[gd[0]];R3.fu.tAn.value=sf[gd[0]+'_n'];R3.fu.tB.value=sf[gd[1]];R3.fu.tBn.value=sf[gd[1]+'_n'];R3.fu.uS.value.set(gd[3],gd[4],[.56,.52,.5,.58,.52,.5,.55][R3.fu.uR.value]);R3.mWall.map=sf[gd[2]];R3.mWall.normalMap=sf[gd[2]+'_n'];const WS=gd[5],rough=gd[2]==='brick'?0:gd[2]==='marble'?.12:.42;R3.hemi.color.set(rl.sky);R3.sun.color.set(rl.sky).lerp(new THREE.Color(0xffffff),.45);scene.background=new THREE.Color(rl.fog);scene.fog=new THREE.Fog(rl.fog,58,96);
  const mk=()=>({p:[],n:[],u:[],c:[],i:[]});const F=mk(),W=mk(),O=mk();
  // the map is a grid, but the eye should not see one: corners on the edge of a wall slide toward their neighbours, so stairs turn into slopes and curves
  const N1=GN+1,mx=new Float32Array(N1*N1),mz=new Float32Array(N1*N1),edgeC=new Uint8Array(N1*N1);
  {const sol=(x,y)=>solid(x,y)?1:0;for(let y=1;y<GN;y++)for(let x=1;x<GN;x++){const n=sol(x,y)+sol(x-1,y)+sol(x,y-1)+sol(x-1,y-1);if(n>0&&n<4)edgeC[y*N1+x]=1;}
    const wall=(x0,y0,x1,y1)=>x0===x1?sol(x0-1,Math.min(y0,y1))!==sol(x0,Math.min(y0,y1)):sol(Math.min(x0,x1),y0-1)!==sol(Math.min(x0,x1),y0);
    for(let it=0;it<3;it++){const ax=mx.slice(),az=mz.slice();for(let y=1;y<GN;y++)for(let x=1;x<GN;x++){const k=y*N1+x;if(!edgeC[k])continue;let X=0,Z=0,n=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(wall(x,y,x+a,y+b)){X+=a+ax[k+b*N1+a];Z+=b+az[k+b*N1+a];n++;}if(!n)continue;mx[k]=clamp(lerp(ax[k],X/n,.62),-.42,.42);mz[k]=clamp(lerp(az[k],Z/n,.62),-.42,.42);}}
    for(let it=0;it<3;it++){const ax=mx.slice(),az=mz.slice();for(let y=1;y<GN;y++)for(let x=1;x<GN;x++){const k=y*N1+x;if(edgeC[k])continue;mx[k]=(ax[k+1]+ax[k-1]+ax[k+N1]+ax[k-N1])/4;mz[k]=(az[k+1]+az[k-1]+az[k+N1]+az[k-N1])/4;}}}
  const mvd=(X,Z)=>{const x=Math.round(X/S),y=Math.round(Z/S),k=y*N1+x;return[X+(mx[k]||0)*S,Z+(mz[k]||0)*S];};
  const quad=(B,v,n,uv,c)=>{const k=B.p.length/3;v=v.map(q=>{const [a,b]=mvd(q[0],q[2]);return[a,q[1],b];});if(B===F)uv=v.map(q=>[q[0]/10,-q[2]/10]);if(B===W&&n[1])uv=v.map(q=>[q[0]/WS,-q[2]/WS]);for(let q=0;q<4;q++){B.p.push(...v[q]);B.n.push(...n);B.u.push(...uv[q]);const s=c[q];B.c.push(s,s,s);}B.i.push(k,k+1,k+2,k,k+2,k+3);};
  const ao=(x,y)=>{let s=0;for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]])if(solid(x+a,y+b))s++;return 1-s*.21;};
  const J=(a,b)=>rough?rnd(a,b):(a+b)/2; // masonry keeps one height, rock varies
  const hgt=new Map(),hOf=(x,y)=>{const k=y*GN+x;let h=hgt.get(k);if(h===undefined){h=0;if(solid(x,y)){let any=false,far=false,near=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(!solid(x+a,y+b)){any=true;if(a>0||b>0)far=true;else near=true;}if(far&&!near&&(!solid(x-2,y)||!solid(x,y-2)||!solid(x-2,y-2)))near=true;
    if(any)h=far&&near?J(1,1.5):far?J(2.7,3.5):J(.55,.85);else{for(let b=0;b<=2;b++)for(let a=0;a<=2;a++)if(!solid(x+a,y+b))h=J(3.6,5.2);}}hgt.set(k,h);}return h;};
  const rub=[],cry=[];
  for(let y=0;y<GN;y++)for(let x=0;x<GN;x++){const X=x*S,Z=y*S;
    if(!solid(x,y)){quad(F,[[X,0,Z],[X,0,Z+S],[X+S,0,Z+S],[X+S,0,Z]],[0,1,0],[[X/10,-Z/10],[X/10,-(Z+S)/10],[(X+S)/10,-(Z+S)/10],[(X+S)/10,-Z/10]],[ao(x,y),ao(x,y+1),ao(x+1,y+1),ao(x+1,y)]);
      let near=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(solid(x+a,y+b))near=true;if(near&&Math.random()<.2)rub.push([X+rnd(.4,S-.4),Z+rnd(.4,S-.4)]);if(near&&!rl.town&&Math.random()<.035)cry.push([X+S/2,Z+S/2]);continue;}
    const h=hOf(x,y);if(!h){if(x>8&&y>8&&x<GN-8&&y<GN-8)quad(O,[[X,.5,Z],[X,.5,Z+S],[X+S,.5,Z+S],[X+S,.5,Z]],[0,1,0],[[0,0],[0,0],[0,0],[0,0]],[1,1,1,1]);continue;}const j=rnd(.8,1.1);
    const cH=(cx,cy)=>{if(!rough)return h;let s=0,n=0;for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]])if(solid(cx+a,cy+b)){const o=hOf(cx+a,cy+b);if(o){s+=o;n++;}}return s/n;},T=[[X,cH(x,y),Z],[X,cH(x,y+1),Z+S],[X+S,cH(x+1,y+1),Z+S],[X+S,cH(x+1,y),Z]];
    quad(W,T,[0,1,0],[[X/WS,-Z/WS],[X/WS,-(Z+S)/WS],[(X+S)/WS,-(Z+S)/WS],[(X+S)/WS,-Z/WS]],[[x,y],[x,y+1],[x+1,y+1],[x+1,y]].map(([a,b])=>{for(const [c,d] of [[0,0],[-1,0],[0,-1],[-1,-1]])if(solid(a+c,b+d)&&!hOf(a+c,b+d))return .015;return j*.8;}));
    const side=(nx,nz,a,b)=>{const o=hOf(x+nx,y+nz);if(rough?o>0:o>=h)return;const ha=rough?cH(Math.round(a[0]/S),Math.round(a[1]/S)):h,hb=rough?cH(Math.round(b[0]/S),Math.round(b[1]/S)):h;quad(W,[[a[0],ha,a[1]],[a[0],o,a[1]],[b[0],o,b[1]],[b[0],hb,b[1]]],[nx,0,nz],[[0,ha/WS],[0,o/WS],[0,o/WS],[0,hb/WS]],[j,.42*j,.42*j,j]);};
    side(1,0,[X+S,Z+S],[X+S,Z]);side(0,1,[X,Z+S],[X+S,Z+S]);side(-1,0,[X,Z],[X,Z+S]);side(0,-1,[X+S,Z],[X,Z]);}
  if(rough)for(let v=0;v<W.p.length/3;v++){const i=v*3,X=W.p[i],Z=W.p[i+2],h=W.p[i+1];if(h<.2)continue;const q=(a,b)=>{const n=Math.sin(X*a+Z*b)*43758.5453;return n-Math.floor(n)-.5;},g=Math.min(1,h/2)*rough;W.p[i]+=q(12.9,78.2)*g*1.2;W.p[i+2]+=q(39.3,11.1)*g*1.2;W.p[i+1]+=q(73.1,52.2)*rough*.9;}
  // texture direction on the side walls runs along the wall, so recompute u from the axis that varies
  const geo=B=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setIndex(B.i);return g;};
  for(let v=0;v<W.p.length/3;v+=4){const P0=i=>[0,1,2].map(k=>W.p[(v+i)*3+k]),A=P0(0),B2=P0(1),C2=P0(2),D=P0(3),e=[0,1,2].map(k=>C2[k]-A[k]),f=[0,1,2].map(k=>D[k]-B2[k]);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1,top=W.n[v*3+1]>.5,sg=(top?n[1]:n[0]*W.n[v*3]+n[2]*W.n[v*3+2])<0?-1:1;n=n.map(x=>x/l*sg);
    for(let q=0;q<4;q++){const i=(v+q)*3;W.n[i]=n[0];W.n[i+1]=n[1];W.n[i+2]=n[2];if(!top)W.u[(v+q)*2]=(W.p[i]*n[2]-W.p[i+2]*n[0])/WS;}}
  const fm=new THREE.Mesh(geo(F),R3.mFloor),wm=new THREE.Mesh(geo(W),R3.mWall);fm.receiveShadow=true;wm.receiveShadow=wm.castShadow=true;fm.frustumCulled=wm.frustumCulled=false;const om=new THREE.Mesh(geo(O),new THREE.MeshBasicMaterial({color:rl.fog,fog:false}));om.frustumCulled=false;mapGroup.add(fm,wm,om);
  const st=new THREE.Color(rl.floor),sl=(st.r+st.g+st.b)/3,sc=[.55+.45*st.r/sl,.55+.45*st.g/sl,.55+.45*st.b/sl,0],ac=[...H3(rl.acc).map(v=>v*.55),0];
  for(const k in scenery)scenery[k].begin();
  // dressing: tall far walls carry banners and statues, corners collect bones and candles
  const cloth=new THREE.Color(rl.acc).multiplyScalar(.75),bc=[cloth.r,cloth.g,cloth.b,0],used=[],free=(x,z,d)=>used.every(u=>Math.hypot(u[0]-x,u[1]-z)>d)&&(used.push([x,z]),true);for(const f of World.fires)used.push([f.x*U,f.y*U]);
  for(let y=1;y<GN-1;y++)for(let x=1;x<GN-1;x++){if(solid(x,y)||C[y*GN+x]!==1)continue;const X=(x+.5)*S,Z=(y+.5)*S,up=solid(x,y-1),lf=solid(x-1,y),q=Math.random();
    if(rl.town&&q>.3)continue;const kit=DRESS[R3.fu.uR.value],any=kit[Math.floor(Math.random()*kit.length)],corner=up&&lf,edge=up||lf||solid(x+1,y)||solid(x,y+1);
    if((up!==lf)&&q<.05&&!rl.town&&kit.includes('banner')&&free(X,Z,7)){const A=mvd(x*S,y*S),B=up?mvd((x+1)*S,y*S):mvd(x*S,(y+1)*S),dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz),nx=up?-dz/l:dz/l,nz=up?dx/l:-dx/l;scenery.banner.put((A[0]+B[0])/2+nx*.16,.25,(A[1]+B[1])/2+nz*.16,Math.atan2(nz,nx),1,null,bc);}
    else if(edge&&(q>.84||(corner&&q>.5)||(rl.town&&q<.12))&&any!=='banner'&&free(X,Z,rl.town?2.5:3.2)){const flat=['shelf','statue','altar','lectern'].includes(any);if(flat&&!up&&!lf)continue;const big=['tree','statue','stal2'].includes(any);
      const mv=mvd((x+(lf?0:1))*S,(y+(up?0:1))*S),ox=mv[0]-(x+(lf?0:1))*S,oz=mv[1]-(y+(up?0:1))*S;scenery[any].put(X+ox+(lf?-.62:solid(x+1,y)?.62:rnd(-.3,.3)),0,Z+oz+(up?-.62:solid(x,y+1)?.62:rnd(-.3,.3)),flat?(up?-Math.PI/2:0):q*90,rnd(.85,big?1.15:1.1),null,['tree','shroom','bones','bones2','candles','barrel','crate','bags','hay','wood'].includes(any)?null:sc);}}
  const cave=R3.fu.uR.value>=3&&!rl.town;for(const p of World.pillars)scenery[cave?(p.s<.4?'stal':'stal2'):p.s<.4?'stump':'pillar'].put(p.x*U,0,p.y*U,p.s*6,cave?1.15:1,null,sc);for(const r of rub)scenery[Math.random()<.12?'rub2':'rubble'].put(r[0],0,r[1],rnd(0,6),rnd(.5,1.5),null,sc);
  for(const c of cry){scenery.crystal.put(c[0],0,c[1],rnd(0,6),rnd(.7,1.4),null,ac);}for(const k in R3.props)R3.props[k].begin();for(const p of World.props||[])R3.props[p.k].put(p.x*U,p.h||0,p.y*U,p.r,p.s*1.12);for(const k in R3.props)R3.props[k].end();for(const f of World.fires)if(!f.bare)scenery.brazier.put(f.x*U,0,f.y*U,f.s*6,1.1);
  for(const k in scenery)scenery[k].end();
  R3.crystals=cry;
}

// ---- post: bloom chain and the final grade
const FSV='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
function initPost(){
  const q=new THREE.PlaneGeometry(2,2);R3.fs=new THREE.Scene();R3.fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);R3.fq=new THREE.Mesh(q,null);R3.fq.frustumCulled=false;R3.fs.add(R3.fq);
  const M=(f,u,add)=>new THREE.ShaderMaterial({vertexShader:FSV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NoBlending,transparent:!!add});
  R3.pDown=M('uniform sampler2D tA;uniform vec2 px;uniform float th;varying vec2 vU;void main(){vec3 c=texture2D(tA,vU).rgb*4.;c+=texture2D(tA,vU+px*vec2(-1.,-1.)).rgb+texture2D(tA,vU+px*vec2(1.,-1.)).rgb+texture2D(tA,vU+px*vec2(-1.,1.)).rgb+texture2D(tA,vU+px*vec2(1.,1.)).rgb;c/=8.;if(th>0.){c=min(c,vec3(14.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.7,l);}gl_FragColor=vec4(c,1.);}',{tA:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
  R3.pUp=M('uniform sampler2D tA;uniform vec2 px;uniform float k;varying vec2 vU;void main(){vec3 c=texture2D(tA,vU+px*vec2(-1.,0.)).rgb*2.+texture2D(tA,vU+px*vec2(1.,0.)).rgb*2.+texture2D(tA,vU+px*vec2(0.,-1.)).rgb*2.+texture2D(tA,vU+px*vec2(0.,1.)).rgb*2.+texture2D(tA,vU+px).rgb+texture2D(tA,vU-px).rgb+texture2D(tA,vU+px*vec2(1.,-1.)).rgb+texture2D(tA,vU+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/12.*k,1.);}',{tA:{value:null},px:{value:new THREE.Vector2()},k:{value:1}},true);
  R3.pFinal=M(`uniform sampler2D tA;uniform sampler2D tB;uniform float uT,bl,hurt,dim,low;uniform vec4 fl;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 d=vU-.5;float v=dot(d,d);vec3 c;float ab=(hurt*.006+.0007)*v*4.;c.r=texture2D(tA,vU+d*ab).r;c.g=texture2D(tA,vU).g;c.b=texture2D(tA,vU-d*ab).b;c+=texture2D(tB,vU).rgb*bl;c*=1.-dim*.72;c+=texture2D(tB,vU).rgb*dim*.35;
    c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12-low*.75);c=mix(c,c*c*(3.-2.*c),.25);c*=1.-smoothstep(.12,.62,v)*.62;c+=vec3(.75,.02,.0)*(hurt*.4+low*.16*(.7+.3*sin(uT*5.)))*smoothstep(.08,.5,v);c=mix(c,fl.rgb,fl.a);c+=(h(vU*719.+fract(uT))-.5)*.022;gl_FragColor=vec4(c,1.);}`,{tA:{value:null},tB:{value:null},uT:{value:0},bl:{value:.85},hurt:{value:0},dim:{value:0},low:{value:0},fl:{value:new THREE.Vector4()}});
}
function sizeTargets(){
  const w=Math.max(2,Math.floor(innerWidth*R3.pr)),h=Math.max(2,Math.floor(innerHeight*R3.pr));ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  for(const t of [R3.rt,...(R3.mips||[])])if(t)t.dispose();const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  R3.rt=new THREE.WebGLRenderTarget(w,h,{...o,samples:R3.q>=2?4:0});R3.mips=[];let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);R3.mips.push(new THREE.WebGLRenderTarget(a,b,{...o,depthBuffer:false}));}
}
function pass(mat,to){R3.fq.material=mat;ren.setRenderTarget(to);ren.render(R3.fs,R3.fc);}
const QUAL={low:{pr:.7,q:0,sh:0},medium:{pr:1,q:1,sh:1024},high:{pr:1.5,q:2,sh:2048}};
function setQuality(name){const s=QUAL[name]||QUAL.high;R3.su.uDet.value=s.q?1:0;R3.qn=name;R3.q=s.q;R3.pr=Math.min(devicePixelRatio||1,s.pr);if(s.pr<1)R3.pr=s.pr;R3.sun.castShadow=!!s.sh;if(s.sh&&R3.sun.shadow.mapSize.x!==s.sh){R3.sun.shadow.mapSize.set(s.sh,s.sh);if(R3.sun.shadow.map){R3.sun.shadow.map.dispose();R3.sun.shadow.map=null;}}sizeTargets();}
let TYPES;
function initRender(canvas){
  THREE.ColorManagement.legacyMode=false;ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});ren.autoClear=true;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputEncoding=THREE.LinearEncoding;ren.toneMapping=THREE.NoToneMapping;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(30,1,8,140);R3.near0=cam.near;primitives();initPost();
  R3.hemi=new THREE.HemisphereLight(0xffffff,0x120c18,.55);scene.add(R3.hemi);R3.sun=new THREE.DirectionalLight(0xffffff,.75);R3.sun.shadow.camera.left=R3.sun.shadow.camera.bottom=-34;R3.sun.shadow.camera.right=R3.sun.shadow.camera.top=34;R3.sun.shadow.camera.near=1;R3.sun.shadow.camera.far=90;R3.sun.shadow.bias=-.0012;R3.sun.shadow.normalBias=.03;scene.add(R3.sun,R3.sun.target);
  R3.pl=[];for(let i=0;i<8;i++){const l=new THREE.PointLight(0xffffff,0,10,1.6);scene.add(l);R3.pl.push(l);}
  const blank1=()=>{const c=document.createElement('canvas');c.width=c.height=2;return new THREE.CanvasTexture(c);};R3.mFloor=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.04});R3.fu={uT:{value:0},uR:{value:0},uA:{value:V(1,1,1)},tA:{value:null},tAn:{value:null},tB:{value:null},tBn:{value:null},uS:{value:new THREE.Vector3(6,8,.5)}};
  R3.mFloor.onBeforeCompile=s=>{Object.assign(s.uniforms,R3.fu);s.vertexShader='varying vec2 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;');
    s.fragmentShader='varying vec2 vG;uniform float uT,uR;uniform vec3 uA,uS;uniform sampler2D tA,tAn,tB,tBn;\n'+NOISE+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      float mac=fbm(vG*.1),gr=fbm(vG*.42+9.),pl=fbm(vG*.13+31.);vec2 gA=vG/uS.x,gB=mat2(.8,.6,-.6,.8)*vG/uS.y;vec3 cA=texture2D(tA,gA).rgb,cB=texture2D(tB,gB).rgb;float patchy=smoothstep(uS.z-.05,uS.z+.05,fbm(vG*.11+17.)+(dot(cA,vec3(.33))-.14)*.5);
      diffuseColor.rgb*=mix(cA,cB,patchy)*2.5;diffuseColor.rgb*=(.5+.95*mac)*mix(.74,1.1,smoothstep(.3,.62,gr));float wet=0.,glow=0.;
      if(uR<.5){float d=smoothstep(.5,.68,pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.145,.17)*(.6+.7*gr),d*.7);glow=smoothstep(.014,0.,abs(fbm(vG*.17)-.47))*smoothstep(.5,.62,fbm(vG*.06+4.))*.14;}
      else if(uR<1.5){wet=smoothstep(.5,.57,pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.05,.065),wet*.82);vec2 q=vG*.55+vec2(uT*.12,uT*.09);float ca=abs(vn(q*1.7+vn(q*2.3)*1.4)-.5);glow=wet*(smoothstep(.09,0.,ca)*.13+.015);}
      else if(uR<2.5){float cr=abs(fbm(vG*.2+2.)-.48);float z=smoothstep(.47,.6,fbm(vG*.07+5.));diffuseColor.rgb*=mix(1.,.38,z*smoothstep(.12,.0,cr));glow=smoothstep(.026,.004,cr)*z*(1.5+.6*sin(uT*1.4+vG.x*.3));}
      else if(uR>5.5){float d=smoothstep(.5,.66,pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.095,.06)*(.6+.8*vn(vG*5.)),d*.6);}
      else if(uR>4.5){float d=smoothstep(.44,.58,pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.01,.03),d*.92);vec2 c2=floor(vG*2.6);float st=step(.93,h21(c2));vec2 f2=fract(vG*2.6)-.5;glow=d*(st*smoothstep(.16,.02,length(f2))*(1.1+.9*sin(uT*2.+h21(c2+3.)*40.))+smoothstep(.55,.8,fbm(vG*.3+uT*.05))*.16);wet=d*.4;}
      else if(uR>3.5){float ic=smoothstep(.45,.54,pl);wet=ic*.75;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.085,.13)*(.7+.6*gr),ic*.85);float ck=smoothstep(.02,0.,abs(fbm(vG*.5+3.)-.5));diffuseColor.rgb+=vec3(.09,.14,.18)*ck*ic;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.225,.27)*(.8+.3*vn(vG*3.)),smoothstep(.56,.72,mac)*.65);glow=ck*ic*.05;}
      else{float m=smoothstep(.47,.6,pl+(vn(vG*3.)-.5)*.16);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.075,.022)*(.45+1.1*vn(vG*7.)),m*.8);glow=m*step(.965,vn(vG*4.+3.))*(.35+.35*sin(uT*2.+vG.x));}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,wet);')
    .replace('#include <normal_fragment_maps>','vec3 n0=normal;vec3 tn=mix(texture2D(tAn,gA).xyz,texture2D(tBn,gB).xyz,patchy)*2.-1.;tn.xy*=1.35;normal=normalize(mat3(viewMatrix)*vec3(tn.x,tn.z,-tn.y));\nnormal=normalize(mix(normal,n0,wet*.85));')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uA*glow;');};
  R3.mWall=new THREE.MeshStandardMaterial({map:R3.surf.brick,normalMap:R3.surf.brick_n,normalScale:new THREE.Vector2(1.3,1.3),vertexColors:true,roughness:.92});
  R3.su={uDet:{value:1},tStone:{value:R3.surf.rock}};TYPES={};for(const [k,n] of Object.entries({gnasher:420,husk:300,spitter:220,brute:120,bloater:140,hexer:120,leaper:180,archer:160,shaman:60,wisp:240,goblin:300,legion:300,weaver:2,colossus:2,sovereign:2,regent:2,choir:2,maw:2}))TYPES[k]=new Skin(k,n);
  R3.heroes={};for(const h of HEROES)R3.heroes[h.id]=new Skin('h_'+h.id,1);R3.props={};for(const k of ['waygate','forge','anvil','rack','lamp'])R3.props[k]=new Crowd(k,10);for(const k of ['chest','stall','tent','campfire','shelf','barrel','crate','cart','well','cauldron','hay','bags','wood','house','smithy'])R3.props[k]=new Skin(k,14);R3.folk={};for(const k of ['n_smith','n_trader','n_sage','n_captain'])R3.folk[k]=new Skin(k,1);R3.rock=new Crowd('rock',40);R3.gem=new Crowd('gem',90,{tint:true,shadow:false});R3.sat={};for(const k of SLOTS)R3.sat[k]=new Skin('l_'+k,120);R3.tot=new Crowd('totem',3);R3.shr=new Skin('shrine',6);R3.cache=new Skin('cache',6);R3.box={};for(const k in BREAK)R3.box[k]=new Skin(k,40);
  scenery={crystal:new Crowd('crystal',160,{tint:true,shadow:false})};for(const [k,n] of Object.entries({pillar:60,stump:60,rubble:700,rub1:90,rub2:160,stal:120,stal2:120,candles:120,bones:160,bones2:120,statue:60,banner:80,brazier:80,tree:80,grave:80,cross:80,shroom:90,barrel:120,crate:80,shelf:50,lectern:50,altar:40,barrier:90,bags:40,hay:40,wood:40}))scenery[k]=new Skin(k,n);
  const gg=new THREE.BoxGeometry(1,1,1);gibMesh=new THREE.InstancedMesh(gg,new THREE.MeshStandardMaterial({roughness:.6}),GN_);gibMesh.setColorAt(0,new THREE.Color(1,1,1));gibMesh.frustumCulled=false;gibMesh.castShadow=false;scene.add(gibMesh);
  R3.gate=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uT:{value:0},near:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 vU;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT,near;varying vec2 vU;${NOISE}void main(){float an=atan(vU.y,vU.x),r=length(vU)*(1.+.05*sin(an*5.+uT*2.)+.09*(fbm(vec2(cos(an),sin(an))*2.+uT*.5)-.5));float in1=smoothstep(.8,.72,r);vec2 q=vU*mat2(cos(r*4.-uT*1.4),sin(r*4.-uT*1.4),-sin(r*4.-uT*1.4),cos(r*4.-uT*1.4));float n=fbm(q*3.+uT*.2);vec3 c=mix(vec3(.01,.05,.13),vec3(.15,.6,1.3),smoothstep(.35,.8,n))*in1+vec3(.5,.9,1.3)*smoothstep(.72,.9,n)*in1;float rim=exp(-pow((r-.79)/.045,2.));c+=vec3(.5,1.2,2.)*rim*(1.2+near*.9)+vec3(.1,.35,.7)*exp(-max(0.,r-.79)*9.)*step(.79,r)*smoothstep(1.,.85,length(vU));gl_FragColor=vec4(c,in1*.92);}`}));R3.gate.renderOrder=3;R3.gate.visible=false;scene.add(R3.gate);
  R3.splats=new Quads(520,GROUND_VS,SPLAT_FS,{gP:4,gS:4,gC:4},1,true);R3.ground=new Quads(700,GROUND_VS,GROUND_FS,{gP:4,gS:4,gC:4},2);R3.rib=new Quads(1100,RIB_VS,RIB_FS,{bA:3,bB:3,bC:4,bW:2},4);
  pgeo=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['pc',4],['ps',1]]){const a=new THREE.BufferAttribute(new Float32Array((PN+900)*n),n);a.setUsage(THREE.DynamicDrawUsage);pgeo.setAttribute(k,a);}
  pmesh=new THREE.Points(pgeo,new THREE.ShaderMaterial({uniforms:{sc:{value:1}},vertexShader:'attribute vec4 pc;attribute float ps;uniform float sc;varying vec4 vC;void main(){vC=pc;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=ps*sc/-m.z;}',
    fragmentShader:'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);if(vC.a<0.){a=a*a*-vC.a;gl_FragColor=vec4(vC.rgb*a,a);}else{a=pow(a,2.2)*1.3+smoothstep(.3,.0,r)*.8;gl_FragColor=vec4(vC.rgb*a*vC.a,0.);}}',transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));pmesh.frustumCulled=false;pmesh.renderOrder=5;scene.add(pmesh);
  Crowd.t=new THREE.Matrix4();Crowd.v=V(0,0,0);Crowd.s=V(1,1,1);R3.time=0;R3.ok=true;
}
const project=(x,y,h)=>{const v=project.v||(project.v=V(0,0,0));v.set(x*U,h,y*U).project(cam);return[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight,v.z];};
const ray={};function groundAt(sx,sy,h=.9){const a=ray.a||(ray.a=V(0,0,0)),b=ray.b||(ray.b=V(0,0,0));a.set(sx/innerWidth*2-1,-(sy/innerHeight)*2+1,-1).unproject(cam);b.set(sx/innerWidth*2-1,-(sy/innerHeight)*2+1,1).unproject(cam);const k=(h-a.y)/(b.y-a.y);return[(a.x+(b.x-a.x)*k)/U,(a.z+(b.z-a.z)*k)/U];}

// advance everything that is only for show
function stepFx(dt){
  R3.time+=dt;let busy=0;
  for(let i=0;i<PN;i++){if(PT.l[i]<=0)continue;busy++;PT.l[i]-=dt;const d=Math.exp(-PT.d[i]*dt);PT.vx[i]*=d;PT.vz[i]*=d;PT.vy[i]=PT.vy[i]*d+PT.g[i]*dt;PT.x[i]+=PT.vx[i]*dt;PT.y[i]+=PT.vy[i]*dt;PT.z[i]+=PT.vz[i]*dt;if(PT.y[i]<.04){PT.y[i]=.04;PT.vy[i]*=-.35;}}PT.busy=busy;
  for(const g of gib){if(g.t<=0)continue;g.t-=dt;if(g.rest)continue;g.vh-=26*dt;const nx=g.x+g.vx*dt,ny=g.y+g.vy*dt;if(isOpen(nx/U,ny/U)){g.x=nx;g.y=ny;}else{g.vx*=-.4;g.vy*=-.4;}g.h+=g.vh*dt;g.rx+=g.wx*dt;g.ry+=g.wy*dt;if(g.h<g.s*.4){g.h=g.s*.4;g.vh*=-.36;g.vx*=.55;g.vy*=.55;g.wx*=.5;g.wy*=.5;if(Math.abs(g.vh)<.8)g.rest=true;}}
  for(const c of corpses){c.t+=dt;c.vh-=24*dt;c.h+=c.vh*dt;const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;if(isOpen(nx/U,ny/U)){c.x=nx;c.y=ny;}else{c.vx*=-.3;c.vy*=-.3;}if(c.h<=.12){c.h=.12;c.vh=Math.abs(c.vh)>4?-c.vh*.25:0;const f=Math.exp(-7*dt);c.vx*=f;c.vy*=f;}c.ang=Math.min(1.55,c.ang+c.w*dt);}
  for(let i=corpses.length-1;i>=0;i--)if(corpses[i].t>2.6)corpses.splice(i,1);
  const near=(x,y,r)=>Math.abs(x-P.x)<r&&Math.abs(y-P.y)<r,rate2=n=>Math.random()<n*dt;
  for(const s of swings)s.t+=dt;while(swings.length&&swings[0].t>=swings[0].dur)swings.shift();for(const s of thorns)s.t+=dt;while(thorns.length&&thorns[0].t>.7)thorns.shift();
  for(const b of birds)for(let i=0;i<3;i++){const o=rnd(-1,1)*b.w*.8;spark((b.x-Math.sin(b.a)*o)*U,rnd(1,2.2),(b.y+Math.cos(b.a)*o)*U,-Math.cos(b.a)*3,rnd(-.5,1.5),-Math.sin(b.a)*3,rnd(.3,.6),rnd(.4,.8),[2.2,.8,.15],0,1.2);}
  for(const p of projs)if(p.boom&&rate2(70))spark(p.x*U+rnd(-.15,.15),1+rnd(-.15,.15),p.y*U+rnd(-.15,.15),0,rnd(.3,1.4),0,rnd(.2,.4),rnd(.35,.6),[2,.7,.12],0,1);
  for(const s of storms){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*s.r*U;spark(s.x*U+Math.cos(a)*r,rnd(4,7),s.y*U+Math.sin(a)*r,0,-22,0,.3,.18,[.5,.8,1.4],0,0);if(rate2(14))spark(s.x*U+Math.cos(a)*r,rnd(7,9),s.y*U+Math.sin(a)*r,rnd(-1,1),0,rnd(-1,1),1.2,3.4,[.07,.08,.12],0,.5,1);}
  if(P&&P.guard)for(let i=0;i<2;i++){const a=rnd(0,TAU),r=rnd(.8,1)*guardR()*U;spark(P.x*U+Math.cos(a)*r,rnd(.1,.8),P.y*U+Math.sin(a)*r,-Math.sin(a)*5,rnd(.5,2.4),Math.cos(a)*5,.5,rnd(.4,.8),[.75,.28,1.4],0,1);}
  if(P&&ST.sp.moons&&G.state==='play'&&G.mode!=='town')for(let i=0;i<2;i++){const [x,y]=moonAt(i),c=H3(CL().rgb).map(v=>v*1.6);spark(x*U,1.7,y*U,0,0,0,.09,1.5,c,0,0);spark(x*U,1.7,y*U,0,.2,0,.35,.6,c,0,1);}
  if(P&&P.charged&&rate2(24)){const a=rnd(0,TAU);spark(P.x*U+Math.cos(a)*.8,rnd(.2,1.8),P.y*U+Math.sin(a)*.8,-Math.cos(a)*1.5,1.5,-Math.sin(a)*1.5,.5,.45,[1.8,1.5,.9],0,.4);}
  if(P&&P.heat>4&&rate2(P.heat*1.2))spark(P.x*U+rnd(-.4,.4),rnd(.2,1.4),P.y*U+rnd(-.4,.4),0,rnd(1.5,3.5),0,rnd(.4,.7),rnd(.25,.5),[2,.75,.15],0,.6);
  for(const l of [rings])for(const r of l)r.t+=dt;for(let i=rings.length-1;i>=0;i--)if(rings[i].t>=rings[i].dur)rings.splice(i,1);
  for(let i=bolts.length-1;i>=0;i--)if((bolts[i].t-=dt)<=0)bolts.splice(i,1);for(let i=transient.length-1;i>=0;i--)if((transient[i].t-=dt)<=0)transient.splice(i,1);
  for(let i=texts.length-1;i>=0;i--)if(texts[i].age+=dt,(texts[i].t+=dt)>.75)texts.splice(i,1);
  // emitters tied to living things
  for(const f of World.fires)if(near(f.x,f.y,800)&&rate2(26))spark(f.x*U+rnd(-.22,.22),f.h??1.45,f.y*U+rnd(-.22,.22),rnd(-.2,.2),rnd(1.2,3),rnd(-.2,.2),rnd(.4,.9),rnd(.35,.8),H3(G.realm.fire),0,.6,0,1.1);
  for(const f of fires)if(rate2(fires.length>8?4:f.big?14:6))spark(f.x*U+rnd(-1,1)*f.r*U*.7,.1,f.y*U+rnd(-1,1)*f.r*U*.7,0,rnd(1.5,3.6),0,rnd(.4,.8),rnd(.3,.6),f.el?[.6,1.3,1.9]:[2,.8,.18],0,.8);
  for(const m of meteors)if(m.t>0&&m.t<m.dur){const k=1-m.t/m.dur;for(let i=0;i<4;i++)spark(m.x*U-k*7+rnd(-.5,.5),k*20+rnd(-.4,.4),m.y*U-k*3+rnd(-.5,.5),rnd(-1,1),rnd(0,2),rnd(-1,1),rnd(.3,.7),rnd(.7,1.5),[2.4,.9,.2],0,1);}
  for(const t of teles)if(t.rock&&t.t>t.dur-.4){const k=(t.dur-t.t)/.4;spark(t.x*U,k*14,t.y*U,0,0,0,.35,1.2,[2.2,.8,.2],0,1);}
  for(const w of wells)for(let i=0;i<3;i++){const a=rnd(0,TAU),r=rnd(.4,1)*w.r*U;spark(w.x*U+Math.cos(a)*r,rnd(.2,1.6),w.y*U+Math.sin(a)*r,-Math.cos(a)*r*2.6-Math.sin(a)*3,rnd(-.3,.5),-Math.sin(a)*r*2.6+Math.cos(a)*3,.36,rnd(.25,.5),[1,.45,1.8],0,.2);}
  for(const o of orbs)for(let i=0;i<2;i++)spark(o.x*U+rnd(-.6,.6),rnd(.5,1.9),o.y*U+rnd(-.6,.6),rnd(-1,1),rnd(-1,1),rnd(-1,1),.5,rnd(.3,.7),[.5,1.1,1.6],0,1);
  for(const w of waves)for(let i=0;i<5;i++){const o=rnd(-1,1)*w.w,c=Math.cos(w.a),s=Math.sin(w.a);spark((w.x+c*w.d-s*o)*U,rnd(.1,1),(w.y+s*w.d+c*o)*U,c*6,rnd(2,7),s*6,rnd(.3,.6),rnd(.4,.8),[1.6,.5,.1],0,1.5);}
  if(G.mode==='town')for(let i=0;i<2;i++){const n=npcs[0];if(n)spark(n.x*U+rnd(-1.7,1.7),rnd(.4,4),n.y*U-3,rnd(-.4,.4),rnd(-.3,.8),rnd(-.2,1.4),rnd(.5,1.2),rnd(.2,.5),[.4,1.1,2],0,.5);}
  for(const s of stars)spark(s.x*U,s.z*U+.4,s.y*U,0,0,0,.34,.75,hue(Math.random()),0,1);
  for(const L of loot)if(L.landed&&RARITY[L.tier].beam&&near(L.x,L.y,700)&&rate2(L.tier==='star'?40:L.tier==='relic'?14:5))spark(L.x*U+rnd(-.5,.5),.2,L.y*U+rnd(-.5,.5),0,rnd(1,3.5),0,rnd(.7,1.4),rnd(.2,.4),L.tier==='star'?hue(Math.random()):H3(RARITY[L.tier].rgb),0,.3,0,1.6);else if(!L.landed&&L.tier!=='common')spark(L.x*U,L.z*U+.4,L.y*U,0,0,0,.3,L.tier==='star'?1.2:.4,L.tier==='star'?hue(Math.random()):H3(RARITY[L.tier].rgb),0,1,0,1.4);
  for(const m of mobs)if((m.mods.length||m.void)&&near(m.x,m.y,600)&&rate2(m.mods.length?9:3)){const c=m.void?0xb85cff:ELITE[m.mods[0]].c;spark(m.x*U+rnd(-.5,.5),rnd(.2,1.5),m.y*U+rnd(-.5,.5),0,rnd(.8,2),0,rnd(.4,.9),rnd(.2,.42),H3(c),0,.5,0,1.5);}
  if(G.portal&&rate2(60)){const a=rnd(0,TAU);spark(G.portal.x*U+Math.cos(a)*1.4,rnd(.2,3.4),G.portal.y*U+Math.sin(a)*1.4,-Math.sin(a)*3,rnd(.5,2),Math.cos(a)*3,.7,rnd(.25,.5),[.5,1.1,2],0,.5);}
  if(P&&rate2(20)){const a=rnd(0,TAU),r=rnd(4,26);spark(P.x*U+Math.cos(a)*r,rnd(.5,6),P.y*U+Math.sin(a)*r,rnd(-.3,.3),rnd(-.1,.3),rnd(-.3,.3),rnd(2,4),rnd(.08,.17),H3(G.realm.acc),0,.1,0,.6);}
}
const _A=[0,0,0,0],_q3=()=>_q3.v||(_q3.v=new THREE.Quaternion());
function draw(rdt){
  const t=R3.time,cx=P?P.x:World.start?World.start.x:0,cy=P?P.y:0;
  const lead=P&&G.state==='play'?[clamp((pend.ax-P.x)*.09,-40,40),clamp((pend.ay-P.y)*.09,-40,40)]:[0,0],kf=1-Math.exp(-rdt*9);camTarget.x+=(cx+lead[0]-camTarget.x)*kf;camTarget.y+=(cy+lead[1]-camTarget.y)*kf;
  const sh=G.trauma*G.trauma*opt.shake*.9,tt=performance.now()/1000;shake.x=(Math.sin(tt*71)+Math.sin(tt*113))*.5*sh;shake.y=(Math.sin(tt*83+2)+Math.sin(tt*127))*.5*sh;
  const D=R3.dist||50,tx=camTarget.x*U+shake.x,tz=camTarget.y*U+shake.y;cam.position.set(tx+D*.42,D*.80+shake.y*.5,tz+D*.42);cam.lookAt(tx,.6,tz);const nr=R3.shot?.4:R3.near0;if(cam.near!==nr){cam.near=nr;cam.updateProjectionMatrix();}if(R3.shot){const s=R3.shot;cam.position.set(s[0],s[1],s[2]);cam.lookAt(s[3],s[4],s[5]);}cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  R3.sun.position.set(tx-14,34,tz+9);R3.sun.target.position.set(tx,0,tz);R3.sun.target.updateMatrixWorld();
  for(const k in TYPES)TYPES[k].begin();
  const vis=(x,y)=>Math.abs(x-camTarget.x)<900&&Math.abs(y-camTarget.y)<900;
  for(const m of mobs){if(m.dead||!vis(m.x,m.y))continue;const boss=m.type==='boss',T=skinOf(m);let s=boss?m.def.scale?m.def.scale*.9:1:m.scale*Math.min(1,.3+m.born*4);_A[2]=Math.min(.42,m.flash*.42);_A[3]=m.frz>0?.55:m.chill>0?.14:0;
    const h=m.leap>0?Math.sin(m.leap/.3*Math.PI)*2.2:0;if(m.type==='bloater'&&m.wind>0)s*=1+.18*Math.abs(Math.sin(t*26));
    drawActor(T,m,m.x*U,h,m.y*U,s,_A,boss?[...H3(m.def.glow).map(v=>v*(m.rage?1.1:.5)),.8]:m.shk>0?[.4,.8,1.6,.9]:rimOf(m)||(m.ign>0?[1.4,.45,.05,.8]:m.ward>0?[1.2,.95,.4,.7]:null),rdt,t,boss?40:26);}
  // the fallen: they play their own death, slide with the blow and sink into the ground
  for(const c of corpses){const T=TYPES[c.type],k=c.t>1.9?Math.max(0,1-(c.t-1.9)/.7):1,L=T.L;_A[2]=c.t<.08?.8:0;_A[3]=0;let q=null;if(L.lean){_A[0]=257*(T.C.run[0]+3);_A[1]=0;q=turned(c.face,-Math.min(1.5,c.t*c.t*9));}else T.pose(c,'die',c.t/.5,0,0,_A);T.put(c.x,c.h-.1+(L.fly||0)*Math.max(0,1-c.t*3)-(1-k)*.9,c.y,c.face,c.s*L.s,_A,c.tint,q);}
  for(const k in TYPES)TYPES[k].end();
  const hero=R3.heroes[prog.look]||R3.heroes.storm;for(const k in R3.heroes)if(R3.heroes[k]!==hero){R3.heroes[k].begin();R3.heroes[k].end();}hero.begin();const eqs=G.state==='title'?titleGear():inv.equip,au=auraOf(eqs);hero.wear(eqs,prog.look);if(P&&G.state!=='dead'){_A[2]=P.hurt*.8;_A[3]=0;drawHero(hero,P,P.x*U,P.z||0,P.y*U,_A,[...(au?H3(parseInt(au.slice(1),16)):H3(CL().rgb)).map(v=>v*(P.ifr>0&&P.dashT<=0?1.2:.6)),P.ifr>0&&P.dashT<=0?.6:au?.4:.2],rdt,t);}hero.end();
  for(const k in R3.folk)R3.folk[k].begin();for(const n of npcs)if(n.model){const d=Math.hypot(P.x-n.x,P.y-n.y),want=d<170&&G.state==='play'?Math.atan2(P.y-n.y,P.x-n.x):n.face;n.cur=n.cur===undefined?want:n.cur+Math.atan2(Math.sin(want-n.cur),Math.cos(want-n.cur))*Math.min(1,rdt*5);_A[2]=_A[3]=0;const T=R3.folk[n.model];T.pose(n,'idle',t*.35+n.x*.01,2,rdt,_A);T.put(n.x*U,0,n.y*U,n.cur,T.L.s,_A,G.nearNpc===n?[1.1,.8,.4,.7]:[.5,.38,.22,.3]);}for(const k in R3.folk)R3.folk[k].end();
  R3.rock.begin();for(const m of meteors)if(m.t>0){const k=1-m.t/m.dur;R3.rock.put(m.x*U-k*7,k*20+.5,m.y*U-k*3,t*7,m.r*U*.24,null,[1.5,.5,.1,1]);}for(const q of teles)if(q.rock&&q.t>q.dur-.4)R3.rock.put(q.x*U,(q.dur-q.t)/.4*14,q.y*U,t*7,.8,null,[1.5,.5,.1,1]);R3.rock.end();
  R3.gem.begin();for(const k in R3.sat)R3.sat[k].begin();for(const L of loot){if(!vis(L.x,L.y)||hidden(L))continue;const gl=asShards(L),c=L.tier==='star'?hue(t*.4%1):H3(RARITY[gl?'glimmer':L.tier].rgb);if(L.item&&!gl)R3.sat[L.item.slot].put(L.x*U,L.z*U+.04,L.y*U,L.landed?L.id:t*12,(L.tier==='star'?1.7:L.tier==='relic'?1.4:1.15)*1.1,null,[c[0],c[1],c[2],L.tier==='common'?.1:.75]);else R3.gem.put(L.x*U,L.z*U+.12+Math.sin(t*3+L.id)*.08,L.y*U,L.landed?L.id+t*1.6:t*12,1,null,[c[0],c[1],c[2],1]);}R3.gem.end();for(const k in R3.sat)R3.sat[k].end();
  R3.tot.begin();for(const q of totems)R3.tot.put(q.x*U,Math.min(0,(9-q.t)*8-2),q.y*U,q.a,1,null,[.3,.7,1.4,.8]);R3.tot.end();
  for(const k in R3.box)R3.box[k].begin();for(const b of boxes)if(!b.done&&vis(b.x,b.y))R3.box[b.k].put(b.x*U,0,b.y*U,b.rot,b.s,null,b.k==='chest'?[1,.65,.2,.5+.2*Math.sin(t*3)]:null);for(const k in R3.box)R3.box[k].end();
  R3.shr.begin();R3.cache.begin();for(const e of events){if(e.type==='shrine'){const c=e.state==='done'?[.12,.12,.14]:H3(SHRINES[e.kind].c);R3.shr.put(e.x*U,0,e.y*U,.4,1,null,[...c,1]);}else if(e.type==='cache'&&e.state!=='done')R3.cache.put(e.x*U,0,e.y*U,.8,1.15,null,e.state==='open'?[1.6,.3,.1,1.2]:[1,.5,.2,.6]);}R3.shr.end();R3.cache.end();
  // gibs
  const M=Crowd.t,E=draw.e||(draw.e=new THREE.Euler()),col=draw.c||(draw.c=new THREE.Color());let n=0;for(const g of gib){if(g.t<=0)continue;const s=g.s*Math.min(1,g.t);E.set(g.rx,g.ry,0);_yq.setFromEuler(E);M.compose(Crowd.v.set(g.x,g.h,g.y),_yq,Crowd.s.set(s*g.a,s*.7,s*1.3/g.a));gibMesh.setMatrixAt(n,M);col.setRGB(g.c[0],g.c[1],g.c[2]);gibMesh.setColorAt(n,col);n++;}gibMesh.count=n;gibMesh.instanceMatrix.needsUpdate=true;gibMesh.instanceColor.needsUpdate=true;
  // ground effects
  const Gd=R3.ground,Rb=R3.rib;Gd.begin();Rb.begin();const gput=(x,y,sx,sy,type,prog,c,a,rot=0,h=.05)=>Gd.put({gP:[x*U,h,y*U,rot],gS:[sx*U,sy*U,type,prog],gC:[c[0],c[1],c[2],a]});
  for(const m of mobs){if(m.rar==='normal'||!vis(m.x,m.y)||m.dead)continue;const c=m.rar==='rare'?H3(0xffc030):m.rar==='boss'?H3(m.def.glow):H3(0x4a80ff);gput(m.x,m.y,m.r*2.4,m.r*2.4,0,0,c,m.rar==='magic'?.4:m.rar==='boss'?.4:.6);if(m.mods.includes('warded'))gput(m.x,m.y,170,170,7,0,H3(0xffe08a),.3);if(m.mods.includes('frost'))gput(m.x,m.y,150,150,0,0,H3(0x8fe4ff),.45);}
  for(const f of fires){let n=0;for(const o of fires)if(o!==f&&Math.abs(o.x-f.x)+Math.abs(o.y-f.y)<(o.r+f.r)*.8)n++;gput(f.x,f.y,f.r*1.12,f.r*1.12,4,Math.min(1,f.t*1.6),f.el?[.12,.42,.62]:[.8,.17,.02],.4/(1+.7*n),0,.06);}
  const rk=.55/(1+Math.max(0,rings.length-4)*.22);for(const r of rings)gput(r.x,r.y,r.r,r.r,1,r.t/r.dur,r.c,r.a*rk,0,.09);
  for(const q of teles){const k=Math.min(1,q.t/q.dur),c=DANGER;if(q.k==='c')gput(q.x,q.y,q.r,q.r,2,k,c,1.15,0,.1);else{const dx=q.x2-q.x,dy=q.y2-q.y;gput((q.x+q.x2)/2,(q.y+q.y2)/2,Math.hypot(dx,dy)/2,q.w,3,k,c,1.15,Math.atan2(dy,dx),.1);}}
  for(const m of meteors)gput(m.x,m.y,m.r,m.r,7,0,[1.6,.6,.15],.7*Math.max(0,m.t/m.dur));
  for(const w of wells)if(w.t>0)gput(w.x,w.y,w.r,w.r,6,0,[.95,.4,1.6],Math.min(1,w.t*5)*Math.min(1,170/w.r)/(1+.6*(wells.length-1)),0,.11);
  for(const s of storms){const k=Math.min(1,s.t*2,s.age*4+.2)*(s.own?.45:1);gput(s.x,s.y,s.r,s.r,7,0,[.3,.6,1.3],.22*k);gput(s.x,s.y,s.r*1.1,s.r*1.1,0,0,[.1,.2,.5],.55*k);}if(P&&P.guard){const r=guardR(),k=Math.min(1,P.guard.t*2);gput(P.x,P.y,r,r,6,0,[.42,.13,.8],.2*k,0,.06);gput(P.x,P.y,r,r,7,0,[.7,.28,1.4],(.14+.24*P.guard.hp/P.guard.max)*k);}for(const b of birds)gput(b.x,b.y,b.w*1.5,b.w*1.5,0,0,[1.1,.3,.05],.3);
  for(const e of events){if(e.type==='shrine'&&e.state==='idle')gput(e.x,e.y,62,62,7,0,H3(SHRINES[e.kind].c),.9);else if(e.type==='fissure'){if(e.state==='idle')gput(e.x,e.y,50+Math.sin(t*3)*5,50+Math.sin(t*3)*5,6,0,[1,.35,1.7],1,0,.1);else if(e.state==='open')gput(e.x,e.y,e.r,e.r,5,0,[.95,.35,1.6],1,0,.07);}else if(e.type==='cache'&&e.state!=='done')gput(e.x,e.y,64,64,7,0,[1.4,.4,.2],e.state==='open'?1.1:.6);}
  for(const L of loot)if(L.landed&&RARITY[L.tier].beam&&vis(L.x,L.y)){const c=L.tier==='star'?hue(t*.3%1):H3(RARITY[L.tier].rgb),r=L.tier==='star'?130:L.tier==='relic'?64:38;gput(L.x,L.y,r,r,0,0,c,.9+.2*Math.sin(t*4));const h=RARITY[L.tier].beam*Math.min(1,L.t*3),x=L.x*U,z=L.y*U;
    if(L.tier==='star')for(let i=0;i<4;i++){const a=t*1.4+i*TAU/4;Rb.put({bA:[x+Math.cos(a)*.35,0,z+Math.sin(a)*.35],bB:[x+Math.cos(a)*.35,h,z+Math.sin(a)*.35],bC:[...hue((t*.25+i/4)%1),1.1],bW:[.55,1]});}else Rb.put({bA:[x,0,z],bB:[x,h,z],bC:[c[0]*1.3,c[1]*1.3,c[2]*1.3,1],bW:[L.tier==='relic'?.6:L.tier==='prism'?.42:.3,1]});}
  for(const L of loot)if(L.landed&&!L.done&&(L.tier==='glimmer'||asShards(L))&&vis(L.x,L.y))gput(L.x,L.y,30,30,0,0,[1.2,.85,.3],.75+.2*Math.sin(t*4+L.id));
  for(const b of boxes)if(b.k==='chest'&&!b.done&&vis(b.x,b.y))gput(b.x,b.y,52,52,7,0,[1.3,.8,.2],.7);
  if(G.portal&&G.portal.t<0){const p=G.portal,k=1+p.t/OPENING;gput(p.x,p.y,62*k,62*k,7,0,[.3,.8,1.6],.4+k);gput(p.x,p.y,130*(1.15-k),130*(1.15-k),5,0,[.2,.6,1.3],k*.9);}
  if(G.portal){const p=G.portal,k=clamp(p.t,0,1);gput(p.x,p.y,62*k,62*k,7,0,[.3,.8,1.6],G.nearPortal?1.6:.8);gput(p.x,p.y,110*k,110*k,0,0,[.12,.4,.8],1);}
  R3.gate.visible=!!G.portal;if(G.portal){const p=G.portal,k=p.town?clamp(1+p.t/OPENING,0,1):Math.min(1,p.t*1.6),e=p.town?k*k*k*.98+.02:1-Math.pow(1-k,3);R3.gate.position.set(p.x*U,2.35*e,p.y*U);R3.gate.rotation.y=Math.atan2(cam.position.x-p.x*U,cam.position.z-p.y*U);R3.gate.scale.set(1.75*e,2.3*e,1);R3.gate.material.uniforms.uT.value=t;R3.gate.material.uniforms.near.value=G.nearPortal?1:0;}
  if(P&&G.state==='play'){gput(P.x,P.y,24,24,0,0,H3(CL().rgb),.6);let i=0;for(const b in P.buffs)if(P.buffs[b]>0)gput(P.x,P.y,30+7*i++,30,7,0,H3(SHRINES[b].c),Math.min(1,P.buffs[b]));}
  for(const w of waves){const x=w.x+Math.cos(w.a)*w.d,y=w.y+Math.sin(w.a)*w.d;gput(x,y,w.w*1.1,w.w*1.1,0,0,[1.3,.4,.06],.35);}for(const o of orbs)gput(o.x,o.y,80,80,0,0,[.3,.7,1.1],.45);if(P&&P.shield)gput(P.x,P.y,44,44,7,0,[.6,1.2,1.6],1.1);if(G.mode==='town'){const n=npcs[0];if(n)gput(n.x,n.y-60,70,34,6,0,[.3,.9,1.7],.8);}Gd.end();
  for(const b of bolts){const k=b.t/b.m;for(let i=1;i<b.pts.length;i++)Rb.put({bA:b.pts[i-1],bB:b.pts[i],bC:[...b.c,k*1.5],bW:[b.w*(.45+.55*k),0]});}
  for(const s of swings){const k=s.t/s.dur,n=Math.ceil(s.half*s.r/9),sp=s.half*2*Math.min(1,k*2.2),a0=s.a-s.half*s.dir;for(let i=0;i<n;i++){const u=a0+sp*(i/n)*s.dir,v=a0+sp*((i+1)/n)*s.dir,f=(i+1)/n*(1-k);for(const [q,w,b] of [[.94,.5,1.7],[.72,.75,.5]])Rb.put({bA:[(s.x+Math.cos(u)*s.r*q)*U,.95,(s.y+Math.sin(u)*s.r*q)*U],bB:[(s.x+Math.cos(v)*s.r*q)*U,.95,(s.y+Math.sin(v)*s.r*q)*U],bC:s.hard?[1.5,.6,1.9,f*b*1.1]:[.8,.28,1.5,f*b*.95],bW:[w*(1.2-k*.5),0]});}}
  for(const q of thorns){const k=q.t<.09?q.t/.09:Math.max(0,1-(q.t-.3)/.4);for(const s of q.s)Rb.put({bA:[q.x*U+s[0],0,q.y*U+s[1]],bB:[q.x*U+s[0]+s[3],s[2]*k,q.y*U+s[1]+s[4]],bC:[.6,.17,1.25,.85*Math.min(1,k*2)],bW:[.42,1]});}
  for(const b of birds){const c=Math.cos(b.a),s=Math.sin(b.a),f=Math.sin(b.t*17),W=b.w*U,x=b.x*U,z=b.y*U,h=1.7;for(const d of [-1,1]){const mx=x-s*W*.55*d-c*.2,mz=z+c*W*.55*d-s*.2,my=h+.5+f*.45,tx=x-s*W*1.15*d-c*1.1,tz=z+c*W*1.15*d-s*1.1,ty=h+f*1.1;Rb.put({bA:[x,h,z],bB:[mx,my,mz],bC:[1.5,.45,.06,.55],bW:[.62,0]});Rb.put({bA:[mx,my,mz],bB:[tx,ty,tz],bC:[1.5,.38,.04,.7],bW:[.5,1]});for(let i=1;i<4;i++)Rb.put({bA:[lerp(x,mx,i/3),lerp(h,my,i/3),lerp(z,mz,i/3)],bB:[lerp(x,tx,i/3)-c*1.1,h-.2,lerp(z,tz,i/3)-s*1.1],bC:[1.3,.28,.03,.4],bW:[.3,1]});}Rb.put({bA:[x+c*.9,h+.15,z+s*.9],bB:[x-c*2.2,h-.1,z-s*2.2],bC:[1.8,.7,.12,.9],bW:[.45,1]});}
  for(const p of projs){const l=Math.hypot(p.vx,p.vy)||1;if(p.wide){const c=-p.vy/l,s=p.vx/l;for(const d of [-1,1])Rb.put({bA:[p.x*U,1,p.y*U],bB:[(p.x+c*26*d-p.vx/l*16)*U,1,(p.y+s*26*d-p.vy/l*16)*U],bC:[.95,.35,1.7,1.3],bW:[.4,1]});continue;}Rb.put({bA:[(p.x-p.vx/l*30)*U,1,(p.y-p.vy/l*30)*U],bB:[p.x*U,1,p.y*U],bC:p.el==='fire'?[2,.75,.15,1.2]:p.el?[.5,1.1,1.5,1]:[.45,.85,1.7,1.1],bW:[p.el?.2:.24,2]});}
  for(const w of waves){const c=Math.cos(w.a),s=Math.sin(w.a),x=w.x+c*w.d,y=w.y+s*w.d;for(let i=-3;i<=3;i++){const o=i/3*w.w,b=-Math.abs(i)*5,X=(x-s*o+c*b)*U,Z=(y+c*o+s*b)*U;Rb.put({bA:[X,0,Z],bB:[X+rnd(-.2,.2),2.6+rnd(-.5,.7)-Math.abs(i)*.3,Z+rnd(-.2,.2)],bC:[1.6,.5,.09,.7],bW:[.7,1]});}}
  const BC={frost:[.5,1.2,1.7],void:[.95,.35,1.8],fire:[2.1,.85,.2]};for(const b of blades)if(b.x!==undefined){const bc=BC[b.perm?bladeEl():'fire'];const a=b.a+Math.PI/2,c=Math.cos(a),s=Math.sin(a),q=17*ST.areaX;Rb.put({bA:[(b.x-c*q)*U,.95,(b.y-s*q)*U],bB:[(b.x+c*q)*U,.95,(b.y+s*q)*U],bC:[...bc,1.3],bW:[.42,2]});const R=Math.hypot(b.x-P.x,b.y-P.y);for(let i=1;i<4;i++){const u=b.a-i*.16,v=u+.16;Rb.put({bA:[(P.x+Math.cos(u)*R)*U,.95,(P.y+Math.sin(u)*R)*U],bB:[(P.x+Math.cos(v)*R)*U,.95,(P.y+Math.sin(v)*R)*U],bC:[bc[0]*.8,bc[1]*.7,bc[2]*.7,.55-.13*i],bW:[.34,0]});}}
  R3.fu.uT.value=t;Rb.u.uCam.value.copy(cam.position);Rb.end();R3.splats.end();for(const q of [Gd,Rb,R3.splats])q.u.uT.value=t;
  // particles, plus enemy shots drawn as bright orbs
  const pa=pgeo.attributes.position.array,ca=pgeo.attributes.pc.array,sa=pgeo.attributes.ps.array;let c=0,lim=PN;const add=(x,y,z,r,g,b,a,s)=>{if(c>=lim)return;pa[c*3]=x;pa[c*3+1]=y;pa[c*3+2]=z;ca[c*4]=r;ca[c*4+1]=g;ca[c*4+2]=b;ca[c*4+3]=a;sa[c]=s;c++;};
  for(const p of projs)if(p.boom){add(p.x*U,1,p.y*U,2.2,.7,.1,1,2.3);add(p.x*U,1,p.y*U,2.4,1.9,1,1,.95);}
  for(const o of orbs){add(o.x*U,1.2,o.y*U,.35,.85,1.3,1,2.4+.2*Math.sin(t*22));add(o.x*U,1.2,o.y*U,1.2,1.4,1.5,1,.9);}
  for(let i=0;i<PN;i++){if(PT.l[i]<=0)continue;const k=PT.l[i]/PT.m[i];if(PT.k[i])add(PT.x[i],PT.y[i],PT.z[i],PT.r[i],PT.gr[i],PT.b[i],-Math.min(1,k*1.4)*.6,PT.s[i]*(1.7-k*.7));else add(PT.x[i],PT.y[i],PT.z[i],PT.r[i],PT.gr[i],PT.b[i],Math.min(1,k*1.8),PT.s[i]*(.45+.55*k));}
  // enemy shots go last, over every other effect: a dark edge, a red body and a pale heart
  lim=PN+900;for(const e of shots){const s=e.big?2:1.5,x=e.x*U,z=e.y*U,v=Math.hypot(e.vx,e.vy)||1;add(x,.95,z,.02,0,.01,-1,s*2.1);add(x,.95,z,.02,0,.01,-1,s*1.5);for(let i=1;i<3;i++)add(x-e.vx/v*i*.32,.95,z-e.vy/v*i*.32,DANGER[0],DANGER[1],DANGER[2],.5/i,s*(1-.2*i));add(x,.95,z,DANGER[0]*1.2,DANGER[1],DANGER[2],1,s*(1.05+.1*Math.sin(t*20+e.x)));add(x,.95,z,1.5,1.1,.9,1,s*.42);}
  pgeo.setDrawRange(0,c);for(const k of ['position','pc','ps'])pgeo.attributes[k].needsUpdate=true;pmesh.material.uniforms.sc.value=R3.rt.height/(2*Math.tan(cam.fov*Math.PI/360));
  // lights: 0 hero, 1-4 nearest fires, 5-7 brightest flashes
  const L=R3.pl,set=(l,x,h,y,c,i,r)=>{l.position.set(x,h,y);l.color.setRGB(c[0],c[1],c[2]);l.intensity=i;l.distance=r;};if(P)set(L[0],P.x*U,3.1,P.y*U,[1,.86,.66],G.state==='dead'?0:1.55,19);
  const nf=World.fires.map(f=>[f,(f.x-camTarget.x)**2+(f.y-camTarget.y)**2]).sort((a,b)=>a[1]-b[1]);for(let i=0;i<4;i++){const f=nf[i];if(f&&f[1]<810000)set(L[1+i],f[0].x*U,(f[0].h||1.3)+.8,f[0].y*U,H3(G.realm.fire),(1.9+.3*Math.sin(t*11+f[0].s*20)+.2*Math.sin(t*23+f[0].s*7))*clamp((900-Math.sqrt(f[1]))/220,0,1),15);else L[1+i].intensity=0;}
  const tr=[...transient];for(const q of loot)if(q.landed&&(q.tier==='star'||q.tier==='relic')&&vis(q.x,q.y))tr.push({x:q.x*U,y:q.y*U,h:1.6,c:q.tier==='star'?hue(t*.3%1):H3(0xff7a1f),i:q.tier==='star'?5:2.4,r:q.tier==='star'?20:11,t:1,m:1});if(G.boss&&vis(G.boss.x,G.boss.y))tr.push({x:G.boss.x*U,y:G.boss.y*U,h:3.4,c:H3(G.boss.def.glow),i:1.3,r:16,t:1,m:1});if(G.portal)tr.push({x:G.portal.x*U,y:G.portal.y*U,h:2,c:[.3,.8,1.6],i:2.5,r:14,t:1,m:1});
  tr.sort((a,b)=>b.i*b.t/b.m-a.i*a.t/a.m);for(let i=0;i<3;i++){const q=tr[i];if(q)set(L[5+i],q.x,q.h,q.y,q.c,q.i*(q.t/q.m),q.r);else L[5+i].intensity=0;}
  // render, bloom, grade
  ren.setRenderTarget(R3.rt);ren.clear();ren.render(scene,cam);
  const mp=R3.mips;let src=R3.rt;for(let i=0;i<mp.length;i++){const m=R3.pDown;m.uniforms.tA.value=src.texture;m.uniforms.px.value.set(1/src.width,1/src.height);m.uniforms.th.value=i?0:.95;pass(m,mp[i]);src=mp[i];}
  ren.autoClear=false;for(let i=mp.length-1;i>0;i--){const m=R3.pUp;m.uniforms.tA.value=mp[i].texture;m.uniforms.px.value.set(1/mp[i].width,1/mp[i].height);m.uniforms.k.value=.95;pass(m,mp[i-1]);}ren.autoClear=true;
  const u=R3.pFinal.uniforms;u.tA.value=R3.rt.texture;u.tB.value=mp[0].texture;u.uT.value=tt%100;u.bl.value=.27;u.hurt.value=P?P.hurt:0;u.dim.value=G.dim;u.low.value=P&&G.state==='play'?clamp(1-P.life/ST.maxLife/.32,0,1):G.state==='dead'?.8:0;u.fl.value.set(...G.flashC,Math.min(.8,G.flash*.8));pass(R3.pFinal,null);
}
// everything that can hurt you wears this one colour, whoever made it
const DANGER=[2.1,.1,.16];
// the filter hides items, never Glimmer: a filtered item lies there as the shards it is worth, or not at all when it is worth none
const asShards=L=>{if(!L.item||!L.landed||!junk(L.item))return 0;const v=L.item.sv||(L.item.sv=salvageValue(L.item));return v.g;};
const hidden=L=>L.item&&L.landed&&junk(L.item)&&!asShards(L);
const shardName=n=>n>1?`${n} Glimmer Shards`:'Glimmer Shard';
