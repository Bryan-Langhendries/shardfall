// ============================================================ heavy skills: one huge blow after a wind-up. While you wind up you crawl, you cannot cast anything else, and a dash throws the blow away
let falls=new Kept(),marks=new Kept();
Object.assign(SKILLS,{
  spear:  {n:'Thunder Spear',  el:'bolt', tags:['pro'],      mana:0, cd:.3,dmg:215,x:.2, wind:.6, d:'One huge spear goes through everything in its way, then bursts.'},
  glacier:{n:'Glacier',        el:'frost',tags:['aoe'],      mana:28,cd:9, dmg:430,wind:1.1,d:'A mountain of ice falls on your cursor. What survives is frozen.'},
  magma:  {n:'Magma Ball',     el:'fire', tags:['pro','aoe'],mana:0, cd:.3,dmg:165,x:.2, wind:.6, d:'A slow ball of molten rock with a huge explosion.'},
  sunfall:{n:'Sunfall',        el:'fire', tags:['aoe'],      mana:28,cd:12,dmg:640,wind:1.4,d:'Pulls down the sun. Nothing hits a wider area.'},
  execute:{n:'Executioner',    el:'void', tags:['mel'],      mana:0, cd:.3,dmg:340,x:.24,wind:.6, d:'One chop straight ahead. Enemies below 20% Life die at once. Heals you.'},
  doom:   {n:'Doom Blade',     el:'void', tags:['aoe'],      mana:22,cd:10,dmg:560,wind:1.2,d:'A giant sword falls from the sky. It also costs 10% of your Life.'},
  assn:   {n:'Assassinate',    el:'shade',tags:['mel'],      mana:0, cd:.3,dmg:330,x:.24,wind:.6, d:'Take aim, then stab one enemy in the back. Always a critical hit.'},
  dcut:   {n:'Deep Cut',       el:'poison',tags:['mel'],     mana:0, cd:.3,dmg:175,x:.24,wind:.55,d:'One slow, deep slash with 3 times as much poison. Heals you.'},
  mark:   {n:'Death Mark',     el:'shade',tags:['mel'],      mana:24,cd:9, dmg:760,wind:.7, d:'Marks the strongest enemy near your cursor. A moment later, death comes.'},
});
{const add={storm:['spear','glacier'],ember:['magma','sunfall'],void:['execute','doom'],rogue:['assn','dcut','mark']};for(const c in add)for(const k of add[c]){SKILLS[k].cls=c;CLASSES[c].skills.push(k);}}
const HARD=[['Full Swing','Damage +40%'],['Quick Hands','Wind-up 30% shorter']];
Object.assign(MODS,{
  spear:[[['Twin Spears','Spears 1 → 2, 65% damage each'],['Big Burst','Burst area +50%']],HARD],
  glacier:[[['Wide Ice','Area +40%'],['Ice Splinters','Throws out 16 ice shards']],HARD],
  magma:[[['Twin Balls','Balls 1 → 2, 65% damage each'],['Lava Pool','Leaves a pool of lava for 4 seconds']],HARD],
  sunfall:[[['Wide Sun','Area +40%'],['Afterglow','The ground burns for 6 seconds']],HARD],
  execute:[[['Wide Axe','Hits 60% wider'],['Blood Feast','Heals 3 times as much']],HARD],
  doom:[[['Wide Blade','Area +40%'],['Dread','Pulls enemies in first']],HARD],
  assn:[[['Long Reach','Range +50%'],['Next One','After a kill, the next one needs no wind-up']],HARD],
  dcut:[[['Wide Cut','Area +40%'],['Outbreak','The poison jumps to 4 more enemies']],HARD],
  mark:[[['Two Marks','Marks 1 → 2, 65% damage each'],['Contract','Ready at once if the marked enemy dies']],HARD],
});
const isHeavy=k=>!!k&&!!SKILLS[k].wind,windOf=id=>{const w=SKILLS[id].wind;return !w||id==='assn'&&P&&P.nextOne?0:w/Math.min(2.2,spX(id)*(P&&P.buffs.haste>0?1.4:1))*(up(id,1)===2?.7:1);};
const heavyR=id=>({glacier:235,sunfall:330,doom:235,hammer:235}[id]||0)*ST.areaX*(up(id,0)===1?1.18:1),heavyAt=()=>aim(600);
const pickMarks=(x,y,n)=>{const l=[];query(x,y,230,m=>l.push(m));if(!l.length)query(P.x,P.y,430,m=>l.push(m));return l.sort((a,b)=>b.hp-a.hp).slice(0,n);};
// starts the wind-up, or says no when there is nothing to hit
function startWind(slot,id){if(id==='assn'&&!flashAim(up('assn',0)===1?1.5:1)||id==='mark'&&!pickMarks(...heavyAt(),1).length)return false;P.wind={slot,id,t:0,dur:windOf(id),fx:0};SND.windup(SKILLS[id].el,P.wind.dur);return true;}
function stepWind(dt){const w=P.wind;if(!w)return;if(prog.skills[w.slot]!==w.id||calmTown()||P.dashT>0){P.wind=null;return;}
  w.t+=dt;const k=Math.min(1,w.t/w.dur);P.castT=.22*(1-.3*k);w.fx-=dt;if(w.fx<=0){w.fx=.05;FX.gather(k,SKILLS[w.id].el);}
  if(w.t>=w.dur){P.wind=null;trySkill(w.slot,true);P.castT=.15;}}
