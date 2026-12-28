// ============================================================ skill shards at work
// runs something as part of one cast: whatever it puts into the world remembers which cast it came from
function withGC(c,fn){const o=GC;GC=c;try{return fn();}finally{GC=o;}}
const later=(s,fn)=>timers.push({t:s,fn}); // outside of any cast, so an effect never sets off itself
// one run of a skill, aimed somewhere and, for the short ones, standing somewhere else
function castFrom(id,k,c,ax,ay,ox=P.x,oy=P.y){const o=[pend.ax,pend.ay,P.face,P.x,P.y],A=ST.areaX;pend.ax=ax;pend.ay=ay;if(isOpen(ox,oy)){P.x=ox;P.y=oy;}if(Math.hypot(ax-P.x,ay-P.y)>1)P.face=Math.atan2(ay-P.y,ax-P.x);if(c&&c.big)ST.areaX=A*1.35;
  try{return withGC(c,()=>DO[id](k));}finally{ST.areaX=A;[pend.ax,pend.ay]=o;if(id!=='flash'||farFlash(id))[P.face,P.x,P.y]=o.slice(2);}} // Flash Strike is the one skill that puts you somewhere else at once
// Flash Strike with a Split Shard: you stay where you are, and your shadows flash to three enemies at once
const farFlash=id=>id==='flash'&&glKind(id,'shape')==='split';
function shadowFlash(k,c){const f=.4*glX('flash','shape'),r=72*ST.areaX*(up('flash',0)===1?1.2:1)*(ST.sp.widecut?1.3:1),first=P.flSeen[P.flSeen.length-1],S=new Set([first]);
  for(let i=0;i<2;i++)later(.05+.05*i,()=>{if(P.life<=0||G.state!=='play')return;let m=nearest(P.x,P.y,ST.sp.stepless?560:400,S);if(!m||!los(P.x,P.y,m.x,m.y))m=first;if(!m||m.dead)return;S.add(m);const o=[P.face,P.x,P.y];try{withGC({...c,n:9,b:9},()=>flashTo(m,k.dmg*f,r,true));}finally{[P.face,P.x,P.y]=o;}});}
const glShort=id=>SKILLS[id].tags.includes('mel')||GLHERE.includes(id),glCopies=id=>!GLSELF.includes(id);
const glBeat=id=>Math.min(2.5,Math.max(1,.35/Math.max(.05,skCd(id)))); // the effect of a very quick skill comes less often, and hits as much harder
function blow(id,x,y,D){if(windOf(id)>0||SKILLS[id].wind)D*=.5;if(!isOpen(x,y))return;const el=skEl(id);withGC(passC(id),()=>explode(x,y,92*ST.areaX,D,SKILLS[id].el,90,{quiet:true}));FX.ring(x,y,92*ST.areaX,EL[el].rgb);FX.blast(x,y,46*ST.areaX,el);}
// the cast you make yourself
function gCast(id,k){if(T1('mind.t')&&id===prog.skills.r&&(P.g4=(P.g4||0)+1)>=4){P.g4=0;k={...k,dmg:k.dmg*2.3};FX.ring(P.x,P.y,54,0x9fd8ff);}
  const l=glOf(id);if(!l||!l.length)return DO[id](k);if(isTot(id))return putTotem(id);
  if(isTri(id))P.triN=(P.triN||0)+1;const sh=glKind(id,'shape'),c={id,el:shardEl(id),sh,fx:glKind(id,'fx'),D:k.dmg,n:0,b:0,big:sh==='giant',ax:pend.ax,ay:pend.ay};
  const main={...k,dmg:k.dmg*(sh==='giant'?1+.5*glX(id,'shape'):(glCopies(id)||farFlash(id))&&glMain(id,sh)||1)};
  const r=castFrom(id,main,c,pend.ax,pend.ay);if(r===false)return false;shapeOut(id,k,c);if(farFlash(id))shadowFlash(k,c);
  if(c.fx||sh&&!glCopies(id)&&!farFlash(id))later(.55,()=>{if(c.n||P.life<=0||G.state!=='play')return;const m=nearest(c.ax,c.ay,170)||nearest(P.x,P.y,170);if(m)spot(c,m.x,m.y);});return r;}
