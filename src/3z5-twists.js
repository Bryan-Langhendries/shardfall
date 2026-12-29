// ============================================================ twists that change what you do on a map, not only the numbers. crack: the ground opens where you are going, for you and for them. hoard: a treasure with a sleeping keeper, and it shrinks while you clear the rest
SIGILS.push(
  {id:'crack',name:'Breaking Ground',d:'The ground breaks open under everyone who fights. Keep moving, and lure monsters over the cracks',b:'30% increased Quantity',cost:2,quant:30,say:'Keep moving. The cracks burn monsters too'},
  {id:'hoard',name:'Guarded Treasure',d:'A hoard lies here with a sleeping keeper. It holds the most at the start and shrinks with every pack you kill',b:'Up to 12 extra drops',cost:2,say:'Take it now for the most, or later when it is safer'});
TWISTS.push('crack','hoard','crack','hoard','crack','hoard'); // as often as the six that only change numbers
const hasTwist=k=>G.mode==='level'&&G.modIds.includes(k);
// the acts have them too, always on the same levels
const ACTTW=['crack','hoard','moon','hunter','sand','dark'];const actTwist=L=>{if(L>LAST||L<6||L%5===0||L%10===1)return null;const n=Math.floor((L-1)/10)*7+[0,0,0,1,2,0,3,4,5,6][L%10];return L<8?'crack':ACTTW[n%6];};
const HOARD=[12,4],hoardN=()=>Math.round(lerp(HOARD[0],HOARD[1],clamp(G.kills/Math.max(1,G.mapTotal*.8),0,1)));
const hoardLv=()=>events.find(e=>e.type==='hoard');
// after the map is made: put the hoard on the way, far from the entrance and from the guardian
function placeTwist(spots){G.crackT=3;if(!hasTwist('hoard'))return;
  const ok=s=>Math.hypot(s[0]-World.boss.x,s[1]-World.boss.y)>World.boss.r+320&&events.every(e=>Math.hypot(e.x-s[0],e.y-s[1])>260),wide=s=>{let n=0;for(let i=0;i<8;i++)if(isOpen(s[0]+Math.cos(i*TAU/8)*95,s[1]+Math.sin(i*TAU/8)*95))n++;return n;};
  const l=spots.filter(ok).slice(0,60).sort((a,b)=>wide(b)-wide(a)),s=l[0]||spots[0];if(!s)return;
  // whoever stood there moves out: only the keeper and its guards sleep around the hoard
  for(const m of mobs)if(Math.hypot(m.x-s[0],m.y-s[1])<210)m.dead=true;mobs=mobs.filter(m=>!m.dead);
  const pack={awake:false,hoard:true},mix=Object.entries(G.realm.mix).filter(e=>!['bloater','wisp'].includes(e[0])),K=spawnMob('brute',s[0],s[1]-40,'rare',pack);
  K.name='Keeper of the Hoard';K.scale*=1.45;K.r*=1.3;K.hp=K.maxhp*=2;K.dmg*=1.2;K.extra=true;collide(K,K.r);
  for(let i=0;i<7;i++){const a=i*TAU/7,p=openNear(s[0]+Math.cos(a)*105,s[1]+Math.sin(a)*105,s[0],s[1]),m=spawnMob(wpick(mix),p[0],p[1],i<3?'magic':'normal',pack);m.extra=true;m.hp=m.maxhp*=1.4;collide(m,m.r);}
  events.push({type:'hoard',x:s[0],y:isOpen(s[0],s[1]+26)?s[1]+26:s[1],state:'idle',t:0,kind:null,r:165,kills:0,wave:0,mobs:mobs.filter(m=>m.pack===pack),pack,keeper:K});}
