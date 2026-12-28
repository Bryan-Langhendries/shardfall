// ============================================================ Hessa's window: the pack is unpacked in front of you. Small things tick in, better ones wait for a breath, and once in a very long while there is a sealed box
PICN.ember=EMBERPIC;LOOTK['shard-ember']={...LOOTK.star,bg:'#fff3d6',fg:'#8a3a00',edge:'#ffb347',beam:0xffb347};
// lampShown: how many pieces lie on the table. 99: all of them, without any show
let upSeen=new WeakSet(),upAt=0,upBusy=null;
const CALM=matchMedia('(prefers-reduced-motion: reduce)');
const upRank=q=>q.k==='item'?q.it.rarity==='star'?8:q.it.rarity==='relic'?7:hasBx(q.it)?5:q.it.rarity==='rare'?4:3.5:isJack(q)?9:q.k==='glim'?0:q.k==='prism'?1:q.k==='key'?3:SHT.includes(q.id)?5:SHG.includes(q.id)?2:1.5;
const upBig=q=>upRank(q)>=7,boxSvg=`<svg class="jbx" viewBox="0 0 220 190" aria-hidden="true"><defs><linearGradient id="jw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4526"/><stop offset="1" stop-color="#2a180c"/></linearGradient><linearGradient id="jm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0a55c"/><stop offset="1" stop-color="#6d5024"/></linearGradient></defs>
<ellipse class="jgl" cx="110" cy="88" rx="96" ry="26" fill="#ffc45a"/><g><path d="M22 84h176v78q0 12-12 12H34q-12 0-12-12z" fill="url(#jw)" stroke="#120a05" stroke-width="3"/><path d="M24 112h172M24 142h172" stroke="#180d06" stroke-width="3" opacity=".7"/><path d="M42 84h20v90H42zM158 84h20v90h-20z" fill="url(#jm)" stroke="#1c1208" stroke-width="2"/><path d="M22 84h176v10H22z" fill="url(#jm)" stroke="#1c1208" stroke-width="2"/></g>
<g class="jld"><path d="M18 82V60q0-42 46-42h92q46 0 46 42v22z" fill="url(#jw)" stroke="#120a05" stroke-width="3"/><path d="M22 52h176" stroke="#180d06" stroke-width="3" opacity=".7"/><path d="M42 82V44q0-22 20-26v64zM178 82V44q0-22-20-26v64z" fill="url(#jm)" stroke="#1c1208" stroke-width="2"/><path d="M18 72h184v10H18z" fill="url(#jm)" stroke="#1c1208" stroke-width="2"/></g>
<path class="jsm" d="M28 83h164" stroke="#fff0c0" stroke-width="4" stroke-linecap="round"/><g class="jse"><circle cx="110" cy="86" r="27" fill="#8e1f16" stroke="#4a0c08" stroke-width="3"/><circle cx="110" cy="86" r="20" fill="none" stroke="#c8523c" stroke-width="2"/><path d="M110 71c8 9 12 14 12 21a12 12 0 0 1-24 0c0-7 4-12 12-21z" fill="#ffb347"/><path d="M110 83c4 5 6 7 6 11a6 6 0 0 1-12 0c0-4 2-6 6-11z" fill="#fff0c0"/></g></svg>`;
const upWas=q=>q.o>0&&q.o<=1?`About 1 in ${num(Math.round(1/q.o))} packs like this one holds it`:'';
// a legendary or a jackpot gets a card of its own, everything else a small place
function upCard(q,i,on){const J=isJack(q),S=J?SHARDS[q.id]:null,s=J&&sealed(q)&&lampShown<99,n=J?s?'A sealed box':S.n:q.it.name,d=J?s?'Something in there glows':S.s+'. Orsa the Smith can put it on an item':descOf(q.it)||typeTxt(q.it);
  return `<${s?'button data-lbox':'div'} class="upc ${on?'':'shut'} ${J?'jk':'r-'+q.it.rarity}" data-up="${i}" ${J?`style="--r:${S.c}"`:''}><u></u>${s?boxSvg:J?paint(PICN[q.id]):`<${on?'button':'span'} class="cell r-${q.it.rarity}" data-item="${q.it.id}" aria-label="${esc(n)}">${paint(picOf(q.it))}</${on?'button':'span'}>`}<span><b>${esc(n)}</b><small>${esc(d)}</small></span></${s?'button':'div'}>`;}
