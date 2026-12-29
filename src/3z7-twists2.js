// ============================================================ four more twists that change how you play a map. G.tw holds what they need, and goes with you when you visit town
SIGILS.push(
  {id:'moon',name:'Blood Moon',d:'Every half minute the moon turns red. For 12 seconds monsters are faster and hit harder, and drop far more',b:'Three times the drops while it is red',cost:2,say:'Fight when it is red, if you dare'},
  {id:'hunter',name:'The Hunter',d:'Something follows you through the whole map, and nothing hurts it until you break its three seals',b:'It carries 10 good drops',cost:3,say:'Break its three seals before it finds you'},
  {id:'sand',name:'Hourglass',d:'You start with 50 seconds. Every kill adds a little time. Beat the last enemy before the sand runs out',b:'Up to 12 extra drops',cost:2,say:'Every kill buys time. Hurry to the end'},
  {id:'dark',name:'Lights Out',d:'You see only what is near you. Every brazier you light gives you a wider view and a few drops',b:'45% increased Rarity',cost:2,rar:45,say:'Find the four braziers'});
// the twists that only change a number are rare now
TWISTS.length=0;for(const k of ['crack','hoard','moon','hunter','sand','dark'])TWISTS.push(k,k,k);TWISTS.push('swarm','elite','fracture');
const MOON=[20,12];
const sealsLeft=()=>events.filter(e=>e.type==='seal'&&e.state!=='done').length;
function twistStart(spots,add){G.tw={};if(hasTwist('moon'))G.tw.moon={t:12,red:false};if(hasTwist('sand'))G.tw.sand=50;if(hasTwist('dark')){G.tw.see=215;add('brazier',4);}
  if(hasTwist('hunter')){add('seal',3);let s=null,b=-1;for(const q of spots.slice(0,80)){const d=Math.hypot(q[0]-P.x,q[1]-P.y);if(d>b&&d<2200){b=d;s=q;}}if(s){const m=spawnMob('brute',s[0],s[1],'rare');Object.assign(m,{name:'The Hunter',hunter:true,extra:true,awake:true,mods:[],scale:m.scale*1.4,sp:150});m.hp=m.maxhp*=2.2;m.dmg*=1.5;collide(m,m.r);G.tw.hunter=m;}}}
function redMoon(on){const M=G.tw.moon;M.red=on;M.t=MOON[on?1:0];for(const m of mobs)if(m.type!=='boss'&&!m.dead){if(on&&!m.red){m.red=1;m.sp*=1.3;m.dmg*=1.35;}else if(!on&&m.red){m.red=0;m.sp/=1.3;m.dmg/=1.35;}}
  if(on){SND.horn();G.trauma=Math.max(G.trauma,.3);UI.banner('Blood Moon','12 seconds. Three times the drops','#ff5a4a',2);}moodLight();}
function stepTwist2(dt){const T=G.tw;if(!T)return;stepShrines(dt);if(G.blood)return;
  if(T.moon&&(T.moon.t-=dt)<=0)redMoon(!T.moon.red);
  if(T.sand>0&&!G.cleared&&mobs.some(m=>m.awake)){T.sand-=dt;if(T.sand<=0){T.sand=0;SND.bossDie&&SND.fissure();UI.banner('The sand ran out','The map goes on without the extra drops','#c8b080',2.4);}}
  if(T.hunter&&!T.hunter.dead){const m=T.hunter,l=sealsLeft();if(l){m.hp=m.maxhp;m.ward=.4;}m.sp=(l?150:172)*(m.red?1.3:1);T.hd=Math.hypot(P.x-m.x,P.y-m.y);if(T.hd<420&&(T.warn=(T.warn||0)-dt)<=0){T.warn=9;SND.warn();}}
  for(const e of events)if((e.type==='seal'||e.type==='brazier')&&e.state==='idle'&&Math.hypot(P.x-e.x,P.y-e.y)<50){e.state='done';FX.blast(e.x,e.y,110,'fire');SND.shrine();
    if(e.type==='seal'){const l=sealsLeft();UI.banner(l?'Seal broken':'The Hunter can bleed',l?`${l} to go`:'Now kill it','#ff8a6a',2);}else{T.see+=95;payOut(e,2);UI.banner('Light','You see further','#ffd8a0',1.5);}}}
// kills count for the sand, the moon and the pacts. True means it does not die
const undying=m=>{if(m.hunter&&sealsLeft()){m.hp=m.maxhp;return true;}return false;};
function twistKill(m){const T=G.tw;if(P.buffs.ruin>0&&booms.length<90)booms.push({x:m.x,y:m.y,d:m.maxhp*.22,r:95*ST.areaX,t:.08,el:'fire'});if(G.mode!=='level'||!T)return;circleKill(m);if(T.thirst)P.life=Math.min(ST.maxLife,P.life+ST.maxLife*.015);
  if(T.sand>0)T.sand=Math.min(90,T.sand+(m.rar==='rare'?5:m.rar==='magic'?1.6:.55));if(T.moon&&T.moon.red&&m.type!=='boss'){rollLoot(m);rollLoot(m);}
  if(m.hunter){SND.chest();payOut(m,10,2.4,1);UI.banner('The Hunter is dead','','#ffb08a',2.2);}
  if(m.type==='boss'||m.champ){const n=(T.crown||0)+(T.sand>0?4+Math.round(Math.min(8,T.sand/7)):0);if(n)after(.8,()=>payOut(m,n,1.7,1));T.crown=0;if(T.sand>0)UI.banner('In time',`${Math.ceil(T.sand)} seconds left`,'#ffe0a0',2);T.sand=0;}}