// where the copies of a shape go: [delay, x, y, strength]
function shapeAt(sh,x,y,f){const a=Math.atan2(y-P.y,x-P.x),d=Math.max(60,Math.hypot(x-P.x,y-P.y)),o=[];
  if(sh==='split'){const w=Math.max(105,d*.36);for(const s of [-1,1])o.push([.05,x-Math.sin(a)*w*s,y+Math.cos(a)*w*s,.4*f]);}
  else if(sh==='wheel'){const R=clamp(d,120,210);for(let i=1;i<6;i++){const b=a+i*TAU/6;o.push([i*.06,P.x+Math.cos(b)*R,P.y+Math.sin(b)*R,.22*f]);}}
  else if(sh==='march')for(let i=1;i<4;i++)o.push([i*.13,x+Math.cos(a)*95*i,y+Math.sin(a)*95*i,.28*f]);
  else if(sh==='seek'){const S=new Set();const m=nearest(x,y,70);if(m)S.add(m);for(let i=0;i<2;i++){const t=nearest(P.x,P.y,480,S);if(!t)break;S.add(t);o.push([.06+.05*i,t.x,t.y,.42*f]);}}
  return o;}
function shapeOut(id,k,c){if(!c.sh||!glCopies(id)||projs.length>260)return;const px=P.x,py=P.y,ax=pend.ax,ay=pend.ay,sh=c.sh;
  for(const [t,x,y,f] of shapeAt(sh,ax,ay,glX(id,'shape')))later(t,()=>{if(P.life<=0||G.state!=='play')return;let ox=P.x,oy=P.y;
    if(glShort(id)){const a=Math.atan2(y-py,x-px);if(sh==='seek'){ox=x-Math.cos(a)*42;oy=y-Math.sin(a)*42;}else{const s=sh==='march'?Math.min(260,Math.max(55,Math.hypot(x-px,y-py)-Math.hypot(ax-px,ay-py)+20)):sh==='split'?70:58;ox=P.x+Math.cos(a)*s;oy=P.y+Math.sin(a)*s;}if(!isOpen(ox,oy))return;FX.ring(ox,oy,30,EL[skEl(id)].rgb);}
    castFrom(id,{...k,dmg:k.dmg*f,again:true},c,x,y,ox,oy);});}
// something of this cast hit an enemy
function glyphHit(m){const c=GC;if(!c||c.trying)return;
  if(c.sh==='bounce'&&c.b<2){P.gB=P.gB||{};if(!(P.gB[c.id]>G.t)||c.b){c.b++;P.gB[c.id]=G.t+.2;const cc=passC(c.id),x=m.x,y=m.y,D=c.D*.6*glX(c.id,'shape')*(c.b>1?.6:1)*glBeat2(c.id),el=SKILLS[c.id].el;
    later(.03,()=>{const t=nearest(x,y,330,new Set([m]));if(!t||projs.length>260)return;FX.ring(x,y,24,EL[skEl(c.id)].rgb);withGC({...c,...cc,b:c.b,n:9},()=>shoot(x,y,Math.atan2(t.y-y,t.x-x),820,{life:.95,seek:1,pierce:2,hit:new Set([m]),dmg:D,el,wide:1}));});}}
  spot(c,m.x,m.y);}
const glBeat2=id=>Math.min(1.6,Math.max(1,.2/Math.max(.05,skCd(id))));
const GSPOT=[];
// everything that still had to hurt goes off at once
const dotLeft=m=>(m.psnT>0?m.psnD*m.psnT:0)+(m.ign>0?m.ignD*m.ign/2.2:0)+(m.bldT>0?(m.bldD||0)*m.bldT:0);
function detonate(c,x,y,f){const r=130*ST.areaX,l=[];query(x,y,r,m=>{if(!m.dead&&dotLeft(m)>0)l.push(m);});if(!l.length)return;l.sort((a,b)=>dotLeft(b)-dotLeft(a));
  l.slice(0,14).forEach((m,i)=>later(i*.03,()=>{if(m.dead||G.state!=='play')return;const D=dotLeft(m)*(1+.5*f),psn=m.psnT>0,mx=m.x,my=m.y;if(!(D>0))return;m.psnT=m.psnN=m.psnD=0;m.ign=m.ignD=0;m.bldT=0;
    if(psn&&FX.venomBurst)FX.venomBurst(mx,my,80*ST.areaX,i);else FX.blast(mx,my,70*ST.areaX,'fire');rawDmg(m,D,psn?'poison':'fire');query(mx,my,80*ST.areaX,q=>{if(q!==m&&!q.dead)rawDmg(q,D*.5,psn?'poison':'fire');});if(i<4)SND.pop();if(!i)rumble(.15);}));}
