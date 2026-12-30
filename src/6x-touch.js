// ============================================================ phones and tablets. The first touch turns this on, a real mouse or key turns it off again
// The left half of the screen is a stick that starts where your thumb lands. The buttons on the right are the same ones as on a computer, and they aim by themselves
let touchOn=false;const stickT={id:null,x:0,y:0,dx:0,dy:0},btnT=new Map(),aimT=new Map();const STICKR=52;let aimLast=null;
function setTouch(on){if(on===touchOn)return;touchOn=on;document.body.classList.toggle('touch',on);if(!on)letGoAll();sizeTouch();mapKeys();}
const sizeTouch=()=>{const t=innerHeight>innerWidth;document.body.classList.toggle('tall',t);document.body.classList.toggle('land',touchOn&&!t);document.body.style.setProperty('--bs',[.86,1,1.16][opt.btn===undefined?1:opt.btn]);};
function letGoAll(){for(const a of btnT.values())release(a);btnT.clear();aimT.clear();endStick();}
function endStick(){stickT.id=null;stickT.dx=stickT.dy=0;const s=$('#stick');s.classList.remove('on');s.style.transform=s.firstChild.style.transform='';}
// it stays on the enemy it has until another one is clearly closer, so your shots do not jump around
const autoAim=()=>{let b=null,bd=1e9;for(const m of mobs){if(m.dead||m.born<.2)continue;const d=(Math.hypot(m.x-P.x,m.y-P.y)-(m.type==='boss'?90:0))*(m===aimLast?.72:1);if(d<bd&&d<540&&los(P.x,P.y,m.x,m.y)){bd=d;b=m;}}return aimLast=b;};
// slide your thumb off a button while you hold it, and you aim that way yourself. Further is further away
const thumbAim=()=>{let q=null;for(const a of aimT.values())if(a.on)q=a;return q;};
function touchInput(){
  if(!anyOpen()&&tip.style.display==='block'){tapOn='';hideTip();}
  const sx=stickT.dx,sy=stickT.dy;pend.mx=(sx+sy)*Math.SQRT1_2;pend.my=(sy-sx)*Math.SQRT1_2;
  const h=thumbAim(),m=!h&&G.mode==='level'&&['l','r','e','f'].some(s=>pend[s])?autoAim():null;
  if(h){const d=Math.hypot(h.dx,h.dy)||1,r=clamp((d-18)/75,.12,1)*460,ux=(h.dx+h.dy)/d*Math.SQRT1_2,uy=(h.dy-h.dx)/d*Math.SQRT1_2;pend.ax=P.x+ux*r;pend.ay=P.y+uy*r;}else if(m){pend.ax=m.x;pend.ay=m.y;}else if(sx||sy){pend.ax=P.x+pend.mx*260;pend.ay=P.y+pend.my*260;}else{pend.ax=P.x+Math.cos(P.face)*260;pend.ay=P.y+Math.sin(P.face)*260;}
  // one button for everything you can walk up to
  const b=$('#useb'),t=anyOpen()||G.state!=='play'?'':G.nearPortal?'Enter':G.mode==='town'?G.nearNpc?G.nearNpc.id==='way'?'Travel':'Talk':'':G.nearVein?G.nearVein.state==='deep'?'Dig':'Mine':'';if(b._k!==t){b._k=t;b.hidden=!t;b.textContent=t;}
  document.body.classList.toggle('inlv',G.mode==='level');
}
addEventListener('touchstart',e=>{setTouch(true);initAudio();
  const sk=e.target.closest&&e.target.closest('#bar .sk');
  if(sk){if(e.cancelable)e.preventDefault();for(const t of e.changedTouches){const a=sk.dataset.s;btnT.set(t.identifier,a);if('lref'.includes(a))aimT.set(t.identifier,{x:t.clientX,y:t.clientY,dx:0,dy:0,on:false});press(a);sk.classList.add('held');
    const up=q=>{for(const c of q.changedTouches)if(c.identifier===t.identifier){release(a);btnT.delete(t.identifier);aimT.delete(t.identifier);sk.classList.remove('held');sk.removeEventListener('touchend',up);sk.removeEventListener('touchcancel',up);}};sk.addEventListener('touchend',up);sk.addEventListener('touchcancel',up);}return;}
  if(e.target.id==='gl'&&stickT.id===null&&!anyOpen()&&G.state==='play'){const t=[...e.changedTouches].find(t=>t.clientX<innerWidth*.55);if(t){stickT.id=t.identifier;stickT.x=t.clientX;stickT.y=t.clientY;stickT.far=false;}}
},{passive:false});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){const a=aimT.get(t.identifier);if(a){a.dx=t.clientX-a.x;a.dy=t.clientY-a.y;const d=Math.hypot(a.dx,a.dy);a.on=a.on?d>14:d>26;}}
  if(stickT.id===null){if(e.target.id==='gl'&&e.cancelable)e.preventDefault();return;}
  for(const t of e.changedTouches)if(t.identifier===stickT.id){if(e.cancelable)e.preventDefault();let dx=t.clientX-stickT.x,dy=t.clientY-stickT.y;const d=Math.hypot(dx,dy);if(d<9&&!stickT.far)return;
    if(d>STICKR){stickT.x+=dx*(1-STICKR/d);stickT.y+=dy*(1-STICKR/d);dx*=STICKR/d;dy*=STICKR/d;}stickT.far=true;stickT.dx=dx/STICKR;stickT.dy=dy/STICKR;
    const s=$('#stick');s.classList.add('on');s.style.transform=`translate(${stickT.x}px,${stickT.y}px)`;s.firstChild.style.transform=`translate(${dx}px,${dy}px)`;}
},{passive:false});
for(const n of ['touchend','touchcancel'])addEventListener(n,e=>{for(const t of e.changedTouches)if(t.identifier===stickT.id){if(stickT.far&&e.cancelable)e.preventDefault();endStick();}},{passive:false});
// a tap also arrives as a mouse a moment later, so only a mouse that moves on its own switches back
let lastTouch=-1e9;for(const n of ['touchstart','touchend'])addEventListener(n,()=>{lastTouch=performance.now();},true);
addEventListener('pointermove',e=>{if(touchOn&&e.pointerType==='mouse'&&performance.now()-lastTouch>1500)setTouch(false);});
addEventListener('blur',letGoAll);addEventListener('resize',sizeTouch);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-touch]');if(b){press(b.dataset.touch);}
  // a phone in the browser loses a third of its screen to bars. Full screen gives it back, where the browser allows it
  if(touchOn&&e.target.closest&&e.target.closest('[data-hero]')&&!document.fullscreenElement){try{const r=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(q){}}).catch(()=>{});}catch(q){}}});
