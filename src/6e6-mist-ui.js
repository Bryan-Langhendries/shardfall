// ============================================================ the pool in the mist, and the way Sister Avenna lifts a mist from a weapon
let mSel=null,mStep=0,mTok=0,mArm=false,mNew=null,lightTab=null; // mStep 1: a dip in the pool, 2: it thins, 3: one enchant shows, 4: both
SND.mist=()=>{clip('swing',.5,{rate:.42,rev:.6});clip('swing',.4,{rate:.33,at:.4,rev:.7});};
const FOG='<div class="fog">'+Array.from({length:9},(_,i)=>`<i style="--a:${i*40}deg;--k:${(i%3)*.4}s;--s:${.8+i%4*.16}"></i>`).join('')+'</div>';
const enTxt=(it,o)=>o.a.map(a=>`<p>${affT(it,a)}<small>${a.lo!==a.hi?`${affV(it,a,a.lo)} to ${affV(it,a,a.hi)}`:''}</small></p>`).join('');
const enName=it=>{const a=enchOf(it)[0];return a?`<b style="color:${ENG[a.en].c}">${esc(it.enn||'')}</b>`:'';};
const mistList=(l,none)=>l.map(i=>`<button class="mpk r-${i.rarity} ${i===mSel?'on':''}" data-mpick="${i.id}"><span class="cell r-${i.rarity} ${i.mist||i.vl?'fogged':''}">${paint(picOf(i))}</span><span><b>${esc(i.name)}</b><small>${i.vl?'Two enchants wait':i.mist?'Wrapped in mist':enchOf(i).length?enName(i):typeTxt(i)}</small></span></button>`).join('')||`<p class="lab">${none}</p>`;
// ---- the pool
function openPool(){openVeil('#vNpc');who=null;mSel=null;mArm=false;mStep=0;SND.talk&&SND.ui();poolPage();}
const atPool=()=>$('#vNpc').classList.contains('on')&&$('#npc').dataset.at==='pool';
function poolPage(){hideTip();$('#npc').dataset.at='pool';const l=misty().filter(i=>!mistWhy(i)),it=mSel,old=it&&enchOf(it).length;
  $('#npc').innerHTML=`<div class="hd"><div><h2>The misted pool</h2><p>A weapon that goes in comes out with a mist around it. Sister Avenna can lift it, and there is an enchant below.</p></div>${XB}</div><div class="mist0"><section class="mlist">${mistList(l,'You carry no weapon that can change')}</section>
  <section class="mpool ${mStep?'dip':''}"><div class="mst"><u></u>${it?`<div class="aitem">${paint(picOf(it))}</div>`:''}${mStep?FOG:''}</div>${it?`<h3 class="r-${it.rarity}" style="color:var(--r)">${esc(it.name)}</h3><p>${old?`It loses ${enName(it)} for good, and gets a new enchant`:'It keeps every stat it has'}</p>${mStep?'':`<button class="btn pri ${mArm?'risk':''}" data-mdip>${mArm?'Yes, dip it':'Dip it'}</button>`}`:'<p>Pick a weapon</p>'}</section></div>`;}
// ---- Sister Avenna
function lightPage(){const l=misty().filter(i=>i.mist||i.vl||enchOf(i).length),tab=lightTab||(l.some(i=>i.mist||i.vl)?'mist':'bless');
  return `<div class="ftabs ltabs"><button data-ltab="bless" class="${tab==='bless'?'on':''}">Blessings</button><button data-ltab="mist" class="${tab==='mist'?'on':''}">Lift a mist</button></div>${tab==='mist'?mistPage(l):blessPage()}`;}