const upBtn=e=>lampShown<e.loot.length?'<button class="btn" data-lshow>Show it all</button>':lampShown<99&&e.loot.some(sealed)?'<button class="btn pri" data-lbox>Open the box</button>':'<button class="btn pri" data-ltake>Take it all</button>';
function unpackPage(e){const N=CREW[e.who].n,L=e.loot.map((q,i)=>[q,i]),on=i=>i<lampShown,small1=L.filter(([q])=>!upBig(q)),big=L.filter(([q])=>upBig(q));
  return `<div class="lwait up">${lampHead(e,`${N} is home`,e.full?'You came for them. Nothing was left behind.':e.free?`Morrow had them. ${N} fought free and carried everything home.`:e.part?'Safe, and wiser. Most of the pack stayed in the dark.':`Back from ${ROADS[e.place].n.replace('The','the')}, tired and proud.`)}
   <div class="lloot">${small1.map(([q,i])=>`<div data-up="${i}" class="${on(i)?'':'shut'} ${q.k==='item'?'r-'+q.it.rarity:''} ${upRank(q)>=5?'fine':''}">${lootPic(q)}<span>${lootTxt(q)}${q.k==='item'&&canWear(q.it)&&isUpgrade(q.it)?'<small class="ubet">Better than yours</small>':''}</span></div>`).join('')}</div>${big.length?`<div class="upcs">${big.map(([q,i])=>upCard(q,i,on(i))).join('')}</div>`:''}<div class="upb">${upBtn(e)}</div></div>`;}
// ---- one piece after the other. Only the piece that lands is touched, so nothing on the page blinks or starts over
const upHere=e=>!!who&&who.id==='lamp'&&$('#vNpc').classList.contains('on')&&lampWho===e.who&&e.st==='home'&&prog.exp.trips.includes(e)&&lampShown<99;
const upEl=i=>$(`#npc [data-up="${i}"]`),upHush=on=>{const w=$('#npc .up');if(w)w.classList.toggle('hush',on);};
function upDone(e){upSeen.add(e);upAt=performance.now();upBusy=null;const w=$('#npc .upb');if(w)w.innerHTML=upBtn(e);}
function lampUnpack(){lampSure=false;clearTimeout(lampTimer);jackShut();const e=upBusy=tripOf(lampWho);lampShown=99;if(!e||e.st!=='home'){upBusy=null;return;}
  if(upSeen.has(e)){lampShown=e.loot.length;upBusy=null;return;} // seen before, and not taken: it lies there as you left it
  e.loot.sort((a,b)=>upRank(a)-upRank(b));lampShown=0;const few=e.loot.filter(q=>upRank(q)<4).length,step=Math.min(130,1300/Math.max(1,few)),rares=e.loot.filter(q=>upRank(q)>=4&&!upBig(q)).length,wait=q=>{const r=upRank(q);return r<4?step:Math.min(r<5?230:340,1600/rares);};let bigs=0;
  const go=()=>{if(!upHere(e)){if(upBusy===e)upBusy=null;return;}const q=e.loot[lampShown];if(!q)return upDone(e);
    if(sealed(q)){lampTimer=setTimeout(()=>{if(!upHere(e))return;while(e.loot[lampShown])land(e,lampShown++);upDone(e);jackShow(e);},450);return;}
    // the breath: the sound rises, everything else steps back, and the blow falls when the piece lands
    if(upBig(q)&&!isJack(q)){const star=q.it.rarity==='star',ms=star?1250:bigs++>2?300:620;upHush(true);if(star)SND.starSwell();else SND.drop(wanted(q.it)?'relicSet':'relic',ms/1000);lampTimer=setTimeout(()=>{if(!upHere(e))return;upHush(false);land(e,lampShown++);lampTimer=setTimeout(go,380);},ms);return;}
    if(q.k==='glim')SND.coin();else{const r=upRank(q);if(r>=5)SND.drop(q.k==='item'?'fine':'shardTop');else if(r>=4)SND.drop('rare');else SND.coin(1);}
    land(e,lampShown++);lampTimer=setTimeout(go,e.loot[lampShown]?wait(e.loot[lampShown]):60);};
  lampTimer=setTimeout(go,350);}