function spot(c,x,y){const own=c.sh&&c.sh!=='bounce'&&c.sh!=='giant'&&!glCopies(c.id)&&!farFlash(c.id);if(!c.fx&&!own||c.n>=3)return;if(c.s&&c.s.some(q=>Math.hypot(q[0]-x,q[1]-y)<100))return;
  if(!c.n){P.gT=P.gT||{};if(P.gT[c.id]>G.t){c.n=9;return;}P.gT[c.id]=G.t+.33;}
  c.n++;(c.s=c.s||[]).push([x,y]);const D=c.D*glBeat(c.id);
  if(own&&c.n===1)for(const [t,u,v,f] of shapeAt(c.sh,x,y,glX(c.id,'shape')))later(.05+t,()=>{blow(c.id,u,v,D*f);if(c.fx)glFx(c,u,v,D*f);});
  if(c.fx)later(.02,()=>glFx(c,x,y,D*(c.n>1?.7:1)));}
// ---- the effects
function glFx(c,x,y,D){if(P.life<=0)return;const f=glX(c.id,'fx'),A=ST.areaX,el=skEl(c.id),own=mX(SKILLS[c.id].el,el);D*=f;
  if(c.fx==='pull'){const r=205*A;FX.ring(x,y,r*.55,0x8f7fc0);for(let i=0;i<7;i++)later(i*.035,()=>query(x,y,r,(m,d)=>{if(m.type==='boss'||d<16)return;const k=(m.rar==='rare'?.12:.24);moveBy(m,(x-m.x)*k,(y-m.y)*k,m.r);m.vx*=.6;m.vy*=.6;m.awake=true;}));withGC(passC(c.id),()=>explode(x,y,r*.7,D*.2,SKILLS[c.id].el,0,{quiet:true}));SND.grip();}
  else if(c.fx==='blast'){FX.ring(x,y,60*A,EL[el].rgb);later(.38,()=>{withGC(passC(c.id),()=>explode(x,y,118*A,D*.45,SKILLS[c.id].el,220));SND.pop();});}
  else if(c.fx==='deton')detonate(c,x,y,f);
  else if(c.fx==='leech'){if(!c.fed){c.fed=1;healP(.02*f);spend(c.id,4*f);FX.ring(P.x,P.y,34,0x90ffa0);}}
  else if(c.fx==='weak'){query(x,y,115*A,m=>{m.weak=Math.max(m.weak||0,G.t+3*f);});FX.ring(x,y,115*A,0xd080ff);}}
// ---- the triggers from the talent tree: each one casts your right click skill for free. It never goes off more than about once a second, and a slow one far less
const TRIG={kill:['blood.t',.6],crit:['crit.t',.6],dodge:['guard.t',.9],hurt:['guard.t',.9],pulse:['aura.t',.8]};
function gTrig(ev,m){const t0=TRIG[ev];if(!P||!T1(t0[0])||G.mode!=='level'||G.state!=='play'||P.life<=0)return;const id=prog.skills.r;if(!id||SKILLS[id].aura||GLNONE.includes(id)||!canUse(id))return;P.gG=P.gG||{};if(P.gG[t0[0]]>G.t)return;
  const t=m&&!m.dead?m:m?nearest(m.x,m.y,300)||m:nearest(P.x,P.y,430);if(!t||t.type==='boss'&&!G.bossAwake)return;
  P.gG[t0[0]]=G.t+(ev==='pulse'?4:Math.max(.9,(skCd(id)+windOf(id)*1.5)*.6));const x=t.x,y=t.y;later(.04,()=>againAt(id,x,y,t0[1]));}
