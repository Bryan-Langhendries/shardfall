// ============================================================ glyphs at work
const GLLISTS=()=>[projs,novas,meteors,wells,orbs,waves];
// runs something as part of one cast: whatever it puts into the world remembers which cast it came from
function withGC(c,fn){const o=GC,L=GLLISTS(),n=L.map(l=>l.length);GC=c;try{return fn();}finally{GC=o;if(c)L.forEach((l,i)=>{for(let j=n[i];j<l.length;j++)if(!l[j].gc)l[j].gc=c;});}}
const later=(s,fn)=>timers.push({t:s,fn}); // outside of any cast, so an effect never sets off itself
// one run of a skill, aimed somewhere and, for the short ones, standing somewhere else
function castFrom(id,k,c,ax,ay,ox=P.x,oy=P.y){const o=[pend.ax,pend.ay,P.face,P.x,P.y],A=ST.areaX;pend.ax=ax;pend.ay=ay;if(isOpen(ox,oy)){P.x=ox;P.y=oy;}if(Math.hypot(ax-P.x,ay-P.y)>1)P.face=Math.atan2(ay-P.y,ax-P.x);if(c&&c.big)ST.areaX=A*1.35;
  try{return withGC(c,()=>DO[id](k));}finally{ST.areaX=A;[pend.ax,pend.ay,P.face,P.x,P.y]=o;}}
const glShort=id=>SKILLS[id].tags.includes('mel')||GLHERE.includes(id),glCopies=id=>!GLSELF.includes(id);
const glBeat=id=>Math.min(2.5,Math.max(1,.35/Math.max(.05,skCd(id)))); // the effect of a very quick skill comes less often, and hits as much harder
function blow(id,x,y,D){if(windOf(id)>0||SKILLS[id].wind)D*=.5;if(!isOpen(x,y))return;const el=SKILLS[id].el;explode(x,y,92*ST.areaX,D,el,90,{quiet:true});FX.ring(x,y,92*ST.areaX,EL[pEl(el)].rgb);FX.blast(x,y,46*ST.areaX,pEl(el));}
// the cast you make yourself
function gCast(id,k){const l=glOf(id);if(!l||!l.length)return DO[id](k);
  const sh=glKind(id,'shape'),tr=glKind(id,'trig'),c={id,sh,fx:glKind(id,'fx'),D:k.dmg,n:0,b:0,big:sh==='giant',ax:pend.ax,ay:pend.ay};
  if(tr==='fourth'){P.g4=P.g4||{};if((P.g4[id]=(P.g4[id]||0)+1)>=4){P.g4[id]=0;k={...k,dmg:k.dmg*(1+1.3*glX(id,'trig'))};c.D=k.dmg;FX.ring(P.x,P.y,54,0xffb0a0);}}
  const main={...k,dmg:k.dmg*(sh==='giant'?1+.5*glX(id,'shape'):glCopies(id)&&GLMAIN[sh]||1)};
  const r=castFrom(id,main,c,pend.ax,pend.ay);if(r===false)return false;shapeOut(id,k,c);
  if(c.fx||sh&&!glCopies(id))later(.55,()=>{if(c.n||P.life<=0||G.state!=='play')return;const m=nearest(c.ax,c.ay,170)||nearest(P.x,P.y,170);if(m)spot(c,m.x,m.y);});return r;}
// where the copies of a shape go: [delay, x, y, strength]
function shapeAt(sh,x,y,f){const a=Math.atan2(y-P.y,x-P.x),d=Math.max(60,Math.hypot(x-P.x,y-P.y)),o=[];
  if(sh==='split'){const w=Math.max(105,d*.36);for(const s of [-1,1])o.push([.05,x-Math.sin(a)*w*s,y+Math.cos(a)*w*s,.4*f]);}
  else if(sh==='wheel'){const R=clamp(d,120,210);for(let i=1;i<6;i++){const b=a+i*TAU/6;o.push([i*.06,P.x+Math.cos(b)*R,P.y+Math.sin(b)*R,.22*f]);}}
  else if(sh==='march')for(let i=1;i<4;i++)o.push([i*.13,x+Math.cos(a)*95*i,y+Math.sin(a)*95*i,.28*f]);
  else if(sh==='seek'){const S=new Set();const m=nearest(x,y,70);if(m)S.add(m);for(let i=0;i<2;i++){const t=nearest(P.x,P.y,480,S);if(!t)break;S.add(t);o.push([.06+.05*i,t.x,t.y,.42*f]);}}
  return o;}