function stepHoard(e){const d=Math.hypot(P.x-e.x,P.y-e.y);
  if(e.state==='idle'){if(!e.said&&d<470&&los(P.x,P.y,e.x,e.y)){e.said=1;UI.banner('A hoard',`${hoardN()} treasures. Step into the ring and its keeper wakes`,'#ffd060',3);}
    if(d<e.r||e.pack.awake||e.mobs.some(m=>m.awake)){e.state='open';e.n=hoardN();e.at=G.kills/Math.max(1,G.mapTotal);e.pack.awake=true;for(const m of e.mobs)m.awake=true;SND.horn();G.trauma=Math.max(G.trauma,.35);UI.banner(e.keeper.name,`Slay it for ${e.n} treasures`,'#ffb040',2.4);}}
  else if(e.state==='open'&&e.keeper.dead){e.state='done';logHoard(e);UI.eventDone('hoard');SND.chest();FX.blast(e.x,e.y,150,'fire',true);const {r}=lootMult();
    for(let i=0;i<e.n;i++)after(.15+i*.1,()=>drop(e.x,e.y,i===0?'rare':wpick([['magic',26],['rare',26*r],['glimmer',30],['prism',4*r],['relic',.7*r*G.mod.relic]])));if(e.n>=9)after(.5,()=>dropShard(e.x,e.y));}}
// one crack: a warning on the ground, then it bursts and stays hot for a while. Monsters lose a share of their Life, so luring them pays at every level
const CRACKD=7,CRACKW=.95;
function crackAt(x,y,r){if(!isOpen(x,y))return;tele({k:'p',x,y,r,dur:CRACKW,stay:3,c:0xff6a20,dmg:CRACKD*.32*dmgScale(G.pw)*mapDmg()*learn()*G.mod.dmg});
  after(CRACKW,()=>{if(G.mode!=='level')return;FX.blast(x,y,r,'fire');SND.boom(.3);rumble(.1);if(P.life>0&&P.ifr<=0&&Math.hypot(P.x-x,P.y-y)<r+4)logAdd('hit'),hurt(CRACKD*dmgScale(G.pw)*mapDmg()*learn()*G.mod.dmg,'fire');
    const l=[];query(x,y,r,m=>{if(m.type!=='boss'&&m.born>.3)l.push(m);});for(const m of l)rawDmg(m,m.maxhp*(m.rar==='rare'?.05:m.rar==='magic'?.1:.2),'fire');logAdd('burn',l.filter(m=>m.dead).length);});}
function stepTwist(dt){if(G.blood||G.mode!=='level'||G.state!=='play')return;for(const e of events)if(e.type==='hoard')stepHoard(e);
  if(!hasTwist('crack')||(G.crackT-=dt)>0)return;let near=0;query(P.x,P.y,520,m=>{if(m.awake)near++;});if(!near||G.cleared||duelNow()){G.crackT=.5;return;}G.crackT=G.bossAwake?3.6:rnd(2.1,2.8);
  // the first one opens where you are heading, the others beside your way
  const [x,y]=lead(.55),a=Math.atan2(P.my||rnd(-1,1),P.mx||rnd(-1,1));crackAt(x,y,82);for(const s of [1,-1]){const b=a+s*rnd(.7,1.5),d=rnd(130,215);after(rnd(.12,.4),()=>crackAt(P.x+Math.cos(b)*d,P.y+Math.sin(b)*d,rnd(58,78)));}}
// how much is still in the hoard, in the corner of the screen: one coin for each treasure, and the ones you lost go dark
function hoardHud(){const q=$('#hoardH'),e=hasTwist('hoard')&&hoardLv(),n=!e||e.state==='done'?-1:e.n||hoardN();if(hudC.ho===n)return;const was=hudC.ho;hudC.ho=n;q.hidden=n<0;if(n<0)return;
  q.innerHTML=`<b class="num">${n}</b><div>${Array.from({length:HOARD[0]},(_,i)=>`<i class="${i<n?'on':i<was?'lost':''}"></i>`).join('')}</div>`;q.title='Treasures left in the hoard. It shrinks as you kill';}
// the treasure itself: gold heaped around the chest, one piece fewer each time
function hoardGold(e,t){const n=e.n||hoardN();if(e.shown===undefined)e.shown=n;if(e.shown>n){const a=(e.shown-1)*TAU/HOARD[0];FX.ring(e.x+Math.cos(a)*62,e.y+Math.sin(a)*62,26,0xffd060);e.shown--;}
  for(let i=0;i<n;i++){const a=i*TAU/HOARD[0],s=i%3?1.5:1.9;R3.gem.put((e.x+Math.cos(a)*62)*U,.3+Math.sin(t*2+i)*.05,(e.y+Math.sin(a)*62)*U,a+t*.4,s,null,[1.9,1.25,.3,1.2]);}}

