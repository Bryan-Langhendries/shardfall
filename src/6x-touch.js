// ============================================================ phones and tablets. The first touch turns this on, a real mouse or key turns it off again
// The left half of the screen is a stick that starts where your thumb lands. The buttons on the right are the same ones as on a computer, and they aim by themselves
let touchOn=false;const stickT={id:null,x:0,y:0,dx:0,dy:0},btnT=new Map();const STICKR=52;
function setTouch(on){if(on===touchOn)return;touchOn=on;document.body.classList.toggle('touch',on);if(!on)letGoAll();sizeTouch();mapKeys();}
const sizeTouch=()=>document.body.classList.toggle('tall',innerHeight>innerWidth);
function letGoAll(){for(const a of btnT.values())release(a);btnT.clear();endStick();}
function endStick(){stickT.id=null;stickT.dx=stickT.dy=0;$('#stick').classList.remove('on');}
const autoAim=()=>{let b=null,bd=1e9;for(const m of mobs){if(m.dead||m.born<.2)continue;const d=Math.hypot(m.x-P.x,m.y-P.y)-(m.type==='boss'?90:0);if(d<bd&&d<540&&los(P.x,P.y,m.x,m.y)){bd=d;b=m;}}return b;};
function touchInput(){
  const sx=stickT.dx,sy=stickT.dy;pend.mx=(sx+sy)*Math.SQRT1_2;pend.my=(sy-sx)*Math.SQRT1_2;
  const m=G.mode==='level'&&['l','r','e','f'].some(s=>pend[s])?autoAim():null;
  if(m){pend.ax=m.x;pend.ay=m.y;}else if(sx||sy){pend.ax=P.x+pend.mx*260;pend.ay=P.y+pend.my*260;}else{pend.ax=P.x+Math.cos(P.face)*260;pend.ay=P.y+Math.sin(P.face)*260;}
  // one button for everything you can walk up to
  const b=$('#useb'),t=anyOpen()||G.state!=='play'?'':G.nearPortal?'Enter':G.mode==='town'?G.nearNpc?G.nearNpc.id==='way'?'Travel':'Talk':'':G.cleared?'Next level':'';if(b._k!==t){b._k=t;b.hidden=!t;b.textContent=t;}
  const w=$('#menu [data-touch]');if(w.hidden!==(G.mode==='town'))w.hidden=G.mode==='town';
}
addEventListener('touchstart',e=>{setTouch(true);initAudio();
  const sk=e.target.closest&&e.target.closest('#bar .sk');
  if(sk){if(e.cancelable)e.preventDefault();for(const t of e.changedTouches){const a=sk.dataset.s;btnT.set(t.identifier,a);press(a);sk.classList.add('held');
    const up=q=>{for(const c of q.changedTouches)if(c.identifier===t.identifier){release(a);btnT.delete(t.identifier);sk.classList.remove('held');sk.removeEventListener('touchend',up);sk.removeEventListener('touchcancel',up);}};sk.addEventListener('touchend',up);sk.addEventListener('touchcancel',up);}return;}
  if(e.target.id==='gl'&&stickT.id===null&&!anyOpen()&&G.state==='play'){const t=[...e.changedTouches].find(t=>t.clientX<innerWidth*.55);if(t){stickT.id=t.identifier;stickT.x=t.clientX;stickT.y=t.clientY;stickT.far=false;}}
},{passive:false});
addEventListener('touchmove',e=>{if(stickT.id===null){if(e.target.id==='gl'&&e.cancelable)e.preventDefault();return;}
  for(const t of e.changedTouches)if(t.identifier===stickT.id){if(e.cancelable)e.preventDefault();let dx=t.clientX-stickT.x,dy=t.clientY-stickT.y;const d=Math.hypot(dx,dy);if(d<9&&!stickT.far)return;
    if(d>STICKR){stickT.x+=dx*(1-STICKR/d);stickT.y+=dy*(1-STICKR/d);dx*=STICKR/d;dy*=STICKR/d;}stickT.far=true;stickT.dx=dx/STICKR;stickT.dy=dy/STICKR;
    const s=$('#stick');s.classList.add('on');s.style.transform=`translate(${stickT.x}px,${stickT.y}px)`;s.firstChild.style.transform=`translate(${dx}px,${dy}px)`;}
},{passive:false});
for(const n of ['touchend','touchcancel'])addEventListener(n,e=>{for(const t of e.changedTouches)if(t.identifier===stickT.id){if(stickT.far&&e.cancelable)e.preventDefault();endStick();}},{passive:false});
// a tap also arrives as a mouse a moment later, so only a mouse that moves on its own switches back
let lastTouch=-1e9;for(const n of ['touchstart','touchend'])addEventListener(n,()=>{lastTouch=performance.now();},true);
addEventListener('pointermove',e=>{if(touchOn&&e.pointerType==='mouse'&&performance.now()-lastTouch>1500)setTouch(false);});
addEventListener('blur',letGoAll);addEventListener('resize',sizeTouch);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-touch]');if(b){if(b.dataset.touch==='use'&&G.mode==='level'&&!G.nearPortal)press('next');else press(b.dataset.touch);}
  // a phone in the browser loses a third of its screen to bars. Full screen gives it back, where the browser allows it
  if(touchOn&&e.target.closest&&e.target.closest('[data-hero]')&&!document.fullscreenElement){try{const r=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(q){}}).catch(()=>{});}catch(q){}}});
const coarse=()=>{try{return matchMedia('(hover:none) and (pointer:coarse)').matches;}catch(e){return false;}};
if(coarse())setTimeout(()=>setTouch(true),0);
