// ============================================================ how the Necromancer looks in a fight: pale green light, bones out of the ground, and her own dead beside her
ELC.bone=0x9fe6b4;TINT.bone=[.62,1.5,.92];
LOOK.m_skel={m:'skel',s:1.08,st:2.8,c:{Bone:'#e4dcc0',ChitinArmor:'#2c4038',Fur:'#1c2a26','Steel.001':'#a8f0c4',Steel:'#6c7a74'}};
LOOK.m_mage={m:'smage',s:1.14,st:2.8,c:{Bone:'#e4dcc0',ChitinArmor:'#22403a',LegCloth:'#18332c',Crystal:'#8affc0'}};
LOOK.m_golem={m:'golem',s:1.32,st:3.2,lean:1,tint:'#d8d2b4'};
const BONEC=[.62,.58,.46],bits=(x,y,n,v=5,r=8)=>{for(let i=0;i<(PT.busy>1200?n>>1:n);i++){const a=rnd(0,TAU);addGib(x+rnd(-r,r),rnd(.2,1.2),y+rnd(-r,r),Math.cos(a)*rnd(1,v),rnd(2.5,v*1.5),Math.sin(a)*rnd(1,v),rnd(.07,.2),BONEC);}};
Object.assign(RFX,{
  raise(x,y,big){const c=tint('bone');dust(x,y,big?14:6,big?50:20,2.2);clods(x,y,big?12:5,big?50:18,6);ringFx(x,y,big?95:44,EL.bone.rgb,.4,.6);if(transient.length<4)light(x,y,1,EL.bone.rgb,big?1.2:.7,big?10:6,.25);for(let i=0;i<(big?18:8);i++)spark(x*U+rnd(-.7,.7),.1,y*U+rnd(-.7,.7),0,rnd(1.5,5),0,rnd(.4,.8),rnd(.16,.3),c,-1,1);},
  boneBits(x,y,n){bits(x,y,n);dust(x,y,4,20,1.8);},
  corpse(x,y,r){const c=tint('bone');bits(x,y,9,8,12);ringFx(x,y,r,EL[pEl('bone')].rgb,.26,.85);burst(x,y,.6,16,c,12,{life:.34,size:.4});splat(x,y,r*.55,[.02,.035,.024],.8);dust(x,y,5,r*.4,3);if(transient.length<5)light(x,y,1,EL[pEl('bone')].rgb,1.2,r*U*1.7,.16);
    for(let i=0;i<4;i++){const a=rnd(0,TAU),d=r*U*rnd(.25,.6),X=x*U+Math.cos(a)*d,Z=y*U+Math.sin(a)*d;bolts.push({pts:[[x*U+Math.cos(a)*d*.3,.1,y*U+Math.sin(a)*d*.3],[X,rnd(.8,1.7),Z]],t:.2,m:.2,w:.3,c:[.95,.92,.72]});}while(bolts.length>90)bolts.shift();},
  boneLine(x0,y0,x1,y1){bolts.push({pts:[[x0*U,1,y0*U],[(x0+x1)/2*U,1.5,(y0+y1)/2*U],[x1*U,.9,y1*U]],t:.16,m:.16,w:.2,c:tint('bone')});while(bolts.length>90)bolts.shift();},
  minCut(q){crescent(q.x+Math.cos(q.face)*8,q.y+Math.sin(q.face)*8,q.face,{r:44,half:.95,dir:q.seed>.5?1:-1,tilt:.15,dur:.15,c:tint('bone').map(v=>v*.55),h:1});},
  golemHit(x,y,r){ringFx(x,y,r,EL[pEl('bone')].rgb,.24,.4);dust(x,y,5,r*.5,2.4);clods(x,y,4,r*.5,6);},
  pact(x,y,big){const c=tint('bone');ringFx(x,y,big?120:50,0xd84a4a,.45,.7);for(let i=0;i<(big?22:9);i++){const a=rnd(0,TAU),d=rnd(.2,big?1.6:.8);spark(x*U+Math.cos(a)*d,rnd(0,.5),y*U+Math.sin(a)*d,0,rnd(2,5),0,rnd(.4,.8),rnd(.2,.36),i%2?[1.6,.2,.16]:c,0,1);}if(transient.length<4)light(x,y,1.2,0xd84a4a,.8,8,.2);},
  spear(x0,y0,x1,y1,w){const c=tint('bone'),L=[[x0*U,1.05,y0*U],[x1*U,1.05,y1*U]];bolts.push({pts:L,t:.26,m:.26,w:w*U*1.1,c:c.map(v=>v*.1),rc:1},{pts:L,t:.2,m:.2,w:w*U*.3,c:[.5,.48,.32],rc:1});while(bolts.length>90)bolts.shift();const n=Math.hypot(x1-x0,y1-y0)/46|0;for(let i=1;i<=n;i++){const k=i/n;bits(lerp(x0,x1,k),lerp(y0,y1,k),2,5,14);}ringFx(x1,y1,70,EL[pEl('bone')].rgb,.3,.7);light((x0+x1)/2,(y0+y1)/2,1.4,EL[pEl('bone')].rgb,1.2,12,.16);},
});
// her minions are bodies like the monsters, with a pale light around them so you always know which are yours
function drawMins(rdt,t){const S=R3.mins;if(!S)return;for(const k in S)S[k].begin();if(P&&G.mode==='level'&&G.state!=='title'){const A=[0,0,0,0];
    for(const q of mins){const T=S[q.k];if(!visible(q.x,q.y)||T.n>=T.max)continue;const up1=Math.min(1,q.born*2.6);A[0]=A[1]=0;A[2]=Math.min(.35,(q.flash||0)*.35);A[3]=q.t?.35:0;const s=q.k==='golem'?(ST.sp.nk_big?1.22:1):q.k==='skel'&&up('raise',0)===2?1.18:1;
      drawActor(T,q,q.x*U,(q.z||0)-(1-up1)*(q.k==='golem'?3:1.9),q.y*U,s,A,q.charge>0||P.pactT>0?[1.1,.3,.2,.45]:[.2,.9,.48,q.t?.7:.22],rdt,t,q.k==='golem'?26:26);}}for(const k in S)S[k].end();}
