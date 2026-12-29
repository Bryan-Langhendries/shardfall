// ============================================================ Hessa's window, left side: the cart, and what goes on it
const GLN=n=>`<span class="cost g">${n}</span>`,shName=id=>id==='prism'?'Void Prism':SHARDS[id].n,shShort=id=>id==='prism'?'Prism':SHARDS[id].n.replace(' Shard',''),askTxt=a=>a.k==='slot'?`${a.n} ${{ring:'rings',helm:'helms',armor:'body armors'}[a.id]||SLOTN[a.id].toLowerCase()}`:`${a.n} ${shName(a.id)}s`;
// ---- the cart. x: times what the hand basket holds, g and p: what the step costs. All of them share it. rows: how the pile lies on it, w: how wide it is, at: where the middle of each part stands
const CARTS=[{n:'Hand basket',x:1,rows:[3,2,1],w:78,at:[215]},{n:'Sled',x:1.5,g:300,p:3,rows:[5,3,1],w:134,at:[215]},{n:'Wheelbarrow',x:2.3,g:1200,p:10,rows:[5,4,3],w:126,at:[215]},
  {n:'Handcart',x:3.5,g:3500,p:25,rows:[7,5,3],w:178,at:[215]},{n:'Great wagon',x:5.3,g:8000,p:50,rows:[9,7,5],w:226,at:[215]},{n:'Lantern caravan',x:8,g:16000,p:80,rows:[7,6,3],w:178,at:[113,317]}];
const cartLv=()=>Math.min(CARTS.length-1,prog.exp.cart|0),cartNow=()=>CARTS[cartLv()],cartNext=()=>CARTS[cartLv()+1];
let cartSeen=0,cartWas=0,cartMsg='';
const WOOD=(d,o='')=>`<path d="${d}" fill="url(#lcw)" stroke="#2a1809" stroke-width="2" stroke-linejoin="round" ${o}/>`,WHEEL=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#120b05" stroke="#8a5a2a" stroke-width="5"/><circle r="${r}" fill="none" stroke="#c89050" stroke-width="1.2"/><path d="M${-r} 0H${r}M0 ${-r}V${r}M${-r*.7} ${-r*.7}L${r*.7} ${r*.7}M${r*.7} ${-r*.7}L${-r*.7} ${r*.7}" stroke="#8a5a2a" stroke-width="2.6"/><circle r="4" fill="#d8a050"/></g>`;
const LAMPY=(x,y)=>`<circle cx="${x}" cy="${y+8}" r="34" fill="url(#lcg)"/><path d="M${x-5} ${y+2}h10l2 12h-14z" fill="#ffcf70" stroke="#4a2c10" stroke-width="2"/><path d="M${x-7} ${y+2}l3-5h8l3 5z" fill="#8a5a2a"/>`;
// what lies on it: gear goes in crates, Glimmer in sacks, and shards lie open and glow. Drawn from the middle of its foot
const CARGOPIC={gear:i=>`<path d="M-12-20h24v20h-24z" fill="url(#lcc)" stroke="#2a1809" stroke-width="1.6"/><path d="M-12-13.500h24M-12-6.500h24" stroke="#4a2c12" stroke-width="1.4"/><path d="M-9-20v20M9-20v20" stroke="#dba765" stroke-width="2.2" opacity=".55"/>${i%4===1?'<path d="M2-20l5-15 2.500 1-4 15z" fill="#cfd6da" stroke="#30343a"/><path d="M-1-22l9 2.500" stroke="#c89040" stroke-width="2.400"/>':''}`,
  glim:i=>`<path d="M-11-2c-3-8 1-13 6-16l-2-5h14l-2 5c5 3 9 8 6 16-1 3-21 3-22 0z" fill="url(#lcs)" stroke="#33200d" stroke-width="1.6"/><path d="M-6-18h12" stroke="#7a3f14" stroke-width="2.600"/><path d="M0-13l3.500 4-3.500 4-3.500-4z" fill="#fff3cf" stroke="#ffb040" stroke-width=".8"/>`,
  shard:i=>{const [a,b]=[['#4fc3ff','#d6f3ff'],['#ffc040','#fff0c0'],['#46d67c','#d2ffe0'],['#ff6a6a','#ffdcd4']][i%4];return `<circle cy="-10" r="17" fill="${a}" opacity=".2"/><path d="M-10 0l-2-11 4-5 5 6 1 10zM0 0l-3-16 5-8 5 8-2 16zM6 0l1-9 4-4 2 5-2 8z" fill="${a}" stroke="#0d1418" stroke-width="1.2"/><path d="M-8-14l1 13M2-22l-1 21M10-11l-2 10" stroke="${b}" stroke-width="1.700"/>`;}};