const twistHud=()=>{const T=G.tw;if(G.mode!=='level'||!T)return '';const s=(c,t)=>`<span style="--c:${c}"><b>${t}</b></span>`;return (T.moon?T.moon.red?s('#ff6a5a',`Blood Moon, ${Math.ceil(T.moon.t)} s`):s('#c8a0a0',`Moon turns red in ${Math.ceil(T.moon.t)} s`):'')+(T.sand>0&&!G.cleared?s('#ffd890',`Sand for ${Math.ceil(T.sand)} s`):'')+(T.hunter&&!T.hunter.dead?s(T.hd<500?'#ff6a5a':'#e0b0a0',sealsLeft()?`The Hunter, ${sealsLeft()} seal${sealsLeft()>1?'s':''} left`:'The Hunter can bleed'):'');};

// ---- the light of a map. Four moods, so the same place does not look the same twice, and red while the moon is
const MOODS=[{},{sky:0x8fb0ff,k:.45,sun:.62,fog:[40,86]},{sky:0xffb070,k:.5,sun:.9},{sky:0xb8d8c0,k:.4,sun:.5,fog:[34,72]}];
const moodOf=()=>{const I=G.info;return MOODS[I&&G.mode==='level'?((I.card?I.card.n*3+I.card.r:0)+I.L)%4:0];};
let fogC=null;function moodLight(){if(scene.fog&&fogC){scene.fog.color.copy(fogC[0]);if(scene.background&&scene.background.isColor)scene.background.copy(fogC[1]);fogC=null;}const rl=G.realm,M=moodOf(),red=G.mode==='level'&&G.tw&&G.tw.moon&&G.tw.moon.red,W=new THREE.Color(0xffffff);R3.hemi.color.set(rl.sky);if(M.sky)R3.hemi.color.lerp(new THREE.Color(M.sky),M.k);if(red)R3.hemi.color.lerp(new THREE.Color(0xff2010),.75);R3.sun.color.copy(R3.hemi.color).lerp(W,red?.08:.45);R3.sun.intensity=red?1.05:M.sun||.75;if(M.fog&&scene.fog){scene.fog.near=M.fog[0];scene.fog.far=M.fog[1];}
  if(mist&&G.mode==='level'){R3.hemi.color.set(0xa8c4c8);R3.sun.color.set(0xd8f0ee);R3.sun.intensity=.4;if(scene.fog){fogC=[scene.fog.color.clone(),scene.background&&scene.background.isColor?scene.background.clone():null];scene.fog.near=25;scene.fog.far=64;scene.fog.color.set(0x5f7678);if(fogC[1])scene.background.set(0x2c3a3c);}}
  if(G.blood&&G.mode==='level'){R3.hemi.color.set(0xff1c10);R3.sun.color.set(0xff4a30);R3.sun.intensity=1.15;if(scene.fog){fogC=[scene.fog.color.clone(),scene.background&&scene.background.isColor?scene.background.clone():null];scene.fog.color.set(0x4a0805);if(fogC[1])scene.background.set(0x2a0403);}}}
// ---- darkness lies between the world and the names, so loot stays readable
// it is one small picture, painted once and then only moved and stretched, so the screen is not painted again for every step you take
let darkK='',darkR=0,darkS=0,darkC=null;function drawDark(){const T=G.tw,on=!!(G.mode==='level'&&T&&T.see&&G.state!=='title'),q=$('#dark');if(q.hidden===on)q.hidden=!on;if(!on)return;
  const [x,y]=project(P.x,P.y,.8),[x2]=project(P.x+T.see*.7,P.y-T.see*.7,.8),r=Math.round(Math.max(90,Math.abs(x2-x))),L=inLair(),k=innerWidth+','+innerHeight+L;
  if(k!==darkK||Math.abs(r/darkR-1)>.1){darkK=k;darkR=r;darkS=Math.ceil(Math.max(innerWidth,innerHeight)*2.4);const N=1024,n=N/darkS,R=r*(L?1.6:1.5);if(!darkC){darkC=document.createElement('canvas');darkC.width=darkC.height=N;darkC.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform';q.style.overflow='hidden';q.append(darkC);}
    const c=darkC.getContext('2d'),g=c.createRadialGradient(N/2,N/2,0,N/2,N/2,R*n);g.addColorStop(r*.55/R,'#02030800');g.addColorStop(r/R,L?'#0203088a':'#020308b8');g.addColorStop(1,L?'#020308c4':'#020308f2');c.clearRect(0,0,N,N);c.fillStyle=g;c.fillRect(0,0,N,N);darkC.style.width=darkC.style.height=darkS+'px';}
  const s=r/darkR,h=darkS*s/2,t=`translate(${Math.round(clamp(x,0,innerWidth))-h}px,${Math.round(clamp(y,0,innerHeight))-h}px) scale(${s})`;if(darkC._t!==t)darkC.style.transform=darkC._t=t;}
