// ============================================================ great bosses: keys, what they drop, and what their items do
const keyN=k=>prog.keys&&prog.keys[k]||0,sealN=k=>prog.seals&&prog.seals[k]||0;
// they wake once the acts are done. Keys and T1 stats start at the same map level, and that is also how strong the great bosses are
const BOSSLV=TIERLV[1],SKYLV=BOSSLV+10,apLevel=k=>APEX[k].last?SKYLV:BOSSLV,apAwake=()=>G.riftMax>0,apReady=k=>apAwake()&&(APEX[k].last?GREAT.every(q=>sealN(q)>0):keyN(k)>=KEYNEED);
// from that map level on a guardian sometimes carries a piece of a key. Most of them come from the captain's bounties. Three pieces open the way
function keyDrop(b){if(G.level<BOSSLV||G.info.apex||Math.random()>.4)return;const l=[...GREAT].sort(()=>Math.random()-.5).sort((a,b)=>Math.min(KEYNEED,keyN(a))-Math.min(KEYNEED,keyN(b)));const k=Math.random()<.6?l[0]:pick(l);prog.keys=prog.keys||{};prog.keys[k]=keyN(k)+1;
  after(1.6,()=>{pushFeed(`<span style="color:${APEX[k].c}">Key piece for ${APEX[k].n}</span>`);SND.coin(1);});}
// a rare with a stat that only this boss can give. If that side of the item is full, one stat makes room
function putBx(it,k){const id=pick(BX[k]),s=sideOf(id);if(sideRoom(it,s)<=0){const l=it.affixes.filter(a=>real(a)&&sideOf(a.id)===s);it.affixes.splice(it.affixes.indexOf(pick(l)),1);}const [lo,hi]=BXR[id];it.affixes.push({id,v:ri(lo,hi),lo,hi,bx:k});return it;}
function dropBx(b,k){dropBx.k=k;try{drop(b.x,b.y,'rare');}finally{dropBx.k=null;}}
function startApex(k){const A=APEX[k];if(!A||!apAwake())return;if(!apReady(k)){toast(A.last?'He only comes when you hold a Seal of each great boss':`${A.n} opens with ${KEYNEED} key pieces. Guardians drop them from map level ${mapNo(BOSSLV)}`,3500);SND.deny();return;}
  if(A.last)for(const q of GREAT)prog.seals[q]--;else{prog.keys=prog.keys||{};prog.keys[k]=keyN(k)-KEYNEED;}G.modIds=[];computeMod();forgetLevel();closeAll(true);G.portalLatch=false;genRift(apLevel(k),k);SND.portal();}
const dropThe=(b,r)=>{relicForce=r;drop(b.x,b.y,'relic');relicForce=null;},dropShardOf=(b,k)=>{shardForce=k;drop(b.x,b.y,'shard');shardForce=null;const L=loot[loot.length-1];L.amt=1;L.name=SHARDS[k].n;};
function apexDeath(b){if(b.def.apex==='snuffer'){lairWon(b);return;}const k=b.def.apex,A=APEX[k],odds=apOdds(k),I=apItems(k),first=!prog.apex[k],{r}=lootMult();
  G.boss=null;G.slowT=1.8;G.slowTo=.15;G.trauma=1;G.flash=.9;G.flashC=H3(b.def.glow);SND.bossDie();shots=[];teles=[];for(const m of mobs)if(!m.dead&&m.extra)after(rnd(.05,.5),()=>rawDmg(m,1e12,'void'));
  hoard(b,12,[['rare',40],['glimmer',30],['prism',14],['magic',10]]);after(.9,()=>{for(let i=0;i<4;i++)after(.12*i,()=>dropShard(b.x,b.y));});
  // the first time it always gives one of its two common items, so that nobody goes home with nothing
  const luck=Math.min(1.6,Math.sqrt(r));let any=false;after(2.1,()=>{I.forEach((q,i)=>{if(Math.random()*100<odds[i]*(i===2?luck:1)||first&&i===1&&!any){any=true;after(.35*i,()=>dropThe(b,q));}});for(let i=0;i<(A.last?2:Math.random()<.6?1:0);i++)after(.5+.3*i,()=>dropBx(b,A.last&&i?pick(GREAT):k));
    if(A.last){after(1.2,()=>dropShardOf(b,coreId(pick(GREAT))));if(Math.random()<.5)after(1.4,()=>dropShardOf(b,coreId(pick(GREAT))));if(Math.random()<.15)after(1.9,()=>drop(b.x,b.y,'star'));}else if(Math.random()*100<COREODDS)after(1.2,()=>dropShardOf(b,coreId(k)));if(Math.random()<(A.last?.05:.01))after(1.6,()=>dropShardOf(b,'twin'));if(Math.random()<(A.last?.08:.02))after(1.8,()=>dropShardOf(b,'eternal'));if(!prog.gly.prism&&Math.random()<(A.last?.2:.06))after(2,()=>dropGlyph(b.x,b.y,'prism'));});
  prog.apex[k]=(prog.apex[k]||0)+1;if(!A.last){prog.seals=prog.seals||{};prog.seals[k]=Math.min(99,sealN(k)+1);after(first?6.5:3,()=>{pushFeed(`<span style="color:${A.c}">Seal of ${shortBoss(k)}</span>`);if(GREAT.every(q=>sealN(q)>0))toast('You hold all five Seals. Something looks down at you from the broken sky',7000);});}if(first)after(3.2,()=>{UI.banner('A talent point','for the first victory over '+APEX[k].n,APEX[k].c,3);G.newPow=true;SND.rank();});
  areaDone(b,1.1);save();}