function cartBody(k,c,w){const l=c-w/2,r=c+w/2; // [behind the pile, in front of it]
  if(k===0)return[`<path d="M${l+3} 98C${l+4} 30 ${r-4} 30 ${r-3} 98" fill="none" stroke="#7a4c20" stroke-width="6"/>`,`${WOOD(`M${l} 94h${w}l-10 36h${20-w}z`)}<path d="M${l+3} 104h${w-6}M${l+6} 113h${w-12}M${l+8} 122h${w-16}" stroke="#4a2c12" stroke-width="2"/><path d="${Array.from({length:6},(_,i)=>`M${l+11+i*11.2} 95l${(2.5-i)*2} 34`).join('')}" stroke="#d09a58" stroke-width="2" opacity=".5"/>`];
  if(k===1)return['',`${WOOD(`M${l} 96h${w}v11h${-w}z`)}<path d="M${l+16} 107v14M${r-16} 107v14" stroke="#8a5a2a" stroke-width="6"/><path d="M${l-14} 108q4 18 22 18H${r+6}" fill="none" stroke="#a06a34" stroke-width="6" stroke-linecap="round"/>`];
  if(k===2)return['',`${WOOD(`M${l} 90h${w}l-16 26h${34-w}z`)}<path d="M${l+4} 98L${l-46} 86M${l+30} 116l-8 14" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/>${WHEEL(r-12,117,14)}`];
  const planks=`<path d="M${l} 101h${w}" stroke="#4a2c12" stroke-width="2"/><path d="M${l+w*.2} 92v19M${l+w*.5} 92v19M${l+w*.8} 92v19" stroke="#d09a58" stroke-width="3" opacity=".45"/>`,pole=(x,s,y)=>`<path d="M${x} 104V${y}q0-8 ${s*13}-8" fill="none" stroke="#7a4c20" stroke-width="5" stroke-linecap="round"/>`;
  if(k===3)return['',`<path d="M${l+6} 104L${l-52} 92" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/>${WOOD(`M${l} 91h${w}v21h${-w}z`)}${planks}${WHEEL(c+12,112,18)}`];
  const y=k===5?50:40;return[pole(r-3,1,y+4),`${WOOD(`M${l} 91h${w}v21h${-w}z`)}${planks}${WHEEL(l+34,115,16)}${WHEEL(r-34,115,16)}${LAMPY(r+10,y)}`];}