function shapeOut(id,k,c){if(!c.sh||!glCopies(id)||projs.length>260)return;const px=P.x,py=P.y,ax=pend.ax,ay=pend.ay,sh=c.sh;
  for(const [t,x,y,f] of shapeAt(sh,ax,ay,glX(id,'shape')))later(t,()=>{if(P.life<=0||G.state!=='play')return;let ox=P.x,oy=P.y;
    if(glShort(id)){const a=Math.atan2(y-py,x-px);if(sh==='seek'){ox=x-Math.cos(a)*42;oy=y-Math.sin(a)*42;}else{const s=sh==='march'?Math.min(260,Math.max(55,Math.hypot(x-px,y-py)-Math.hypot(ax-px,ay-py)+20)):sh==='split'?70:58;ox=P.x+Math.cos(a)*s;oy=P.y+Math.sin(a)*s;}if(!isOpen(ox,oy))return;FX.ring(ox,oy,30,EL[pEl(SKILLS[id].el)].rgb);}
    castFrom(id,{...k,dmg:k.dmg*f,again:true},c,x,y,ox,oy);});}
// something of this cast hit an enemy
function glyphHit(m){const c=GC;if(!c||c.trying)return;
  if(c.sh==='bounce'&&c.b<2){P.gB=P.gB||{};if(!(P.gB[c.id]>G.t)||c.b){c.b++;P.gB[c.id]=G.t+.2;const x=m.x,y=m.y,D=c.D*.6*glX(c.id,'shape')*(c.b>1?.6:1)*glBeat2(c.id),el=SKILLS[c.id].el;
    later(.03,()=>{const t=nearest(x,y,330,new Set([m]));if(!t||projs.length>260)return;FX.ring(x,y,24,EL[pEl(el)].rgb);shoot(x,y,Math.atan2(t.y-y,t.x-x),820,{life:.95,seek:1,pierce:2,hit:new Set([m]),dmg:D,el,wide:1});});}}
  spot(c,m.x,m.y);}
const glBeat2=id=>Math.min(1.6,Math.max(1,.2/Math.max(.05,skCd(id))));
const GSPOT=[];
function spot(c,x,y){const own=c.sh&&c.sh!=='bounce'&&c.sh!=='giant'&&!glCopies(c.id);if(!c.fx&&!own||c.n>=3)return;if(c.s&&c.s.some(q=>Math.hypot(q[0]-x,q[1]-y)<100))return;
  if(!c.n){P.gT=P.gT||{};if(P.gT[c.id]>G.t){c.n=9;return;}P.gT[c.id]=G.t+.33;}
  c.n++;(c.s=c.s||[]).push([x,y]);const D=c.D*glBeat(c.id);
  if(own&&c.n===1)for(const [t,u,v,f] of shapeAt(c.sh,x,y,glX(c.id,'shape')))later(.05+t,()=>{blow(c.id,u,v,D*f);if(c.fx)glFx(c,u,v,D*f);});
  if(c.fx)later(.02,()=>glFx(c,x,y,D*(c.n>1?.7:1)));}
// ---- the six effects
function glFx(c,x,y,D){if(P.life<=0)return;const f=glX(c.id,'fx'),A=ST.areaX,own=ST.mult[pEl(SKILLS[c.id].el)];D*=f;
  if(c.fx==='burn'){fires=fires.filter(q=>!q.gl||Math.hypot(q.x-x,q.y-y)>85*A);if(fires.length<34)fires.push({x,y,r:86*A,t:3,tick:.2,dmg:D*.029*own,big:true,gl:1});FX.ring(x,y,86*A,EL[pEl('fire')].rgb);}
  else if(c.fx==='pull'){const r=205*A;FX.ring(x,y,r*.55,0x8f7fc0);for(let i=0;i<7;i++)later(i*.035,()=>query(x,y,r,(m,d)=>{if(m.type==='boss'||d<16)return;const k=(m.rar==='rare'?.12:.24);moveBy(m,(x-m.x)*k,(y-m.y)*k,m.r);m.vx*=.6;m.vy*=.6;m.awake=true;}));explode(x,y,r*.7,D*.2,SKILLS[c.id].el,0,{quiet:true});SND.grip();}
  else if(c.fx==='blast'){const el=SKILLS[c.id].el;FX.ring(x,y,60*A,EL[pEl(el)].rgb);later(.38,()=>{explode(x,y,118*A,D*.45,el,220);SND.pop();});}
  else if(c.fx==='chill'){const r=125*A;query(x,y,r,m=>{rawDmg(m,D*.15*own,pEl('frost'));if(m.dead)return;m.chill=Math.max(m.chill,2.6);if(m.type!=='boss'&&m.rar!=='rare'&&Math.random()<.35)m.frz=Math.max(m.frz,1.3);});FX.ring(x,y,r,0x9fe8ff);}
  else if(c.fx==='leech'){if(!c.fed){c.fed=1;healP(.02*f);spend(c.id,4*f);FX.ring(P.x,P.y,34,0x90ffa0);}}
  else if(c.fx==='weak'){query(x,y,115*A,m=>{m.weak=Math.max(m.weak||0,G.t+3*f);});FX.ring(x,y,115*A,0xd080ff);}}