const coarse=()=>{try{return matchMedia('(hover:none) and (pointer:coarse)').matches;}catch(e){return false;}};
if(coarse())setTimeout(()=>setTouch(true),0);

// on a phone nothing explains itself over the fight. What happened to you is one short line, and advice waits on the Controls page in the menu
const NEWS=/switched off|Done!|chest also held|all five Seals|in your stash|lies beside you|refused to save|could not be fetched|^The altar|^Morvane|^You are a /,TIPS=[],keepTip=h=>{if(TIPS.includes(h))return;TIPS.unshift(h);TIPS.length=Math.min(TIPS.length,6);};
// ---- windows by touch. There is no mouse to point with, so where a click would act at once the first tap explains and the second one does it
let tapOn='';const tapTip=(k,show,x=0)=>{if(tapOn===k){hideTip();return false;}tapOn=k;SND.ui();tip.style.zoom=tip.style.right='';show();const h=tip.querySelector('.taphint');if(h)tip.prepend(h);
  // a line of text lies over the title of the window, an item card stands at the side you did not tap. Neither covers what you are looking at
  if(document.body.classList.contains('land')){const card=tip.querySelector('.it');tip.classList.add(card?'side':'strip');if(card){tip.style.left=x<innerWidth/2?'auto':'8px';tip.style.right=x<innerWidth/2?'8px':'auto';const k=(innerHeight-60)/tip.offsetHeight;const z=k<1?Math.max(.74,k):1;tip.style.zoom=z;tip.style.top=54/z+'px';}}return true;};
