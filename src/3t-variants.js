// ============================================================ curses, traps, servants, blood and marks, and what happens when a weapon does not fit
let traps=new Kept(),servs=new Kept();
const vMod=(id,t,i)=>up(id,t)===i,vStrong=id=>vMod(id,1,2)?1.35:1,hexed=m=>m.hexT>G.t,hexCol=()=>EL.void.rgb;
function curse(m,t){if(m.dead||m.dummy)return;if(!m.hexed){m.hexed=1;m.dmg*=.75;}m.hexT=G.t+t;if(vMod('hex',1,2))m.chill=Math.max(m.chill,t);}
const hexLen=()=>vMod('hex',0,2)?14:8;
function markPrey(m,t){m.preyT=G.t+t;FX.ring(m.x,m.y,70,0xff5040);}
// with Set Off on a button the traps wait for you
// a trap is thrown by hand: the arm swings, the trap leaves it after a third of the swing and flies to its place
const THROWD=.36,thrSpd=()=>clamp(spX('trap'),1,2.2);
const trapWait=()=>onBar('setoff'),trapMax=()=>(vMod('trap',0,1)?12:6)+(vMod('trap',1,3)?4:0),TRAPALL=48;
// a place for one more trap: the oldest goes, and the ones the Split shard threw with it. Those never take a place themselves
function trapRoom(){while(traps.reduce((n,q)=>n+!q.side,0)>=trapMax()){const o=traps.find(q=>!q.side);let n=2;traps.splice(traps.indexOf(o),1);dropTraps(q=>!(q.side&&q.tg===o.tg&&n-->0));}while(traps.length>=TRAPALL)traps.shift();}
function dropTraps(keep){for(let i=traps.length-1;i>=0;i--)if(!keep(traps[i]))traps.splice(i,1);}
function springTrap(q,f=1,wide=1){const r=128*wide*ST.areaX*(vMod('trap',0,2)?1.18:1),el=pEl(q.el),x=q.x,y=q.y,D=q.dmg*f;
  if(ST.vk==='trap')query(x,y,r,m=>{m.trT=G.t+4;});
  explode(x,y,r,D,q.el,150,{big:true});SND.boom(.45);rumble(.08);
  if(el==='poison'){if(gases.filter(g=>g.fen).length<(trapWait()?2:9))gases.push({x,y,r:r*.9,t:3.5,age:0,tick:.1,dmg:D*.22,fen:1});}
  else if(el==='fire'){if(fires.length<40)fires.push({x,y,r:r*.8,t:3*(ST.sp.scorch?2:1),tick:.2,dmg:17,big:true});}
  else if(el==='frost'){query(x,y,r,m=>{m.chill=3;stun(m,1.6);});FX.nova(x,y,r);}
  else if(el==='bolt'){const S=new Set();for(let i=0;i<4;i++){const m=nearest(x,y,330,S);if(!m)break;S.add(m);FX.bolt(x,y,20,m.x,m.y,16*m.scale);hit(m,D*.55,'bolt',0,0);}SND.zap();}
  else for(let i=0;i<6;i++)shoot(x,y,i/6*TAU+q.a,640,{life:.5,pierce:3,dmg:D*.35,el:q.el,wide:1});}
