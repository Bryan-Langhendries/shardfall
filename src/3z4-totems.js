// ============================================================ the Totem shard: you place the skill, and a totem casts it for you
// one Wizard for each element. The other ways to play are the same Wizard with other skills or a shard, so they are no start of their own
for(const [id,n] of [['sky','Fire Mage'],['dance','Fire Mage'],['totem','Totem Mage']])Object.assign(BUILDS[id],{hid:1,n});
const startsOf=c=>buildsOf(c).filter(b=>!b.hid);
CLASSES.storm.skills=CLASSES.storm.skills.filter(k=>k!=='totem'&&k!=='colossus');
function putTotem(id){const [x,y]=aim(320);while(totems.length>=totemMax())totems.shift();totems.push({sk:id,x,y,t:10,t0:10,tick:.25,a:rnd(0,TAU)});SND.totem();FX.ring(x,y,50,EL[skEl(id)].rgb);}
// these land somewhere and stay there, so a totem can cast the skill itself
const TOTDO=['tempest','blizzard','gas','hground','dawn','host','wither'],byTot=o=>!!(o.gc&&o.gc.tot);
function stepTotem(t,dt){t.t-=dt;t.tick-=dt;if(t.tick>0||P.life<=0)return;const id=t.sk;if(!isTot(id)){t.t=0;return;}
  const S=new Set();let m=null;for(let i=0;i<16&&!m;i++){const q=nearest(t.x,t.y,430,S);if(!q)break;if(los(t.x,t.y,q.x,q.y)&&!(q.type==='boss'&&!G.bossAwake))m=q;else S.add(q);}if(!m){t.tick=.2;return;}
  // very quick skills come less often and hit harder, very slow ones come more often and hit softer
  const copy=glCopies(id)||TOTDO.includes(id),want=(SKILLS[id].cd*1.15+windOf(id)*1.3)/spX(id)/(ST.sp.carver?1.3:1)/(ST.sp.overtotem?1.4:1),gap=clamp(want,.4,copy?3.5:1.5);t.tick=gap;
  const D=SD(id)*.4*gX('totem')*(glSpread(id)==='giant'?1+.5*gX('giant'):copy&&glSpread(id)==='split'&&glCopies(id)?glMain(id,'split'):1)*(1+(ST.tot||0)/100)*(copy?clamp(gap/want,.25,3):windOf(id)>0?gap/want*2:clamp(gap/want,1,2.2)),c={id,el:shardEl(id),sh:glSpread(id),big:glSpread(id)==='giant',fx:glEff(id),D,n:0,b:0,tot:1,ax:m.x,ay:m.y},x=m.x,y=m.y;
  if(copy){let ox=t.x,oy=t.y;if(!glShort(id)&&Math.hypot(x-ox,y-oy)<55){const a=Math.atan2(y-P.y,x-P.x);ox=x-Math.cos(a)*60;oy=y-Math.sin(a)*60;} // an enemy on top of the totem would stand behind its shots
    if(glShort(id)){const a=Math.atan2(y-oy,x-ox),d=Math.hypot(x-ox,y-oy);if(d>70){ox=x-Math.cos(a)*44;oy=y-Math.sin(a)*44;FX.ring(ox,oy,32,EL[skEl(id)].rgb);}}castFrom(id,{...SKILLS[id],dmg:D,again:true},c,x,y,ox,oy);
    if(c.sh==='split'&&glCopies(id)&&projs.length<260){const a=Math.atan2(y-oy,x-ox),w=Math.max(105,Math.hypot(x-ox,y-oy)*.36);for(const s of [-1,1])castFrom(id,{...SKILLS[id],dmg:D*.4/.75*gX('split'),again:true},c,x-Math.sin(a)*w*s,y+Math.cos(a)*w*s,ox,oy);}}
  else{blow(id,x,y,D);spot(c,x,y);}
  if(ST.sp.king)withGC(passC(id),()=>explode(x,y,90*ST.areaX,D*.3,SKILLS[id].el,0,{quiet:true}));}
// heroes from before: the two totem skills become a skill with a Totem shard. Every hero past level 10 gets that shard and a Detonate shard to try them
function totFix(p){const old=['totem','colossus'],give=()=>{prog.gly.totem=Math.max(1,prog.gly.totem||0);};
  for(const s in prog.skills){const id=prog.skills[s];if(!old.includes(id))continue;const to=(id==='totem'?['arc','strike','ball','orb']:['strike','nova','arc','orb']).find(k=>!onBar(k));give();moveRanks([id],[to]);const rest=(prog.gl[id]||[]).filter(g=>GLYPHS[g].k!=='shape');prog.skills[s]=to;prog.gl[to]=['totem',...rest].slice(0,Math.max(1,glSlots()));prog.gl[id]=[];if(prog.borrow===id)prog.borrow=to;prog.movedTot=true;G.totNote=true;}
  if(!p.totg&&prog.level>=10){give();prog.gly.deton=Math.max(1,prog.gly.deton||0);G.totNote=true;}prog.totg=1;}