function drawNecFx(Rb,Gd,t){
  for(const g of graves){if(!visible(g.x,g.y))continue;const k=Math.min(1,g.t);Gd(g.x,g.y,26,26,0,0,[.3,.95,.55],.38*k,0,.06);if(Math.random()<.025*k)spark(g.x*U+rnd(-.3,.3),.1,g.y*U+rnd(-.3,.3),0,rnd(.6,1.6),0,rnd(.5,.9),rnd(.12,.22),TINT.bone,.2,1);}
  for(const w of withers){const k=Math.min(1,w.t*2,w.age*5+.1),c=tint('bone');if(!visible(w.x,w.y))continue;Gd(w.x,w.y,w.r*1.1,w.r*1.1,4,1,[.04,.13,.08],.7*k,0,.06);Gd(w.x,w.y,w.r,w.r,7,0,c.map(v=>v*.5),.16*k,0,.1);for(let i=0;i<3;i++)if(Math.random()<.3*k){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*w.r*U;spark(w.x*U+Math.cos(a)*d,.1,w.y*U+Math.sin(a)*d,rnd(-.3,.3),rnd(.8,2.4),rnd(-.3,.3),rnd(.5,1),rnd(.16,.34),c.map(v=>v*.7),0,1);}if(Math.random()<.2)smoke(w.x,w.y,1,w.r*.8,{size:3.4,life:1.4,h:1,c:[.05,.09,.065]});}
  for(const p of projs){if(!p.nshard&&!p.nbolt)continue;const l=Math.hypot(p.vx,p.vy)||1,c=p.vx/l,s=p.vy/l,x=p.x*U,z=p.y*U,q=tint('bone');
    if(p.nshard){Rb.put({bA:[x-c*1.5,1,z-s*1.5],bB:[x,1,z],bC:[...q.map(v=>v*.7),.7],bW:[.26,2]});Rb.put({bA:[x-c*.5,1,z-s*.5],bB:[x+c*.45,1,z+s*.45],bC:[1.15,1.1,.85,1.1],bW:[.18,2]});}
    else{const w=Math.sin(t*22+p.life*30)*.14;Rb.put({bA:[x-c*1.6-s*w,1.1,z-s*1.6+c*w],bB:[x,1.1,z],bC:[...q,.9],bW:[.42,2]});Rb.put({bA:[x-c*.16,1.1,z-s*.16],bB:[x+c*.16,1.1,z+s*.16],bC:[1.3,1.8,1.45,1.4],bW:[.36,0]});}}}
