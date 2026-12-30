// ============================================================ skill shards at work
// runs something as part of one cast: whatever it puts into the world remembers which cast it came from
function withGC(c,fn){const o=GC;GC=c;try{return fn();}finally{GC=o;}}
const later=(s,fn)=>timers.push({t:s,fn:GC&&GC.trig?()=>withGC(TRIGC,fn):fn}); // outside of any cast, so an effect never sets off itself
// one run of a skill, aimed somewhere and, for the short ones, standing somewhere else
function castFrom(id,k,c,ax,ay,ox=P.x,oy=P.y){const o=[pend.ax,pend.ay,P.face,P.x,P.y],A=ST.areaX;pend.ax=ax;pend.ay=ay;if(isOpen(ox,oy)){P.x=ox;P.y=oy;}if(Math.hypot(ax-P.x,ay-P.y)>1)P.face=Math.atan2(ay-P.y,ax-P.x);if(c&&c.big)ST.areaX=A*1.35;
  try{return withGC(c,()=>DO[id](k));}finally{ST.areaX=A;[pend.ax,pend.ay]=o;if(id!=='flash'||farFlash(id))[P.face,P.x,P.y]=o.slice(2);}} // Flash Strike is the one skill that puts you somewhere else at once
// Flash Strike with a Split Shard: you stay where you are, and your shadows flash to three enemies at once
const farFlash=id=>id==='flash'&&glSpread(id)==='split';
function shadowFlash(k,c){const f=.4*gX('split'),r=72*ST.areaX*(up('flash',0)===1?1.2:1)*(ST.sp.widecut?1.3:1),first=P.flSeen[P.flSeen.length-1],S=new Set([first]);
  for(let i=0;i<2;i++)later(.05+.05*i,()=>{if(P.life<=0||G.state!=='play')return;let m=nearest(P.x,P.y,ST.sp.stepless?560:400,S);if(!m||!los(P.x,P.y,m.x,m.y))m=first;if(!m||m.dead)return;S.add(m);const o=[P.face,P.x,P.y];try{withGC({...c,n:9,b:9},()=>flashTo(m,k.dmg*f,r,true));}finally{[P.face,P.x,P.y]=o;}});}
const glShort=id=>SKILLS[id].tags.includes('mel')||GLHERE.includes(id),glCopies=id=>!GLSELF.includes(id);
const glBeat=id=>Math.min(2.5,Math.max(1,.35/Math.max(.05,skCd(id)))); // the effect of a very quick skill comes less often, and hits as much harder
function blow(id,x,y,D){if(windOf(id)>0||SKILLS[id].wind)D*=.5;if(!isOpen(x,y))return;const el=skEl(id);withGC(passC(id),()=>explode(x,y,92*ST.areaX,D,SKILLS[id].el,90,{quiet:true}));FX.ring(x,y,92*ST.areaX,EL[el].rgb);FX.blast(x,y,46*ST.areaX,el);}
// the cast you make yourself
function gCast(id,k){k=boltLoad(k);{const a=alloyX(id);if(a>1)k={...k,dmg:k.dmg*a};}if(ST.coc)k={...k,dmg:k.dmg*.8};if(T1('mind.t')&&id===prog.skills.r&&(P.g4=(P.g4||0)+1)>=4){P.g4=0;k={...k,dmg:k.dmg*2.3};FX.ring(P.x,P.y,54,0x9fd8ff);}
  const l=glOf(id);if(!l||!l.length)return gemEl(id)?redo(id,k):DO[id](k);if(isTot(id))return putTotem(id);
  if(isTri(id))P.triN=(P.triN||0)+1;const cast=glKind(id,'shape'),sh=glSpread(id);
  if(cast==='heavy'){k={...k,dmg:k.dmg*(1+1.2*gX('heavy'))};if(skCd(id)>.45)rumble(.16);}
  else if(cast==='twice'){k={...k,dmg:k.dmg*.65*gX('twice')};const x=pend.ax,y=pend.ay,go=()=>{if(P.life>0&&G.state==='play'&&canUse(id))selfCast(id,x,y,k.dmg);},t=GLMOVES.includes(id)?.3:Math.min(.2,skCd(id)*.5);later(t,go);}
  const c={id,el:shardEl(id),sh,fx:glEff(id),D:k.dmg,n:0,b:0,big:sh==='giant',ax:pend.ax,ay:pend.ay};
  const main={...k,dmg:k.dmg*(sh==='giant'?1+.5*gX(sh):(glCopies(id)||farFlash(id))&&glMain(id,sh)||1)};
  const r=castFrom(id,main,c,pend.ax,pend.ay);if(r===false)return false;shapeOut(id,k,c);if(farFlash(id))shadowFlash(k,c);
  if(c.fx||sh&&!glCopies(id)&&!farFlash(id))later(.55,()=>{if(c.n||P.life<=0||G.state!=='play')return;const m=nearest(c.ax,c.ay,170)||nearest(P.x,P.y,170);if(m)spot(c,m.x,m.y);});return r;}
