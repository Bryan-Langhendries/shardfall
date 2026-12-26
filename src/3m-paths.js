// ============================================================ talent paths: walk one of five. The first talent turns everything you do into the element of the path
// a path has ten places, and the two at the bottom are a choice: you get one of them. There, and what you spend stays in the same places when you change to another path. [icon, name, what one point does, points it takes]
const TALS=[['k',1,0],['a',2,1],['b',2,1],['c',1,3],['d',1,3],['g',1,3],['e',2,5],['f',2,5],['z',1,7],['y',1,7]],TALMAX=Object.fromEntries(TALS.map(t=>[t[0],t[1]])),TALREQ=Object.fromEntries(TALS.map(t=>[t[0],t[2]]));
const PATHS={
  poison:{n:'Venom',d:'Poison everything',t:{k:['vburst','Venom','All your skills deal Poison Damage. Every hit poisons'],a:['fangs','Strong Venom','Poison hurts 25% more'],b:['guard','Thick Blood','9% more Life'],c:['knives','Contagion','When a poisoned enemy dies, poison jumps to 3 others'],d:['gas','Toxic Cloud','Kills sometimes leave a cloud of poison'],e:['mark','Weak Point','Poisoned enemies take 12% more damage'],f:['grip','Leech','Every poisoned enemy that dies heals 2% of your Life'],g:['trap','Septic','Poison hurts 30% more, and Contagion reaches 5 enemies'],y:['fangs','Kingslayer','Leaders and Guardians take 30% more damage while poisoned'],z:['swarm','Plague Lord','Poisoned enemies burst when they die']}},
  fire:{n:'Flame',d:'Burn everything',t:{k:['flame','Flame','All your skills deal Fire Damage. Every hit burns'],a:['inferno','Hot Fire','Fire burns 35% harder'],b:['fjump','Quick Flame','+8% Cast Speed'],c:['wave','Wildfire','Fire jumps on when a burning enemy dies'],d:['combust','Flash Point','Critical hits make burning enemies explode'],e:['cinder','Fuel','Burning enemies take 12% more damage'],f:['phoenix','Ember Feast','Every kill gives 4 mana'],g:['magma','Heat','+15% Area of Effect'],y:['sunfall','Inferno','You deal 25% more damage while 5 or more enemies burn'],z:['meteor','Falling Fire','Every 10th kill drops a Meteor']}},
  frost:{n:'Ice',d:'Freeze everything',t:{k:['fbolt','Ice','All your skills deal Frost Damage. Every hit slows and can freeze'],a:['nova','Deep Cold','You freeze 10% more often'],b:['field','Ice Armor','+50 Energy Shield'],c:['orb','Shatter','Frozen enemies explode when they die'],d:['blizzard','Cold Air','Enemies close to you are always cold'],e:['spear','Brittle','Cold enemies take 12% more damage'],f:['well','Clear Mind','+22% Mana Regeneration'],g:['guard','Frozen Heart','You take 20% less damage while a cold enemy is near'],y:['blizzard','Winter','Every 8th kill sets off a Frost Nova around you'],z:['glacier','Absolute Zero','Enemies stay frozen 2× as long and take 40% more']}},
  bolt:{n:'Storm',d:'Shock everything',t:{k:['strike','Storm','All your skills deal Lightning Damage. Hits shock'],a:['spark','Static','You shock 17% more often'],b:['srush','Charged','+6% Cast Speed and Movement Speed'],c:['arc','Jumping Spark','Hits sometimes send lightning to 2 more enemies'],d:['ball','Overcharge','Shocked enemies take 35% more damage, not 20%'],e:['tempest','High Voltage','Shocked enemies take 12% more damage'],f:['mark','Lightning Eye','+4% Critical Chance'],g:['orb','Live Wire','+30% Critical Damage'],y:['tempest','Eye of the Storm','Lightning strikes 2 enemies near you every second'],z:['tempest','Storm Herald','Every 10th kill strikes 5 enemies']}},
  steel:{n:'Steel',d:'Cut everything',t:{k:['cleave','Steel','All your skills deal Physical Damage, 8% more. Every hit makes enemies bleed'],a:['harrow','Deep Cuts','Bleeding hurts 35% more'],b:['guard','Thick Hide','+5% Damage Reduction'],c:['slam','Stagger','Hits sometimes stun'],d:['dcut','Open Wounds','Bleeding enemies below half Life take 25% more damage'],e:['execute','Sharp Edge','+22% Critical Damage'],f:['leap','Blood Trail','Every kill heals 2% of your Life'],g:['cyclone','Momentum','+10% Cast Speed'],y:['quake','Juggernaut','You take 20% less damage and deal 15% more'],z:['doom','Executioner','Enemies below 15% Life die at once']}},
};
PATHS.frost.t.e[0]='icicle';PATHS.bolt.t.e[0]='colossus';
const TALEV=6,talPts=(lv=prog.level)=>Math.floor(lv/TALEV),talUsed=()=>Object.values(prog.tal||{}).reduce((a,b)=>a+b,0),talFree=()=>Math.max(0,talPts()-talUsed());
const pEl=el=>ST&&ST.conv&&EL[el]?ST.conv:el,skEl=id=>pEl(SKILLS[id].el);
function talWhy(p,id){const T=prog.tal||{},on=prog.path===p;if(on&&(T[id]||0)>=TALMAX[id])return 'Full';if(!on&&id!=='k')return 'Another path';if(!on&&prog.path)return '';if(on&&(id==='z'&&T.y||id==='y'&&T.z))return 'You chose the other one';if(!talFree())return talPts()?'No points left':`From level ${TALEV}`;return talUsed()<TALREQ[id]?`Needs ${TALREQ[id]} points in this path`:'';}
// a click on the top of another path takes all your points along
function takeTal(p,id){if(!PATHS[p]||talWhy(p,id)){SND.deny();return false;}if(prog.path!==p&&id==='k'){prog.path=p;prog.tal=prog.tal&&prog.tal.k?prog.tal:{k:1};SND.keystone();}else{prog.tal[id]=(prog.tal[id]||0)+1;SND.node();}G.newPow=false;refresh();if(P)buildBar();save();return true;}
function clearTals(){prog.path=null;prog.tal={};refresh();buildBar();SND.node();save();}
function loadTals(p){prog.path=null;prog.tal={};if(!PATHS[p.path]||!p.tal)return;const old=!p.seen||!p.seen.tal2;let n=0;for(const [k,m,r] of TALS){if(k==='y'&&prog.tal.z)continue;const v=clamp(p.tal[k]|0,0,m);if(v&&n>=r&&n+v<=talPts()){prog.tal[k]=v;n+=v;}}if(prog.tal.k)prog.path=p.path;else prog.tal={};if(old&&prog.path){prog.tal={k:1};G.talNote=true;}}
// ---- what the talents give. tl holds the points while the path is walked
function pathStats(s){const p=prog.path,t=s.tl=p&&prog.tal&&prog.tal.k?prog.tal:{};s.conv=t.k?p:s.vk==='trap'&&BU().id==='archer'?'poison':null;if(!s.conv)return;const n=k=>t[k]||0;
  if(p==='poison')s.lifeP=(s.lifeP||0)+9*n('b');
  if(p==='fire'){s.cast+=8*n('b');s.area+=15*n('g');if(t.c)s.sp.pyre=true;if(t.d)s.sp.detonate=true;}
  if(p==='frost'){s.es+=50*n('b');s.mreg+=22*n('f');if(t.c)s.sp.zero=true;if(t.z)s.sp.abs=true;}
  if(p==='bolt'){s.cast+=6*n('b');s.move+=6*n('b');s.crit+=4*n('f');s.cmul+=30*n('g');if(t.d)s.sp.overcharge=true;if(t.z)s.sp.herald=true;}
  if(p==='steel'){s.dr+=5*n('b');s.cmul+=22*n('e');s.cast+=10*n('g');if(t.y){s.dr+=8;s.dmgP=(s.dmgP||0)+15;}if(t.z)s.sp.cull=true;}}