function cartLook(){const k=cartLv(),C=cartNow(),cap=roadCap(lampWho,lampFar),v=loadVal(lampLoad),f=Math.min(1,v/cap),its=loadItems(lampLoad),g=its.reduce((s,i)=>s+gearG(i),0),slots=[];
  for(let r=0;r<C.rows.length;r++)for(const c of C.at)for(let i=0;i<C.rows[r];i++)slots.push([c+(i-(C.rows[r]-1)/2)*23.5+Math.sin(i*5+r*3+c)*2,98-r*19,Math.sin(i*7+r*11+c)*5]);
  const n=v?Math.max(1,Math.round(slots.length*f)):0,part=(q,least)=>q>0?Math.max(least,Math.round(n*q/v)):0,ng=part(g,Math.min(Math.ceil(its.length/2),n>>2)),ns=part(v-g-lampLoad.glim,1),kind=i=>i<ng?'gear':i>=n-ns||!lampLoad.glim&&ns?'shard':'glim'; // plain gear is worth little, but you put it there, so you see it
 
  return{k,C,cap,v,f,n,html:(from,more)=>`<svg viewBox="0 0 430 138" class="${more?'bump':''}" aria-hidden="true"><defs><linearGradient id="lcw" x2="0" y2="1"><stop stop-color="#b87c40"/><stop offset="1" stop-color="#6a401c"/></linearGradient><linearGradient id="lcc" x2=".6" y2="1"><stop stop-color="#c08a4c"/><stop offset="1" stop-color="#74481f"/></linearGradient><linearGradient id="lcs" x2=".7" y2="1"><stop stop-color="#e2c088"/><stop offset="1" stop-color="#94683a"/></linearGradient><radialGradient id="lcg"><stop stop-color="#ffc860" stop-opacity=".75"/><stop offset="1" stop-color="#ff9020" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="215" cy="84" rx="${140+C.w*.4}" ry="80" fill="url(#lcg)" opacity="${(.18+.5*f).toFixed(2)}"/><ellipse cx="215" cy="130" rx="${C.at.length>1?205:C.w*.5+44}" ry="7" fill="#000" opacity=".6"/>
    <g class="lcb">${C.at.length>1?'<path d="M200 106h30" stroke="#8a5a2a" stroke-width="6"/>':''}${C.at.map(c=>cartBody(k,c,C.w)[0]).join('')}${slots.slice(0,n).map(([x,y,a],i)=>`<g transform="translate(${x.toFixed(1)} ${y}) rotate(${a.toFixed(1)})"><g class="${i>=from?'new':''}" style="animation-delay:${Math.min(i-from,12)*35}ms">${CARGOPIC[kind(i)](i)}</g></g>`).join('')}${C.at.map(c=>cartBody(k,c,C.w)[1]).join('')}</g></svg>
    <h4>${C.n}</h4><p class="lcv ${v>cap?'bad':''}"><b>${v}</b> of ${cap}</p>${cartMsg||v>cap?`<p class="lcm">${cartMsg||'Too heavy'}</p>`:''}`};}
