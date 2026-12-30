// ============================================================ sound: recordings, not synthesis. One file holds every clip, music streams from its own files
const Au={ctx:null,buf:null,last:{},prev:{},live:0,mood:0,off:0,tracks:{},cur:null,war:0,duckT:0,duckK:1};
const FAMILY={};for(const k in CLIPS){const m=k.match(/^(.*?[a-zA-Z])\d$/),f=m?m[1]:k;(FAMILY[f]=FAMILY[f]||[]).push(k);}
function initAudio(ctx){
  if(Au.ctx){if(Au.ctx.state!=='running'&&Au.ctx.resume){const r=Au.ctx.resume();if(r)r.catch(()=>{});}return;}
  const C=ctx||new (window.AudioContext||window.webkitAudioContext)();Au.ctx=C;
  const glue=C.createDynamicsCompressor();glue.threshold.value=-15;glue.knee.value=12;glue.ratio.value=3.2;glue.attack.value=.006;glue.release.value=.16;
  const lim=C.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.09;
  const out=C.createGain();out.gain.value=.86;glue.connect(lim);lim.connect(out);out.connect(C.destination);
  Au.sfx=C.createGain();Au.loot=C.createGain();Au.fight=C.createGain();Au.fight.connect(Au.sfx);Au.sfx.connect(glue);Au.loot.connect(glue);Au.cur1=Au.fight;
  // the hall around you: short early reflections and a dark tail
  const L=C.sampleRate*1.5|0,ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const k=i/L,a=.42*(1-k)+.05;y+=((Math.random()*2-1)-y)*a;d[i]=y*Math.pow(1-k,4)*(i<C.sampleRate*.012?0:1);}for(let i=0;i<7;i++)d[(C.sampleRate*(.013+.011*i+.004*c*(i%3)))|0]+=.5/(1+i);}
  Au.rev=C.createConvolver();Au.rev.buffer=ir;Au.revG=C.createGain();Au.rev.connect(Au.revG);Au.revG.connect(glue);
  setVolumes();
  if(!ctx)fetch('audio/sfx.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)).then(useClips).catch(()=>{});
  if(!ctx)fetch('audio/loot9.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)).then(b=>{Au.shift2=mark(b);Au.buf2=b;}).catch(()=>{});
  if(!ctx)fetch('audio/salvage1.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)).then(b=>{Au.buf3=b;}).catch(()=>{});
}
// the file opens with a marker, so a decoder that adds a little silence at the front cannot shift the clips
const mark=b=>{const d=b.getChannelData(0),n=b.sampleRate*.3|0;let i=0;while(i<n&&Math.abs(d[i])<.25)i++;return i<n?i/b.sampleRate-.1:0;};
function useClips(b){Au.shift=mark(b);Au.buf=b;}
// one of the four big drop sounds. They were mixed with their own hall, so they stay out of the shared one
const big=(k,v,o)=>{if(!Au.buf2)return false;clip(k,v,{fix:1,rev:0,top:1,...o});return true;};
function setVolumes(){if(!Au.ctx)return;const t=Au.ctx.currentTime,m=opt.mute?0:1,s=opt.sfx*opt.sfx*m,l=opt.loot*opt.loot*m;Au.sfx.gain.setTargetAtTime(s*.7,t,.03);Au.loot.gain.setTargetAtTime(l*1.05,t,.03);Au.revG.gain.setTargetAtTime(Math.max(s,l)*.8,t,.03);}
function showMute(){$('#snd').hidden=!opt.mute;}
function muteAll(on){opt.mute=on;initAudio();setVolumes();showMute();if(!on)toast('Sound on',1200);}
const SALV=1,now=()=>Au.ctx.currentTime;
// limits how often one sound may start, so a hundred kills never turn into mush
function gate(k,s){const t=now();if(t-(Au.last[k]??-9)<s)return false;Au.last[k]=t;return true;}
// the same recording played backwards, made once
function backward(k,c){const M=Au.backs||(Au.backs={});if(M[k])return M[k];const b=Au.buf,R=b.sampleRate,a=Math.max(0,(c[0]+Au.shift)*R|0),n=c[1]*R|0,o=Au.ctx.createBuffer(b.numberOfChannels,n,R);for(let h=0;h<b.numberOfChannels;h++){const x=b.getChannelData(h),y=o.getChannelData(h);for(let i=0;i<n;i++)y[i]=x[a+n-1-i]||0;}return M[k]=o;}
// how full the fight sounds right now. Every fight sound adds to it and it drains in half a second. The fuller it is, the softer the next one, and small details drop out, so ten things at once are heard as one fight
// CLEAR sounds are the ones you need to hear, and they are never softened
const CLEAR=new Set(['frenzyEnd','heavy','windup','hurt','death','levelUp','warn','horn','bossDie','step','ui','open','talk','page','flask','shrine','portal','streak','node','keystone','rank','trophy']);
function crowd(v){const t=now()+Au.off,h=(Au.heat||0)*Math.exp(-Math.max(0,t-(Au.heatT||0))/.42),k=1/(1+Math.max(0,h-.45)*1.5);if(v*k<.15&&h>.45)return 0;Au.heat=h+v*k;Au.heatT=Math.max(t,Au.heatT||0);return v*k;}
// play a recording. Families such as metal0..3 never repeat the same take twice in a row
function clip(name,v=1,o={}){
  const f=FAMILY[name];if(!Au.buf||!f||(Au.live>(Au.cur1===Au.fight&&!Au.clear?20:44)&&!o.top)||CLIPS[f[0]][2]&&!Au.buf2)return;if(Au.cur1===Au.fight&&!Au.clear&&!(v=crowd(v)))return;const C=Au.ctx;let k=f[Math.random()*f.length|0];if(f.length>1&&k===Au.prev[name])k=f[(f.indexOf(k)+1)%f.length];Au.prev[name]=k;
  const c=CLIPS[k],r=(o.rate||1)*(o.fix?1:rnd(.94,1.06)),t=now()+(o.at||0)+Au.off,len=Math.min(c[1]-(o.from||0),(o.len||99)*r)/r,s=C.createBufferSource(),g=C.createGain();
  const B=c[2]&&Au.buf2?1:0;s.buffer=o.back?backward(k,c):B?Au.buf2:Au.buf;s.playbackRate.value=r;v*=o.fix?1:rnd(.86,1.1);const a=o.a||0;if(a){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);}else g.gain.setValueAtTime(v,t);
  if(o.len&&o.len<c[1]/r){g.gain.setValueAtTime(v,t+Math.max(a,len*(o.hold??.35)));g.gain.exponentialRampToValueAtTime(.001,t+len);}
  let n=s;if(o.lp||o.hp){const q=C.createBiquadFilter();q.type=o.hp?'highpass':'lowpass';q.frequency.value=o.lp||o.hp;q.Q.value=.6;n.connect(q);n=q;}n.connect(g);n=g;
  if(o.pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);n.connect(p);n=p;}n.connect(Au.cur1);if(o.rev!==0){const e=C.createGain();e.gain.value=o.rev??.16;n.connect(e);e.connect(Au.rev);}
  Au.live++;s.onended=()=>Au.live--;s.start(t,o.back?Math.max(0,c[1]-len*r):c[0]+(B?Au.shift2:Au.shift)+(o.from||0),len*r);
}
function duck(k,t){Au.duckK=k;Au.duckT=t;if(k<.35){const f=Au.fight.gain;f.cancelScheduledValues(now());f.setTargetAtTime(.45,now(),.03);f.setTargetAtTime(1,now()+t*.6,.25);}}
const side=()=>rnd(-.35,.35);
// the last sound each kind of monster makes: clip, speed, loudness, and how many seconds before any monster may cry out again
const DIES={gnasher:['goblin',.8,.2,1.6],husk:['zombie',.82,.2,1.6],spitter:['antlion',1.15],brute:['minotaur',.92],bloater:['zombie',.75],hexer:['grave',1.1],leaper:['antlion',1.3],archer:['skeleton',1],shaman:['goblin',.72],wisp:['wyvern',1.35],boss:['minotaur',.6]};