const fall=(o)=>{falls.push({t:0,...o});};
Object.assign(DO,{
  spear(k){const two=up('spear',0)===1,n=1+(two?1:0)+extra('spear'),R=105*ST.areaX*(up('spear',0)===2?1.22:1),cast={n:0,m:4};
    for(let i=0;i<n;i++){const D=k.dmg*(two?.65:1)*(i>(two?1:0)?.5:1),a=P.face+fan(i,n,Math.min(.8,.16*n));shoot(P.x,P.y,a,1250,{life:.62,pierce:99,wide:1,spear:1,cast,dmg:D,el:'bolt',end:p=>{const x=p.x-p.vx*.02,y=p.y-p.vy*.02;explode(x,y,R,D*.7,'bolt',220,{big:true});FX.strike(x,y,R);SND.boom(.6);}});}
    SND.lance();SND.strike();rumble(.2);FX.muzzle(EL.bolt.rgb);},
  glacier(k){const [x,y]=heavyAt(),r=heavyR('glacier');fall({x,y,r,dur:.34,kind:'ice',land(){query(x,y,r,m=>{m.chill=3;stun(m,2.5);});explode(x,y,r,k.dmg,'frost',160,{big:true});FX.nova(x,y,r);if(up('glacier',0)===2)for(let i=0;i<16;i++)shoot(x,y,i/16*TAU,620,{life:.55,pierce:3,dmg:k.dmg*.3,el:'frost',ice:1});SND.shatter();SND.heavy();rumble(.5);}});},
  magma(k){const two=up('magma',0)===1,n=1+(two?1:0)+extra('magma'),cast={n:0,m:5};for(let i=0;i<n;i++){const D=k.dmg*(two?.65:1)*(i>(two?1:0)?.5:1);shoot(P.x,P.y,P.face+fan(i,n,Math.min(.9,.26*n)),430,{life:1.35,cast,wide:1,big:1,dmg:D*.5,el:'fire',end:p=>{const x=p.x-p.vx*.03,y=p.y-p.vy*.03,r=150*ST.areaX;explode(x,y,r,D,'fire',330,{big:true});SND.boom(1);rumble(.22);fires.push({x,y,r:r*.7,t:(up('magma',0)===2?4:1)*(ST.sp.scorch?2:1),tick:.2,dmg:up('magma',0)===2?26:9,big:true});}});}SND.wave();FX.muzzle(EL.fire.rgb);},
  sunfall(k){const [x,y]=heavyAt(),r=heavyR('sunfall');fall({x,y,r,dur:.6,kind:'sun',land(){explode(x,y,r,k.dmg,'fire',520,{quiet:true});FX.blast(x,y,r*.7,'fire',true);FX.ring(x,y,r,0xff9a30);if(up('sunfall',0)===2)fires.push({x,y,r:r*.8,t:6*(ST.sp.scorch?2:1),tick:.2,dmg:34,big:true});G.flash=Math.max(G.flash,.35);G.flashC=[1,.7,.3];SND.boom(1);SND.heavy();rumble(.8);}});SND.meteorFall();},
  execute(k){const L=205*Math.sqrt(ST.areaX),w=44*ST.areaX*(up('execute',0)===1?1.6:1),c=Math.cos(P.face),s=Math.sin(P.face),x=P.x,y=P.y;let n=0;P.swing=(P.swing||0)+1;for(const m of mobs){if(m.dead)continue;const al=(m.x-x)*c+(m.y-y)*s;if(al<-20||al>L+m.r||Math.abs((m.x-x)*s-(m.y-y)*c)>w+m.r)continue;n++;openUp(m);hit(m,k.dmg,'void',c*260,s*260);if(!m.dead&&m.type!=='boss'&&m.hp<m.maxhp*.2)kill(m,'void',c*260,s*260,m.maxhp);}
    for(let i=1;i<=4;i++)after(i*.018,()=>FX.spikes(x+c*L*i/4,y+s*L*i/4,w*.8));FX.swing(x,y,P.face,L*.8,.55,1,true);FX.slam(x+c*L*.6,y+s*L*.6,w*1.6,true);smash(x+c*L*.6,y+s*L*.6,w*1.5);healP(.018*Math.min(6,n)*(up('execute',0)===2?3:1));const b=extra('execute');for(let i=0;i<b;i++)shadowBlade(P.face+fan(i,b,.2*b),k.dmg*.4);SND.slam(n);SND.heavy(.6);rumble(.28);if(n)G.hitstop=Math.max(G.hitstop,.04);},
  doom(k){const [x,y]=heavyAt(),r=heavyR('doom');P.life=Math.max(1,P.life-ST.maxLife*.1);if(up('doom',0)===2)query(x,y,r*1.5,(m,d)=>{if(m.type==='boss')return;const v=Math.max(0,d-40)*4;m.vx=(x-m.x)/(d||1)*v;m.vy=(y-m.y)/(d||1)*v;});
    fall({x,y,r,dur:.3,stay:.7,kind:'sword',land(){query(x,y,r,m=>stun(m,1.2));explode(x,y,r,k.dmg,'void',300,{big:true});FX.slam(x,y,r,true);for(let i=0;i<8;i++)FX.spikes(x+Math.cos(i*TAU/8)*r*.6,y+Math.sin(i*TAU/8)*r*.6,44);SND.quake();SND.heavy();rumble(.6);}});},
  assn(k){const m=flashAim(up('assn',0)===1?1.5:1);if(!m)return false;P.nextOne=false;const x0=P.x,y0=P.y,b=extra('assn');P.flSeen=[m];openUp(m);imageCut('assn',m.x,m.y,90*ST.areaX,k.dmg);flashTo(m,0,30);hit(m,k.dmg,'shade',Math.cos(P.face)*200,Math.sin(P.face)*200,{sure:1});if(m.dead&&up('assn',0)===2)P.nextOne=true;FX.cutX(m.x,m.y,90,1);FX.draw(x0,y0,Math.atan2(m.y-y0,m.x-x0),Math.hypot(m.x-x0,m.y-y0)+60);
    for(let i=0;i<b;i++)knife(P.x,P.y,P.face+fan(i,b,.3*b),900,{life:.45,dmg:k.dmg*.3,el:'shade'});healP(.03);SND.katana();SND.heavy(.5);rumble(.18);G.hitstop=Math.max(G.hitstop,.045);},
  dcut(k){const R=140*ST.areaX*(up('dcut',0)===1?1.18:1);P.swing=(P.swing||0)+1;const n=reach(R,1.25,(m,d)=>{hit(m,k.dmg,'poison',(m.x-P.x)/d*160,(m.y-P.y)/d*160,{psn:3,front:1});if(up('dcut',0)===2&&m.psnT>0){const S=new Set([m]);for(let i=0;i<4;i++){const t=nearest(m.x,m.y,200,S);if(!t)break;S.add(t);t.psnD=Math.max(t.psnT>0?t.psnD:0,m.psnD*.6);t.psnT=3.5;t.psnN=Math.max(t.psnN||0,3);FX.spread(m.x,m.y,t.x,t.y);}}});
    drain(n,3);FX.swing(P.x,P.y,P.face,R,1.25,P.swing%2?1:-1,true,'poison');const b=extra('dcut');for(let i=0;i<b;i++)knife(P.x,P.y,P.face+fan(i,b,.2*b),900,{life:.45,dmg:k.dmg*.4,el:'poison'});SND.cleave(n);SND.vburst(.7);SND.heavy(.5);rumble(n?.2:.08);if(n)G.hitstop=Math.max(G.hitstop,.035);},
  mark(k){const two=up('mark',0)===1,l=pickMarks(...heavyAt(),two?2:1);if(!l.length)return false;const D=k.dmg*(two?.65:1);l.forEach((m,i)=>marks.push({m,t:0,dur:.7+i*.12,dmg:D}));SND.shade(1);SND.myriad();},
});
function stepHeavy(dt){stepWind(dt);
  for(const f of falls){f.t+=dt;if(!f.hit&&f.t>=f.dur){f.hit=true;f.land();}}falls=falls.filter(f=>f.t<f.dur+(f.stay||0));
  for(const q of marks){q.t+=dt;const m=q.m;if(m.dead){q.t=99;continue;}if(q.t<q.dur)continue;q.t=99;for(let i=0;i<5;i++){const a=i/5*TAU;sendShade(m.x+Math.cos(a)*150,m.y+Math.sin(a)*150,m,{n:1,dmg:q.dmg*.06,r:60});}
    after(.09,()=>{if(m.dead)return;openUp(m);hit(m,q.dmg,'shade',0,0,{sure:1});FX.cutX(m.x,m.y,120,1);FX.cutX(m.x,m.y,120,1);FX.blast(m.x,m.y,110,'shade',true);SND.katana();SND.heavy();rumble(.35);G.hitstop=Math.max(G.hitstop,.06);if(m.dead&&up('mark',0)===2)quicken('mark',99);});}
  marks=marks.filter(q=>q.t<9);stepSingle(dt);}