// where the copies of a shape go: [delay, x, y, strength]
function shapeAt(sh,x,y,f,id){const a=Math.atan2(y-P.y,x-P.x),trp=id==='trap',d0=Math.hypot(x-P.x,y-P.y),d=Math.max(60,trp?Math.min(500,d0):d0),o=[];if(trp){x=P.x+Math.cos(a)*d;y=P.y+Math.sin(a)*d;}
  if(sh==='split'){const w=trp?115:Math.max(105,d*.36);for(const s of [-1,1])o.push([.05,x-Math.sin(a)*w*s,y+Math.cos(a)*w*s,.4*f]);}
  return o;}
function shapeOut(id,k,c){if(!c.sh||!glCopies(id)||projs.length>260)return;const px=P.x,py=P.y,ax=pend.ax,ay=pend.ay,sh=c.sh;
  for(const [t,x,y,f] of shapeAt(sh,ax,ay,gX(sh),id))later(t,()=>{if(P.life<=0||G.state!=='play')return;let ox=P.x,oy=P.y;
    if(glShort(id)){const a=Math.atan2(y-py,x-px);ox=P.x+Math.cos(a)*70;oy=P.y+Math.sin(a)*70;if(!isOpen(ox,oy))return;FX.ring(ox,oy,30,EL[skEl(id)].rgb);}
    castFrom(id,{...k,dmg:k.dmg*f,again:true},c,x,y,ox,oy);});}
// the Leech shard: a little for every hit, for the first LEECHN hits of one use. Copies of the skill share that count
const LEECHN=10;
function glLeech(c){const q=c.lk||(c.lk={n:0});if(q.n++>=LEECHN)return;const f=gX('leech');healP(.004*f);spend(c.id,ST.maxMana*.008*f);if(q.n===1)FX.ring(P.x,P.y,34,0x90ffa0);}
// something of this cast hit an enemy
function glyphHit(m){const c=GC;if(!c||c.trying)return;if(c.fx==='leech')glLeech(c);
  if(c.sh==='bounce'&&!c.b){P.gB=P.gB||{};if(!(P.gB[c.id]>G.t)){c.b=1;P.gB[c.id]=G.t+.2;const cc=passC(c.id),x=m.x,y=m.y,D=c.D*.6*gX('bounce')*glBeat2(c.id),el=SKILLS[c.id].el;
    later(.03,()=>{const t=nearest(x,y,330,new Set([m]));if(!t||projs.length>260)return;FX.ring(x,y,24,EL[skEl(c.id)].rgb);withGC({...c,...cc,b:9,n:9},()=>shoot(x,y,Math.atan2(t.y-y,t.x-x),820,{life:.95,seek:1,pierce:2,hit:new Set([m]),dmg:D,el,wide:1}));});}}
  spot(c,m.x,m.y);}
const glBeat2=id=>Math.min(1.6,Math.max(1,.2/Math.max(.05,skCd(id))));
const GSPOT=[];
// everything that still had to hurt goes off at once
const dotLeft=m=>(m.psnT>0?m.psnD*m.psnT:0)+(m.ign>0?m.ignD*m.ign/BURNT:0)+(m.bldT>0?(m.bldD||0)*m.bldT:0);
function detonate(c,x,y,f){const r=130*ST.areaX,l=[];query(x,y,r,m=>{if(!m.dead&&dotLeft(m)>0)l.push(m);});if(!l.length)return;l.sort((a,b)=>dotLeft(b)-dotLeft(a));
  l.slice(0,14).forEach((m,i)=>later(i*.03,()=>{if(m.dead||G.state!=='play')return;const D=dotLeft(m)*(1+.5*f),psn=m.psnT>0,mx=m.x,my=m.y;if(!(D>0))return;m.psnT=m.psnN=m.psnD=0;m.ign=m.ignD=0;m.bldT=0;
    if(psn&&FX.venomBurst)FX.venomBurst(mx,my,80*ST.areaX,i);else FX.blast(mx,my,70*ST.areaX,'fire');rawDmg(m,D,psn?'poison':'fire');query(mx,my,80*ST.areaX,q=>{if(q!==m&&!q.dead)rawDmg(q,D*.5,psn?'poison':'fire');});if(i<4)SND.pop();if(!i)rumble(.15);}));}
