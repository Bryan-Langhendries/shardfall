// ============================================================ fissures have depths. Fill the bar with kills and the tear goes one deeper: more time, harder monsters, better pay. It closes when the time runs out
// every third depth pays on the spot, so going deeper never costs you what you already have
const FISR=330,FISMAX=30;
const fisNeed=d=>Math.round(Math.min(32,8+3*d)*early(.6)),fisHard=d=>Math.pow(1.17,d);
// the one place where Fated Orbs drop
function fated(x,y,n){drop.fated=1;try{for(let i=0;i<n;i++)drop(x,y,'prism');}finally{drop.fated=0;}}
const FISPAY=[['Fated Orb',e=>fated(e.x,e.y,1)],['2 Fated Orbs',e=>fated(e.x,e.y,2)],['Rare item, and a Fated Orb',e=>{drop(e.x,e.y,'rare');fated(e.x,e.y,1);}],['2 Fated Orbs and a rare, maybe a legendary',e=>{fated(e.x,e.y,2);drop(e.x,e.y,'rare');if(Math.random()<.08)dropOf(e,'relic');}]];
const fisPay=d=>FISPAY[Math.min(FISPAY.length,d/3)-1],fisNext=d=>(Math.floor(d/3)+1)*3;
// what can happen on the way down. go runs once, step while that depth lasts
const FISEV={
  warden:{n:'A warden climbs out',c:'#ff9a5a',go(e){const m=fisMob(e,'brute','rare');if(!m)return false;m.warden=true;m.name='Warden of the tear';SND.horn();}},
  storm:{n:'Void rain, keep moving',c:'#ff7ae0',step(e,dt){e.rain=(e.rain||0)-dt;if(e.rain>0)return;e.rain=.55;const a=rnd(0,TAU),r=rnd(0,130),x=P.x+(P.mx||0)*.3+Math.cos(a)*r,y=P.y+(P.my||0)*.3+Math.sin(a)*r;if(isOpen(x,y))tele({k:'c',x,y,r:62,dur:.95,dmg:(e.hit||0)*1.1,c:0xff5a28});}},
  vein:{n:'Glimmer vein, they carry Glimmer',c:'#ecd2a0',go(e){e.vein=true;}},
  move:{n:'The tear moves, follow it',c:'#8fe0ff',go(e){for(let i=0;i<40;i++){const a=rnd(0,TAU),r=rnd(230,380),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(!isOpen(x,y)||!isOpen(x+50,y)||!isOpen(x-50,y)||!isOpen(x,y+50)||!isOpen(x,y-50)||!los(e.x,e.y,x,y)||Math.hypot(x-World.boss.x,y-World.boss.y)<World.boss.r+250)continue;e.to=[x,y];SND.fissure();return;}return false;}},
  rush:{n:'A swarm, weak but many',c:'#c8ff6a',go(e){e.rush=true;}}};
function fisMob(e,type,rar){for(let k=0;k<14;k++){const a=rnd(0,TAU),r=Math.min(e.r,FISR)*rnd(.45,.95),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(!isOpen(x,y)||!los(e.x,e.y,x,y))continue;
  const m=spawnMob(type,x,y,rar),h=fisHard(e.deep)*(e.rush&&rar==='normal'?.45:1);m.hp*=h;m.maxhp=m.hp;m.dmg*=1+.06*e.deep;m.awake=true;m.extra=true;m.void=true;m.ev=e;if(rar==='normal')e.hit=m.dmg;collide(m,m.r);FX.ring(x,y,22,0xb85cff);return m;}return null;}
function fisOpen(e){Object.assign(e,{state:'open',t:0,deep:0,got:0,left:8,next:0,ev:null,evs:[]});SND.fissure();if(bdRule('fissure')===1){e.deep=2;fisDeeper(e);e.left=11;}G.trauma=.4;UI.banner('Fissure','Stay in the ring and kill. Every full bar takes it deeper','#d890ff',2.4);}
function fisDeeper(e){e.deep++;e.got=0;e.left=Math.min(11,e.left+7);e.vein=e.rush=false;e.ev=null;FX.ring(e.x,e.y,FISR,0xd070ff);SND.boom(.45);G.trauma=Math.max(G.trauma||0,.2);
  if(e.deep%3===0){const p=fisPay(e.deep);p[1](e);FX.blast(e.x,e.y,120,'void',true);UI.banner('Depth '+e.deep,p[0],'#ffd98a',1.8);}
  if(e.deep>=2&&Math.random()<.65)for(const k of Object.keys(FISEV).filter(k=>!e.evs.slice(-2).includes(k)).sort(()=>Math.random()-.5)){const F=FISEV[k];if(F.go&&F.go(e)===false)continue;e.ev=k;e.evs.push(k);break;}}
