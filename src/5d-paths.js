// ============================================================ how a talent path looks: your own effects take its colour. RC is on only while something of yours is drawn, so enemies keep theirs
let RC=false;
ELC.steel=0xd4dae2;TINT.steel=[1.25,1.22,1.18];
function rc(c){const e=ST&&ST.conv;if(!e||!P)return c;const r=c[0],g=c[1],b=c[2],m=Math.max(r,g,b),n=Math.min(r,g,b);if(m<=0||n/m>.72)return c;const d=m-n,h=(m===r?((g-b)/d+6)%6:m===g?(b-r)/d+2:(r-g)/d+4)*60;const t=TINT[e],k=m/Math.max(t[0],t[1],t[2]);return c.length>3?[t[0]*k,t[1]*k,t[2]*k,c[3]]:[t[0]*k,t[1]*k,t[2]*k];}
Object.assign(RFX,{
  bleed(m){spark(m.x*U+rnd(-.3,.3),rnd(.5,1.3)*m.scale,m.y*U+rnd(-.3,.3),rnd(-.6,.6),rnd(.2,1.2),rnd(-.6,.6),rnd(.3,.6),rnd(.2,.36),[.8,.03,.02],-9,1);},
  splitAt(x,y){const c=TINT[pEl('steel')];if(rings.length<14)ringFx(x,y,44,EL[pEl('steel')].rgb,.3);if(PT.busy<900)burst(x,y,1,PT.busy<400?12:5,c.map(v=>v*1.3),9,{life:.3,size:.3});},
  arrowFall(x,y){const c=TINT[pEl('steel')];bolts.push({pts:[[x*U-.75,3.5,y*U-.5],[x*U,.1,y*U]],t:.14,m:.14,w:.11,c:c.map(v=>v*.9),rc:1});if(bolts.length>90)bolts.shift();if(PT.busy<900)burst(x,y,.15,3,c,4,{life:.25,size:.22});},
});
for(const k of ['nova','bolt','strike','icicle','slam','grip','lance','muzzle','meteorHit','dash','swing','spikes','dashTrail','gather','stab','knifeRing','flask2','venomBurst','puff','smokeBomb','night','shadeCut','cutX','flash','lastCut','rush','draw','blast']){const f=RFX[k];if(f)RFX[k]=function(...a){if(!ST||!ST.conv)return f.apply(RFX,a);const r=RC;for(const b of bolts)b.rc=1;RC=k!=='blast';f.apply(RFX,a.map(v=>typeof v==='string'&&k!=='blast'&&EL[v]?pEl(v):v));RC=r;for(const b of bolts)if(!b.rc){b.c=rc(b.c);b.rc=1;}};}
// arrows in flight: a bright head, a shaft of light and a thin tail
function drawArrows(Rb){for(const p of projs){if(!p.arrow)continue;const l=Math.hypot(p.vx,p.vy)||1,c=p.vx/l,s=p.vy/l,x=p.x*U,z=p.y*U,q=tint(p.el),b=p.big2?1.7:1;Rb.put({bA:[x-c*3*b,1.35,z-s*3*b],bB:[x-c*.4,1.35,z-s*.4],bC:[...q,.8],bW:[.2*b,2]});Rb.put({bA:[x-c*1.15*b,1.35,z-s*1.15*b],bB:[x,1.35,z],bC:[1.5,1.5,1.4,1.5],bW:[.075*b,0]});Rb.put({bA:[x-c*.34*b,1.35,z-s*.34*b],bB:[x+c*.2*b,1.35,z+s*.2*b],bC:[...q.map(v=>v*1.5+.3),1.6],bW:[.26*b,2]});}}