// every skill now counts the best element you have, so no gear is lost when you change your path
function pathMult(s){if(!s.conv)return;const own=CL().els.reduce((a,b)=>s.mult[b]>s.mult[a]?b:a);s.convK=EL[own].k;const top=s.mult[own]*(s.conv==='steel'?1.08:1);for(const e in s.mult)s.mult[e]=top;}
const tl=k=>ST.tl&&ST.tl[k]||0,onPath=p=>ST.conv===p;
const dotX=el=>el==='poison'?onPath('poison')?(1+.25*tl('a'))*(tl('g')?1.3:1):1:onPath('fire')?1+.35*tl('a'):1;
function pathMore(m){if(!ST.conv)return 1;const c=ST.conv,e=tl('e'),hurt=c==='poison'?m.psnT>0:c==='fire'?m.ign>0:c==='frost'?m.chill>0||m.frz>0:c==='bolt'?m.shk>0:false;let k=hurt?1+.12*e:1;if(c==='poison'&&tl('y')&&hurt&&(m.rar==='rare'||m.type==='boss'))k*=1.3;if(c==='fire'&&tl('y')&&P.burnN>4)k*=1.25;if(c==='steel'&&tl('d')&&m.bldT>0&&m.hp<m.maxhp*.5)k*=1.25;return k;}
function bleed(m,d){m.bldD=Math.min(((m.bldT>0?m.bldD:0)||0)+d*.38*(1+.35*tl('a'))*(ST.sp.openv?1.6:1)/3,d*1.1);m.bldT=3;}
function stepBleed(m,dt){m.bldT-=dt;const d=m.bldD*dt;m.hp-=m.type==='boss'?bossTake(m,d):d;if(Math.random()<dt*6)FX.bleed(m);if(m.hp<=0){kill(m,'steel');return true;}return false;}
function pathHit(m,d,el){if(!ST.conv||m.dead)return;const c=ST.conv,big=m.type==='boss';
  if(c==='frost'&&!big&&m.rar!=='rare'&&Math.random()<.1*tl('a'))m.frz=Math.max(m.frz,1.3);
  if(c==='bolt'){if(Math.random()<.17*tl('a'))m.shk=2.5;if(tl('c')&&!pathHit.on&&Math.random()<.14&&!(P.jsT>G.t)){P.jsT=G.t+.1;const S=new Set([m]);let x=m.x,y=m.y;pathHit.on=true;for(let i=0;i<2;i++){const q=nearest(x,y,200,S);if(!q)break;S.add(q);FX.bolt(x,y,16,q.x,q.y,16);rawDmg(q,d*.55,'bolt');x=q.x;y=q.y;}pathHit.on=false;}}
  if(c==='steel'&&tl('c')&&Math.random()<.1)stun(m,1);}
