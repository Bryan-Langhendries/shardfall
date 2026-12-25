// ============================================================ how the Rogue looks in action: clones of smoke, after-images, cuts of light, clouds and flying knives
const TINT={poison:[.75,1.7,.22],shade:[.18,1.45,1.15],fire:[2,.7,.1],void:[.8,.28,1.5],bolt:[.45,.85,1.7],frost:[.6,1.25,1.75]},tint=e=>TINT[pEl(e)]||TINT.shade;
const cuts=[],ghosts=[]; // cuts: a line of light that snaps open and closes. ghosts: the shape you leave behind
function cut(x,y,a,len,c,o={}){if(cuts.length>160)cuts.shift();cuts.push({x,y,a,len,c,h:o.h??1.05,w:o.w||.5,t:-(o.wait||0),dur:o.dur||.17,tilt:o.tilt||0,bend:o.bend||0});}
const crescents=[];let slSeed=1; // o: r reach, half how far it swings, dir, tilt, dur, wait, h height
function crescent(x,y,a,o){if(crescents.length>110)crescents.shift();crescents.push({x,y,a,r:o.r,half:Math.min(3.08,o.half||1.25),dir:o.dir||1,tilt:o.tilt||0,dur:o.dur||.2,t:-(o.wait||0),h:o.h||1.05,c:rc(o.c||TINT.shade),seed:1+(slSeed=(slSeed*7.31)%9)});}
let spits=[]; // drops of venom that arc from a dying enemy to the next one
function ghost(x,y,face,clip,p,o={}){if(ghosts.length>34)ghosts.shift();ghosts.push({x,y,face,clip,p,t:0,dur:o.dur||.32,s:o.s||1,vx:o.vx||0,vy:o.vy||0,c:rc(o.c||TINT.shade)});}
const smoke=(x,y,n,r,o={})=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*r;spark((x+Math.cos(a)*d)*U,rnd(.2,o.h||1.5),(y+Math.sin(a)*d)*U,Math.cos(a)*(o.v||.4),rnd(.1,.7),Math.sin(a)*(o.v||.4),rnd(.6,1.2)*(o.life||.8),rnd(.8,1.4)*(o.size||1.7),o.c||[.045,.075,.078],.15,1.4,1);}};
Object.assign(RFX,{
  venom(m){spark(m.x*U+rnd(-.35,.35),rnd(.5,1.5)*m.scale,m.y*U+rnd(-.35,.35),rnd(-.3,.3),rnd(-.4,.9),rnd(-.3,.3),rnd(.35,.7),rnd(.22,.42),[.65,1.5,.18],-2,1);},
  spread(x0,y0,x1,y1){if(spits.length>40)spits.shift();spits.push({x0,y0,x1,y1,h:rnd(.8,1.5),t:0,dur:rnd(.24,.34)});},
  stab(x,y,a,R,el){const c=tint(el);cut(x+Math.cos(a)*R*.55,y+Math.sin(a)*R*.55,a,R*1.05,c,{w:.42,dur:.15});burst(x+Math.cos(a)*R*.9,y+Math.sin(a)*R*.9,1,4,c,6,{life:.22,size:.26});},
  knifeRing(x,y){ringFx(x,y,150,EL.poison.rgb,.3,.45);light(x,y,1.5,EL.poison.rgb,1.4,10,.15);},
  flask2(x,y){burst(x,y,.4,26,[.7,1.7,.25],7,{life:.5,size:.4});ringFx(x,y,170,EL.poison.rgb,.45,1);smoke(x,y,16,110,{c:[.07,.13,.02],size:2.4,life:1.1});},
  venomBurst(x,y,r,i){ringFx(x,y,r*1.15,EL.poison.rgb,.34,.75);burst(x,y,.9,i<16?16:6,[.75,1.9,.25],r*U*3.6,{life:.5,size:.42,up:1.1});smoke(x,y,i<16?4:1,r*.5,{c:[.08,.15,.02],size:2.1,life:.7,v:1.5});if(i<3)light(x,y,1.6,EL.poison.rgb,1.6,9,.2);splat(x,y,r*.55,[.05,.10,.012],.55);},
  puff(x,y,k){smoke(x,y,10*k,26,{v:2.2,size:1.8});ringFx(x,y,70,EL.shade.rgb,.3,.9);},
  smokeBomb(x,y,r){smoke(x,y,64,r*.9,{v:1.2,size:4,life:1.6,h:2.4,c:[.07,.115,.12]});ringFx(x,y,r*1.05,EL.shade.rgb,.5,1.2);light(x,y,1.5,EL.shade.rgb,1.4,14,.25);},
  night(x,y,R){ringFx(x,y,R*1.1,EL.shade.rgb,.6,1.7);ringFx(x,y,R*.6,EL.shade.rgb,.4,1);smoke(x,y,34,R*.95,{size:3,life:1.5});light(x,y,3,EL.shade.rgb,2,R*U*1.8,.5);},
  // a clone fights in threes: from one side, from the other, then straight down
  shadeCut(s){const c=tint(s.el),k=(s.cut-1)%3,R=Math.min(74,50+s.r*.14),down=k===2;crescent(s.x-Math.cos(s.face)*8,s.y-Math.sin(s.face)*8,s.face,{r:R*(down?1.08:1),half:down?1.05:1.3,dir:s.side,tilt:down?1.15*s.side:(k?-.42:.38)*s.side,dur:down?.24:.2,c});
    if(shades.length<30){const x=s.x+Math.cos(s.face)*R*.75,y=s.y+Math.sin(s.face)*R*.75;for(let i=0;i<3;i++){const q=s.face+s.side*rnd(.3,1.5),v=rnd(4,9);spark(x*U,rnd(.8,1.3),y*U,Math.cos(q)*v,rnd(0,2),Math.sin(q)*v,rnd(.12,.24),rnd(.12,.24),c,-4,1);}}},
  cutX(x,y,r,big){const a=rnd(0,TAU),R=Math.min(120,r*.95+16);crescent(x-Math.cos(a)*R*.55,y-Math.sin(a)*R*.55,a,{r:R,dir:1,tilt:.55,dur:.2,c:[.5,1.5,1.3]});crescent(x+Math.cos(a+.5)*R*.55,y+Math.sin(a+.5)*R*.55,a+.5+Math.PI,{r:R,dir:-1,tilt:-.55,dur:.22,wait:.04});if(big)burst(x,y,1,8,TINT.shade,9,{life:.25,size:.3});},
  // you are gone from one place and swing in the next: a blur of your own shape between the two, one hard blow of the blade, sparks and blood
  flash(x0,y0,x1,y1,mx,my,r,big){const a=Math.atan2(y1-y0,x1-x0),d=Math.hypot(x1-x0,y1-y0),w=inv.equip.weapon,h=w&&w.rarity==='relic'&&relicCol(w),c=h?H3(parseInt(h.slice(1),16)).map(v=>v*1.5+.12):[.42,1.25,1.15],k=Math.min(1,(P.flN||0)/12),n=Math.min(big?4:6,2+(d/60|0)),pale=c.map(v=>v*.45+.38);
    for(let i=0;i<n;i++){const u=i/n;ghost(lerp(x0,x1,u),lerp(y0,y1,u),a,i?'run':'att',i?.15+u*.6:.5,{dur:.11+.17*u+(i?0:.12),c:pale});}
    for(let i=0;i<8;i++){const u=Math.random(),o=rnd(-14,14);spark((lerp(x0,x1,u)-Math.sin(a)*o)*U,rnd(.3,1.7),(lerp(y0,y1,u)+Math.cos(a)*o)*U,Math.cos(a)*rnd(2,6),0,Math.sin(a)*rnd(2,6),rnd(.1,.22),rnd(.12,.26),pale,0,1);}
    smoke(x0,y0,6,14,{size:1.7,life:.55,v:1.1});smoke(x1,y1,2,12,{size:1.3,life:.35});
    const f=Math.atan2(my-y1,mx-x1),R=Math.max(r*1.12,Math.hypot(mx-x1,my-y1)+34),dir=P.swing%2?1:-1;crescent(x1,y1,f,{r:Math.min(122,R),half:1.45+.3*k,dir,tilt:.34*dir*(P.swing%3?1:-1),dur:big?.17:.22,c});crescent(mx-Math.cos(f)*34,my-Math.sin(f)*34,f,{r:62+14*k,half:1.1,dir:-dir,tilt:-1.0*dir,dur:.17,wait:.05,c:[1,1.35,1.4]});
    for(let i=0;i<(big?5:9);i++){const q=f+dir*rnd(.2,1.5),v=rnd(4,11);spark(mx*U,rnd(.8,1.5),my*U,Math.cos(q)*v,rnd(.5,4),Math.sin(q)*v,rnd(.16,.34),rnd(.14,.3),i%3?[1.5,1.25,.85]:c,-9,1);}for(let i=0;i<(big?4:7);i++){const q=f+rnd(-.7,.7),v=rnd(2,7);spark(mx*U,rnd(.7,1.4),my*U,Math.cos(q)*v,rnd(1,4),Math.sin(q)*v,rnd(.25,.5),rnd(.2,.42),[.62,.03,.02],-12,1);}
    if(transient.length<3)light(mx,my,1.5,0xdff4ff,1.1+.5*k,7,.09);},
  lastCut(x,y,r){const a=rnd(0,TAU);crescent(x,y,a,{r:Math.min(200,r*1.25),half:3.05,dur:.42,c:[.6,1.5,1.4]});crescent(x,y,a+2.2,{r:Math.min(170,r),half:2.4,dir:-1,tilt:.5,dur:.34,wait:.05});ringFx(x,y,r*1.2,0xbfeee4,.35,1.1);smoke(x,y,14,r*.6,{size:2.2,v:2.4});burst(x,y,1,16,[1.3,1.4,1.2],11,{life:.35,size:.3});light(x,y,2,0xdff4ff,1.8,12,.18);},
  rush(x0,y0,x1,y1,w,again){const a=Math.atan2(y1-y0,x1-x0),n=again?4:5;for(let i=0;i<n;i++){const k=(i+.3)/n;ghost(lerp(x0,x1,k),lerp(y0,y1,k),a,'run',.2+i*.17,{dur:.22+.3*k});}for(const o of [-.6,-.15,.25,.6]){const px=-Math.sin(a)*w*o,py=Math.cos(a)*w*o;bolts.push({pts:[[(x0+px)*U,1,(y0+py)*U],[(x1+px*.4)*U,1,(y1+py*.4)*U]],t:.2,m:.2,w:.07,c:[.25,.8,.7]});}smoke((x0+x1)/2,(y0+y1)/2,14,Math.hypot(x1-x0,y1-y0)*.35,{size:1.6});light(x1,y1,1.6,EL.shade.rgb,1.6,10,.22);},
  draw(x,y,a,L){const c=H3(CL().rgb);crescent(x,y,a,{r:L*.42,half:1.25,dir:P.swing%2?1:-1,tilt:.12,dur:.26,c:[.7,1.5,1.7]});bolts.push({pts:[[x*U,1.05,y*U],[(x+Math.cos(a)*L*.5)*U,1.1,(y+Math.sin(a)*L*.5)*U],[(x+Math.cos(a)*L)*U,1.05,(y+Math.sin(a)*L)*U]],t:.3,m:.3,w:.24,c:[1.3,1.8,2]});for(const o of [-.05,.05])bolts.push({pts:[[x*U,1,y*U],[(x+Math.cos(a+o)*L*.96)*U,1,(y+Math.sin(a+o)*L*.96)*U]],t:.2,m:.2,w:.12,c:c.map(v=>v*.8)});light(x+Math.cos(a)*L*.5,y+Math.sin(a)*L*.5,1.6,CL().rgb,2,18,.25);burst(x+Math.cos(a)*L*.7,y+Math.sin(a)*L*.7,1,16,c,8,{life:.4,size:.32});},
});
function stepRogueFx(dt){RC=!!(ST&&ST.conv);stepRogueFx1(dt);RC=false;}
function stepRogueFx1(dt){for(const s of swings)if((s.el==='shade'||s.el==='poison')&&!s.up){s.up=1;crescent(s.x,s.y,s.a,{r:s.r,half:s.half,dir:s.dir,tilt:s.half>2.5?0:.2*s.dir,dur:.24,c:tint(s.el),h:.95});}for(const q of spits)q.t+=dt;spits=spits.filter(q=>q.t<q.dur*1.45);for(const l of [cuts,ghosts,crescents]){for(const q of l)q.t+=dt;for(let i=l.length-1;i>=0;i--)if(l[i].t>=l[i].dur)l.splice(i,1);}
  for(const g of gases){if(!visible(g.x,g.y))continue;const k=Math.min(1,g.t);if(g.smoke){if(Math.random()<dt*62*k)smoke(g.x,g.y,1,g.r*.92,{size:4.2,life:1.7,h:2.2,c:[.06,.10,.105]});if(Math.random()<dt*8)spark(g.x*U+rnd(-1,1)*g.r*U*.7,rnd(.2,1.6),g.y*U+rnd(-1,1)*g.r*U*.7,0,rnd(.2,.8),0,.8,.3,TINT.shade,0,1);}
    else{if(Math.random()<dt*(g.fen?9:g.pet?20:50)*k)smoke(g.x,g.y,1,g.r*.9,{size:3.6,life:1.6,h:1.6,c:[.10,.19,.03]});if(Math.random()<dt*(g.fen?5:22)*k){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*g.r;spark((g.x+Math.cos(a)*d)*U,.1,(g.y+Math.sin(a)*d)*U,0,rnd(.6,1.8),0,rnd(.5,1.1),rnd(.2,.42),[.65,1.6,.2],0,1);}}}
  if(ghostsNear<22&&shades.length)for(const s of shades)if(s.t>0&&!s.fade&&Math.random()<dt*9)smoke(s.x,s.y,1,10,{size:1.2,life:.5,h:1});
  for(const p of projs)if(p.glaive&&Math.random()<dt*60)spark(p.x*U,1,p.y*U,0,0,0,.25,.5,H3(CL().rgb),0,1);
  if(ST.sp.thund&&P&&G.state==='play'&&P.fightT>0&&Math.random()<dt*7){const f=P.face+(Math.random()<.6?1:-1)*rnd(.5,1.1),x=P.x*U+Math.cos(f)*.8,z=P.y*U+Math.sin(f)*.8,q=()=>rnd(-.28,.28);bolts.push({pts:[[x,1.1,z],[x+Math.cos(f)*.6+q(),1.2+q(),z+Math.sin(f)*.6+q()],[x+Math.cos(f)*1.2+q(),1.15+q(),z+Math.sin(f)*1.2+q()]],t:.09,m:.09,w:.1,c:[.5,.9,1.8]});}
  if(prog.look==='rogue'&&P&&G.state==='play'&&P.fightT>0){const w=inv.equip.weapon;if(w&&w.rarity==='relic'&&Math.random()<dt*7){const c=relicCol(w);if(c)spark(P.x*U+Math.cos(P.face+1.2)*.7,rnd(.7,1.3),P.y*U+Math.sin(P.face+1.2)*.7,rnd(-.2,.2),rnd(.2,.9),rnd(-.2,.2),.6,.26,H3(parseInt(c.slice(1),16)).map(v=>v*1.6),0,1);}}}