// ---- what their items and Cores do
const mkOn=k=>ST.sp['mk_'+k];
function apexMore(m){const s=ST.sp;let k=1;if(s.lvopen&&m.hp>=m.maxhp)k*=1.5;if(s.lvrage&&P.life<ST.maxLife*.5)k*=1.3;const big=m.rar==='rare'||m.type==='boss';if(mkOn('nameless')&&big)k*=1.25;if(mkOn('rime')&&(m.chill>0||m.frz>0))k*=1.2;if(s.axcrown&&big)k*=1.15;if(s.axpierce)k*=1.3;if(ST.bxrule&&big)k*=1+ST.bxrule/100;if(ST.bxburn&&m.ign>0)k*=1+ST.bxburn/100;if(ST.bxcold&&(m.chill>0||m.frz>0))k*=1+ST.bxcold/100;if(s.axthrone)k*=1+Math.max(.07*Math.min(10,P.axN||0),(G.boss&&G.bossAwake)?.45:0);if(s.axstill)k*=1+Math.min(.9,(P.es||0)/2500);return k*lampMore(m);}
function apexHit(m,d,crit,el){const s=ST.sp;if(apexHit.on||m.dead)return;lampHit(m,d);
  if((s.axven||mkOn('brood'))&&el!=='poison')envenom(m,d*.6);else if(ST.bxven&&el!=='poison')envenom(m,d*ST.bxven/100);
  if(s.axfist&&(P.axF=(P.axF||0)+1)>=8){P.axF=0;const x=m.x,y=m.y;after(.02,()=>{apexHit.on=true;query(x,y,105*ST.areaX,q=>rawDmg(q,d*3*(q.type==='boss'?.6:1),pEl('fire')));apexHit.on=false;FX.blast(x,y,105*ST.areaX,pEl('fire'),true);SND.pop();});}
  if(s.axvoice&&crit&&!(P.axV>G.t)){P.axV=G.t+.2;FX.bolt(m.x+20,m.y-20,260,m.x,m.y,16);rawDmg(m,d*.5,'bolt');SND.zap();}}
function apexKill(m){const s=ST.sp;const f=(s.axboom?.15:0)+(mkOn('cinder')?.1:0)+(ST.bxboom||0)/100;if(ST.bxheal)healP(ST.bxheal/100);if(f&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*f,r:95*ST.areaX,t:rnd(.05,.14)});
  if(mkOn('brood'))healP(.02);if(s.txcoat&&m.psnT>0){healP(.02);spend('',2);}
  if(s.axbrood&&projs.length<140){const S=new Set([m]);for(let i=0;i<2;i++){const t=nearest(m.x,m.y,360,S);if(!t)break;S.add(t);shoot(m.x,m.y,Math.atan2(t.y-m.y,t.x-m.x),720,{life:.7,seek:1,knife:1,dmg:main()*1.1,el:'poison'});}}}