document.addEventListener('click',e=>{if(!touchOn||!e.target.closest)return;const stop=()=>{e.stopPropagation();e.preventDefault();},x=e.clientX,y=e.clientY;
  const map=e.target.closest('.tmap');
  if(map){stop();let b=null,bd=34;for(const g of map.querySelectorAll('.nd')){const r=g.getBoundingClientRect(),d=Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y)-r.width*.25;if(d<bd){bd=d;b=g;}}if(b){talPick=b.dataset.tal;SND.ui();const own=NODES[talPick].sock&&hasTal(talPick);if(own||gemAt){gemAt=own?talPick:'';renderBook();}else markTal();if(own)showGems();}return;}
  const t=e.target.closest('button');if(!t||t.disabled){tapOn='';hideTip();return;}const d=t.dataset,more=s=>`<p class="taphint">${s}</p>`;
  if(d.taltake){stop();takeTal(d.taltake);const own=NODES[d.taltake].sock&&hasTal(d.taltake);gemAt=own?d.taltake:'';renderBook();if(own)showGems();return;}
  if(d.shop!==undefined&&prog.shop[+d.shop]){if(tapTip('s'+d.shop+prog.shop[+d.shop].it.id,()=>showItem(prog.shop[+d.shop].it,x,y,more('Tap it again to buy')),x))stop();return;}
  if(d.buy!==undefined&&t.title){if(tapTip('b'+d.buy,()=>showTip(`<p>${esc(t.title)}</p>${more('Tap it again to buy')}`,x,y)))stop();return;}
  if(d.forge&&t.title){const say=t.title;setTimeout(()=>{if(held===d.forge)tapTip('f'+performance.now(),()=>showTip(`<p>${esc(say)}</p>${more('Now tap the item')}`,x,y),x);else hideTip();},0);return;}
  if(d.item&&who&&who.id==='stash'&&$('#vNpc').classList.contains('on')){const it=findItem(d.item);if(it&&tapTip('i'+d.item,()=>showItem(it,x,y,more(inv.bag.includes(it)?'Tap it again to put it in your stash':'Tap it again to put it in your bag')),x))stop();return;}
  tapOn='';hideTip();},true);
// two fingers, or the buttons, zoom the talent tree. The smallest size shows all of it, and what is between your fingers stays there
let treeW=0;const treeFit=()=>{const m=$('.tmap');return Math.max(200,Math.min(m.clientWidth,m.clientHeight*TBOX[2]/TBOX[3])-4);};
function sizeTree(w,x,y){const m=$('.tmap'),s=m&&m.querySelector('svg');if(!s||!touchOn)return;const lo=treeFit(),old=s.getBoundingClientRect(),r=m.getBoundingClientRect();treeW=clamp(w||treeW||lo,lo,2600);
  if(x===undefined){x=r.x+r.width/2;y=r.y+r.height/2;}const fx=(x-old.x)/old.width,fy=(y-old.y)/old.height;s.style.width=treeW+'px';s.style.height=treeW*TBOX[3]/TBOX[2]+'px';if(!w)return;
  const n=s.getBoundingClientRect();m.scrollLeft+=n.x+fx*n.width-x;m.scrollTop+=n.y+fy*n.height-y;}
let pinch=null;const two=e=>{const [a,b]=e.touches;return{d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2};};
document.addEventListener('touchstart',e=>{if(e.touches.length===2&&e.target.closest&&e.target.closest('.tmap')){const q=two(e),s=$('.tmap svg');pinch={d:q.d,w:s.getBoundingClientRect().width,x:q.x,y:q.y};if(e.cancelable)e.preventDefault();}},{passive:false});
document.addEventListener('touchmove',e=>{if(!pinch||e.touches.length<2)return;if(e.cancelable)e.preventDefault();const q=two(e),m=$('.tmap');if(!m){pinch=null;return;}m.scrollLeft-=q.x-pinch.x;m.scrollTop-=q.y-pinch.y;pinch.x=q.x;pinch.y=q.y;sizeTree(pinch.w*q.d/pinch.d,q.x,q.y);},{passive:false});
for(const n of ['touchend','touchcancel'])document.addEventListener(n,e=>{if(e.touches.length<2)pinch=null;});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tz]');if(b){SND.ui();sizeTree(treeW*(b.dataset.tz>0?1.35:1/1.35));}});
// two quick taps on something in your bag put it on
const tap2={id:'',t:0};document.addEventListener('click',e=>{if(!touchOn)return;const t=e.target.closest&&e.target.closest('#vBook .items .grid [data-item]'),id=t?t.dataset.item:'',now=performance.now(),again=id&&tap2.id===id&&now-tap2.t<380;tap2.id=again?'':id;tap2.t=now;if(!again)return;
  const it=findItem(id);if(!it||!inv.bag.includes(it))return;e.stopPropagation();e.preventDefault();armId=0;equip(it);sel=inv.bag.includes(it)?it:null;save();renderBook();},true);