function fisKill(m){const e=m.ev;if(e.state!=='open')return;e.got+=m.rar==='normal'?1:m.rar==='magic'?2:5;if(m.warden){e.left=Math.min(13,e.left+5);drop(m.x,m.y,'magic');}if(e.vein&&Math.random()<.16)drop(m.x,m.y,'glimmer');}
const evKill=m=>{m.ev.kills++;if(m.ev.type==='fissure')fisKill(m);};
function stepFissure(e,dt,d){
  if(e.to){const l=Math.hypot(e.to[0]-e.x,e.to[1]-e.y),s=260*dt;if(l<=s){[e.x,e.y]=e.to;e.to=null;}else{e.x+=(e.to[0]-e.x)/l*s;e.y+=(e.to[1]-e.y)/l*s;}}
  e.r=Math.min(FISR,60+e.t*300);e.out=d>e.r+20&&e.t>1.2&&!e.to;e.left-=dt*(bdRule('fissure')===2?.75:1)*(1+.04*e.deep)*(e.out?2.5:1);
  if(e.ev&&FISEV[e.ev].step)FISEV[e.ev].step(e,dt);
  if(e.got>=fisNeed(e.deep)&&e.deep<FISMAX)fisDeeper(e);
  e.next-=dt;if(e.next<=0){e.next=.42;let live=0;for(const m of mobs)if(!m.dead&&m.ev===e)live++;for(let n=0,N=e.rush?6:4;n<N&&live<34;n++,live++)fisMob(e,e.rush?'gnasher':wpick([['gnasher',50],['husk',28],['spitter',10],['bloater',7],['brute',5]]),!e.rush&&Math.random()<.1?'magic':Math.random()<.015?'rare':'normal');}
  if(e.left>0)return;
  e.state='done';UI.eventDone('fissure');for(const m of mobs)if(m.ev===e&&!m.dead){m.dead=true;FX.vanish(m);}
  const best=e.deep>=3&&e.deep>(prog.deep||0);SND.boom(.7);FX.blast(e.x,e.y,160,'void',true);payOut(e,(.5+.55*e.deep)*(G.mod.fiss?2:1),1+.1*e.deep);
  if(best){prog.deep=e.deep;fated(e.x,e.y,1);}
  UI.banner(best?'New record':'Fissure closed',`Depth ${e.deep}, ${e.kills} slain${best?'. A Fated Orb for you':prog.deep?`. Your best is ${prog.deep}`:''}`,best?'#ffd98a':'#d890ff',2.4);
}
// the strip at the top while a fissure is open: depth, bar, seconds and what the next stop pays
function drawFissure(c){const e=events.find(e=>e.type==='fissure'&&e.state==='open');if(!e||G.bossAwake)return;const w=Math.min(300,innerWidth*.36),x=innerWidth/2-w/2,y=touchOn?8:14,f=Math.min(1,e.got/fisNeed(e.deep)),n=fisNext(e.deep),low=e.left<3;
  c.save();c.textBaseline='middle';c.fillStyle='#0d0c0bdd';c.fillRect(x-10,y,w+20,e.ev||e.out?74:55);c.textAlign='left';c.font='700 17px '+FONT;c.fillStyle='#e6b8ff';c.fillText('Depth '+e.deep,x,y+14);
  c.textAlign='right';c.fillStyle=low?'#ff7a5a':'#f0e6d0';c.fillText(Math.max(0,e.left).toFixed(low?1:0)+' s',x+w,y+14);
  c.fillStyle='#2c2434';c.fillRect(x,y+26,w,7);c.fillStyle='#c070ff';c.fillRect(x,y+26,w*f,7);
  c.textAlign='center';c.font='500 13px '+FONT;c.fillStyle='#dad3c4';c.fillText(`Depth ${n}: ${fisPay(n)[0]}`,innerWidth/2,y+44);
  if(e.out||e.ev){c.font='700 14px '+FONT;c.fillStyle=e.out?'#ff7a5a':FISEV[e.ev].c;c.fillText(e.out?'Get back in the ring':FISEV[e.ev].n,innerWidth/2,y+62);}
  c.restore();}