function againAt(id,x,y,f){if(P.life<=0||G.state!=='play')return;const D=SD(id)*f*(windOf(id)>0?.6:1),sh=glKind(id,'shape'),c={id,el:shardEl(id),sh,fx:glKind(id,'fx'),D,n:0,b:0,big:sh==='giant',ax:x,ay:y};
  FX.ring(P.x,P.y,38,0xffa090);
  if(!glCopies(id)){const q=D*glBeat(id);blow(id,x,y,q);spot(c,x,y);return;}
  const k={...SKILLS[id],dmg:D,again:true},m={...k,dmg:D*(sh==='giant'?1+.5*glX(id,'shape'):glMain(id,sh))},o=[pend.ax,pend.ay];
  let ox=P.x,oy=P.y;if(glShort(id)){const a=Math.atan2(y-P.y,x-P.x),d=Math.hypot(x-P.x,y-P.y);if(d>70){ox=x-Math.cos(a)*44;oy=y-Math.sin(a)*44;FX.ring(ox,oy,32,EL[skEl(id)].rgb);}}
  castFrom(id,m,c,x,y,ox,oy);pend.ax=x;pend.ay=y;try{shapeOut(id,k,c);}finally{[pend.ax,pend.ay]=o;}}
function glyphStep(dt){if((P.gP=(P.gP||0)-dt)<=0){P.gP=.3;gTrig('pulse');}}
// ---- as loot
const GLODDS={normal:.0011,magic:.006,rare:.045};
function glyphPick(){const all=Object.keys(GLYPHS).filter(g=>g!=='prism'),els=all.filter(g=>GLYPHS[g].k==='el'),miss=els.some(g=>prog.gly[g])?all.filter(g=>!prog.gly[g]):els,open=all.filter(g=>glLv(g)<GLMAX);if(!open.length)return null;if(!els.some(g=>prog.gly[g]))return['toxic','venom'].includes(prog.build)?'poison':pick(els);return miss.length&&Math.random()<.65?pick(miss):pick(open);}
function dropGlyph(x,y,g=glyphPick()){if(!g)return;const L={id:uid++,sx:x,sy:y,x,y,z:0,t:0,dur:.55,tier:'glyph',gly:g,name:g==='prism'?'Prism Gem':`${GLYPHS[g].n} Shard`,landed:false,done:false,amt:1};let tx=x,ty=y;for(let i=0;i<10;i++){const a=rnd(0,TAU),d=rnd(25,95);if(isOpen(x+Math.cos(a)*d,y+Math.sin(a)*d)){tx=x+Math.cos(a)*d;ty=y+Math.sin(a)*d;break;}}L.tx=tx;L.ty=ty;SND.drop('glyph',L.dur);loot.push(L);}
function rollGlyph(m){const none=!Object.keys(prog.gly).length;if(none&&m.champ&&G.level>1){later(1.2,()=>dropGlyph(m.x,m.y));return;}if(m.type==='boss'){if(none||Math.random()<.15)later(1.9,()=>dropGlyph(m.x,m.y));return;}if(m.rar==='rare'&&G.level>=60&&!prog.gly.prism&&Math.random()<.0008)later(.6,()=>dropGlyph(m.x,m.y,'prism'));if(Math.random()<(GLODDS[m.rar]||0)*(m.extra?.5:1)*LESS()*Math.sqrt(1+(ST.rar+G.mod.rar)/300))dropGlyph(m.x,m.y);}
function gotGlyph(g){if(g==='prism'){prog.gly.prism=1;G.glSel='prism';SND.rank();pushFeed('<span style="color:#f3e6c4">Prism Gem</span>');toast(hasTal(GEMAT)?'Prism Gem: put it in one skill on the Skill Shards page':'Prism Gem: take the Gem Socket on the edge of the talent tree, then put it in one skill',7000);return;}
  const a=glLv(g);prog.gly[g]=Math.min(GLNEED[GLMAX],(prog.gly[g]||0)+1);const b=glLv(g),n=prog.gly[g],c=GLK[GLYPHS[g].k].c;SND.rank();
  if(b>a){G.newGl=true;G.glSel=g;}pushFeed(`<span style="color:${c}">${GLYPHS[g].n} Shard${b>a?a?`, now level ${b}`:', new':`, ${GLNEED[b+1]-n} more for level ${b+1}`}</span>`);
  if(!a&&Object.keys(prog.gly).length<3)toast(`${GLYPHS[g].n} Shard: put it in your skills, as many as you like. Open ${kb('skills')}, then Skill Shards`,6000);save();}