function spot(c,x,y){const own=c.sh&&c.sh!=='bounce'&&c.sh!=='giant'&&!glCopies(c.id)&&!farFlash(c.id);if(!c.fx&&!own||c.n>=3)return;if(c.s&&c.s.some(q=>Math.hypot(q[0]-x,q[1]-y)<100))return;
  if(!c.n){P.gT=P.gT||{};if(P.gT[c.id]>G.t){c.n=9;return;}P.gT[c.id]=G.t+.33;}
  c.n++;(c.s=c.s||[]).push([x,y]);const D=c.D*glBeat(c.id);
  if(own&&c.n===1)for(const [t,u,v,f] of shapeAt(c.sh,x,y,gX(c.sh)))later(.05+t,()=>{blow(c.id,u,v,D*f);if(c.fx)glFx(c,u,v,D*f);});
  if(c.fx)later(.02,()=>glFx(c,x,y,D*(c.n>1?.7:1)));}
// ---- the effects
function glFx(c,x,y,D){if(P.life<=0)return;const f=gX(c.fx),A=ST.areaX,el=skEl(c.id),own=mX(SKILLS[c.id].el,el);D*=f;
  if(c.fx==='pull'){const r=205*A;FX.ring(x,y,r*.55,0x8f7fc0);for(let i=0;i<7;i++)later(i*.035,()=>query(x,y,r,(m,d)=>{if(m.type==='boss'||d<16)return;const k=(m.rar==='rare'?.12:.24);moveBy(m,(x-m.x)*k,(y-m.y)*k,m.r);m.vx*=.6;m.vy*=.6;m.awake=true;}));withGC(passC(c.id),()=>explode(x,y,r*.7,D*.2,SKILLS[c.id].el,0,{quiet:true}));SND.grip();}
  else if(c.fx==='blast'){FX.ring(x,y,60*A,EL[el].rgb);later(.38,()=>{withGC(passC(c.id),()=>explode(x,y,118*A,D*.45,SKILLS[c.id].el,220));SND.pop();});}
  else if(c.fx==='deton')detonate(c,x,y,f);
  else if(c.fx==='weak'){query(x,y,115*A,m=>{m.weak=Math.max(m.weak||0,G.t+3*f);});FX.ring(x,y,115*A,0xd080ff);}}
// ---- skills that are cast for you. On Crit, On Kill and When Hit wait for something to happen, Echo goes off as soon as the skill is ready
const selfFree=()=>ST.coc?1.6:1; // Chain Reaction in the talent tree
// a trigger never goes off more than about once a second, and a slow skill far less. A skill that deals no damage shares its wait with your own button
function gTrig(ev,m){if(!P||ev==='tcrit'&&GC&&GC.trig||G.state!=='play'||P.life<=0||!canFight())return;for(const s in prog.skills){const id=prog.skills[s];if(!id||glKind(id,'shape')!==ev)continue;P.gG=P.gG||{};if(P.gG[id]>G.t||SKILLS[id].aura||!canUse(id))return;
  const own=!(SKILLS[id].dmg>0),t=m&&!m.dead?m:m?nearest(m.x,m.y,300):nearest(P.x,P.y,430);if(own&&P.cd[s]>0||!t||t.type==='boss'&&!G.bossAwake)return;if(!payCast(id,.5))return;
  P.gG[id]=G.t+Math.max(.9,(skCd(id)+windOf(id)*1.5)*.6);if(own){P.cd[s]=skCd(id);P.cdMax=P.cdMax||{};P.cdMax[s]=P.cd[s];}const x=t.x,y=t.y,go=()=>againAt(id,x,y,TRIGS[ev]*gX(ev)*selfFree());later(.04,ev==='tcrit'?()=>withGC(TRIGC,go):go);return;}}
// the mana, or the Life with Blood Price. False when there is not enough
function payCast(id,f){if(ST.coc||P.buffs.flow>0)return true;const c=skCost(id)*f;if(ST.sp.blood){if(P.life<=c*.8+1||P.life<ST.maxLife*.2)return false;P.life-=c*.8;return true;}if(P.mana<c)return false;P.mana-=c;return true;}
function echoStep(){if(!canFight()||G.state!=='play'||P.life<=0||P.dashT>0||ST.auto)return;for(const s in prog.skills){const id=prog.skills[s];if(!id||glKind(id,'shape')!=='techo')continue;if(P.cd[s]>0||SKILLS[id].aura||!canUse(id)||pend[s])return;
  const S=new Set();let t=null;for(let i=0;i<6;i++){const q=nearest(P.x,P.y,nearSkill(id)?125:430,S);if(!q)break;if(!(q.type==='boss'&&!G.bossAwake)&&los(P.x,P.y,q.x,q.y)){t=q;break;}S.add(q);}if(!t||!payCast(id,1))return;
  P.cd[s]=skCd(id);P.cdMax=P.cdMax||{};P.cdMax[s]=P.cd[s];againAt(id,t.x,t.y,.7*gX('techo')*selfFree());return;}}