// the talent you tapped, with a button to take it
let talPick='';const showGems=()=>{const g=$('.gembox');if(g)g.scrollIntoView({block:'start'});};
function markTal(){const b=$('#talinfo');if(!b||!touchOn)return;markWay(talPick);for(const g of document.querySelectorAll('.nd.pick'))g.classList.remove('pick');if(!NODES[talPick])return;const g=$(`.nd[data-tal="${talPick}"]`);if(g)g.classList.add('pick');
  const o=hasTal(talPick),n=o?0:talWay(talPick).length,ok=o?!talLoose||talLoose(talPick):n>0&&n<=talFree();b.innerHTML=talInfo(talPick)+(find.tree.trim()?'<button class="lnk" data-flist style="float:none">Back to what I searched</button>':'')+(o?ok&&!(NODES[talPick].sock&&gemAt===talPick)?backBtn(talPick):'':`<button class="btn pri" data-taltake="${talPick}" ${ok?'':'disabled'}>${n>1?`Take it, ${n} points`:'Take it'}</button>`);b.scrollIntoView({block:'nearest'});}
// hold an item in your bag to put it on
let holdT=0;const noHold=()=>{clearTimeout(holdT);holdT=0;};
document.addEventListener('touchstart',e=>{noHold();const t=e.touches.length===1&&e.target.closest&&e.target.closest('#vBook .items [data-item]');if(!t)return;const q=e.touches[0],x=q.clientX,y=q.clientY;
  const mv=m=>{const r=m.changedTouches[0];if(Math.hypot(r.clientX-x,r.clientY-y)>9)noHold();};t.addEventListener('touchmove',mv,{passive:true});
  t.addEventListener('touchend',m=>{if(t._held&&m.cancelable)m.preventDefault();t._held=false;noHold();},{passive:false});
  holdT=setTimeout(()=>{const it=findItem(t.dataset.item);if(!it||!inv.bag.includes(it))return;t._held=true;equip(it);if(!inv.bag.includes(it))sel=null;save();renderBook();},430);},{passive:true});
addEventListener('touchcancel',noHold);
// words for a mouse read as words for a thumb
const tapWords=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(/click|cursor/i.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/\b(right )?(on|at|to|towards) your cursor\b/g,'$2 your target').replace(/ollows your cursor\b/g,'ollows your aim').replace(/\byour cursor\b/g,'your target').replace(/\b([Yy])our left click\b/g,'$1our big button').replace(/\b([Yy])our right click\b/g,'$1our second button').replace(/\b(the|The) left click\b/g,'$1 big button').replace(/\b(the|The) right click\b/g,'$1 second button').replace(/\bleft click\b/g,'the big button').replace(/\bright click\b/g,'the second button').replace(/\bRight click\b/g,'The second button').replace(/\bLeft click\b/g,'The big button').replace(/\bClick/g,'Tap').replace(/\bclick/g,'tap');};
const tapSee=new MutationObserver(l=>{if(touchOn)for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1)tapWords(n);else if(n.nodeType===3&&/click|cursor/i.test(n.nodeValue))tapWords(n.parentNode);});
for(const q of ['#page','#npc','#dev','#set','#toast','#tip'])tapSee.observe($(q),{childList:true,subtree:true});
// what the controls page shows on a phone
const touchHelp=()=>`<h2 style="font-size:28px">Controls</h2><div class="thelp">${[['Walk','Put your left thumb anywhere on the left half and slide'],['Attack','Hold a skill on the right. It aims at the closest enemy by itself'],['Aim yourself','Slide your thumb off the button while you hold it. Further away shoots further'],['Dash','The arrow button. You dash the way you walk'],['Pick up and talk','Tap a name on the ground, or a person in town'],['Items','Tap to look at an item, tap it twice to put it on']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>${TIPS.length?`<h3 class="oldtips">Tips</h3>${TIPS.map(t=>`<p class="note">${t}</p>`).join('')}`:''}<div class="rowx"><button class="btn pri" data-keysdone>Done</button></div>`;
