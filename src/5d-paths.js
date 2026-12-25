// ============================================================ how a talent path looks: your own effects take its colour. RC is on only while something of yours is drawn, so enemies keep theirs
let RC=false;
EL.steel={n:'Physical',k:'dmg',c:'#dfe3e8',rgb:0xd4dae2};ELC.steel=0xd4dae2;TINT.steel=[1.25,1.22,1.18];
const HUES={storm:[170,242],ember:[8,56],void:[250,314],rogue:[60,194]};
function rc(c){const e=ST&&ST.conv;if(!e||!P)return c;const [r,g,b]=c,m=Math.max(r,g,b),n=Math.min(r,g,b);if(m<=0||n/m>.72)return c;const d=m-n,h=(m===r?((g-b)/d+6)%6:m===g?(b-r)/d+2:(r-g)/d+4)*60,q=HUES[prog.look];if(q&&(h<q[0]||h>q[1]))return c;const t=TINT[e],k=m/Math.max(...t);return c.length>3?[t[0]*k,t[1]*k,t[2]*k,...c.slice(3)]:[t[0]*k,t[1]*k,t[2]*k];}
Object.assign(RFX,{
  bleed(m){spark(m.x*U+rnd(-.3,.3),rnd(.5,1.3)*m.scale,m.y*U+rnd(-.3,.3),rnd(-.6,.6),rnd(.2,1.2),rnd(-.6,.6),rnd(.3,.6),rnd(.2,.36),[.8,.03,.02],-9,1);},
  splitAt(x,y){const c=TINT[pEl('shade')];ringFx(x,y,44,EL[pEl('shade')].rgb,.3);burst(x,y,1,12,c.map(v=>v*1.3),9,{life:.3,size:.3});},
  arrowFall(x,y){const c=TINT[pEl('shade')];bolts.push({pts:[[x*U-.75,3.5,y*U-.5],[x*U,.1,y*U]],t:.14,m:.14,w:.11,c:c.map(v=>v*.9),rc:1});if(bolts.length>90)bolts.shift();if(PT.busy<900)burst(x,y,.15,3,c,4,{life:.25,size:.22});},
});
for(const k of ['nova','bolt','strike','icicle','slam','grip','lance','muzzle','meteorHit','dash','swing','spikes','dashTrail','gather','stab','knifeRing','flask2','venomBurst','puff','smokeBomb','night','shadeCut','cutX','flash','lastCut','rush','draw','blast']){const f=RFX[k];if(f)RFX[k]=function(...a){if(!ST||!ST.conv)return f.apply(RFX,a);const r=RC;for(const b of bolts)b.rc=1;RC=k!=='blast';f.apply(RFX,a.map(v=>typeof v==='string'&&k!=='blast'&&EL[v]?pEl(v):v));RC=r;for(const b of bolts)if(!b.rc){b.c=rc(b.c);b.rc=1;}};}
// ---- the bow, held in the left hand while you fight and slung on the back when you do not
function makeBow(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x8f949c,roughness:.42,metalness:.55}),gr=new THREE.MeshStandardMaterial({color:0x2c2220,roughness:.85}),gl=new THREE.MeshBasicMaterial({color:0x58e0c0});
  for(const s of [-1,1]){const c=new THREE.CatmullRomCurve3([[.06,.1],[.13,.38],[.05,.72],[-.2,.98],[-.12,1.12]].map(([x,y])=>new THREE.Vector3(x,y*s,0)));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,18,.038,6),m));const fin=new THREE.Mesh(new THREE.ConeGeometry(.07,.34,4),m);fin.position.set(.14,.5*s,0);fin.rotation.z=s>0?-1.1:-2.05;fin.scale.z=.35;g.add(fin);const e=new THREE.Mesh(new THREE.OctahedronGeometry(.055),gl);e.position.set(.12,.28*s,0);g.add(e);}
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.26,8),gr);h.position.x=.055;g.add(h);
  const st=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.2,.98,0),new THREE.Vector3(-.2,0,0),new THREE.Vector3(-.2,-.98,0)]),new THREE.LineBasicMaterial({color:0xcfe6e0}));g.add(st);g.userData={st,gl,m};g.traverse(o=>{o.castShadow=true;o.frustumCulled=false;});scene.add(g);return g;}
const bowOn=()=>prog.look==='rogue'&&BU().id==='archer';
function drawBow(){const on=bowOn()&&P&&G.state!=='dead'&&G.state!=='title';if(!on){if(R3.bow)R3.bow.visible=false;return;}const g=R3.bow||(R3.bow=makeBow()),f=P.face,c=Math.cos(f),s=Math.sin(f),use=P.fightT>0,u=g.userData;g.visible=true;
  const col=TINT[pEl('shade')],mx=Math.max(...col);u.gl.color.setRGB(col[0]/mx,col[1]/mx,col[2]/mx);const w=inv.equip.weapon,rr=w&&w.rarity==='relic'&&relicCol(w);u.m.color.set(rr||0x8f949c);if(rr)u.m.color.lerp(new THREE.Color('#c8ccd4'),.55);
  g.rotation.order='YXZ';if(use){g.position.set(P.x*U+c*.52+s*.16,1.44+(P.z||0),P.y*U+s*.52-c*.16);g.rotation.set(0,-f,-.12);g.scale.setScalar(1.05);}else{g.position.set(P.x*U-c*.3,1.55+(P.z||0),P.y*U-s*.3);g.rotation.set(0,-f+Math.PI/2,.75);g.scale.setScalar(.95);}
  const pull=use&&P.castT>0?-.2-.34*Math.min(1,P.castT/.22):-.2;u.st.geometry.attributes.position.setX(1,pull);u.st.geometry.attributes.position.needsUpdate=true;}
// arrows in flight: a bright head, a shaft of light and a thin tail
function drawArrows(Rb){for(const p of projs){if(!p.arrow)continue;const l=Math.hypot(p.vx,p.vy)||1,c=p.vx/l,s=p.vy/l,x=p.x*U,z=p.y*U,q=tint(p.el),b=p.big2?1.7:1;Rb.put({bA:[x-c*3*b,1.1,z-s*3*b],bB:[x-c*.4,1.1,z-s*.4],bC:[...q,.8],bW:[.2*b,2]});Rb.put({bA:[x-c*1.15*b,1.1,z-s*1.15*b],bB:[x,1.1,z],bC:[1.5,1.5,1.4,1.5],bW:[.075*b,0]});Rb.put({bA:[x-c*.34*b,1.1,z-s*.34*b],bB:[x+c*.2*b,1.1,z+s*.2*b],bC:[...q.map(v=>v*1.5+.3),1.6],bW:[.26*b,2]});}}