// one more cast of a skill, by itself: from where you stand, or next to the enemy for a skill that needs to be close
function againAt(id,x,y,f){if(P.life<=0||G.state!=='play')return;FX.ring(P.x,P.y,38,0xffa090);selfCast(id,x,y,SD(id)*f*(windOf(id)>0?.6:1),glBeat(id));}
function selfCast(id,x,y,D,beat=1){const sh=glSpread(id),c={id,el:shardEl(id),sh,fx:glEff(id),D,n:0,b:0,big:sh==='giant',ax:x,ay:y,...(GC&&GC.trig?{trig:1}:{})};
  if(GLMOVES.includes(id)){const q=D*beat;blow(id,x,y,q);spot(c,x,y);return;}
  const k={...SKILLS[id],dmg:D,again:true},m={...k,dmg:D*(sh==='giant'?1+.5*gX(sh):glCopies(id)&&glMain(id,sh)||1)},o=[pend.ax,pend.ay];
  let ox=P.x,oy=P.y;if(glShort(id)&&glCopies(id)){const a=Math.atan2(y-P.y,x-P.x),d=Math.hypot(x-P.x,y-P.y);if(d>70){ox=x-Math.cos(a)*44;oy=y-Math.sin(a)*44;FX.ring(ox,oy,32,EL[skEl(id)].rgb);}}
  castFrom(id,m,c,x,y,ox,oy);pend.ax=x;pend.ay=y;try{shapeOut(id,k,c);}finally{[pend.ax,pend.ay]=o;}}
function glyphStep(dt){if((P.gP=(P.gP||0)-dt)<=0){P.gP=.1;echoStep();}}
// ---- as loot
const GLODDS={normal:.0011,magic:.006,rare:.045};
function glyphPick(){const all=Object.keys(GLYPHS).filter(g=>g!=='prism'),els=all.filter(g=>GLYPHS[g].k==='el'),miss=els.some(g=>prog.gly[g])?all.filter(g=>!prog.gly[g]):els,open=all.filter(g=>glLv(g)<GLMAX);if(!open.length)return null;if(!els.some(g=>prog.gly[g]))return['toxic','venom'].includes(prog.build)?'poison':pick(els);return miss.length&&Math.random()<.65?pick(miss):pick(open);}
function dropGlyph(x,y,g=glyphPick()){if(!g)return;const L={id:uid++,sx:x,sy:y,x,y,z:0,t:0,dur:.55,tier:'glyph',gly:g,name:g==='prism'?'Prism Gem':`${GLYPHS[g].n} Shard`,landed:false,done:false,amt:1};let tx=x,ty=y;for(let i=0;i<10;i++){const a=rnd(0,TAU),d=rnd(25,95);if(isOpen(x+Math.cos(a)*d,y+Math.sin(a)*d)){tx=x+Math.cos(a)*d;ty=y+Math.sin(a)*d;break;}}L.tx=tx;L.ty=ty;SND.drop('glyph',L.dur);loot.push(L);}
function rollGlyph(m){const none=!Object.keys(prog.gly).length;if(none&&m.champ&&G.level>1){later(1.2,()=>dropGlyph(m.x,m.y));return;}if(gemLuck(m))later(2,()=>dropGem(m.x,m.y));if(m.type==='boss'){if(none||Math.random()<.15)later(1.9,()=>dropGlyph(m.x,m.y));return;}if(Math.random()<(GLODDS[m.rar]||0)*(m.extra?.5:1)*LESS()*Math.sqrt(1+(ST.rar+G.mod.rar)/300))dropGlyph(m.x,m.y);}
function gotGlyph(g){const a=glLv(g);prog.gly[g]=Math.min(GLNEED[GLMAX],(prog.gly[g]||0)+1);const b=glLv(g),n=prog.gly[g],c=GLK[GLYPHS[g].k].c;SND.rank();
  if(b>a){G.newGl=true;G.glSel=g;}pushFeed(`<span style="color:${c}">${GLYPHS[g].n} Shard${b>a?a?`, now level ${b}`:', new':`, ${GLNEED[b+1]-n} more for level ${b+1}`}</span>`);
  if(!a&&Object.keys(prog.gly).length<3)toast(`${GLYPHS[g].n} Shard: put it in your skills, as many as you like. Open ${kb('skills')}, then Skill Shards`,6000);save();}