function land(e,i){const q=e.loot[i],el=upEl(i);if(!el||!q)return;if(q.k==='item'&&upBig(q))el.outerHTML=upCard(q,i,true);const n=upEl(i);n.classList.remove('shut');n.classList.add('new');if(upBig(q)&&n.scrollIntoView)n.scrollIntoView({block:'nearest'});}
// everything at once: one press, and the box springs open too
function upAll(e){clearTimeout(lampTimer);upHush(false);const J=e.loot.find(sealed);let best=0;for(let i=lampShown;i<e.loot.length;i++){land(e,i);best=Math.max(best,upRank(e.loot[i]));}lampShown=e.loot.length;upDone(e);if(J){jackShow(e);jackBurst(e,J);}else if(best>=7)SND.drop('relic');else SND.coin(1);}
// ---- the sealed box, a scene of its own over the whole window. It holds nothing itself: what is in it already lies in the pack, so closing the window at any moment loses nothing
let jackT=0;
const jackEl=()=>$('#jack');function jackShut(){clearTimeout(jackT);const j=jackEl();if(j)j.remove();}
function jackShow(e){const q=e.loot.find(sealed);jackShut();if(!q)return;const j=document.createElement('div');j.id='jack';j.style.setProperty('--r',SHARDS[q.id].c);j.innerHTML=`<button class="jopen" data-jopen aria-label="Open the sealed box"><u></u>${boxSvg}<span>${CREW[e.who].n} found a sealed box</span><em>${touchOn?'Tap':'Click'} to open it</em></button>`;$('#vNpc').append(j);SND.lid();const b=j.querySelector('button');if(!touchOn)b.focus({preventScroll:true});}
// the seal breaks: a held breath, then the light. A second press goes straight to the light
function jackOpen(e){const j=jackEl(),q=e.loot.find(sealed);if(!j||!q)return;if(j.classList.contains('shake')||CALM.matches){jackBurst(e,q);return;}j.classList.add('shake');SND.starSwell();jackT=setTimeout(()=>{if(jackEl()===j&&upHere(e))jackBurst(e,q);},1250);}
function jackBurst(e,q){clearTimeout(jackT);const j=jackEl();if(!j)return;SND.starLand();q.open=1;save();const S=SHARDS[q.id],more=e.loot.length>1;j.className='lit';
  j.innerHTML=`<i class="jfl"></i><u></u>${Array.from({length:26},(_,i)=>`<i class="jsp" style="--a:${i*151%360}deg;--d:${22+i*37%34}vmax;--t:${.9+i%6*.16}s"></i>`).join('')}<div class="jcard">${paint(PICN[q.id])}<h2>${S.n}</h2><p>${esc(S.d)}.</p><p class="jodd">${upWas(q)}</p><div class="rowx"><button class="btn pri" data-ltake>Take it all</button>${more?'<button class="btn" data-jback>See the whole pack</button>':''}</div></div>`;upAt=performance.now();
  const i=e.loot.indexOf(q),el=upEl(i);if(el){el.outerHTML=upCard(q,i,true);}const w=$('#npc .upb');if(w)w.innerHTML=upBtn(e);}
// a press on Take that was meant for the button before it does nothing, and a box is opened before it is taken
function upHold(e){if(lampShown>=99)return false;if(performance.now()-upAt<350)return true;const b=e.loot.some(sealed);if(b)jackShow(e);else jackShut();return b;}
function unpackClick(d){const e=tripOf(lampWho);if(!('lshow' in d||'lbox' in d||'jopen' in d||'jback' in d))return false;if(!e||e.st!=='home'){jackShut();return true;}
  if('lshow' in d){if(lampShown<e.loot.length)upAll(e);}else if('lbox' in d){if(lampShown>=e.loot.length)jackShow(e);}else if('jopen' in d)jackOpen(e);else{SND.ui();jackShut();if(e.loot.some(sealed))jackShow(e);}return true;}
// on a phone a tap on a piece tells what it is, as the mouse does on a computer
document.addEventListener('click',ev=>{if(!touchOn||!ev.target.closest)return;const t=ev.target.closest('#npc .up [data-item],#npc .ltwo [data-item]'),it=t&&findItem(t.dataset.item);if(!it)return;ev.stopPropagation();ev.preventDefault();if(!tapTip('i'+it.id,()=>showItem(it,ev.clientX,ev.clientY),ev.clientX))hideTip();},true);
// the chance, on the page where you load the basket
function jackLine(who,place,far,V){const p=jackOdds(who,place,far,V)*100;return p?`<div class="jline">${paint(PICN.ember)}<span><b>${p<.095?p.toFixed(2):p.toFixed(1)}%</b> for a <b>Dawn Ember</b>${G.maxLevel<60?'':' or better'}<small>Gives a rare item a seventh stat</small></span></div>`:'';}