function cartScene(){const L=cartLook(),more=L.v>cartWas,from=more?cartSeen:L.n;cartSeen=L.n;cartWas=L.v;const h=L.html(from,more);cartMsg='';return h;}
const cartFull=()=>{cartMsg='No room for that';SND.deny();};
// ---- what may go along when you press one button for many. Whatever you may still want stays in the bag, and you can load it by hand
const goodSeen=new WeakMap(),isGood=i=>{const s=goodSeen.get(i);if(s&&s.g===G.gear)return s.v;const v=canWear(i)?isUpgrade(i):i.rarity==='rare'&&forMe(i);goodSeen.set(i,{g:G.gear,v});return v;}; // better than what you wear, or a rare you grow into
const spareGear=i=>!i.special&&!i.rune&&!i.copy&&!i.keep&&!(i.marks||[]).length&&!isFine(i)&&!hasBx(i)&&!i.affixes.some(a=>a.lock||a.fix)&&!isGood(i);
const GEARSETS={junk:['Plain and magic',i=>(i.rarity==='common'||i.rarity==='magic')&&spareGear(i)],rare:['Spare rares',i=>i.rarity==='rare'&&spareGear(i)]},setOf=k=>inv.bag.filter(i=>GEARSETS[k][1](i)||lampLoad.items.includes(i.id)&&(k==='rare'?i.rarity==='rare':RK[i.rarity]<RK.rare));
let lampGoal=1e9;const cartRoom=()=>Math.max(0,Math.min(lampGoal,roadCap(lampWho,lampFar))-loadVal(lampLoad));
function putShard(id,n){const have=lampLoad.sh[id]||0,k=Math.min(n,shardN(id)-have,Math.floor(cartRoom()/worthG(id)+1e-6));if(k>0)lampLoad.sh[id]=have+k;return Math.max(0,k);}
const putGear=l=>{let n=0;for(const i of l.filter(i=>!lampLoad.items.includes(i.id)).sort((a,b)=>gearG(a)-gearG(b)))if(gearG(i)<=cartRoom()){lampLoad.items.push(i.id);n++;}return n;};
const putGlim=n=>{const k=Math.max(0,Math.min(n,inv.glimmer)-lampLoad.glim),m=Math.min(k,cartRoom());lampLoad.glim+=m;return m;};
// the leftovers, in this order: what the place asks for, plain and magic gear, common shards, Glimmer. Ten of each shard and a fifth of the Glimmer stay, so there is something to craft with and to pay Morrow
const FILLKEEP=10;
function cartFill(){const a=lampAsks()[lampPlace],v=loadVal(lampLoad);if(v>roadCap(lampWho,lampFar)){ // too much on it: this takes the easy things off again
    const over=()=>loadVal(lampLoad)-roadCap(lampWho,lampFar);lampLoad.glim-=Math.min(lampLoad.glim,Math.max(0,over()));for(const id of [...SHC,...SHG,'prism',...SHT]){const n=Math.min(lampLoad.sh[id]||0,Math.ceil(Math.max(0,over())/worthG(id)));if(n){lampLoad.sh[id]-=n;if(!lampLoad.sh[id])delete lampLoad.sh[id];}}
    for(const i of loadItems(lampLoad).sort((a,b)=>gearG(a)-gearG(b)))if(over()>0)lampLoad.items.splice(lampLoad.items.indexOf(i.id),1);return true;}
  if(a&&a.k==='sh'&&SHC.includes(a.id)&&shardN(a.id)>=a.n)putShard(a.id,a.n-(lampLoad.sh[a.id]||0));
  putGear(inv.bag.filter(GEARSETS.junk[1]));for(const id of SHC)putShard(id,Math.max(0,shardN(id)-FILLKEEP-(lampLoad.sh[id]||0)));putGlim(Math.floor(inv.glimmer*.8));return loadVal(lampLoad)>v;}
// the cart loads itself, as full as you want it. What the place asks for goes on first
const SIZES=[['A little',.35],['Half',.65],['All that fits',1]];let lampAskOn=false;
const askSpare=a=>a.k==='slot'?inv.bag.filter(i=>i.slot===a.id&&(GEARSETS.junk[1](i)||GEARSETS.rare[1](i))).sort((x,y)=>gearG(x)-gearG(y)).slice(0,a.n):[];
const askCan=()=>{const a=lampAsks()[lampPlace];return !!a&&!!a.k&&(a.k==='slot'?askSpare(a).length>=a.n:shardN(a.id)>=a.n);};
function cartAuto(k=lampSize){k=Math.max(0,k);lampSize=k;lampLoad={glim:0,sh:{},items:[],size:k};const a=lampAsks()[lampPlace],cap=roadCap(lampWho,lampFar);if(lampAskOn&&askCan()){if(a.k==='slot')putGear(askSpare(a));else putShard(a.id,a.n);}
  lampGoal=Math.ceil(Math.max(roadMin(lampWho,lampFar)*1.2,cap*SIZES[k][1]));cartFill();lampGoal=1e9;}