// what each kind of monster is made of: F flesh, B bone, S stone and armour, G slime, W light
const MADE={gnasher:'F',husk:'F',shaman:'F',leaper:'G',spitter:'G',bloater:'G',archer:'B',hexer:'B',brute:'S',wisp:'W',boss:'S'};
// drop sounds: clip, loudness, seconds until its blow falls, shortest time between two, how far the music steps back
const FALLS={magic:['dropM',.24,0,.4],glimmer:['dropG',.28,0,.35],rare:['dropR',.4,0,.25],fine:['dropU',.74,.16,.3,.5],glyph:['dropU',.74,.16,.3,.5],prism:['dropP',.7,.3,.4,.5],shard:['dropS',.6,0,.35,.6],shardTop:['dropT',.95,.5,0,.12],relic:['dropX',1,.62,0,.08],relicSet:['dropY',1.05,.62,0,.05]};

const DRANK={magic:1,glimmer:1,rare:2,fine:4,glyph:5,prism:4,shard:3,shardTop:5,relic:6,relicSet:6};
const Synth={
  hit(){if(gate('hit',.16))clip('slap',.2,{pan:side(),rev:.05,lp:2600,rate:.92});},
  // a body going down: what it is made of decides how it breaks. A pack that falls as one gets one deep blow instead of ten small ones
  kill(n,type,big){if(!Au.buf2)return Synth.kill0(n,type);
    if(big&&gate('killX',.3)){clip('killX',.74,{rev:.06,pan:side()*.4});Au.last.kill=now()+.12;}
    else if(n>=5&&gate('killP',.45)){clip('killP',clamp(.46+n*.014,.5,.72),{rev:.05,rate:1.06-Math.min(.16,n*.008)});clip('kill'+(MADE[type]||'F'),.42,{pan:side(),rev:.05,at:.02});if(n>=12&&gate('kroar',1.5))clip('slam',.22,{rate:.95,len:.9});}
    else if(gate('kill',.13)){const k=Math.min(1,n/6);clip('kill'+(MADE[type]||'F'),.6+.16*k,{rate:1.07-.12*k,pan:side(),rev:.05});if(n>1)clip('killF',.34,{pan:side(),at:.028,rev:.04});}
    const d=DIES[type];if(d&&gate('cry',d[3]||1.1))clip(d[0],(d[2]||.34)*.9,{rate:d[1]*rnd(.92,1.08),pan:side(),len:.7,hold:.4,lp:3000,at:.02});},
  kill0(n,type){if(!gate('kill',.055))return;const k=Math.min(1,n/12);clip('thump',.72+.2*k,{rate:1.06-.2*k,pan:side(),rev:.1});clip('punch',.3+.14*k,{pan:side(),rate:.92,rev:.05,lp:3200});},
  streak(i){clip('drum',.42+.05*i,{rate:1-.03*i});if(i>1)clip('warcry',.16,{len:1.4,at:.05,rev:.4});},
  // what a thing sounds like when it hits the floor. Every kind of drop has its own, and the blow falls when the item lands, dur seconds from now
  drop(t,dur=0){const [k,v,h,g,d]=FALLS[t]||FALLS.rare;const T=now()+Au.off,rk=DRANK[t]??3;if(g&&rk<(Au.dr||0)&&T-(Au.dT||0)<.7||g&&!gate('d'+k,g))return;Au.dr=rk;Au.dT=T; // a small drop stays quiet right after a better one
    if(d)duck(d,d<.1?2.6:1.4);const o={at:Math.max(0,dur-h),rate:g&&rk<3?rnd(.94,1.08):1};if(h&&!dur)o.from=h-.03;if(big(k,v,o))return;
    if(t==='magic')clip('tick',.3);else if(t==='glimmer')clip('gem',.8);else{clip('metal',.55,{rate:.9,rev:.3});clip('plateH',v*.7,{rate:.72,rev:.6});clip('drum',v*.6);}},
  // Starforged: the same hit with lightning on top. Everything is sucked away while the item flies, and the blow falls when it lands
  // put down by hand: the same sound without the long breath before it, so the blow still falls on the landing
  toss(t){duck(.08,2.6);const o={from:.62-TOSS,a:.05};if(big(t==='star'?'dropZ':'dropX',t==='star'?1.15:1,o))return;if(t==='star')Synth.starLand();else Synth.drop('relic');},
  starSwell(){duck(.05,4.2);if(big('dropZ',1.15,{at:.63})){Au.starAt=performance.now();return;}clip('gate',.6,{rate:.72,a:.5,rev:.5});clip('fire',.4,{at:.55,rate:.6,a:.3});},
  starLand(){duck(.05,3);if(Au.buf2&&performance.now()-(Au.starAt||0)<4000)return;if(big('dropZ',1.15))return;clip('drumX',1,{fix:1});clip('gong',.8,{rate:.85,rev:.7});clip('quake',.65,{rate:.8});clip('thunder',.55,{at:.05,rev:.5});clip('anvil',.7,{at:.02,rate:.7,rev:.8});clip('glassH',.45,{at:.06,rate:.7,rev:.6});clip('heal',.5,{at:.35,rate:.8,rev:.6});},
  bow(big){if(gate('bow',.05)){clip('shoot',big?.34:.2,{rate:big?rnd(.82,.92):rnd(1.15,1.35),len:.4});clip('swing',big?.16:.07,{rate:big?1.2:1.8,len:.2});}},
  arrowHit(){if(gate('arrh',.07))clip('chop',.12,{rate:rnd(1.5,1.9),pan:side(),len:.18});},
  shield(){if(gate('shield',.12))clip('glass',.3,{rate:1.25,len:.3,pan:side()});},
  trapSet(){clip('latch',.4,{rate:.8});clip('chop',.22,{rate:.8,at:.05});clip('thump',.3,{at:.05});},
  deny(){clip('wood',.7,{rate:.8,len:.2});},
  shatter(){clip('glassH',.7,{rev:.3});clip('shard',.45,{at:.06});clip('shard',.35,{at:.13,rate:.85});clip('soft',.4);},
  levelUp(){duck(.35,1.6);clip('lvl',.75,{fix:1,rev:.3});clip('drum',.6,{rate:1.05});},
  hurt(k){if(!gate('hurt',.1))return;const v=clamp(.3+k*1.6,.3,.75);clip('punch',v,{rate:.85});if(k>.08&&gate('cryme',.5))clip('manh',clamp(.2+k,.2,.5));},
  death(){duck(.1,2.5);clip('mand',.7,{fix:1,rev:.4});clip('thump',.6,{at:.5,rate:.8});clip('drumX',.6,{at:.15,rate:.8});},
  boom(v=1){if(!gate('boom',.06))return;clip('quake',.62*v,{rate:rnd(1,1.2),len:1.1});clip('rock',.5*v,{rate:.7});clip('fire',.42*v,{rate:.8,pan:side()});},
  nova(){clip('ice',.55,{rate:1.05});clip('shard',.22,{at:.05,rate:.8});clip('soft',.25,{rate:.8});},
  // three parts of one spark: the snap with body, a bright crackle on top, and now and then a last fizz after it
  spark(){if(!gate('spark',.05))return;const p=side();clip('shock',.62,{rate:rnd(1.05,1.25),len:.3,pan:p,hp:160,rev:.1});clip('shock',.34,{rate:rnd(1.9,2.3),len:.2,at:.035,pan:-p,hp:1400,rev:.05});if(gate('sparkF',.16)){clip('elL',.3,{rate:rnd(1.15,1.35),len:.34,pan:p,rev:.08});clip('shock',.22,{rate:rnd(1.6,2),from:.08,len:.16,at:.12,pan:p,hp:1800,rev:.05});}},
  meteorFall(){clip('fire',.4,{rate:.65,a:.25});},
  arc(){if(!gate('arc',.05))return;clip('shock',.5,{rate:rnd(1,1.25),len:.4,pan:side()});if(gate('arcT',.5))clip('thunder',.18,{rate:1.4,len:.7});},
  cyclone(){clip('burn',.4,{rate:.9});clip('swing',.4,{rate:.7});},
  well(){clip('blink',.5,{rate:.6});clip('stone',.3,{rate:.7,a:.2,len:1.3});},
  implode(){clip('quake',.55,{rate:1.1,len:.9});clip('slam',.3,{len:.8});},
  lance(){clip('shoot',.5,{rate:.75});clip('shock',.32,{rate:.7,len:.5});},
  mine(k){clip('anvil',.34,{rate:rnd(1.25,1.45),len:.35});clip('rock',.4,{rate:rnd(1,1.2),at:.01});if(k)clip('glassH',.3,{at:.02,rev:.4});},
  totem(){clip('wood',.6,{rate:.75});clip('rock',.35);clip('shock',.2,{at:.1,len:.3});},
  strike(){if(!gate('strike',.07))return;clip('thunder',.42,{rate:rnd(1.15,1.35),len:.9,rev:.3});clip('shock',.4,{rate:rnd(.7,.85),len:.35});clip('slam',.26,{rate:1.1,len:.5});},
  fbolt(){if(gate('fbolt',.05)){clip('shard',.26,{rate:rnd(.95,1.15),len:.4,pan:side()});clip('shoot',.2,{rate:1.25,len:.25});}},
  icicle(){if(gate('icicle',.09))clip('shard',.17,{rate:rnd(.8,1.1),len:.35,pan:side()});},
  ball(){if(gate('ball',.08)){clip('shock',.3,{rate:.8,len:.35,a:.03,pan:side()});clip('blink',.12,{rate:1.3,len:.3});}},
  flame(){if(gate('flame',.17))clip('fire',.24,{rate:rnd(1,1.2),len:.5,hold:.4,a:.04});},
  burn(){if(gate('burnA',.4))clip('burn',.28,{rate:rnd(.85,1),len:.8});},
  slam(n){if(!gate('slam',.08))return;if(Au.buf2){clip('slamB',n?.8:.6,{rate:rnd(1.02,1.12),len:.8,pan:side(),rev:.1});return;}clip('slam',.34,{len:.45});},
  grip(){clip('blink',.45,{rate:.55});clip('swing',.4,{rate:.5});clip('chop',.25,{at:.12,rate:.7});},
  quake(){if(Au.buf2){clip('slamB',.95,{rate:.92,rev:.14});clip('quake',.45,{rate:rnd(.9,1.05),len:.9});return;}clip('quake',.55,{len:.9});},
  blades(){if(gate('blades',.06)){clip('swing',.32,{rate:rnd(1.2,1.4),pan:side()});clip('metal',.1,{rate:1.4,len:.25});}},
  zap(){if(gate('zap',.1))clip('shock',.17,{rate:rnd(1.5,1.9),len:.16,pan:side()});},
  cinder(){if(gate('cinder',.06)){clip('fire',.34,{rate:rnd(1.35,1.6),len:.35,pan:side()});clip('shoot',.16,{rate:1.2,len:.25});}},
  phoenix(){clip('wyvern',.4,{rate:1.15,rev:.35});clip('fire',.45,{rate:.75});clip('burn',.3);},
  tempest(){clip('thunder',.5,{rate:.8,rev:.4});clip('blink',.25,{rate:.7});},
  cleave(n){if(!gate('cleave',.06))return;clip('swing',.42,{rate:rnd(.8,.95),pan:side()});if(n)clip('chop',.2+.03*Math.min(6,n),{at:.03,rate:rnd(.85,1)});},
  // the Warrior: weight first, then steel
  steel(n){if(!gate('steelC',.05))return;clip('swing',.32,{rate:rnd(1.05,1.25),pan:side(),len:.3});if(n){clip('chop',.2+.02*Math.min(6,n),{at:.02,rate:rnd(.9,1.1),pan:side()});if(gate('steelT',.12))clip('thump',.24,{at:.01,rate:1.1});}},
  greatSwing(n){if(!gate('grsw',.08))return;clip('swing',.6,{rate:rnd(.55,.65),len:.6});if(n){clip('chop',.4,{at:.05,rate:rnd(.62,.74)});clip('slamB',.62,{at:.04,rate:rnd(.98,1.1),len:.7});}},
  whirl(n){if(!gate('whirl',.11))return;clip('swing',.4,{rate:rnd(.78,.9),pan:side(),len:.42});if(n)clip('chop',.16+.02*Math.min(6,n),{at:.03,rate:rnd(.85,1.05),pan:side()});},
  // links that run out and snap tight
  chain(v=1,n=0){if(!gate('chain',.09))return;clip('swing',.3*v,{rate:rnd(.8,.95),len:.36});for(let i=0;i<3;i++)clip('maille',.2*v,{at:.03+i*.045,rate:rnd(1.05,1.3),pan:side()});if(n){clip('chop',.2+.02*Math.min(6,n),{at:.07,rate:rnd(.8,.95),pan:side()});clip('metal',.16*v,{at:.1,rate:rnd(.7,.85)});}},
  axes(){if(!gate('axes',.1))return;clip('swing',.42,{rate:.85,len:.4});clip('swing',.26,{at:.05,rate:1.1,pan:side(),len:.35});},
  bash(n){if(!gate('bash',.09))return;clip('swing',.3,{rate:.75,len:.3});if(n){clip('plateH',.4,{at:.03,rate:rnd(.66,.76),len:.4});clip('slamB',.6,{at:.02,rate:rnd(1.1,1.22),len:.55});}},
  shieldThrow(){clip('swing',.5,{rate:.72,len:.5});clip('leather',.3,{rate:.9});},
  shieldHit(){if(!gate('shHit',.05))return;clip('plateH',.24,{rate:rnd(.85,1),len:.3,pan:side()});clip('chop',.2,{at:.01,rate:.9});},
  shieldBack(){clip('leather',.36,{rate:1.05});clip('thump',.22,{rate:1.2});},
  block(){if(!gate('blk',.1))return;clip('plateH',.32,{rate:rnd(.9,1.05),len:.3});clip('thump',.26,{rate:1.15});},
  wallUp(){clip('plateH',.4,{rate:.62,len:.6,rev:.2});clip('slam',.4,{rate:.85,len:.7});clip('thump',.5,{rate:.75});},
  roar(){duck(.6,.7);clip('warcry',.5,{rate:.85,rev:.35});clip('drumX',.4,{rate:.9});},
  quake2(v=1){if(!gate('quake2',.07))return;if(!Au.buf2){clip('quake',.42*v);return;}if(v>=.95&&gate('quakeH',.6)){clip('heavyB',.95,{rev:.15});}else clip('slamB',.35+.6*v,{rate:rnd(1.1,1.2)-.18*v,len:v<.5?.5:1.1,pan:side()*.6,rev:.1});},
  // a heavy skill: strength is gathered first, then one blow you feel
  windup(el,t){if(el==='void'||el==='shade'||el==='poison'){clip('draw',.42,{rate:.72});clip('leather',.35,{at:.05,rate:.8});}else clip(el==='fire'?'fire':el==='frost'?'ice':'shock',.34,{rate:.6,a:t*.6,len:t+.15});clip('swing',.5,{back:1,rate:.6,at:Math.max(0,t-.45),len:.45,rev:.2});},
  heavy(v=1){if(Au.buf2)clip('heavyB',1.15*v,{rev:.12});else clip('slam',.55*v);},
  // the Rogue: short, dry and close. Steel, cloth and breath, no magic hum
  stab(n){if(!gate('stab',.05))return;clip('swing',.26,{rate:rnd(1.45,1.7),pan:side(),len:.22});if(n)clip('slice',.24,{at:.02,rate:rnd(1.05,1.25),pan:side(),len:.3});},
  knives(){clip('draw',.34,{rate:1.35,len:.4});for(let i=0;i<3;i++)clip('swing',.2,{at:i*.035,rate:rnd(1.5,1.9),pan:side(),len:.2});},
  throwK(){if(gate('throwK',.07)){clip('swing',.26,{rate:rnd(1.6,1.95),pan:side(),len:.2});clip('tick',.1,{rate:1.3});}},
  gas(){clip('pot',.42,{rate:1.15,len:.4});clip('burn',.32,{at:.04,rate:.6,hp:900,len:1.6,a:.08});},
  vburst(k=1){clip('pot',.4*k,{rate:.8});clip('thump',.5*k,{rate:.8});clip('burn',.4*k,{at:.02,rate:.75,hp:700,len:.8});clip('slap',.3*k,{at:.05,rate:.7});},
  clones(){clip('blink',.3,{rate:.75,rev:.2});for(let i=0;i<3;i++)clip('cloth',.4,{at:i*.05,rate:rnd(1,1.25),pan:side()});clip('draw',.24,{at:.08,rate:1.3,len:.4});},
  swap(i){if(!gate('swap',.2))return;clip('cloth',.4,{rate:1.2});if(i){clip('maille',.5,{at:.04});clip('ward',.3,{at:.03,rate:1.2});}else{clip('draw',.5,{at:.04,rate:1.1});}},
  smoke(){clip('pot',.4,{rate:.9,len:.4});clip('burn',.42,{at:.03,rate:.45,lp:2400,len:1.8,a:.05});clip('cloth',.4,{at:.05,rate:.8});},
  myriad(){duck(.5,1.2);clip('draw',.5,{rate:.9});clip('blink',.4,{rate:.5,rev:.35});clip('swing',.4,{at:.1,rate:.6});},
  shade(n){if(!gate('shade',.055))return;clip('swing',.2,{rate:rnd(1.15,1.45),pan:side(),len:.26});if(n)clip('slice',.2,{at:.02,rate:rnd(.95,1.2),pan:side(),len:.3});},
  // one flash: the air is sucked away, then the cut and the body behind it. n is how long the chain is, fast is Blade Frenzy
  // the blast on top is made of whatever the skill deals: fire, ice, lightning, poison or shadow
  flash(n=0,fast){if(!gate('flash',.05))return;if(!Au.buf2){clip('slice',.8);return;}const k=Math.min(1,n/14),p=side(),el={fire:'elF',frost:'elI',bolt:'elL',poison:'elP'}[pEl('shade')],w=n%4===3;clip('flashB',(fast?.62:.78)+.12*k+(w?.1:0),{rate:(fast?1.08:1)+.1*k-(w?.08:0),pan:p*.8,rev:.09});
    if(el)clip(el,(fast?.24:.34)+.08*k,{rate:1.25,hp:220,pan:-p,rev:.1,len:.34,hold:.4});
    // the blade itself, thin and quick on top of the blast
    clip('slice',.13,{rate:rnd(1.15,1.35),pan:p,len:.2,rev:.05});},
  // Blade Frenzy starts with a drawn blade and ends in one heavy blow
  frenzy(){clip('draw',.5,{rate:1.15});clip('swing',.6,{back:1,rate:.8,rev:.3});clip('warcry',.1,{len:.5,rate:1.2,rev:.4});},
  frenzyEnd(){duck(.5,.8);if(Au.buf2)clip('flashX',1.05,{top:1,rev:.15});else clip('slam',.6);},
  rush(){clip('swing',.45,{rate:.75});clip('slice',.4,{at:.05,rate:.85});clip('cloth',.4);},
  katana(){clip('draw',.5,{rate:1.1,len:.6});clip('slice',.5,{at:.05,rate:.75,rev:.2});},
  leap(){clip('swing',.45,{rate:.6});clip('cloth',.5);},
  crash(){clip('slam',.5,{len:.9});clip('rock',.42,{rate:.75});clip('plateH',.2,{rate:.8,len:.4});},
  guard(){clip('ward',.55,{rate:.75,rev:.4});clip('blink',.3,{rate:.6});},
  harrow(){clip('stone',.55,{rate:1,len:1});clip('quake',.45,{rate:1.15,len:.8});clip('graA',.2,{rate:1.3,len:.5});},
  flask(){clip('drink',.6);clip('potionI',.4,{at:.02});},
  dash(){if(!gate('dash',.05))return;clip('swing',.4,{rate:1.15});clip('cloth',.45);},
  // currency drops into a purse, gear goes into the pack. Each kind of gear sounds like what it is made of
  coin(big){if(!gate(big?'coinB':'coin',big?.3:.16))return;if(!Au.buf2)clip('purse',.4,{rate:rnd(1,1.15),len:.35});else clip(big?'pickS':'pickC',big?.55:.42,{top:1,rev:.04});},
  // salvage: one recording that bryan made. A whole pile sounds once, a little fuller than a single item
  salvage(g=1,n=1){if(!gate('salvage',.05))return;if(!Au.buf3){clip('pickS',.55,{top:1,rev:.04});return;}const C=Au.ctx,s=C.createBufferSource(),v=C.createGain();s.buffer=Au.buf3;s.playbackRate.value=rnd(.98,1.02);v.gain.value=SALV*(n>1?1.12:1);s.connect(v);v.connect(Au.cur1);Au.live++;s.onended=()=>Au.live--;s.start(now()+Au.off);},
  // Orsa at the anvil
  craft(k){
    if(k==='temper'||k==='reforge'){const n=k==='temper'?2:3;for(let i=0;i<n;i++)clip('anvil',.55+.1*i,{at:i*.3,rate:k==='temper'?1.05:.9,rev:.3});clip('ice',.2,{at:n*.3+.02,rate:1.3,hp:900});}
    else if(k==='exalt'){duck(.3,1.6);clip('anvil',.6,{rate:.95,rev:.4});if(!big('dropS',.85,{at:.12})){clip('glass',.4,{at:.06,rate:.8,rev:.4});clip('heal',.5,{at:.12,rev:.4});}}
    else{clip('graA',.5,{len:.9,a:.1});clip('quake',.6,{at:.6,rate:.8});clip('anvil',.6,{at:.6,rate:.65,rev:.6});clip('burn',.45,{at:.62});}},
  // the altar: something wakes, the stone beats faster, then one blow. What follows is good or bad news
  altar(){duck(.15,2.4);clip('stone',.6,{rate:.6,rev:.4});clip('graA',.45,{at:.1,rate:.6,len:1.3,rev:.4});for(const [t,v] of [[.1,.5],[.5,.6],[.85,.7],[1.12,.8],[1.33,.85],[1.5,.9]])clip('thump',v,{at:t,rate:.7});clip('swing',.6,{back:1,rate:.5,at:1.1,len:.6,rev:.3});},
  verdict(k){clip('quake',.6,{rate:.8});clip('slam',.45,{rate:.75,len:.9,rev:.4});if(k==='top'){Synth.drop('relic');clip('fire',.4,{rate:.7,rev:.4});clip('drumX',.6);}else if(k==='gift'){Synth.drop('rare');clip('fire',.4,{rate:.8,rev:.3});}else if(k==='less'){clip('burn',.5,{rate:.6});clip('rock',.4,{at:.05,rate:.6});}else if(k==='gone')this.shatter();},
  lid(){clip('chest',.45,{rate:1.1});clip('purse',.3,{at:.08});clip('drum',.25,{at:.35,rate:1.2});},
  equip(slot){if(slot==='weapon'){clip('draw',.5);clip('latch',.3,{at:.12});}else if(slot==='armor'||slot==='helm'||slot==='off'){clip('armor',.5);clip('maille',.45,{at:.09});clip('belt',.35,{at:.2});}else if(slot==='gloves'||slot==='boots'){clip('leather',.36);clip('belt',.25,{at:.14});}else{clip('gem',.5);clip('cloth',.3,{at:.05});}},
  buy(){clip('coins',.6);clip('cloth',.3,{at:.2});},
  // only Pell asks what you want to buy. Maerin has a line of her own, and the others are heard at their work
  talk(who){if(who==='trade')clip('vm',.6,{fix:1,rate:1.03,rev:.06});
    else if(who==='sage'&&Au.buf2)clip('vsage',.6,{fix:1,rev:.06});
    else if(who==='smith'){clip('metal',.4,{rate:.7,lp:2200,len:.25});clip('plank',.6,{rate:.9});clip('metal',.3,{rate:.75,lp:2200,len:.22,at:.32});clip('plank',.45,{rate:.95,at:.32});}
    else if(who==='capt'){clip('armor',.6,{rate:.85});clip('stepI',.5,{at:.2});clip('page',.45,{at:.34});}
    else if(who==='light'){clip('book',.5,{rate:.9});clip('page',.45,{at:.15});clip('fire',.14,{at:.1,rate:1.2,len:.9,a:.15});}
    else if(who==='inn'){clip('plank',.4,{rate:1.2});clip('potionI',.5,{at:.12});clip('drink',.4,{at:.3});}
    else if(who==='stash')clip('chest',.55);else clip('page',.5);},
  rank(){clip('book',.5);clip('heal',.42,{at:.1,rate:1.05,rev:.3});clip('drum',.3,{at:.08});},
  orb(){clip('ice',.4,{rate:.7});clip('blink',.2,{rate:1.2});},
  wave(){clip('fire',.42,{rate:.8});clip('burn',.32,{rate:.85});},
  pickup(slot){if(!gate('pick',.12))return;if(!Au.buf2)clip('leather',.4,{len:.35});else clip({weapon:'pickW',armor:'pickA',helm:'pickA',off:'pickA',ring:'pickJ',amulet:'pickJ'}[slot]||'pickL',.5,{top:1,rev:.04});},
  horn(){duck(.35,2);clip('minA',.6,{rate:.7,rev:.5});clip('drumX',.75,{rate:.95});clip('warcry',.3,{at:.2,rate:.75,rev:.5});},
  warn(){if(gate('warn',.3))clip('graA',.24,{rate:1.2,len:.6,hold:.2});},
  shot(v=1){if(gate('shot',.08))clip(v<.6?'arrow':'shoot',.26*v,{rate:1.1,len:.35,pan:side()});},
  summon(){clip('graA',.5,{rate:.85,rev:.4});clip('stone',.3,{rate:.9,len:1.2});},
  bossDie(){duck(.08,3.2);clip('minotaur',.8,{rate:.6,rev:.6});clip('drumX',.9);clip('quake',.6,{at:.15,rate:.75});clip('rock',.6,{at:.35,rate:.6});clip('quake',.55,{at:.6,rate:.65});clip('thunder',.5,{at:.7,rev:.5});},
  trophy(){clip('fire',.6,{rate:.8,rev:.3});clip('drumX',.5,{rev:.4});clip('burn',.4,{at:.12});},
  portal(){clip('gate',.55,{rev:.3});},
  // the Priest: warm and soft. The same few recordings of breath, glass and wind, never a bell
  smite(){if(gate('smite',.07)){clip('shoot',.2,{rate:rnd(1.1,1.25),len:.25,pan:side()});clip('ward',.12,{rate:rnd(1.7,1.95),len:.22,pan:side()});}},
  hnova(){if(!gate('hnova',.12))return;clip('ward',.4,{rate:1.1,len:.8,rev:.3});clip('thump',.35,{rate:1});clip('swing',.25,{rate:.7});},
  grace(){if(gate('grace',.3)){clip('ward',.26,{rate:1.35,len:.5,rev:.25});clip('soft',.3,{rate:.9});}},
  hground(){clip('heal',.4,{rate:.85,rev:.3});clip('stone',.22,{rate:1.1,len:.6});},
  dawn(){duck(.6,1);clip('heal',.5,{rate:.7,rev:.4});clip('gate',.3,{rate:.8,rev:.3});clip('fire',.25,{rate:.6,a:.15});},
  beamHit(){if(gate('beamH',.22))clip('burn',.2,{rate:rnd(1.1,1.3),len:.35,pan:side()});},
  ray(){if(gate('ray',.09))clip('shoot',.22,{rate:rnd(1.35,1.5),len:.22,pan:side()});if(gate('ray2',.3))clip('ward',.12,{rate:1.6,len:.3});},
  barrier(){clip('ward',.55,{rate:.95,rev:.35});clip('maille',.3,{at:.03,rate:.9});},
  barEnd(){clip('glassH',.4,{rate:.9});clip('ward',.45,{rate:.8,len:.8,rev:.3});clip('thump',.55,{rate:.85});},
  halo(){clip('swing',.4,{rate:1.05,pan:side()});clip('metalH',.12,{rate:.8,len:.4,rev:.3});},
  wrath(){duck(.5,1);clip('drumX',.6,{rate:.9});clip('ward',.55,{rate:.7,rev:.4});clip('thunder',.3,{rate:.8,len:1.1});clip('slam',.35,{rate:.9,len:.7});},
  sspark(){if(!gate('sspark',.08))return;const p=side();clip('shock',.44,{rate:rnd(1.1,1.3),len:.28,pan:p,hp:180});clip('shock',.24,{rate:rnd(1.9,2.3),len:.18,at:.035,pan:-p,hp:1400,rev:.05});if(gate('ssparkF',.2))clip('elL',.2,{rate:rnd(1.2,1.4),len:.3,pan:p,rev:.08});clip('shoot',.1,{rate:rnd(1.2,1.4),len:.2,pan:p});},
  sbolt(){if(gate('sbolt',.07))clip('cloth',.26,{rate:rnd(1.4,1.7),len:.25,pan:side()});if(gate('sbolt2',.25))clip('blink',.13,{rate:1.4,len:.3});},
  corpse(i=0){if(!gate('corpse',.05))return;clip('slamB',.62-.05*Math.min(6,i),{rate:rnd(1.12,1.34),len:.6,pan:side()});clip('soft',.5,{rate:rnd(.62,.8),pan:side()});},
  ghostBolt(){if(gate('gbolt',.09))clip('blink',.13,{rate:rnd(1.5,1.8),pan:side()});},
  spirits(){clip('blink',.3,{rate:1.05,rev:.3});clip('swing',.28,{at:.04,rate:.9});},
  bless(){clip('heal',.55,{rate:1,rev:.35});clip('drum',.35);},
  host(){duck(.55,1.2);clip('heal',.5,{rate:.75,rev:.4});clip('blink',.35,{rate:.65,rev:.3});},
  descend(){if(gate('desc',.12)){clip('ward',.17,{rate:rnd(1.3,1.6),len:.35,pan:side()});clip('soft',.22,{rate:rnd(.9,1.1),pan:side()});}},
  shrine(){clip('heal',.6,{rev:.4});clip('stone',.25,{rate:1.3,len:.6});},
  fissure(){clip('stone',.7,{rate:.7,rev:.4});clip('quake',.6,{rate:.7});clip('graA',.35,{at:.2,rate:.7,rev:.5});},
  chest(){clip('chest',.7);clip('door',.45,{at:.05});clip('coins',.5,{at:.35});},
  smash(k){if(gate('smash',.05)){clip(k==='bags'?'soft':'wood',.5,{rate:rnd(.95,1.2),pan:side()});clip(k==='bags'?'chop':'rock',.28,{at:.03,rate:rnd(1,1.3)});}},
  thud(){if(gate('thud',.07))clip('thump',.6,{pan:side()});},
  fuse(){if(gate('fuse',.25))clip('burn',.2,{rate:1.7,len:.6,hp:500});},
  pop(){if(gate('pop',.06)){clip('soft',.6,{rate:1.15,pan:side()});clip('antlion',.16,{rate:1.4,len:.3});}},
  step(v=1){clip(G.realm&&G.realm===REALMS[4]?'stepI':'stepS',.6*v,{rate:rnd(.92,1.08),rev:.12});if(Math.random()<.35)clip('cloth',.12,{rate:1.2,rev:0});},
  ui(){if(gate('ui',.03))clip('page',.5,{rate:1.5,len:.12});},open(){clip('cloth',.25);clip('page',.22);},
  node(){clip('book',.35,{rate:1.1});clip('tick',.25,{rate:.8});},keystone(){clip('latch',.5,{rate:.8});clip('ward',.55,{rev:.4});clip('drum',.4);},
};
// calls before the first click are silent, and one bad sound never stops the game
const LOOTS=new Set(['altar','verdict','lid','drop','toss','starSwell','starLand','coin','salvage','craft','buy','equip','pickup','shatter']);
function play(k,a,off=0){if(!Au.ctx||!Synth[k]||opt.mute)return;const loot=LOOTS.has(k);if((loot?opt.loot:opt.sfx)<=0)return;Au.cur1=loot?Au.loot:Au.fight;Au.clear=CLEAR.has(k);Au.off=off;try{Synth[k](...a);}catch(e){}Au.cur1=Au.fight;Au.clear=false;Au.off=0;}
SND=new Proxy({},{get:(o,k)=>k==='later'?(t,n,...a)=>play(n,a,t):(...a)=>play(k,a)});