// ---- how it looks: the circle that fills on the ground, what falls from the sky, the mark
function drawHeavy(t,put,ground){drawSingle(t,put,ground);const w=P.wind;
  if(w){const c=H3(EL[SKILLS[w.id].el].rgb),k=Math.min(1,w.t/w.dur),r=heavyR(w.id);ground(P.x,P.y,30+26*k,30+26*k,7,0,c,.4+.8*k);if(r){const [x,y]=heavyAt();ground(x,y,r,r,2,k,c.map(q=>q*.3),.4,0,.1);ground(x,y,r,r,7,0,c,.45+.5*k,0,.11);}
    else if(['execute','spear','snipe'].includes(w.id)){const L=w.id==='spear'?520:w.id==='snipe'?760:205,q=Math.cos(P.face),s=Math.sin(P.face);put({bA:[P.x*U,.12,P.y*U],bB:[(P.x+q*L*k)*U,.12,(P.y+s*L*k)*U],bC:[c[0],c[1],c[2],.45],bW:[w.id==='spear'?.35:w.id==='snipe'?.12+.1*k:1.3,1]});}}
  for(const f of falls){const k=Math.min(1,f.t/f.dur),e=f.t>f.dur?1-(f.t-f.dur)/f.stay:1,x=f.x*U,z=f.y*U,c=f.kind==='sun'?[2,.8,.15]:f.kind==='hammer'?tint('holy'):f.kind==='ice'?[.6,1.2,1.8]:[1.1,.4,1.9];if(k<1){ground(f.x,f.y,f.r,f.r,2,1,c.map(q=>q*.25),.5,0,.1);ground(f.x,f.y,f.r,f.r,7,0,c,1,0,.11);}
    if(f.kind==='hammer'){const y=(1-k*k)*15,h=tint('holy'),V=(ax,ay,bx,by,W,m)=>put({bA:[x+ax,y+ay,z],bB:[x+bx,y+by,z],bC:[h[0]*m,h[1]*m,h[2]*m,1.4*e],bW:[W,1]});V(-1.9,1.3,1.9,1.3,2.5,.8);V(-1.7,1.3,1.7,1.3,1,2);V(0,2.3,0,8.5,.6,1);V(0,2.3,0,8.5,.2,2.2);}
    if(f.kind==='sword'){const y=(1-k*k)*16,V=(a,b,W,m)=>put({bA:[x,y+a,z],bB:[x,y+b,z],bC:[c[0]*m,c[1]*m,c[2]*m,1.4*e],bW:[W,1]});V(0,7,1.5,1);V(.3,6.6,.5,2.4);V(7.4,9.6,.4,1.2);put({bA:[x-1.8,y+7.2,z],bB:[x+1.8,y+7.2,z],bC:[c[0]*1.6,c[1]*1.6,c[2]*1.6,1.4*e],bW:[.55,1]});}}
  for(const q of marks)if(!q.m.dead&&q.t<9){const m=q.m,k=Math.min(1,q.t/q.dur),R=(90-52*k)*Math.max(1,m.scale*.8),c=H3(EL.shade.rgb);ground(m.x,m.y,R,R,7,0,c,1.5);ground(m.x,m.y,R*1.4,R*1.4,1,k,c,1);for(let i=0;i<4;i++){const a=t*3+i*TAU/4;put({bA:[(m.x+Math.cos(a)*R*1.5)*U,.3,(m.y+Math.sin(a)*R*1.5)*U],bB:[(m.x+Math.cos(a)*R*.6)*U,.3,(m.y+Math.sin(a)*R*.6)*U],bC:[c[0]*1.6,c[1]*1.6,c[2]*1.6,1.2],bW:[.22,1]});}}
  for(const p of projs)if(p.spear){const l=Math.hypot(p.vx,p.vy)||1,c=p.vx/l,s=p.vy/l,S=(n,W,b)=>put({bA:[(p.x-c*n)*U,1.1,(p.y-s*n)*U],bB:[(p.x+c*26)*U,1.1,(p.y+s*26)*U],bC:b,bW:[W,2]});S(150,.85,[.4,.8,1.8,1.1]);S(110,.32,[1.8,2,2.4,1.6]);}}
