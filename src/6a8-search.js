// ============================================================ search bars: the stash, the bag and the talent tree
// You type a word and only what has it stays. A word also finds what means the same: "extra" finds "2 more arrows", "ice" finds Frost
const find={stash:'',bag:'',tree:'',skill:''},findKind={stash:'',bag:''};
const FKINDS=[['weapon','Weapon'],['off','Left hand'],['helm','Helm'],['armor','Body armour'],['gloves','Gloves'],['boots','Boots'],['ring','Ring'],['amulet','Amulet'],['relic','Legendary'],['up','Upgrade']];
const FSLOT={weapon:'weapon',helm:'helm',helmet:'helm',glove:'gloves',boot:'boots',ring:'ring',amulet:'amulet',necklace:'amulet',upgrade:'up'},FSTOP=new Set(['a','an','the','that','with','and','of','to','my','item','items','talent','talents','give','gives']);
// when a line says the left, it is also found by the words on the right
const FALSO=[[/\+\d+ projectiles?|extra projectiles|\d+ more (arrows|balls|axes|hooks|spirits|blades|knives)|second (arrow|ring)|\b(throws|shoots|splits)\b.*\b(\d|second|again|three)|splits in three|smaller (orbs|meteors)|fly a second|new bolt|splinters|one along/,'extra additional more bolts projectiles shots arrows'],
  [/\d+ more [a-z]+|extra|\bsecond (time|arrow|ring|one)|again\b|cast twice|also throws|\bfree\b|smaller meteors|repeats/,'extra additional'],[/twice|2 as/,'double'],[/critical/,'crit'],[/resistance|resists/,'resist res'],[/frost|cold|chill|froz|freez|\bice\b/,'ice cold frost freeze frozen chill'],
  [/lightning|shock/,'lightning storm shock'],[/poison|venom/,'poison venom toxic'],[/fire|burn|flame/,'fire burn flame'],[/physical|bleed/,'physical bleed'],[/\blife\b|heal/,'life health hp heal'],[/less damage|reduced damage|nothing can hurt/,'defence defense tank tough'],[/armour/,'armor'],
  [/movement speed|move \d+|dash/,'fast run movement'],[/(attack|cast)[a-z ]* speed/,'haste faster'],[/skeleton|golem|mage\b|minion|guardian spirit/,'minion summon pet'],[/totem/,'summon'],[/aura/,'aura buff'],[/area of effect/,'aoe radius bigger'],[/item rarity|item quantity|glimmer|chests/,'loot luck gold'],[/leader|boss|guardians/,'boss'],[/life and mana on kill|every kill|on kill/,'kill leech'],
  [/one handed|two handed/,'weapon'],[/helm/,'helmet hat head'],[/gloves/,'hands'],[/boots/,'shoes feet'],[/amulet/,'necklace'],[/body armour/,'chest robe']];