function pathKill(m){if(!ST.conv)return;const c=ST.conv,x=m.x,y=m.y;
  if(c==='poison'&&m.psnT>0){if(tl('f'))healP(.02*tl('f'));
    if(tl('c')){const S=new Set([m]);for(let i=0;i<(tl('g')?5:3);i++){const t=nearest(x,y,tl('g')?260:190,S);if(!t)break;S.add(t);t.psnD=Math.max(t.psnT>0?t.psnD:0,m.psnD*.8);t.psnT=tl('g')?5:3.5;t.psnN=Math.max(t.psnN||0,1);FX.spread(x,y,t.x,t.y);}}
    if(tl('d')&&Math.random()<.12&&gases.length<8)gases.push({x,y,r:95*ST.areaX,t:3,age:0,tick:.1,dmg:main()*.3,fen:1});
    if(tl('z')&&(P.pvN=(P.pvN||0)+1)<=5)after(.07,()=>{FX.venomBurst(x,y,100*ST.areaX,1);explode(x,y,100*ST.areaX,main()*.9,'poison',90,{quiet:true,noCrit:true});});}
  if(c==='fire'){if(tl('f'))spend('',4*tl('f'));if(tl('z')&&(P.ffN=(P.ffN||0)+1)>=10){P.ffN=0;const t=nearest(x,y,420)||m;smallMeteor(t.x,t.y,main()*3.2,120);}}
  if(c==='steel'&&tl('f'))healP(.02*tl('f'));if(c==='frost'&&tl('y')&&(P.wnN=(P.wnN||0)+1)>=8){P.wnN=0;after(.05,()=>{novas.push({kb:260,x:P.x,y:P.y,r:0,max:230*ST.areaX,t:0,dur:.26,hit:new Set(),dmg:main()*1.4});FX.nova(P.x,P.y,230*ST.areaX);SND.nova();});}}