// what each size would really hold, and how safe it is
function sizeTry(){const l=lampLoad,s=lampSize,r=SIZES.map((_,k)=>{cartAuto(k);const v=loadVal(lampLoad);return{v,s:roadSafe(lampWho,lampFar,v)};});lampLoad=l;lampSize=s;return r;}
const cartFit=()=>{if(lampSize>=0)cartAuto();};
// what lies on it, in small pictures
const cartHas=()=>{const its=loadItems(lampLoad),L=[];if(its.length)L.push([picOf(its[0]),`${its.length} spare item${its.length>1?'s':''}`]);for(const id in lampLoad.sh)L.push([PICN[id],`${lampLoad.sh[id]} ${shShort(id)}`]);if(lampLoad.glim)L.push([PICN.glimmer,`${lampLoad.glim} Glimmer`]);return L.map(([p,t])=>`<span>${paint(p)}${t}</span>`).join('');};
// after a pack is taken: the same trip again, loaded with what they took last time. The same ten shards and fifth of the Glimmer stay
function cartAgain(t){const l=t.load||{glim:0,sh:{}};lampPlace=t.place;lampFar=t.far;lampAskOn=false;lampSize=l.size>=0?l.size:-1;if(lampSize>=0){cartAuto();return;}lampLoad={glim:0,sh:{},items:[]};putGear(inv.bag.filter(GEARSETS.junk[1]));for(const id in l.sh)putShard(id,Math.max(0,Math.min(l.sh[id],shardN(id)-FILLKEEP)));putGlim(Math.min(l.glim,Math.floor(inv.glimmer*.8)));}
function cartBuy(){const N=cartNext();if(!N||inv.glimmer<N.g||inv.prism<N.p)return false;inv.glimmer-=N.g;inv.prism-=N.p;prog.exp.cart=cartLv()+1;lampLoad.glim=Math.min(lampLoad.glim,inv.glimmer);if(lampLoad.sh.prism>inv.prism)lampLoad.sh.prism=inv.prism;if(!lampLoad.sh.prism)delete lampLoad.sh.prism;cartSeen=0;cartWas=-1;cartMsg='Room for much more now';save();return true;}
// ---- the shelf
const cartUp=N=>N&&prog.exp.n?`<div class="lcup"><span>Next: <b>${N.n}</b><small>Holds ${roadCap(lampWho,lampFar,cartLv()+1)}</small></span><button class="btn" data-lcart ${inv.glimmer>=N.g&&inv.prism>=N.p?'':'disabled'}>${cost(N.g,'glimmer')} ${cost(N.p,'prism')}</button></div>`:'';
const shStep=id=>SHC.includes(id)?5:1,shList=()=>['prism',...SHC,...SHG,...SHT].filter(id=>shardN(id)>0||lampLoad.sh[id]);
const allBtn=(k,id,on)=>`<button class="lall ${on?'off':''}" data-l${on?'none':'all'}="${id}" aria-label="${on?'Take off':'Load'} all ${k}">${on?'Off':'All'}</button>`;
function lampShelf(){const cap=roadCap(lampWho,lampFar),v=loadVal(lampLoad),mx=Math.max(lampLoad.glim,Math.min(inv.glimmer,lampLoad.glim+cartRoom())),last=prog.exp.last,N=cartNext();
  return `<section class="lbag"><div id="lcart">${cartScene()}</div>
  ${cartUp(N)}
  <div class="lbtn"><button class="btn lfill" data-lfill>${v>cap?'Make it fit':'Fill it up'}</button>${last&&!v?'<button class="btn" data-llast>Same as last</button>':''}${v?'<button class="btn" data-lempty>Empty it</button>':''}</div>
  <p class="lab lcn">Fill it up takes plain gear, common shards and Glimmer. It leaves ${FILLKEEP} of each shard and a fifth of your Glimmer.</p>
  <button class="btn lhand" data-lhand aria-expanded="${lampHand}">Done choosing</button>${lampHand?`<label class="lgl"><span>${paint(PICN.glimmer)}Glimmer</span><b class="num" id="lgl">${lampLoad.glim}</b><input type="range" min="0" max="${mx}" step="1" value="${lampLoad.glim}" data-lglim aria-label="Glimmer on the cart"><span id="lgb">${allBtn('Glimmer','glim',lampLoad.glim>0)}</span></label>
  <div class="lshs">${Object.keys(GEARSETS).map(k=>{const l=setOf(k),n=l.filter(i=>lampLoad.items.includes(i.id)).length;return l.length?`<div class="${n?'on':''}">${paint(picOf(l[0]))}<span>${GEARSETS[k][0]}<small>${n} of ${l.length}</small></span>${allBtn(GEARSETS[k][0],k,n>0)}</div>`:'';}).join('')}
  ${shList().map(id=>{const n=lampLoad.sh[id]||0;return `<div class="${n?'on':''}">${paint(PICN[id])}<span>${shShort(id)}<small>${n} of ${shardN(id)}</small></span><button data-lless="${id}" ${n?'':'disabled'} aria-label="One step less">\u2212</button><button data-lmore="${id}" ${n<shardN(id)?'':'disabled'} aria-label="One step more">+</button>${allBtn(shName(id)+'s',id,n>0)}</div>`;}).join('')}</div>
  <h4>Your bag</h4><div class="fbag">${itemBag().map(i=>small(i).replace('class="cell',`class="cell ${lampLoad.items.includes(i.id)?'fed':''}`)).join('')||'<p class="lab">Your bag is empty</p>'}</div>`:''}</section>`;}