const TWICENO=['leap','fjump','srush','flash','frenzy','eleap','rush'];
function apexCast(id,k){const c=(ST.sp.axtwice?.2:0)+(mkOn('tempest')?.15:0)+(ST.sp.axfirst?.3:0)+(ST.bxtwice||0)/100;if(!c||apexCast.on||SKILLS[id].aura||TWICENO.includes(id)||Math.random()>c)return;after(.13,()=>{if(P.life<=0||G.state!=='play')return;apexCast.on=true;try{redo(id,k);}finally{apexCast.on=false;}FX.ring(P.x,P.y,44,0x9fd8ff);});}
function apexStep(dt){const s=ST.sp;if(G.mode!=='level')return;lampStep(dt);
  if((P.axT=(P.axT||0)-dt)<=0){P.axT=.4;if(s.axthrone){P.axN=0;query(P.x,P.y,300,()=>P.axN++);}if(mkOn('rime'))query(P.x,P.y,230,m=>{m.chill=Math.max(m.chill,.7);});if(s.axweb)query(P.x,P.y,105,m=>{if(m.type!=='boss'&&!(m.webT>G.t)){m.webT=G.t+4;stun(m,1);FX.ring(m.x,m.y,30,0xd8f0b0);}});}
  if(s.axcrown&&(P.axC=(P.axC||0)-dt)<=0){P.axC=2.2;let n=0;query(P.x,P.y,215,m=>{m.chill=2;if(m.type!=='boss'&&m.rar!=='rare'){m.frz=Math.max(m.frz,1.1);n++;}});if(n)FX.ring(P.x,P.y,215,0x9fe8ff);}
  if(s.axrobe&&!ST.ci&&P.life<ST.maxLife*.35&&!(P.axR>G.t)){P.axR=G.t+25;P.ifr=Math.max(P.ifr,3);FX.ring(P.x,P.y,120,0xc890ff);UI.banner('Empty Hall','Nothing can hurt you for 3 seconds','#c890ff',1.6);SND.shrine();}}
// ============================================================ the Toxic Archer's two arrows
const doses=m=>ST.set4==='toxic'?1+.08*(ST.sp.axven?14:7):1+.08*(m.psnT>0?m.psnN||0:0),txPsn=()=>1.25*(ST.sp.txglove?1.5:1);
Object.assign(DO,{
  viper(k){const two=up('viper',0)===1,n=(two?2:1)+extra('viper'),f=two?.65:1,bite=up('viper',0)===2?1.6:1,game=up('viper',1)===2,cast={n:0,m:3};
    const go=(a,D,o={})=>shoot(P.x,P.y,a,1250,{arrow:1,big2:1,life:.62,cast,pierce:ST.sp.steady?1:0,seek:up('viper',1)===1,dmg:0,el:'poison',on:m=>{if(m.dead)return;openUp(m);hit(m,D*doses(m)*(game&&(m.rar==='rare'||m.type==='boss')?1.4:1),'poison',0,0,{psn:txPsn()*bite});},...o});
    for(let i=0;i<n;i++)go(P.face+fan(i,n,Math.min(.5,.07*n)),k.dmg*f*(i>(two?1:0)?.5:1));if(ST.sp.txbow){const m=nearest(P.x,P.y,470,new Set([nearest(pend.ax,pend.ay,90)].filter(Boolean)));if(m)go(Math.atan2(m.y-P.y,m.x-P.x),k.dmg*.7,{seek:1});}SND.bow();},
  pods(k){const [x,y]=aim(580),n=podN(),r=76*ST.areaX*(up('pods',0)===2?1.18:1),D=k.dmg*(up('pods',1)===2?1.35:1),stick=up('pods',1)===1,R=(70+n*7)*Math.sqrt(ST.areaX);FX.ring(x,y,R,EL[pEl('poison')].rgb);
    for(let i=0;i<n;i++)after(.12+i*.035,()=>{const a=i*2.4,d=i?Math.sqrt(i/n)*R:0,tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d;if(!isOpen(tx,ty))return;FX.arrowFall(tx,ty);if(i%2===0)SND.arrowHit();if(stick)query(tx,ty,r,m=>stun(m,.6));
      explode(tx,ty,r*.7,D*.35,'poison',0,{quiet:true,psn:txPsn()});if(gases.filter(g=>g.fen).length<26)gases.push({x:tx,y:ty,r,t:.75,age:0,tick:.2,dmg:D*.12,fen:1});after(.72,()=>{explode(tx,ty,r,D*.75,'poison',40,{quiet:true,psn:txPsn()});FX.venomBurst(tx,ty,r,i,1);if(i%3===0)SND.pop();});});SND.bow(1);},
});