function pathStep(dt){P.pvN=0;if(ST.conv&&tl('y')&&(P.pyT=(P.pyT||0)-dt)<=0&&G.mode==='level'){P.pyT=onPath('fire')?.3:1;if(onPath('fire')){P.burnN=0;for(const m of mobs)if(!m.dead&&m.ign>0)P.burnN++;}
    if(onPath('bolt')){const S=new Set();for(let i=0;i<2;i++){const m=nearest(P.x,P.y,340,S);if(!m)break;S.add(m);FX.bolt(m.x+20,m.y-20,260,m.x,m.y,16);rawDmg(m,main()*1.5*ST.mult.bolt,'bolt');}if(S.size)SND.zap();}}if(onPath('frost')&&tl('d')&&(P.caT=(P.caT||0)-dt)<=0){P.caT=.4;query(P.x,P.y,230,m=>{m.chill=Math.max(m.chill,.7);});}}
// ---- arrows
const bowX=(id,t=1)=>up(id,t)===2?({arrow:1.3}[id]||1.35):1,shot=(a,v,o)=>shoot(P.x,P.y,a,v,{arrow:1,el:'shade',...o});
function arrowEnd(x,y,D,r){const c=arrowEl();
  if(c==='bolt'){const S=new Set();let fx=x,fy=y;for(let i=0;i<5;i++){const m=nearest(x,y,r*2,S);if(!m)break;S.add(m);FX.bolt(fx,fy,20,m.x,m.y,16);hit(m,D*.75,'bolt',0,0);fx=m.x;fy=m.y;}FX.blast(x,y,r*.6,'bolt');SND.zap();}
  else if(c==='poison'){explode(x,y,r,D*.45,'poison',60);gases.push({x,y,r:r*1.1,t:2.6,age:0,tick:.15,dmg:D*.16,fen:1});if(gases.filter(g=>g.fen).length>9)gases.splice(gases.findIndex(g=>g.fen),1);SND.gas();}
  else if(c==='fire'){explode(x,y,r*1.15,D*.85,'fire',200,{big:true});if(fires.length<24)fires.push({x,y,r:r*.7,t:2,tick:.2,dmg:14});SND.boom(.35);}
  else if(c==='frost'){explode(x,y,r*.9,D*.5,'frost',80);query(x,y,r*.8,m=>stun(m,.9));for(let i=0;i<8;i++)shoot(x,y,i*TAU/8+.2,620,{life:.34,pierce:1,dmg:D*.35,el:'frost',ice:1});SND.shatter();}
  else if(c==='steel'){explode(x,y,r*.6,D*.4,'steel',120);SND.pop();}
  else{explode(x,y,r,D*.65,'shade',120);SND.pop();}}