function addServ(t){const m={x:P.x,y:P.y,t,tick:rnd(.2,.9),id:uid++,age:0,face:P.face,walk:0};servs.push(m);FX.ring(P.x,P.y,50,EL[pEl(velOf('serve'))].rgb);return m;}
Object.assign(DO,{
  hex(k){const [x,y]=aim(600),r=215*ST.areaX*(vMod('hex',0,1)?1.18:1),t=hexLen();query(x,y,r,m=>{curse(m,t);m.awake=true;hit(m,k.dmg,k.el,0,0,{quietCrit:1});});FX.ring(x,y,r,hexCol());FX.ring(x,y,r*.6,EL[pEl(k.el)].rgb);SND.grip();rumble(.08);},
  trap(k){const three=vMod('trap',0,1),n=three?3:1,D=k.dmg*vStrong('trap')*(onPath('trapper')?1.4:1)*(trapWait()?.7:1)*(three?.5:1),[x,y]=aim(520),side=k.again&&GC?1:0,tg=GC?GC.tg||(GC.tg=uid++):uid++;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(0,.6),[tx,ty]=three?openNear(x+Math.cos(a)*78,y+Math.sin(a)*78,x,y):[x,y];if(!side)trapRoom();else while(traps.length>=TRAPALL)traps.shift();const wt=THROWD*.34/thrSpd(),ft=clamp(Math.hypot(tx-P.x,ty-P.y)/1150,.14,.4);traps.push({x:tx,y:ty,fx:P.x+Math.cos(P.face)*22,fy:P.y+Math.sin(P.face)*22,t:trapWait()?45:20,arm:wt+ft,ft,fly:1,snd:!i&&!side,side,tg,dmg:D,el:k.el,a:rnd(0,TAU),n:vMod('trap',1,1)?2:1});}if(!side){P.thT=G.t;SND.throwK();}},
  setoff(k){const l=traps.filter(q=>q.t>0&&q.arm<=.03);if(!l.length)return false;const f=(1+.08*(prog.ranks.setoff||0))*(vMod('setoff',0,2)?1.3:1),w=vMod('setoff',0,1)?1.12:1,step=Math.min(.05,1.2/l.length);let z=-1;l.forEach((q,i)=>{if(!q.side)z++;const f1=f*(1+.1*clamp(z,0,10));q.arm=9;after(i*step,()=>{if(G.state!=='play')return;withGC(q.gc||null,()=>{springTrap(q,f1,w);if(vMod('setoff',1,2))for(let j=0;j<6;j++)shoot(q.x,q.y,j/6*TAU+q.a,640,{life:.45,pierce:2,dmg:q.dmg*.25,el:q.el,wide:1});});if(vMod('setoff',1,1))spend('',3);if(--q.n>0)q.arm=.3;else q.t=0;});});if(l.length>2)rumble(Math.min(.6,.06*l.length));SND.boom(.7);},
  serve(k){const n=vMod('serve',0,1)?5:3,t=vMod('serve',0,2)?20:12;servs=servs.filter(s=>s.pet);for(let i=0;i<n;i++)addServ(t);SND.spirits();SND.grip();},
  bburst(k){if(ST.ci){if(P.es<=ST.maxEs*.1)return false;P.es-=ST.maxEs*.1;}else{const pay=ST.maxLife*.10;if(P.life<=pay+1)return false;P.life-=pay;}const r=205*ST.areaX*(vMod('bburst',0,1)?1.18:1),go=f=>{let n=0;query(P.x,P.y,r,()=>n++);explode(P.x,P.y,r,k.dmg*f*vStrong('bburst'),k.el,300,{big:true});FX.ring(P.x,P.y,r,0xc01818);healP(.013*Math.min(10,n)*(vMod('bburst',1,1)?2:1)*f);SND.heavy(.7);SND.slam(n);rumble(.2*f);};go(1);if(vMod('bburst',0,2))after(.28,()=>{if(P.life>0)go(.5);});},
  prey(k){const [x,y]=aim(620),l=pickMarks(x,y,vMod('prey',0,1)?2:1);if(!l.length)return false;const t=vMod('prey',0,2)?20:10;for(const m of l){markPrey(m,t);m.awake=true;if(m.pack)m.pack.awake=true;hit(m,k.dmg,k.el);}SND.shade(1);},
});
// everything that is more damage because of a variant
function varMore(m){let k=1;if(m.hexT>G.t)k*=vMod('hex',1,1)?1.4:1.25;if(m.trT>G.t)k*=1.25;if(m.preyT>G.t&&vMod('prey',1,1))k*=1.2;
  if(ST.vk==='prey'&&(m.rar==='rare'||m.type==='boss'))k*=1.2;if(ST.vk==='bburst')k*=1+.4*Math.min(1,(1-Math.min(1,ST.ci?P.es/ST.maxEs:P.life/ST.maxLife))/.7);return k;}
function varKill(m){auraKill(m);if(m.hexT>G.t&&ST.vk==='hex'){const S=new Set([m]);let n=0;for(let i=0;i<8&&n<2;i++){const t=nearest(m.x,m.y,230,S);if(!t)break;S.add(t);if(hexed(t))continue;n++;curse(t,hexLen());FX.spread(m.x,m.y,t.x,t.y);}}
  if(m.preyT>G.t&&vMod('prey',1,2))P.buffs.haste=Math.max(P.buffs.haste||0,5);}
function stepVar(dt){
  for(const q of traps){q.t-=dt;q.arm-=dt;if(q.fly&&q.arm<=0){q.fly=0;if(q.snd)SND.trapSet();FX.ring(q.x,q.y,34,EL[pEl(q.el)].rgb);}if(q.arm>0||q.t<=0)continue;if(trapWait())continue;const m=nearest(q.x,q.y,62);if(m){springTrap(q);if(--q.n>0)q.arm=.55;else q.t=0;}}
  traps=traps.filter(q=>q.t>0);
  if(ST.vk==='serve'&&!calmTown()){if(!servs.some(s=>s.pet))addServ(99).pet=1;}else if(servs.some(s=>s.pet))servs=servs.filter(s=>!s.pet);
  const N=servs.length;servs.forEach((g,i)=>{if(!g.pet)g.t-=dt;g.age+=dt;g.tick-=dt;if(g.out>0)g.out-=dt;const a=G.t*-.4+i/N*TAU,x=P.x+Math.cos(a)*88,y=P.y+Math.sin(a)*88,v=Math.min(1,dt*5),mv=Math.hypot(x-g.x,y-g.y);g.go=mv>14;g.walk+=mv*v/42;if(mv>5)g.face=Math.atan2(y-g.y,x-g.x);g.x=lerp(g.x,x,v);g.y=lerp(g.y,y,v);
    if(g.tick<=0&&!(g.out>0)){const m=nearest(g.x,g.y,330);if(!m){g.tick=.2;return;}g.tick=.85/ST.castX;g.out=.4;sendShade(g.x,g.y,m,{n:2,dmg:PD('serve')*vStrong('serve'),el:velOf('serve'),r:92});}
    if(g.t<=0&&vMod('serve',1,1)){explode(g.x,g.y,150*ST.areaX,PD('serve')*3,velOf('serve'),200,{big:true});SND.pop();}});
  servs=servs.filter(g=>g.t>0);}