// ---- music and the air around you. Tracks keep their place, so coming back from a fight picks the tune up where it was
// the ogg files loop without a gap. Browsers that cannot play them get the mp3. The arena and boss songs are mastered 5 dB louder than the calm one, so SONGV brings them all to about the same loudness.
// Acts 2 to 6 have a song of their own for exploring, maps in those places too. Act 1 keeps the calm one. Morvane has a fight song that nobody else gets
const SONGV={boss:.45,arena:.42,calm:.85,fire:.7,ice:.85,town:.7,church:.8,crypt:.74,deep:.8,morvane:.43},ACTSONG={2:'church',3:'fire',4:'crypt',5:'ice',6:'deep'};
const songFile=n=>'audio/'+n+((n in SONGV||n==='campfire')&&new Audio().canPlayType('audio/ogg; codecs="vorbis"')?'.ogg':'.mp3');
function track(name){let t=Au.tracks[name];if(!t){const e=new Audio(songFile(name));e.loop=true;e.volume=0;e.preload='auto';t=Au.tracks[name]={e,v:0,on:false};
    e.addEventListener('error',()=>{if(t.blob)return;t.blob=1;fetch(songFile(name)).then(r=>r.ok?r.blob():0).then(b=>{if(b){e.src=URL.createObjectURL(b);if(t.on)e.play().catch(()=>{});}else t.dead=1;}).catch(()=>{t.dead=1;});});}
  return t;}