const cartLand=ok=>{if(ok)SND.thud();else cartFull();renderLamp();};
function lampFeed(it){if(lampView==='outfit')return outfitPick(it);if(tripOf(lampWho)||!it||!inv.bag.includes(it))return;lampSize=-1;lampLoad.size=-1;const i=lampLoad.items.indexOf(it.id);if(i>=0){lampLoad.items.splice(i,1);SND.ui();renderLamp();}else cartLand(putGear([it])>0);}
document.addEventListener('input',e=>{if(!('lglim' in e.target.dataset))return;lampSize=-1;lampLoad.size=-1;lampLoad.glim=+e.target.value;$('#lgl').textContent=lampLoad.glim;$('#lgb').innerHTML=allBtn('Glimmer','glim',lampLoad.glim>0);$('#lsum').innerHTML=lampSum();
  const L=cartLook();if(L.n!==cartSeen){if(L.n>cartSeen)SND.thud();$('#lcart').innerHTML=cartScene();}else{cartWas=L.v;$('#lcart .lcv b').textContent=L.v;}}); // the drawing only changes when a piece lands, so it does not flicker under your finger
// returns true when it handled one
function cargoClick(d){if(d.lall||d.lnone||d.lmore||d.lless||'lfill' in d||'lempty' in d||'llast' in d){lampSize=-1;lampLoad.size=-1;}
  if(d.lsize){cartAuto(+d.lsize);SND.thud();renderLamp();return true;}if('lask' in d){lampAskOn=true;cartAuto();SND.thud();renderLamp();return true;}
  if('lhand' in d){lampHand=!lampHand;SND.ui();renderLamp();}else if(d.lall){const k=d.lall;cartLand(k==='glim'?putGlim(inv.glimmer)>0:GEARSETS[k]?putGear(setOf(k))>0:putShard(k,shardN(k))>0);}
  else if(d.lnone){const k=d.lnone;if(k==='glim')lampLoad.glim=0;else if(GEARSETS[k]){const l=setOf(k).map(i=>i.id);lampLoad.items=lampLoad.items.filter(id=>!l.includes(id));}else delete lampLoad.sh[k];SND.ui();renderLamp();}
  else if(d.lmore)cartLand(putShard(d.lmore,shStep(d.lmore))>0);
  else if(d.lless){const id=d.lless,n=(lampLoad.sh[id]||0)-shStep(id);if(n>0)lampLoad.sh[id]=n;else delete lampLoad.sh[id];SND.ui();renderLamp();}
  else if('lfill' in d){const ok=cartFill();lampLow=loadVal(lampLoad)<roadMin(lampWho,lampFar);if(lampLow)lampHand=true;if(!ok&&cartRoom()>0){cartMsg='No leftovers to add';SND.deny();renderLamp();}else cartLand(ok);}
  else if('lcart' in d){if(cartBuy()){SND.buy();cartFit();}else SND.deny();renderLamp();}
  else if('lempty' in d){lampLoad={glim:0,sh:{},items:[]};SND.ui();renderLamp();}
  else if('llast' in d){const l=prog.exp.last;lampPlace=l.place;lampFar=l.far;lampLoad={glim:0,sh:{},items:lampLoad.items};for(const id in l.sh)putShard(id,l.sh[id]);putGlim(Math.min(l.glim,Math.floor(inv.glimmer*.8)));cartLand(true);}
  else return false;return true;}