// ---- weapons and skills
function noWeapon(id){if(gate2('weapon',1800))SND.deny();}
// what drops: half of the time the kind your build uses, otherwise any kind, so that you can mix
let kindForce=null;// every kind of weapon there is, your own first. The two kinds of staff count as one
const ALLK=['wand','wand1','sword','sabre','hammer','dagger','dual','shield','great','bow'],kindsOf=()=>{const o=typeOfB(BU());return[o,...ALLK.filter(t=>WNAME[t]!==WNAME[o])];};
const ANYWEP=.5; // how often a weapon on the ground is of any kind at all
function weaponDrop(il){if(kindForce)return poolOf(kindForce,il);if(!huntSlot&&Math.random()<ANYWEP)return poolOf(pick(kindsOf()),il);const W=WEAP[prog.look],own=typeOfB(BU());if(W.wand1&&!BU().k.some(k=>NEEDS[k])&&Math.random()<(oneHanded()?.6:.3))return poolOf('wand1',il);return poolOf(own,il);}
const poolOf=(t,il)=>t==='dagger'?[...CLASSES.rogue.weapons.slice(0,il<14?3:2),...BLADES2.filter(b=>il>=b[2]).map(b=>b[0])].slice(-4):t==='bow'?bowPool(il):t==='wand1'?WANDS.filter((_,i)=>il>=WANDLV[i]):WEAP[prog.look][t]||Object.values(WEAP).find(w=>w[t])[t];
// puts a weapon that fits in your hands: the best one you own, or one you get for free. Says what happened, or nothing when there was nothing to do
function fitWeapon(gift){const b=BU(),t=typeOfB(b),w=inv.equip.weapon;if(!b.k.some(k=>NEEDS[k]))return '';if(w&&(kindOf(w)===t||kindOf(w)==='any'))return '';
  const own=inv.bag.filter(i=>i.slot==='weapon'&&canWear(i)&&(kindOf(i)===t||kindOf(i)==='any'));let best=null,v=-1;for(const i of own){const r=rate(calcStats(tryOn(i,'weapon'))).all;if(r>v){v=r;best=i;}}
  const key='gift_'+t;let free=false;if(!best||gift&&!prog.seen[key]&&RK[best.rarity]<2){best=null;const lv=Math.max(1,prog.level),rar=prog.seen[key]?'magic':'rare';for(let n=0;n<(rar==='rare'?10:1);n++){const it={id:uid++,ilvl:lv,slot:'weapon',base:pick(poolOf(t,lv)),rarity:lv<4?'magic':rar,affixes:[]};rerollItem(it);addImplicit(it);const r=rate(calcStats(tryOn(it,'weapon'))).all;if(!best||r>v){best=it;v=r;}}prog.seen[key]=1;free=true;}
  inv.bag=inv.bag.filter(i=>i!==best);if(w)inv.bag.push(w);inv.equip.weapon=best;refresh();if(!inv.equip.off&&!twoH(best)){let o=null,q=rate(ST).all;for(const i of inv.bag)if(canWear(i)&&spotsOf(i).includes('off')){const r=rate(calcStats(tryOn(i,'off'))).all;if(r>q){q=r;o=i;}}if(o)wearAt(o,'off');else leftBlade('common');}return free?`You get ${WANT1[t]} for it: ${best.name}`:`You hold ${best.name} now`;}
// heroes from before weapons had kinds: a plain weapon simply becomes the right kind with everything on it, a legendary goes to the bag and a new one takes its place
function oldWeapon(){const b=BU(),t=typeOfB(b),w=inv.equip.weapon;prog.seen.kinds=1;if(!w)return fitWeapon(true);if(!b.k.some(k=>NEEDS[k])||kindOf(w)===t||kindOf(w)==='any')return '';
  if(RK[w.rarity]<3&&WEAP[prog.look][kindOf(w)]){const from=WEAP[prog.look][kindOf(w)],to=WEAP[prog.look][t],i=Math.max(0,from.indexOf(w.base)),nb=to[Math.min(i,to.length-1)];w.name=w.name.replace(w.base,nb);w.base=nb;refresh();return `Your weapon is ${WANT1[t]} now, with the same stats`;}
  return fitWeapon(true);}