let ghostsNear=0;const visible=(x,y)=>Math.abs(x-camTarget.x)<900&&Math.abs(y-camTarget.y)<900;
// lines, blades and clouds that lie on or above the ground
function drawRogueFx(Rb,Gd,t){
  const Sl=R3.slash;Sl.begin();for(const q of crescents)if(q.t>=0&&visible(q.x,q.y))Sl.put({sP:[q.x*U,q.h,q.y*U,q.a],sS:[q.r*U,q.tilt,q.t/q.dur,q.dir*q.seed],sC:[...q.c,q.half]});Sl.end();
  for(const q of cuts){if(q.t<0)continue;const k=q.t/q.dur,g=Math.min(1,k*3.2),f=1-Math.max(0,(k-.3)/.7),n=10,L=q.len*U*.5*(.35+.65*g),c=Math.cos(q.a),s=Math.sin(q.a);let px,py,pz;for(let i=0;i<=n;i++){const u=i/n*2-1,b=(1-u*u)*q.bend*q.len*U*.5,x=q.x*U+c*u*L-s*b,z=q.y*U+s*u*L+c*b,y=q.h+u*q.tilt*.8;if(i){const w=q.w*(.06+.94*Math.pow(Math.max(0,1-(u-1/n)*(u-1/n)),.8))*(.3+.7*f)*.72;Rb.put({bA:[px,py,pz],bB:[x,y,z],bC:[...q.c,.95*f],bW:[w,0]});Rb.put({bA:[px,py,pz],bB:[x,y,z],bC:[1,1.2,1.15,.8*f],bW:[w*.2,0]});}px=x;py=y;pz=z;}}
  for(const g of gases){const k=Math.min(1,g.t*1.5,g.age*4+.1),c=g.smoke?[.08,.6,.48]:[.42,1,.12];Gd(g.x,g.y,g.r,g.r,5,0,c,(g.smoke?.2:.34)*k*(g.pet?.7:1),0,.07);Gd(g.x,g.y,g.r*1.04,g.r*1.04,7,0,g.smoke?[.1,.9,.7]:[.7,1.5,.2],.14*k*(g.pet?.6:1));}
  for(const s of shades)if(s.t>0&&!s.fade&&s.t<s.run){const c=tint(s.el),d=Math.min(70,Math.hypot(s.x-s.x0,s.y-s.y0));Rb.put({bA:[(s.x-Math.cos(s.face)*d)*U,.95,(s.y-Math.sin(s.face)*d)*U],bB:[s.x*U,1,s.y*U],bC:[...c,.3],bW:[.8,2]});}
  for(const q of spits){const at=k=>[lerp(q.x0,q.x1,k)*U,1+Math.sin(k*Math.PI)*q.h,lerp(q.y0,q.y1,k)*U],e=q.t/q.dur;for(let i=0;i<5;i++){const a=clamp(e-i*.09-.09,0,1),b=clamp(e-i*.09,0,1);if(b>a)Rb.put({bA:at(a),bB:at(b),bC:[.7,1.7,.22,1.2-.22*i],bW:[.3-.05*i,0]});}}
  for(const p of projs){const l=Math.hypot(p.vx,p.vy)||1,c=p.vx/l,s=p.vy/l,x=p.x*U,z=p.y*U;
    if(p.knife){const q=tint(p.el);Rb.put({bA:[x-c*2.2,1,z-s*2.2],bB:[x,1,z],bC:[...q,1.05],bW:[.3,2]});Rb.put({bA:[x-c*.55,1,z-s*.55],bB:[x+c*.35,1,z+s*.35],bC:[1.6,1.7,1.7,1.5],bW:[.17,2]});}
    else if(p.glass){Rb.put({bA:[x-c*1.1,1,z-s*1.1],bB:[x+c*.3,1,z+s*.3],bC:[.9,1.4,2,1.4],bW:[.42,1]});}
    else if(p.glaive){const w=t*21;for(const o of [0,Math.PI]){let ax,az;for(let i=0;i<=5;i++){const u=w+o+i*.34,r=1.25-.11*i,X=x+Math.cos(u)*r,Z=z+Math.sin(u)*r;if(i)Rb.put({bA:[ax,1,az],bB:[X,1,Z],bC:[...H3(CL().rgb).map(v=>v*1.8),1.4-.2*i],bW:[.62-.08*i,0]});ax=X;az=Z;}}}}
}
// clones and after-images share one crowd
function drawShades(rdt,t){const T=R3.ghost;if(!T)return;T.begin();let n=0;const A=[0,0,0,0];
  for(const s of shades){if(s.t<0||!visible(s.x,s.y)||n>=46)continue;const c=tint(s.el),runs=s.t<s.run;A[2]=0;A[3]=s.fade?s.fade/.4:Math.max(0,.55-s.t*6);if(runs)T.pose(s,'run',(s.t*2.4+s.id*.37)%1,1,rdt,A);else T.pose(s,s.cut%2?'att':'cast',clamp(1-s.tick/.15,0,1)*.7+.1,0,rdt,A);T.put(s.x*U,0,s.y*U,s.face,T.L.s*(1+(s.fade||0)*.5),A,[...c,.5]);n++;}
  for(const g of ghosts){if(!visible(g.x,g.y)||n>=58)continue;const k=g.t/g.dur;g.pb=0;g.pk=g.clip;A[2]=0;A[3]=.25+.75*k;T.pose(g,g.clip,g.p,0,rdt,A);T.put(g.x*U,0,g.y*U,g.face,T.L.s,A,[...g.c,1.1*(1-k)]);n++;}
  if(P&&G.state!=='dead'&&G.mode!=='town')for(const g of guards){if(g.out>0||n>=56)continue;A[2]=0;A[3]=Math.max(0,.1+.7*(1-g.age*2.5));T.pose(g,g.go?'run':'idle',g.go?g.walk*42*U/(T.L.st*T.L.s):t*.4+g.id*.3,1,rdt,A);T.put(g.x*U,.12+.08*Math.sin(t*2+g.id),g.y*U,g.face||0,T.L.s*.92,A,[...tint('holy'),.6]);n++;}
  const q=P&&P.pal;if(q&&ST.sp.alone&&G.state!=='dead'&&G.mode!=='town'){A[2]=0;A[3]=.15;T.pose(q,q.go?'run':'idle',q.go?q.walk*42*U/(T.L.st*T.L.s):t*.4,1,rdt,A);T.put(q.x*U,0,q.y*U,q.face||0,T.L.s,A,[...TINT.shade,.55]);n++;}
  ghostsNear=n;T.end();}