function mistPage(l){if(!l.includes(mSel)){mSel=l.find(i=>i.mist||i.vl)||l[0]||null;mStep=0;mNew=null;}const it=mSel;
  if(!it)return '<p class="lab big">You have no weapon with a mist or an enchant.</p><p class="lab">Now and then a map has a wall of mist on it. Step in, find the pool and dip a weapon into it. Bring it to me, and we will see what is below.</p>';
  const busy=mStep>0&&mStep<4,open=it.vl&&!busy||mStep===4,n=it.vl?(mStep===3?1:open?2:0):0,E=enchOf(it);
  const card=i=>{const o=it.vl&&it.vl[i],on=o&&i<n;return on?`<button class="ecard g${o.g} ${mStep===3||mStep===4&&i===1&&mNew==='two'?'fresh':''}" style="--c:${ENG[o.g].c}" data-mtake="${i}" ${open?'':'disabled'}>${mStep===3||mStep===4&&i===1&&mNew==='two'?FOG:''}<em>${ENG[o.g].n}</em><h4>${esc(o.n)}</h4>${enTxt(it,o)}<span class="etk">${open?'Take this one':'&nbsp;'}</span></button>`:`<div class="ecard shut ${busy&&i===n?'wait':''}">${FOG}</div>`;};
  const two=it.mist||it.vl||busy;
  return `<div class="mist0"><section class="mlist">${mistList(l,'')}</section><section class="mlift s${mStep}"><div class="mst"><u></u><u></u><div class="aitem ${mNew==='took'?'took':''}">${paint(picOf(it))}</div>${it.mist||mStep===1||mStep===2?FOG:''}</div><h3 class="r-${it.rarity}" style="color:var(--r)">${esc(it.name)}</h3>
  ${two?`<div class="ecards">${card(0)}${card(1)}</div><div class="mbtn">${it.mist&&!busy?'<button class="btn pri" data-mlift>Lift the mist</button>':open?'<p>One of them stays. The other is gone</p>':'<p>&nbsp;</p>'}</div>`:
  `<div class="ecards one"><div class="ecard g${E[0].en}" style="--c:${ENG[E[0].en].c}"><em>${ENG[E[0].en].n}</em><h4>${esc(it.enn||'')}</h4>${enTxt(it,{a:E})}</div></div><div class="mbtn"><p>To try again you need another pool in the mist. This enchant is lost when you dip the weapon</p></div>`}</section></div>`;}
const mistGo=(tok,ms,f)=>setTimeout(()=>{if(tok===mTok)f();},ms),liftOn=()=>who&&who.id==='light'&&$('#vNpc').classList.contains('on');
const GRSND=['','common','magic','rare','relic'];
function runLift(it){const tok=++mTok;lightTab='mist';mNew=null;const show=s=>{mStep=s;if(liftOn())renderNpc();};
  const lift=()=>{if(!it.mist||!mistLift(it))return;show(2);SND.mist();mistGo(tok,1500,()=>{show(3);enSound(it.vl&&it.vl[0]);mistGo(tok,it.vl&&it.vl[1].g>2?2300:1700,()=>{mNew='two';show(4);enSound(it.vl&&it.vl[1]);});});};
  lift();}
function enSound(o){if(!o||!liftOn())return;SND.drop(GRSND[o.g]);if(o.g===4)G.trauma=Math.max(G.trauma||0,.5);}
function mistClick(d){
  if(d.ltab){lightTab=d.ltab;SND.ui();renderNpc();}
  else if(d.mpick){if(mStep>0&&mStep<4)return true;mSel=findItem(d.mpick);mArm=false;mStep=0;mNew=null;SND.ui();if(atPool())poolPage();else renderNpc();}
  else if('mdip' in d){const it=mSel;if(!it||mStep)return true;if(enchOf(it).length&&!mArm){mArm=true;armAt=performance.now();SND.ui();poolPage();return true;}if(mArm&&twice(armAt))return true;mStep=1;SND.mist();poolPage();const tok=++mTok;mistGo(tok,1250,()=>{mStep=0;const on=atPool();if(on)closeAll(true);mistDip(it);});}
  else if('mlift' in d){if(!mStep||mStep===4)runLift(mSel);}
  else if(d.mtake){const it=mSel,o=mistTake(it,+d.mtake);if(o){mTok++;mStep=0;mNew='took';mArm=false;SND.equip();SND.craft();renderNpc();}}
  else return false;return true;}
{const f=openNpc;openNpc=n=>{lightTab=null;mSel=null;mStep=0;mTok++;mArm=false;mNew=null;f(n);};}
