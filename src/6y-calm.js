// ============================================================ a calm screen. What you need now and then sits behind a small button: the bounties, the windows on a phone, and the way out beside the map
const LEAVEI='<svg viewBox="0 0 48 48"><path class="f" d="M8 42V18C8 10 14 6 20 6s12 4 12 12v5M32 34v8H8"/><path class="a" d="M20 28h21M34 20l8 8-8 8"/></svg>',GATEI='<svg viewBox="0 0 48 48"><path class="f" d="M8 42V22C8 12 15 6 24 6s16 6 16 16v20h-8V23c0-5-3-8-8-8s-8 3-8 8v19z"/><circle class="g" cx="24" cy="29" r="4.5"/></svg>';
const goodLeft=()=>loot.some(l=>l.landed&&!l.done&&!l.mine&&!hidden(l)&&RARITY[l.tier].beam);
const quietN={name:'',at:0};
function calmHud(town){
  // the name of the place says hello and goes away. It stays readable in the Esc menu
  const nm=$('#rName').textContent+'|'+$('#rInfo').textContent;if(quietN.name!==nm){quietN.name=nm;quietN.at=G.t;}$('#rift').classList.toggle('quiet',G.t-quietN.at>7||G.t<quietN.at);
  const l=$('#leave'),k=town?touchOn?'way':'':G.bossAwake||!G.cleared&&G.state!=='play'?'':G.cleared?'done':'out';
  // on a computer it stands with the other big buttons at the bottom, where nothing lies underneath it
  const at=touchOn?$('#qb'):$('#menu');if(l.parentNode!==at){at.prepend(l);if(touchOn)at.append(l);l.classList.toggle('mi',!touchOn);l._k='?';}
  $('#cur').hidden=!touchOn&&!town;
  if(l._k!==k){l._k=k;l.hidden=!k;l.classList.toggle('ready',k==='done');if(k){l.innerHTML=(k==='way'?GATEI:LEAVEI)+(touchOn?'':`<kbd>${keyOf('portal')}</kbd>`);l.title=k==='way'?'Travel':k==='done'?'Leave the dungeon':'Portal to town';l.setAttribute('aria-label',l.title);}}
  const n=prog.bounties.filter(jobDone).length,b=$('#jobB'),m=b.querySelector('mark');b.hidden=!prog.bounties.length;m.hidden=!n;if(n)set(m,'t',String(n));}
const openMenu=on=>document.body.classList.toggle('mopen',on);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-hud]'),k=t&&t.dataset.hud;if(k!=='menu')openMenu(false);if(!t)return;t.blur();
  if(k==='menu'){SND.ui();$('#track').hidden=true;$('#jobB').classList.remove('on');openMenu(!document.body.classList.contains('mopen'));}
  else if(k==='jobs'){SND.ui();const q=$('#track');q.hidden=!q.hidden;t.classList.toggle('on',!q.hidden);}
  else if(G.mode==='town')press('map');else if(!G.cleared)press('portal');else if(goodLeft())openExit();else toTown();});
addEventListener('touchstart',e=>{if(e.target.id==='gl')openMenu(false);},{passive:true});