// ============================================================ the play log: what really happens on maps with and without a twist, kept with the hero. It leaves this page only when somebody copies it
const LOGK={none:'No twist',crack:'Breaking Ground',hoard:'Guarded Treasure',moon:'Blood Moon',hunter:'The Hunter',sand:'Hourglass',dark:'Lights Out',other:'Other twists or harder'},LOGF=['n','done','dead','time','good','hit','burn','took','sum','at'];
const logRow=k=>{const l=prog.log||(prog.log={});return l[k]||(l[k]=Object.fromEntries(LOGF.map(f=>[f,0])));};
const logKey=()=>G.mode!=='level'||!G.info||G.info.side?null:ACTTW.find(k=>G.modIds.includes(k))||(G.modIds.length?'other':'none');
function logAdd(f,v=1){const k=logKey();if(k&&v)logRow(k)[f]+=v;}
function logHoard(e){logAdd('took');logAdd('sum',e.n);logAdd('at',Math.round(100*(e.at||0)));}
function loadLog(l){prog.log={};if(l&&typeof l==='object')for(const k in LOGK)if(l[k]&&typeof l[k]==='object'){const r=logRow(k);for(const f of LOGF)if(Number.isFinite(l[k][f])&&l[k][f]>0)r[f]=l[k][f];}}
const per=(a,b,d=1)=>b?(a/b).toFixed(d).replace(/\.0$/,''):'-';
function logPage(){const l=prog.log||{},ks=Object.keys(LOGK).filter(k=>l[k]&&l[k].n),c=l.crack,h=l.hoard;
  return `<h2 style="font-size:28px">Play log</h2><p class="lab" style="margin:4px 0 14px">What happened on your maps since this version, for this hero.</p>${ks.length?`<table class="plog"><tr><th>Maps</th><th>Played</th><th>Cleared</th><th>Deaths a map</th><th>Time</th><th>Good drops a map</th></tr>${ks.map(k=>{const r=l[k];return `<tr><td>${LOGK[k]}</td><td>${r.n}</td><td>${Math.min(100,Math.round(100*r.done/r.n))}%</td><td>${per(r.dead,r.n)}</td><td>${r.done?mmss(Math.round(r.time/r.done)):'-'}</td><td>${per(r.good,r.n)}</td></tr>`;}).join('')}</table>`:'<p>Nothing yet. Play a map and come back.</p>'}
  ${c&&c.n?`<p style="margin:12px 0 0"><b>Cracks:</b> they hit you ${per(c.hit,c.n)} times a map and killed ${per(c.burn,c.n)} monsters a map.</p>`:''}${h&&h.n?`<p style="margin:6px 0 0"><b>Hoards:</b> you took ${h.took} of ${h.n}${h.took?`, with ${per(h.sum,h.took)} of 12 treasures left. You woke the keeper with ${per(h.at,h.took,0)}% of the map slain`:''}.</p>`:''}
  <p class="lab" style="margin:12px 0 16px">Good drops are rare items and better.</p><div class="rowx"><button class="btn pri" data-setback>Back</button>${ks.length?'<button class="btn" data-logcopy>Copy to share</button>':''}</div><textarea id="logT" readonly hidden></textarea>`;}
function openLog(){$('#set').classList.add('wide');$('#set').innerHTML=logPage();}
const logText=()=>{const l=prog.log||{},A=ascNow();return [`Mistgrave ${$('#ver').textContent}, ${A?A.n||A.name:prog.look}, level ${prog.level}`,...Object.keys(LOGK).filter(k=>l[k]).map(k=>LOGK[k]+': '+LOGF.map(f=>f+' '+Math.round(l[k][f])).join(', '))].join('\n');};
function copyLog(){const t=logText(),q=$('#logT'),hand=()=>{q.hidden=false;q.value=t;q.focus();q.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}if(ok){q.hidden=true;toast('Copied. Paste it in a message');}else toast('Select the text below and copy it');};
  try{navigator.clipboard.writeText(t).then(()=>toast('Copied. Paste it in a message'),hand);}catch(e){hand();}}