Object.assign(DO,{
  arrow(k){const n=2+(up('arrow',0)===1?1:0)+extra('arrow')+2*SPN('fletch'),p=(up('arrow',0)===2?4:1)+(ST.sp.steady?1:0),cast={n:0,m:2.5},sp=ST.sp.splitar;P.swing=(P.swing||0)+1;for(let i=0;i<n;i++)shot(P.face+fan(i,n,Math.min(1,.1*n)),1150,{life:.62,pierce:p-1,cast,split:!!sp,seek:up('arrow',1)===1,dmg:k.dmg*bowX('arrow')});
    if(ST.sp.gfeath){P.gf=Math.min(25,(P.gfT>G.t?P.gf||0:0)+2);P.gfT=G.t+2;}SND.bow();if(ST.sp.stormar&&P.swing%5===0)DO.multi({...SKILLS.multi,dmg:PD('multi')});},
  earrow(k){const two=up('earrow',0)===1,st=arrowEl()==='steel',n=(two?2:1)*(st?3:1),D=k.dmg*bowX('earrow')*(two?.65:1)*(st?.8:1),r=112*ST.areaX*(up('earrow',0)===2?1.18:1);
    const go=f=>{const L=Math.min(620,Math.max(140,Math.hypot(pend.ax-P.x,pend.ay-P.y)));for(let i=0;i<n;i++)shot(P.face+fan(i,n,st?.16*n:.2),1050,{big2:1,life:st?.65:L/1050,pierce:st||ST.sp.steady?st?99:1:0,dmg:D*f*(st?1.35:.8),end:st?null:p=>arrowEnd(p.x-p.vx*.01,p.y-p.vy*.01,D*f,r)});};
    go(1);if(ST.sp.longq)after(.16,()=>{if(P.life>0)go(.6);});if(up('earrow',1)===1&&!ST.sp.blood)spend('',skCost('earrow')*.5);SND.bow(1);},
  sarrow(k){const n=splitN(),D=k.dmg*bowX('sarrow'),again=up('sarrow',0)===2,seek=up('sarrow',1)===1;
    const go=f=>{const L=Math.min(620,Math.max(110,Math.hypot(pend.ax-P.x,pend.ay-P.y)));shot(P.face,1100,{big2:1,life:L/1100,pierce:99,dmg:D*f,end:p=>{const x=p.x-p.vx*.014,y=p.y-p.vy*.014,o=rnd(0,TAU);FX.splitAt(x,y);SND.arrowHit();
      for(let i=0;i<n;i++)shoot(x,y,o+i/n*TAU,820,{arrow:1,el:'shade',life:.36,pierce:ST.sp.steady?1:0,dmg:D*.62*f,split:again,seek});}});};
    go(1);if(ST.sp.longq)after(.16,()=>{if(P.life>0)go(.6);});SND.bow(1);},
  multi(k){const ring=up('multi',0)===2,n=(ring?16:up('multi',0)===1?13:9)+extra('arrow'),back=up('multi',1)===1;for(let i=0;i<n;i++)shot(ring?P.face+i/n*TAU:P.face+fan(i,n,1.15),1000,{life:back?.9:.55,ret:back?.45:0,pierce:2+(ST.sp.steady?1:0),dmg:k.dmg*bowX('multi')});SND.bow(1);},
  arain(k){const [x,y]=aim(560),n=up('arain',0)===1?65:45,R=170*ST.areaX*(up('arain',0)===2?1.18:1),go=up('arain',1)===1,D=k.dmg*bowX('arain');rainOn(x,y,n,R,D,go);SND.bow(1);},
});
function rainOn(x,y,n,R,D,go){FX.ring(x,y,R,EL[pEl('shade')].rgb);for(let i=0;i<n;i++)after(.25+i*.045,()=>{const [cx,cy]=go?aim(560):[x,y],a=rnd(0,TAU),d=Math.sqrt(Math.random())*R;let tx=cx+Math.cos(a)*d,ty=cy+Math.sin(a)*d;if(i%2){const m=nearest(tx,ty,R*.6);if(m){tx=m.x;ty=m.y;}}FX.arrowFall(tx,ty);explode(tx,ty,46*ST.areaX,D,'shade',30,{quiet:true});if(i%4===0)SND.arrowHit();});}
const farOff=m=>Math.hypot(m.x-P.x,m.y-P.y)>260;
function bowMore(m){const s=ST.sp;return sunMore(m)*warMore(m)*(s.eagle&&farOff(m)?1.2:1)*(s.fwatch&&farOff(m)?1.35:1);}