const fclean=s=>' '+String(s).replace(/<[^>]*>/g,' ').toLowerCase().replace(/['’]/g,'').replace(/%/g,'pc').replace(/[^a-z0-9+]+/g,' ').trim()+' ';
const fwords=q=>fclean(q).replace(/\+/g,' ').trim().split(/\s+/).filter(w=>w&&!FSTOP.has(w)).map(w=>w.length>3?w.replace(/s$/,''):w);
const fline=s=>{const t=fclean(s);let o=t;for(const [r,w] of FALSO)if(r.test(t))o+=w+' ';return {t,o};};
let FAFF=null;const affLines=()=>FAFF||(FAFF=AFF.map(a=>fclean(fmtAff(a.id,9))));
// two words that stand next to each other in a stat, such as "fire damage", have to stand together. Any other words may be anywhere on the item
function finder(q,all){const W=fwords(q);if(!W.length)return null;const has=(s,w)=>s.includes(' '+w)||s.includes('+'+w);
  if(W.length>1){const r=new RegExp(' \\+?'+W.map(w=>w+'[a-z0-9]*').join(' ')+' ');if(affLines().some(l=>r.test(l))||all.some(L=>L.some(l=>r.test(l.t))))return {W,line:l=>r.test(l.t)||r.test(l.o),hit:L=>L.some(l=>r.test(l.t))};}
  // a whole word goes before a word that only starts that way: "free" is not "freeze". While you are still typing, the start is enough
  const M=W.map(w=>{const x=new RegExp('[ +]'+w+'(s|es|ed)? ');return all.some(L=>L.some(l=>x.test(l.o)))?s=>x.test(s):s=>has(s,w);});
  return {W,line:l=>M.some(m=>m(l.o)),hit:(L,it)=>W.every((w,i)=>FSLOT[w]&&it?kindIs(it,FSLOT[w]):L.some(l=>M[i](l.o)))};}
const itemLines=it=>{const o=[it.name,typeTxt(it),{common:'common',magic:'magic',rare:'rare',relic:'legendary',star:'starforged legendary'}[it.rarity]+(it.corrupted?' corrupted':'')+(it.copy?' copied':''),...it.affixes.map(a=>affT(it,a))];
  if(it.special){o.push(descOf(it));const S=SETBY[it.special],R=RELICS.find(r=>r.special===it.special);if(S)o.push('set '+S.n+' '+BUILDS[S.id].n);else if(R&&R.b)o.push(BUILDS[R.b].n);}
  if(it.soul)o.push(it.soul);if(it.rune)o.push('rune of '+RUNES[it.rune].n+' '+RUNES[it.rune].d);for(const m of it.marks||[])o.push(APEX[m].core.join(' '));if(bigShield(it))o.push('chance to block');if(isFine(it))o.push('flawless base');return o.map(fline);};
const kindIs=(it,k)=>!k||(k==='relic'?RK[it.rarity]>2:k==='up'?isUpgrade(it):it.slot===k);
const nodeLines=n=>[n.n,n.d].map(fline);
const findBar=(k,ph,kinds)=>`<div class="findr"><label class="find"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg><input type="text" data-find="${k}" value="${esc(find[k])}" placeholder="${ph}" aria-label="${ph}" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button data-findx="${k}" aria-label="Clear the search" ${find[k]?'':'hidden'}>✕</button></label>${kinds?`<div class="fkinds">${FKINDS.map(([id,n])=>`<button data-fkind="${k}:${id}" class="${findKind[k]===id?'on':''}">${n}</button>`).join('')}</div>`:''}<span class="fcount" role="status"></span></div>`;
const findAt=()=>$('#vNpc').classList.contains('on')?who&&who.id==='stash'?'stash':'':$('#vBook').classList.contains('on')&&!atSmith?page==='items'?'bag':page==='tree'&&!pathOpen?'tree':page==='skills'&&swapSlot&&prog.level>=BORROW?'skill':'':'';
let treeHits=[],findNow=null;
// a skill is found by its name, what it does, its tags, its hero, and the names it has with another element
const skillLines=k=>{const S=SKILLS[k],F=famOf(k),vs=VSK.includes(k)&&glFits(k),own=Object.keys(CLASSES).filter(c=>!VSK.includes(k)&&CLASSES[c].skills.includes(k));
  return [skName(k),S.d,`${kindName(k)} ${(isTri(k)?TRI:[skEl(k)]).map(e=>EL[e].n).join(' ')} ${S.tags.map(t=>TAG[t]).join(' ')} ${CHAN.has(k)?'hold channel':''} ${S.one?'single target boss':''} ${isHeavy(k)?'slow heavy':''} ${isFree(k)?'quick':''}`,...own.map(c=>CLASSES[c].n),...F&&F.shard?F.l.map(x=>SKILLS[x].n):[],...vs?VSEL.map(e=>`${EL[e].n} ${ELNOUN[k]||S.n}`):[]].map(fline);};
function findSkill(c){const box=$('.swapg');if(!box)return;const T=[...box.querySelectorAll('.tile')],F0=find.skill.trim(),bar=Object.values(prog.skills).filter(k=>k&&!SKILLS[k].aura),L=F0?T.map(t=>skillLines(t.dataset.spell)):[],B=F0?bar.map(k=>[k,[...skillLines(k),...famOf(k)?famOf(k).l.map(x=>fline(SKILLS[x].n)):[]]]):[],F=finder(find.skill,[...L,...B.map(b=>b[1])]);
  box.classList.toggle('finding',!!F);let n=0;T.forEach((t,i)=>{const h=!F||F.hit(L[i]);t.classList.toggle('nof',!h);if(F&&h)n++;});for(const s of box.querySelectorAll('.skrow'))s.classList.toggle('nof',!!F&&!s.querySelector('.tile:not(.nof)'));
  const on=F?B.filter(b=>F.hit(b[1])).map(b=>skName(b[0])):[];if(c)c.textContent=!F?'':`${n?`${n} found`:on.length?'':'Nothing found'}${on.length&&!(n&&touchOn)?`${n?', and a':'A'}lready on your buttons: ${on.join(', ')}`:''}`;}
function applyFind(){const k=findAt();findNow=null;if(!k)return;const x=$(`[data-findx="${k}"]`),c=$('.fcount');if(x)x.hidden=!find[k];if(k==='skill'){findSkill(c);return;}
  if(k==='tree'){const m=$('.tmap');if(!m)return;const N=seeNodes().map(n=>[n,nodeLines(n)]),F=finder(find.tree,N.map(n=>n[1])),H=new Set(F?N.filter(([,L])=>F.hit(L)).map(([n])=>n.id):[]);treeHits=[...H].map(id=>NODES[id]);m.classList.toggle('finding',!!F);
    for(const g of m.querySelectorAll('.nd'))g.classList.toggle('hit',H.has(g.dataset.tal));return;}
  const box=k==='stash'?$('.stash'):$('.items .grid');if(!box)return;const L=k==='stash'?[...inv.bag,...inv.stash]:inv.bag,T=find[k].trim()?L.map(itemLines):[],F=finder(find[k],T),kd=findKind[k];findNow=F;
  const ids=new Set(L.filter((it,i)=>(!F||F.hit(T[i],it))&&kindIs(it,kd)).map(i=>String(i.id))),on=!!(F||kd);box.classList.toggle('finding',on);
  for(const q of box.querySelectorAll('.cell'))q.classList.toggle('nof',on&&!ids.has(q.dataset.item));
  const nb=inv.bag.filter(i=>ids.has(String(i.id))).length,ns=ids.size-nb;if(c)c.textContent=!on?'':!ids.size?'Nothing found':k==='bag'?`${nb} found`:`${ns} in the stash, ${nb} in your bag`;
  if(k==='bag')markHits($('.items .detail'));}
// the lines you searched for light up on the item card
function markHits(el){if(!el||!findNow)return;for(const q of el.querySelectorAll('.it .af>span,.it .spec'))if(findNow.line(fline(q.innerHTML.replace(/<small>.*?<\/small>/g,''))))q.classList.add('fhit');}
// what the search found in the tree, by name. The small dots only count
function findList(){const big=[...new Map(treeHits.filter(n=>n.big>=0&&!n.sock).map(n=>[n.id,n])).values()].sort((a,b)=>b.big-a.big),dots=treeHits.filter(n=>n.big<0).length,so=treeHits.filter(n=>n.sock).length;
  if(!treeHits.length)return '<h3>Nothing found</h3><p class="lab">Try one word, such as critical, aura, Life or free.</p>';
  return `<h3>${big.length+so} ${big.length+so===1?'talent':'talents'}${dots?` <small>and ${dots} small ${dots>1?'dots':'dot'}</small>`:''}</h3><div class="flist">${big.map(n=>`<button data-fnode="${n.id}" class="${hasTal(n.id)?'on':''}" style="--c:${areaC(n.area)}"><b>${n.n}</b><span>${n.d}</span></button>`).join('')}</div>`;}
function setFind(k,v){find[k]=v;if(k==='tree'){if(touchOn)talPick='';gemAt=gemAt&&v?'':gemAt;}applyFind();
  if(k==='tree'){const b=$('#talinfo');if(b){b._id='';b.innerHTML=talInfo();}for(const g of document.querySelectorAll('.nd.pick'))g.classList.remove('pick');markWay('');}
  else for(const e of document.querySelectorAll('.stash section'))e.scrollTop=0;}
// a page that draws itself again keeps the cursor in the search bar
function keepTyping(f){const a=document.activeElement,k=a&&a.dataset&&a.dataset.find,s=k?[a.selectionStart,a.selectionEnd]:null;f();if(k){const n=$(`[data-find="${k}"]`);if(n&&n!==a){n.focus({preventScroll:true});n.setSelectionRange(...s);}}}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.find;if(k)setFind(k,e.target.value);});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-findx],[data-fkind],[data-fnode],[data-flist]');if(!t)return;const d=t.dataset;e.stopPropagation();SND.ui();
  if(d.findx){const i=$(`[data-find="${d.findx}"]`);i.value='';setFind(d.findx,'');if(!touchOn)i.focus();}
  else if(d.fkind){const [k,v]=d.fkind.split(':');findKind[k]=findKind[k]===v?'':v;for(const b of document.querySelectorAll('[data-fkind]'))b.classList.toggle('on',b.dataset.fkind===k+':'+findKind[k]);const K=$('.fkinds');if(K)K.scrollLeft=0;setFind(k,find[k]);}
  else if('flist' in d){talPick='';setFind('tree',find.tree);}
  else if(touchOn){talPick=d.fnode;markTal();}else showNode(d.fnode);},true);
const showNode=id=>{markWay(id);for(const g of document.querySelectorAll('.nd'))g.classList.toggle('pick',g.dataset.tal===id);};
document.addEventListener('mouseover',e=>{const b=!touchOn&&e.target.closest&&e.target.closest('[data-fnode]');if(b)showNode(b.dataset.fnode);});
document.addEventListener('mouseout',e=>{if(!touchOn&&e.target.closest&&e.target.closest('[data-fnode]'))showNode('');});
// Esc empties the bar first and closes the window after that. Ctrl and F goes to the bar
document.addEventListener('keydown',e=>{const k=e.target.dataset&&e.target.dataset.find;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){const i=findAt()&&$(`[data-find="${findAt()}"]`);if(i){e.preventDefault();e.stopPropagation();i.focus();i.select();}return;}
  if(!k)return;if(e.key==='Enter')e.target.blur();else if(e.key==='Escape'&&e.target.value){e.preventDefault();e.stopPropagation();escDown=true;e.target.value='';setFind(k,'');}},true);
const clearFind=()=>{for(const k in find)find[k]='';for(const k in findKind)findKind[k]='';treeHits=[];};