// ---- the triggers. No skill goes off by itself more than about once a second, and a slow one far less
const GTP={kill:.6,crit:.6,dodge:.8,hurt:.9,pulse:.8};
function gTrig(ev,m){if(!prog.gl||G.mode!=='level'||G.state!=='play'||!P||P.life<=0)return;
  for(const s of ['l','r','e','f']){const id=prog.skills[s];if(!id||glKind(id,'trig')!==ev||!canUse(id))continue;P.gG=P.gG||{};if(P.gG[id]>G.t)continue;
    const t=m&&!m.dead?m:m?nearest(m.x,m.y,300)||m:nearest(P.x,P.y,430);if(!t||t.type==='boss'&&!G.bossAwake)continue;
    P.gG[id]=G.t+(ev==='pulse'?4:Math.max(.9,(skCd(id)+windOf(id)*1.5)*.6));const x=t.x,y=t.y;later(.04,()=>againAt(id,x,y,GTP[ev]*glX(id,'trig')));}}
function againAt(id,x,y,f){if(P.life<=0||G.state!=='play')return;const D=SD(id)*f*(windOf(id)>0?.6:1),sh=glKind(id,'shape'),c={id,sh,fx:glKind(id,'fx'),D,n:0,b:0,big:sh==='giant',ax:x,ay:y};
  FX.ring(P.x,P.y,38,0xffa090);
  if(!glCopies(id)){const q=D*glBeat(id);blow(id,x,y,q);spot(c,x,y);return;}
  const k={...SKILLS[id],dmg:D,again:true},m={...k,dmg:D*(sh==='giant'?1+.5*glX(id,'shape'):GLMAIN[sh]||1)},o=[pend.ax,pend.ay];
  let ox=P.x,oy=P.y;if(glShort(id)){const a=Math.atan2(y-P.y,x-P.x),d=Math.hypot(x-P.x,y-P.y);if(d>70){ox=x-Math.cos(a)*44;oy=y-Math.sin(a)*44;FX.ring(ox,oy,32,EL[pEl(SKILLS[id].el)].rgb);}}
  castFrom(id,m,c,x,y,ox,oy);pend.ax=x;pend.ay=y;try{shapeOut(id,k,c);}finally{[pend.ax,pend.ay]=o;}}
function glyphStep(dt){if((P.gP=(P.gP||0)-dt)<=0){P.gP=.3;gTrig('pulse');}}
// ---- as loot
const GLODDS={normal:.0011,magic:.006,rare:.045};
function glyphPick(){const all=Object.keys(GLYPHS),miss=all.filter(g=>!prog.gly[g]),open=all.filter(g=>glLv(g)<GLMAX);if(!open.length)return null;return miss.length&&Math.random()<.65?pick(miss):pick(open);}
function dropGlyph(x,y,g=glyphPick()){if(!g)return;const L={id:uid++,sx:x,sy:y,x,y,z:0,t:0,dur:.55,tier:'glyph',gly:g,name:`${GLYPHS[g].n} Glyph`,landed:false,done:false,amt:1};let tx=x,ty=y;for(let i=0;i<10;i++){const a=rnd(0,TAU),d=rnd(25,95);if(isOpen(x+Math.cos(a)*d,y+Math.sin(a)*d)){tx=x+Math.cos(a)*d;ty=y+Math.sin(a)*d;break;}}L.tx=tx;L.ty=ty;SND.drop('glyph',L.dur);loot.push(L);}
function rollGlyph(m){if(m.type==='boss'){const none=!Object.keys(prog.gly).length;if(none||Math.random()<.3)later(1.9,()=>dropGlyph(m.x,m.y));return;}if(Math.random()<(GLODDS[m.rar]||0)*(m.extra?.5:1)*Math.sqrt(1+(ST.rar+G.mod.rar)/300))dropGlyph(m.x,m.y);}
function gotGlyph(g){const a=glLv(g);prog.gly[g]=Math.min(GLNEED[GLMAX],(prog.gly[g]||0)+1);const b=glLv(g),n=prog.gly[g],c=GLK[GLYPHS[g].k].c;SND.rank();
  if(b>a){G.newGl=true;G.glSel=g;}pushFeed(`<span style="color:${c}">${GLYPHS[g].n} Glyph${b>a?a?`, now level ${b}`:', new':`, ${GLNEED[b+1]-n} more for level ${b+1}`}</span>`);
  if(!a&&Object.keys(prog.gly).length<3)toast(`${GLYPHS[g].n} Glyph: put it in a skill. Open ${kb('skills')}, then Combos`,6000);save();}
