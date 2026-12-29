// ============================================================ controls. Every action has its keys here, players can change them, and every hint on screen reads them from here
// mouse buttons are called m0 (left), m1 (middle), m2 (right), m3 and m4 (side)
const ACTS=[
  ['up','Walk up',['z','w','arrowup']],['left','Walk left',['q','a','arrowleft']],['down','Walk down',['s','arrowdown']],['right','Walk right',['d','arrowright']],
  ['l','Main spell',['m0']],['r','Second spell',['m2']],['e','Third spell',['e']],['f','Big spell',['r']],
  ['dash','Dash',[' ']],['flask','Drink flask',['1']],['use','Talk, take portal',['f']],['portal','Portal to town',['t']],['next','Leave a cleared level',['n']],
  ['bag','Bag',['i','tab','b']],['skills','Spellbook',['k']],['build','Talents',['p']],['map','Map: the Waygate in town, a big map in a level',['m']],['codex','Codex',['c']],['cmp','Compare with what you wear (hold)',['shift']],['salvage','Salvage item',['x']],['drop','Drop item on the ground',['g','j','u']],['filter','Loot filter',['l','o','y']],['mute','Sound on or off',['v']],
];
const WALK={up:'u',left:'l',down:'d',right:'r'},ACTN=Object.fromEntries(ACTS.map(a=>[a[0],a]));
let binds={},keyMap={},azerty=/^(fr|nl-be|fr-be)/i.test(navigator.language||''),catching=null;
// what the player changed comes first, everything else keeps its own key as long as nobody took it
const keysOf=a=>binds[a]||ACTN[a][2].filter(k=>!Object.values(binds).some(l=>l.includes(k)));
function mapKeys(){keyMap={};for(const [a] of ACTS)for(const k of keysOf(a))keyMap[k]=a;for(const el of document.querySelectorAll('[data-kb]')){const t=keyOf(el.dataset.kb,el.dataset.sh);if(el.textContent!==t)el.textContent=t;}if(P)buildBar();}
function setBinds(o){binds={};for(const a in o||{})if(ACTN[a]&&Array.isArray(o[a])&&o[a].length&&o[a].every(k=>typeof k==='string'&&k&&k.length<16))binds[a]=o[a].slice(0,3);mapKeys();if(ACTS.some(([a])=>!keysOf(a).length)){binds={};mapKeys();}}
// the walking key that only fits the other keyboard layout is never shown, so it does not count as a key you have
const seenKeys=a=>{const h=binds[a]?'':{up:azerty?'w':'z',left:azerty?'a':'q'}[a],l=keysOf(a);return l.length>1?l.filter(x=>x!==h):l;};
function bindKey(a,k){const was=seenKeys(a)[0],o=keyMap[k];if(o&&o!==a){const rest=seenKeys(o).filter(x=>x!==k&&x!==was);binds[o]=rest.some(x=>!x.startsWith('arrow'))?rest:[was,...rest];}binds[a]=[k,...keysOf(a).filter(x=>x.startsWith('arrow')&&x!==k)];mapKeys();LS.set('shardfall-keys',JSON.stringify(opt.keys=binds));if(!G.title)save();}
function resetKeys(){binds={};opt.keys={};LS.set('shardfall-keys','{}');mapKeys();if(!G.title)save();}
// without a mouse: two keys under the right hand for the two click skills, unless you gave those skills or keys another job yourself
const PADK={l:'h',r:'j'},padKey=a=>opt.pad&&PADK[a]&&!binds[a]&&!Object.values(binds).some(l=>l.includes(PADK[a]))?PADK[a]:'',padAct=k=>['l','r'].find(a=>padKey(a)===k);
const KEYN={' ':'Space',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',m0:'Left click',m1:'Middle click',m2:'Right click',m3:'Mouse 4',m4:'Mouse 5',control:'Ctrl',capslock:'Caps',tab:'Tab',shift:'Shift',alt:'Alt',enter:'Enter',backspace:'Back',delete:'Del'};
const nameKey=(k,short)=>short&&k==='m0'?'Left':short&&k==='m2'?'Right':KEYN[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
// the key to show: on a QWERTY keyboard W and A come first, on AZERTY Z and Q
const TOUCHN={l:'Big button',r:'Second button',e:'Aura button',f:'Top button',dash:'Dash',flask:'Flask',use:'the gold button',portal:'Town',bag:'Bag',skills:'Spells',build:'Talents',codex:'Codex',up:'the stick',left:'',down:'',right:'',map:'Travel',next:'Leave',salvage:'',drop:'',filter:'',mute:'',cmp:''};
const keyOf=(a,short)=>{if(typeof stickT==='object'&&touchOn&&a in TOUCHN)return a==='e'&&prog&&!hasPair()?'Third button':TOUCHN[a];if(padKey(a))return nameKey(padKey(a),short);const l=keysOf(a);let k=l[0];if(!binds[a]&&!azerty)k={up:'w',left:'a'}[a]&&l.includes({up:'w',left:'a'}[a])?{up:'w',left:'a'}[a]:k;return k?nameKey(k,short):'';};
const kb=(a,short)=>`<span class="kb" data-kb="${a}"${short?' data-sh="1"':''}>${keyOf(a,short)}</span>`,walkKeys=()=>['up','left','down','right'].map(a=>kb(a)).join(' ');
const keyName=e=>/^(Digit|Numpad)\d$/.test(e.code||'')?e.code.slice(-1):(e.key||'').toLowerCase(); // digits read the same with and without Shift
function learnLayout(a){if(a!==azerty){azerty=a;mapKeys();}}
try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(m=>learnLayout(m.get('KeyQ')==='a')).catch(()=>{});}catch(e){}
function keysPage(){if(touchOn)return touchHelp();return `<h2 style="font-size:28px">Controls</h2><p class="lab" style="margin:4px 0 14px">${catching?`Press a key or mouse button for <b style="color:var(--brass)">${ACTN[catching][1]}</b>. Esc cancels.`:'Click a key to change it. If another action uses that key, the two swap. The mouse wheel zooms in and out.'}</p><div class="keys">${ACTS.map(([a,n])=>`<button data-catch="${a}" class="${catching===a?'on':''}"><span>${n}</span><b class="kb">${catching===a?'Press a key':keyOf(a)}</b></button>`).join('')}</div><div class="set" style="margin:16px 0 0"><span>Play without a mouse</span><div class="seg"><button data-pad="" class="${opt.pad?'':'on'}">Off</button><button data-pad="1" class="${opt.pad?'on':''}">On</button></div></div><p class="lab" style="margin:6px 0 0">For a laptop. H and J are your two click skills, and every skill aims at the closest enemy by itself. Move the pointer and it aims for you again.</p><div class="rowx" style="margin-top:16px"><button class="btn pri" data-keysdone>Done</button><button class="btn" data-keysreset ${Object.keys(binds).length?'':'disabled'}>Reset all</button></div>`;}
function openKeys(){catching=null;if(!$('#vSet').classList.contains('on'))openVeil('#vSet');$('#set').classList.add('wide');$('#set').innerHTML=keysPage();}
function closeKeys(){catching=null;$('#set').classList.remove('wide');if(G.title)closeAll();else renderSet();}
const keysOpen=()=>$('#vSet').classList.contains('on')&&$('#set').classList.contains('wide');
// a pressed key or button while an action waits for one
function caught(k){if(!catching)return false;const a=catching;catching=null;if(k==='escape'){}else if(k.startsWith('m')&&k.length===2&&!KEYN[k]||['dead','unidentified','process','meta','altgraph'].includes(k))catching=a;else{bindKey(a,k);SND.equip('ring');}$('#set').innerHTML=keysPage();return true;}
addEventListener('mousedown',e=>{if(catching){e.preventDefault();e.stopPropagation();caught.at=performance.now();caught.b=e.button;caught('m'+e.button);}},true);
for(const t of ['click','mouseup','auxclick','contextmenu'])addEventListener(t,e=>{if(performance.now()-(caught.at||-1e9)<350&&e.button===caught.b||e.button>2){e.preventDefault();if(t!=='mouseup'||e.button>2)e.stopPropagation();}},true);