// the owl over the town: two calls, now and then an answer from further away. Never the same pause, so you do not hear a loop
let owlT=20,owlLast=0;function owls(dt,town,s){if(!town||G.paused||(owlT-=dt)>0)return;owlT=rnd(40,110);if(s<=0)return;const k=Math.random()<.75?3-(owlLast||ri(1,2)):owlLast||1;owlLast=k;owlCall(k,s*rnd(.22,.45));if(Math.random()<.3)setTimeout(()=>{if(G.mode==='town')owlCall(3-k,s*.14);},rnd(3200,5200));}
function owlCall(k,v){const e=new Audio(`audio/owl${k}.mp3`);e.volume=clamp(v,0,1);e.preservesPitch=false;e.playbackRate=rnd(.93,1.07);e.play().catch(()=>{});}
// headphones, a media key, a call or another app can stop a song from outside, and a song can fail to load once. Both are tried again every few seconds, not every frame
function reviveSongs(dt){if((Au.look=(Au.look||0)-dt)>0||document.hidden)return;Au.look=3;for(const k in Au.tracks){const t=Au.tracks[k];if(t.dead){t.e.pause();delete Au.tracks[k];}else if(t.on&&t.e.paused){t.on=false;t.v=0;}t.no=0;}}
function stepMusic(dt){
  if(!Au.ctx)return;const near=G.mode==='level'&&G.state==='play'?mobs.reduce((n,m)=>n+(m.awake&&m.los!==false&&Math.abs(m.x-P.x)<520&&Math.abs(m.y-P.y)<520?1:0),0):0,boss=G.mode==='level'&&G.bossAwake&&G.boss;
  Au.mood+=(clamp(near/18+G.combo/160,0,1)-Au.mood)*Math.min(1,dt*(near>8?.5:.16));Au.war=Math.max(0,Au.war-dt);if(Au.mood>.62&&G.mode==='level')Au.war=Math.max(Au.war,14);
  const act=1+Math.max(0,REALMS.indexOf(G.realm)),town=G.mode==='town',sky=G.info&&G.info.boss==='sky',song=town?'town':boss?sky?'morvane':'boss':Au.war>0?'arena':ACTSONG[act]||'calm',air=town?'campfire':act===4||act===5?'wind':'cave';
  Au.duckT=Math.max(0,Au.duckT-dt);const d=Au.duckT>0?Au.duckK:1,m=opt.mute?0:opt.music*opt.music,s=opt.mute?0:opt.sfx*opt.sfx,want={[song]:m*SONGV[song]*d*(G.paused?.55:1),[air]:s*(town?.65*(.8+.25*Math.sin(performance.now()/17000)):.3)};owls(dt,town,s*d);
  reviveSongs(dt);for(const k in want)track(k);if(sky&&!town)track('morvane'); // fetched on the way in, so it starts at once
  for(const k in Au.tracks){const t=Au.tracks[k],w=want[k]||0;t.v+=(w-t.v)*Math.min(1,dt*(w<t.v?(Au.duckT>0?8:1.1):.9));if(w===0&&t.v<.004){t.v=0;if(t.on){t.on=false;t.e.pause();}continue;}t.e.volume=clamp(t.v,0,1);if(!t.on&&w>0&&!t.no&&!t.dead){t.on=true;const p=t.e.play();if(p)p.catch(()=>{t.on=false;t.no=1;});}}
  // footsteps
  if(P&&P.moving&&!G.paused&&G.state==='play'&&P.dashT<=0){Au.walk=(Au.walk||0)+dt*ST.speed/250;if(Au.walk>.34){Au.walk=0;SND.step(1);}}else Au.walk=.25;
}
