// ============================================================ what you wear is what you see: every slot swaps a piece of the hero's model, and rarity and Relics colour it
const PIECE={'Threadbare Hood':1,'Iron Visage':2,'Seer Circlet':3,'Wayfarer Robe':1,'Scaled Vest':2,'Warden Plate':3,'Starforged Plate':5,'Linen Wraps':1,'Studded Grips':2,'Channeler Gloves':3,'Soft Wraps':1,'Iron Greaves':2,'Strider Boots':3,'Starforged Rod':7};
for(const c in CLASSES)if(c!=='hunt')CLASSES[c].weapons.forEach((w,i)=>{PIECE[w]=i+(c==='void'?4:1);});WEAP.storm.staff.forEach((w,i)=>PIECE[w]=i+1);
Object.assign(PIECE,{'Hunter Cowl':1,'Ranger Coat':2,'Leather Gloves':2});
for(const [t,l] of [['dual',[21,5,22]],['shield',[41,42,43]],['great',[31,32,33]]])WEAP.war[t].forEach((w,i)=>PIECE[w]=l[i]);
WEAP.void.hammer.forEach((w,i)=>PIECE[w]=i+10);WANDS.forEach((w,i)=>PIECE[w]=i+13);for(const [w] of BLADES2)PIECE[w]=1;WEAP.storm.sabre.forEach((w,i)=>PIECE[w]=i+10);
// the Rogue's Relic weapons are models of their own
const RBLADE={'Coldlight':1,'The Broken Mirror':3,'Moonrakes':7,'Silent Tide':5,'The Last Thunder':6,'Shardfang':2,'Needle of the Deep':4};
// what each hero has on where a slot is empty, and the colours that are theirs
const PLAIN={storm:{amulet:0,ring:0,ring2:0,off:0,helm:0,armor:1,gloves:0,boots:1,weapon:0},ember:{helm:0,armor:1,gloves:0,boots:1,weapon:0},void:{helm:0,armor:4,gloves:1,boots:1,weapon:0},rogue:{helm:0,armor:1,gloves:0,boots:1,weapon:0},sun:{helm:0,armor:1,gloves:0,boots:1,weapon:0},necro:{helm:0,armor:1,gloves:0,boots:1,weapon:0},war:{helm:0,armor:1,gloves:1,boots:1,weapon:0},hunt:{helm:0,armor:1,gloves:0,boots:1,weapon:0}};
const DYE={storm:{cloth:'#2f5a9c',cloth2:'#1c2c4c',trim:'#d6b25c',steel:'#8e9db4',chain:'#7f8da4',leather:'#54402f',skin:'#c48a68',hair:'#3a2a20',gem:'#58c8ff',eye:'#4aa8e0',horn:'#5c5048'},
  ember:{cloth:'#9c2a20',cloth2:'#3c1620',trim:'#d8963a',steel:'#a08c84',chain:'#8c7c74',leather:'#5e2e1c',skin:'#dca284',hair:'#8a2a10',gem:'#ff8a30',eye:'#5aa04a',horn:'#4a2c22'},
  void:{cloth:'#4e3a7c',cloth2:'#1e1830',trim:'#a58fd0',steel:'#6c6888',chain:'#6a6484',leather:'#33273c',skin:'#b89888',hair:'#17141a',gem:'#c070ff',eye:'#a868e0',horn:'#38303c'},
  rogue:{cloth:'#343b42',cloth2:'#171b20',trim:'#5f6c68',steel:'#78848e',chain:'#6c767e',leather:'#3f2c22',skin:'#bd8d6e',hair:'#241a16',gem:'#4fe0b8',eye:'#58e0b8',horn:'#3a3e40'},
  war:{cloth:'#8a2c20',cloth2:'#3a3028',trim:'#b8894a',steel:'#8e9298',chain:'#7c7e82',leather:'#5a3a24',skin:'#c08a66',hair:'#6a2c14',gem:'#ff6a3a',eye:'#7a9ab0',horn:'#a89878'},
  hunt:{cloth:'#4f6b34',cloth2:'#2c3420',trim:'#c79a52',steel:'#8c9284',chain:'#7f8676',leather:'#7a4e2c',skin:'#d9a684',hair:'#a5522a',gem:'#a8e85a',eye:'#6aa84a',horn:'#8a7a58',linen:'#cfc0a0'},
  necro:{cloth:'#1c2224',cloth2:'#1d3a31',trim:'#b9b29c',steel:'#7c8a86',chain:'#6c7a76',leather:'#2c2a2c',skin:'#d8c8bc',hair:'#e6e8e0',gem:'#7dffb0',eye:'#7dffb0',horn:'#ddd4b8'},
  sun:{cloth:'#d9d2c0',cloth2:'#6a5238',trim:'#e6b84e',steel:'#c4b690',chain:'#b8aa88',leather:'#7a5634',skin:'#d8a482',hair:'#d2b272',gem:'#ffd870',eye:'#c89a40',horn:'#8a744c'}};
// a Wizard who is a Fire Mage wears the same robe in red
DYE.fire={...DYE.storm,cloth:'#9a1016',cloth2:'#300a10',trim:'#e0983a',steel:'#a08c84',chain:'#8c7c74',leather:'#5e2e1c',gem:'#ff8a30',eye:'#d8803a'};
const inFire=()=>prog.look==='storm'&&(G.state==='title'&&pickNew>=0?newBuild:prog.build)==='burn';
// pieces shared by several outfits, see art/heroes.py
const ARMS={1:['c1','P0'],2:['T0','L0','A0'],3:['c3','L0','A0'],4:['T0','L0','A0'],5:['c5','L0','A0'],6:['c6','P0'],7:['c7','T0','P0'],8:['c8']},GLOVE={0:['g0'],1:['g1'],2:['G0','g2'],3:['G0','g3'],4:['G0','g4']},BOOT={1:['b1'],2:['B0','b2'],3:['B0','b3']};
// what a Relic adds to its piece. Helms: 1 tall crown, 2 halo of light, 3 horns, 4 antlers. Shoulders: 1 crystals, 2 spikes, 3 wings, 4 round shields. Gloves: 1 claws, 2 crystals. Boots: 1 wings, 2 crystals
const ORN={'Halo of the Sunwheel':2,'The Glass Halo':2,'Crown of the Long Count':1,'Eye of the Tempest':4,'The Crater Crown':3,"Gravemother's Embrace":2,'Briar of the Regent':2,'Heart of the Glacier':1,'Ashen Veil':3,'Sash of Thirteen Blades':3,'Shell of the Abyss':4,'Hands of the Hollow Star':2,'Kingbreaker Gauntlets':1,'The Borrowed Hand':1,'Cinderwake Treads':1,'Stormstep Sandals':1,'Comet Striders':1,'Boots of the Long Night':2,'Dervish Slippers':2};
// every Relic has a colour of its own, the same as the glow around its picture
const RCOL=['#ff6e1e','#aa5aff','#5adc5a','#50aaff','#ffc846','#ff5028','#5abeff','#96dc3c','#e62832','#ffbe3c','#aa50ff','#3cdcc8','#ffbe50','#5a78ff','#ffe6e6','#ffe196','#ffaa32','#b4beff','#be6eff','#ff8c3c','#46aaff','#6ec8ff','#78dcff','#aaebff','#508cff','#6ee682','#ff6e3c','#ff7828','#ff5014','#ff8c3c','#ff641e','#ff5a46','#e6325a','#ff323c','#9646ff','#be5aff','#aa50ff','#8c3ce6',
  '#4ab4ff','#9fe8ff','#7dff5a','#6ab8e8','#6aa8ff','#5a8cff','#38d8ff','#a8e83c','#8cc83c','#3fd8b4','#58e0c0','#7cd8ff','#b8fff0','#a8e83c','#98e040','#8cc83c','#3fd8b4','#48d8c0','#7cc8ff','#7cc8ff','#70d0ff',
  '#5aaaff','#aae1ff','#78c86e','#6ed26e','#ff7828','#ff8232','#ff643c','#f03250','#f03250','#9650ff','#9650ff','#aa5aff',
  '#b8e0ff','#9fc8c0','#b0b8a0','#a8c0d0',
  '#ffd25a','#ffe08a','#ffc850','#ffdc96','#ffbe3c','#bee6ff','#ffb43c','#ffd282','#c8f0ff','#d2dcff','#aac8f0','#dcf0ff','#ffcd5a','#a060ff','#ff8a30','#ff5a30','#ff8a4a','#e84a3a','#ff6a5a','#ffb45a','#c8d4e4','#e0b070','#d8c090','#ff7a28','#d8a060','#b89878','#e09a58'];
const NECAT=RELICS.findIndex(r=>r.rc)+11,relicCol=it=>{const i=RELICS.findIndex(r=>r.name===it.name);return it.marks&&it.marks.length?APEX[it.marks[it.marks.length-1]].c:i<0?(it.rarity==='star'?'#ffffff':null):RELICS[i].rc?RELICS[i].rc:RELICS[i].apex?APEX[RELICS[i].apex].c:RCOL[i-(i>NECAT?12:0)]||'#a0e040';};
const MATS={Skin:'skin',Hair:'hair',Eye:'eye',Gem:'gem',Cloth:'cloth',Cloth2:'cloth2',Linen:'linen',Leather:'leather',Steel:'steel',Chain:'chain',Scale:'scale',Trim:'trim',Star:'star',Dark:'dark',Horn:'horn',Wood:'wood',Glass:'glass'};
const SLOTP={h:'helm',r:'helm',d:'helm',x:'helm',c:'armor',T:'armor',L:'armor',A:'armor',P:'armor',S:'armor',p:'armor',k:'armor',g:'gloves',G:'gloves',j:'gloves',b:'boots',B:'boots',n:'boots',w:'weapon',y:'weapon',v:'weapon',u:'weapon',l:'weapon',s:'weapon',f:'helm',q:'armor',O:'off',H:'helm',C:'armor',E:'gloves',F:'boots',N:'amulet',R:'ring'};
function outfit(eq,look){const O={};for(const s in PLAIN.storm){const it=eq[s];let p=(it?PIECE[it.base]??PLAIN[look][s]:PLAIN[look][s])||0;if(it&&s==='gloves'&&p===2&&RK[it.rarity]>=2)p=4;if(it&&p===7&&look==='void')p=8;{const b=bossPart(it);if(b&&b in BOSSU)p=BOSSU[b];}if(look==='storm'&&p>9&&p<13&&s!=='armor')p-=6;O[s]={p,it,r:it?RK[it.rarity]:0};}return O;}
// the parts of the model that make up an outfit
// what is in the Warrior's hands: [right, left] for every shape
const WARH={21:['w21','l21'],5:['w5','l5'],22:['w22','l22'],41:['w4','s1'],42:['w5','s2'],43:['w24','s3'],31:['w31'],32:['w32'],33:['w33']},WARL={dual:['w23','l23'],shield:['w5','s4'],great:['w34']};
// the left hand: a small shield, or the left twin of what the right hand could hold
const SHP={'Buckler':'Os1','Moon Buckler':'Os2','Spiked Buckler':'Os3'};
function leftParts(on,O,look){const o=O.off,it=o&&o.it;if(!it||O.weapon.it&&twoH(O.weapon.it))return on;if(it.slot==='off'){on.add(SHP[it.base]||'Os1');return on;}
  if(look==='war'){on.add('O'+(o.r>=3?WARL.dual:WARH[o.p]||WARH[22])[1]);return on;}
  if(look==='rogue'){const y=o.r===3?RBLADE[it.name]||1+it.name.length%4:BSHAPE[it.base]||0;on.add('O'+(y?'y':'w')+(y||(o.p===7?4:Math.min(3,o.p))));return on;}
  if(o.p&&look!=='none')on.add('Ow'+o.p);return on;}
function partsOf(O,look,away){return bossWear(leftParts(look==='rogue'?rogueParts(O,away):look==='hunt'?huntParts(O):bodyParts(O,look,away),O,look==='hunt'||away&&look==='rogue'&&O.off.it&&O.off.it.slot!=='off'?'none':look),O);}
function bodyParts(O,look,away){const on=new Set(['f0']),add=l=>l.forEach(p=>on.add(p)),orn=(o,n)=>{if(!o.it||o.r!==3||bossPart(o.it))return 0;let h=0;for(const ch of o.it.name)h=(h*31+ch.charCodeAt(0))%997;return ORN[o.it.name]||1+h%n;},H=O.helm,A=O.armor,x=orn(H,4);
  const own=look==='ember'?7:look==='sun'?8:0,nec=look==='necro';add(ARMS[nec&&(A.p<2||A.p===6)?8:own&&(A.p<2||A.p===6)?own:A.p]||ARMS[1]);add(GLOVE[O.gloves.p]||GLOVE[0]);add(BOOT[O.boots.p]||BOOT[1]);
  if(H.p&&!(H.p===2&&x===1)&&x!==4)on.add('h'+H.p);if(H.r===4||A.r===4&&!H.p)on.add('x2');if(x)on.add('x'+x);if(look==='sun'&&(!x||x===2))on.add('x2');if(own&&!on.has('h2')){on.delete('h1');on.add('r0');on.add('r2');if(!x||x===2){on.delete('h3');on.add('h'+own);}}else if(!on.has('h2'))on.add(look==='void'||look==='war'?'r1':'r0');if((look==='storm'||look==='war')&&!on.has('h2'))on.add('d0');if(nec){if(!on.has('h2'))on.add('r2');if(!x)on.add('x3');if(!on.has('h2')&&!on.has('h3'))on.add('h1');}
  const p=orn(A,4)||(nec&&A.p<2&&A.r<4?2:0)||(A.r===4?{storm:1,ember:3,void:2,sun:3,war:2,necro:2}[look]:0);if(p)on.add('p'+p);else if(A.p===2)on.add('S0');if(A.r>=2)on.add('k'+((A.r===3?2:1)+(A.p===1?2:0)));
  const g=orn(O.gloves,2),b=orn(O.boots,2);if(g)on.add('j'+g);if(b)on.add('n'+b);if(look==='war'){const w=O.weapon,k=kindOf(w.it)==='any'?heldKind():kindOf(w.it);if(w.it){const l=w.r>=3?WARL[k in WARL?k:'dual']:WARH[w.p]||WARH[22];add(k==='dual'?[l[0]]:l);}return on;}if(O.weapon.p){on.add('w'+O.weapon.p);if(O.weapon.r===3&&O.weapon.p<10)on.add(look==='void'?'y2':'y1');}return on;}
// the Archer: long red hair, a hunting tunic and a short cape. No weapon here, the bow is a model of its own
function huntParts(O){const W=O.weapon,on=bodyParts({...O,weapon:{p:0,r:0,it:null}},'hunt');for(const p of ['w1','w2','w3','w7'])on.delete(p);return on;}
// the Rogue is always hooded. away: the blades hang crossed on the back
function rogueParts(O,away){const on=new Set(['f0','r1','h1','T0','L0','A0','G0','B0']),H=O.helm,A=O.armor,W=O.weapon,h1=(o,n)=>{if(!o.it||o.r!==3||bossPart(o.it))return 0;let h=0;for(const ch of o.it.name)h=(h*31+ch.charCodeAt(0))%997;return ORN[o.it.name]||1+h%n;};
  const x=h1(H,4),p=h1(A,4)||(A.r===4?2:0),g=h1(O.gloves,2),b=h1(O.boots,2);on.add(H.p===2?'h4':'d1');if(H.p===3)on.add('h3');if(H.r===4||A.r===4&&!H.p)on.add('x2');if(x)on.add('x'+x);
  on.add(A.p===5||A.r===4?'c9':A.p>=2?'c8':'c7');if(p)on.add('p'+p);if(A.r>=2)on.add(A.r===2?'k1':'k2');on.add(O.gloves.p===2||O.gloves.p===4?'g4':'g2');on.add(O.boots.p===2?'b2':'b3');if(O.boots.p<2)on.delete('b3');if(g)on.add('j'+g);if(b)on.add('n'+b);
  // a Relic outfit has a shape of its own for every piece
  for(const [s,l] of [['helm','h'],['armor','c'],['gloves','g'],['boots','b']]){const v=O[s].r===3&&RSET[O[s].it.name];if(!v)continue;for(const q of [...on])if({helm:/^(d1|h3|h4|x\d)$/,armor:/^(c\d|p\d|k\d)$/,gloves:/^(g\d|j\d)$/,boots:/^(b\d|n\d)$/}[s].test(q))on.delete(q);on.add(l+v);if(l==='h')on.add('d1');}
  if(W.p&&away!=='bow'){const y=W.r===3?RBLADE[W.it.name]||1+W.it.name.length%4:W.it&&BSHAPE[W.it.base]||0;on.add((away?y?'u':'v':y?'y':'w')+(y||(W.p===7?4:Math.min(3,W.p))));}return on;}
// Starforged looks different on each hero: silver and sky blue, gold and fire, black and violet
const STARC={storm:{star:'#a8bcd8',trim:'#e8f2ff',cloth:'#2f7ad8',cloth2:'#16305c',leather:'#3a4a66',steel:'#a8b4c8',horn:'#c0d0e8',gem:'#7ad8ff'},ember:{star:'#d8a050',trim:'#fff0c8',cloth:'#c02818',cloth2:'#4a1210',leather:'#5a2418',steel:'#c89868',horn:'#6a2a18',gem:'#ff7a28'},void:{star:'#3c3450',trim:'#c8a8ff',cloth:'#2a1c48',cloth2:'#14101e',leather:'#241c30',steel:'#4a4260',horn:'#1c1826',gem:'#c868ff'},rogue:{star:'#4a5a66',trim:'#c8f4e6',cloth:'#12403c',cloth2:'#0c1c1e',leather:'#1e2a2c',steel:'#5c6c78',horn:'#2a3a3c',gem:'#6affd8'},war:{star:'#b8c0cc',trim:'#ffb46a',cloth:'#7a1c14',cloth2:'#241614',leather:'#3a2620',steel:'#98a0ac',horn:'#d8c8a0',gem:'#ff5a30'},necro:{star:'#e4e0cc',trim:'#c8ffe0',cloth:'#1c4a3c',cloth2:'#0c1a18',leather:'#22302c',steel:'#a8b4ac',horn:'#f0ead4',gem:'#8affc0'},hunt:{star:'#c8d8b0',trim:'#fff0c0',cloth:'#2f7a4a',cloth2:'#143424',leather:'#5a4428',steel:'#b0bca0',horn:'#d8d0a8',gem:'#c0ff7a'},sun:{star:'#e8dcb8',trim:'#fff4d0',cloth:'#f0e8d4',cloth2:'#a87c2c',leather:'#8a6a3c',steel:'#dccfa4',horn:'#e8d8a0',gem:'#ffe07a'}};
STARC.fire=STARC.ember;
// the three Relic outfits of the Rogue: V plague hunter, N raven, F swift blade
const RSET={'The Long Beak':'V',"Plaguebearer's Coat":'V','Nest of Needles':'V','Fenwalkers':'V','Hood of the Many':'N','Cloak of a Thousand Ravens':'N','Second Hands':'N','Quiet Soles':'N','Crescent of the Last Cut':'F','Lightfall Harness':'F','Quickhand Guards':'F','Stepless Boots':'F'};
const SETC={V:{cloth:'#26301c',cloth2:'#141a10',leather:'#33261c',trim:'#7e6c36',steel:'#5a6048',scale:'#55702c',horn:'#cfc6a4'},N:{cloth:'#181e24',cloth2:'#0d1116',leather:'#1e2022',trim:'#466864',steel:'#2c363a',horn:'#23262a'},F:{cloth:'#143456',cloth2:'#0b1a2e',leather:'#1c2634',trim:'#8fa4b4',steel:'#40546a',horn:'#50606c'}};
// two weapons keep metals of their own
const WSET={'The Last Thunder':{trim:'#d9a441',steel:'#566b88',leather:'#2c3a5c'},'Moonrakes':{trim:'#a5823c',steel:'#26332a',leather:'#2a241c'}};
// the colours of one worn piece: common is worn and dull, magic clean, rare rich with bright gold, a Relic dark with its own colour in the trim, cape and stones, Starforged white and gold
function dyes(it,look){const D=DYE[look],o={},c=new THREE.Color(),q=new THREE.Color(),r=it?RK[it.rarity]:0;let h=0;if(it)for(const ch of it.name)h=(h*31+ch.charCodeAt(0))%997;const a=(h%23)/22-.5,b=(h%17)/16-.5,rc=it&&relicCol(it);if(rc)q.set(rc);
  const bc=BOSSC[bossPart(it)[1]];const E={...D,linen:'#b8a888',scale:'#6e7480',star:'#b4aebf',dark:'#1c1a20',glass:D.gem,...(D.linen?{linen:D.linen}:{}),wood:look==='ember'?'#4a2a1c':'#6a4a30'};
  for(const k in E){c.set(E[k]);let e=0;const s={h:0,s:0,l:0};c.getHSL(s);
    if(bc&&bc[k])c.set(bc[k]),e=BOSSE[k]||0;else if(k==='skin'||k==='hair'||k==='eye'||k==='dark');else if(k==='glass'){if(rc)c.copy(q).lerp(new THREE.Color('#dff0ff'),.18);e=.05;}else if(k==='gem'){if(rc)c.copy(q);else if(r<1)c.multiplyScalar(.45);e=[.12,.45,.8,1.1,1][r];if(r===4)c.set(STARC[look].gem);}else if(k==='star'){if(r===4)c.set(STARC[look].star);e=.05;}
    else if(r===4)c.set(STARC[look][k]||STARC[look].steel),e=k==='trim'?.10:0;
    else if(r===3&&(SETC[RSET[it.name]]||WSET[it.name]||{})[k])c.set((SETC[RSET[it.name]]||WSET[it.name])[k]),e=k==='trim'?.05:0;
    else if(r===3){if(k==='trim')c.lerp(q,.55),e=.18;else if(k==='cloth2')c.copy(q).lerp(new THREE.Color('#404048'),.35).multiplyScalar(.13);else if(k==='cloth')c.multiplyScalar(.55).lerp(q,.16);else if(k==='steel'||k==='scale'||k==='chain')c.multiplyScalar(.62).lerp(q,.14);else if(k==='horn')c.lerp(q,.2);}
    else{const w=it?r:.6;c.setHSL((s.h+(r?a*.10:0)+1)%1,s.s*(w===0?.42:w<1?.8:r===1?.9:1.12),s.l*(w===0?.62:w<1?.85:r===1?.92:1.12)+b*.05*(r?1:0));if(k==='trim'&&r<2)c.lerp(new THREE.Color(r?'#a8a294':'#4c443c'),.8);}
    o[k]=[c.r,c.g,c.b,e];}
  return o;}
const SWAP={'2T0Cloth':'scale','3A0Cloth':'chain','3A0Cloth2':'chain','5A0Cloth':'chain','5A0Cloth2':'chain','3G0Leather':'cloth','4G0Cloth2':'chain','4G0Cloth':'chain'};
const DCLS={skin:4,hair:5,eye:12,gem:7,cloth:2,cloth2:2,linen:2,leather:2,steel:1,chain:8,scale:8,trim:1,star:11,glass:13,dark:2,horn:3,wood:6};
Skin.prototype.wear=function(eq,look,away){if(look==='war'&&this.L.m==='war')this.C=WARSET[eq.off&&eq.off.slot==='off'?'shield':{dual:'dual',shield:'shield',great:'great'}[kindOf(eq.weapon)]||(kindOf(eq.weapon)==='any'?heldKind():'dual')]||WARSET.dual;const hue1=look==='storm'&&inFire()?'fire':look,O=outfit(eq,look),R=RAW[this.L.m],key=hue1+(away==='bow'?'b':away?'~':'')+Object.values(O).map(o=>o.p+':'+(o.it?o.it.name+o.it.rarity:'')).join();if(key===this.worn)return;this.worn=key;const g=this.m.geometry,D={},on=partsOf(O,look,away);
  for(const s in O)D[s]=dyes(O[s].it,hue1);
  const M=R.mats.map(m=>{const [p,n]=m[0].split('|'),s=p[0]==='R'&&bossPart(O.ring.it)!==p?'ring2':SLOTP[p[0]],k=SWAP[O[s].p+p+n]||MATS[n]||'cloth';if(p==='f0'&&n!=='Eye'&&look==='rogue'&&O.helm.r===3&&'VN'.includes(RSET[O.helm.it.name]||'-'))return[on.has(p),[.004,.006,.006,0],2];if('HCEFNR'.includes(p[0])&&k==='star')return[on.has(p),D[s][k],1];if(p[0]==='k'&&k==='gem'&&bossPart(O.armor.it))return[on.has(p),D[s].trim,1];return[on.has(p),D[s][k],DCLS[k]];}),mi=this.mi,I=this.I0,ix=g.index.array,C=g.attributes.aC.array,X=g.attributes.aO.array;let n=0;
  for(let i=0;i<I.length;i+=3)if(M[mi[I[i]]][0]){ix[n++]=I[i];ix[n++]=I[i+1];ix[n++]=I[i+2];}
  for(let i=0;i<mi.length;i++){const m=M[mi[i]],d=m[1];C[i*4]=d[0];C[i*4+1]=d[1];C[i*4+2]=d[2];C[i*4+3]=m[2];X[i*2+1]=d[3];}
  g.setDrawRange(0,n);g.index.needsUpdate=g.attributes.aC.needsUpdate=g.attributes.aO.needsUpdate=true;};
// the brightest thing you wear lights you from behind
const auraOf=eq=>{let b=null;for(const s of WORN){const it=eq[s];if(it&&RK[it.rarity]>2&&(!b||RK[it.rarity]>RK[b.rarity]))b=it;}return b&&relicCol(b);};
// ---- a small picture of the hero for the bag, drawn once per change of clothes
function portrait(cv,eq=inv.equip,V={}){if(!cv||!R3.ok||!R3.heroes)return;const W=cv.width,H=cv.height,T=R3.heroes[bodyOf()],rt=R3.prt||(R3.prt=new THREE.WebGLRenderTarget(W,H,{encoding:THREE.LinearEncoding,samples:4})),c2=R3.pcam||(R3.pcam=new THREE.PerspectiveCamera(25.5,W/H,.5,60)),sc=R3.psc||(R3.psc=new THREE.Scene());
  if(!R3.plit){R3.plit=true;const k=new THREE.DirectionalLight(0xfff0dc,1.75),f=new THREE.DirectionalLight(0x8090ff,1.3),b=new THREE.HemisphereLight(0xb8b0d8,0x3a2a2a,.75);k.position.set(3,4,4);f.position.set(-4,2,-3);sc.add(k,f,b);}
  for(const k in R3.bows||{})R3.bows[k].visible=false;T.wear(eq,bodyOf(),bowOn()?'bow':undefined);const home=T.m.parent,o={face:V.yaw||0,castT:0,walk:0,moving:false,dashT:0};if(bowOn())o.bow={it:eq.weapon,qv:eq.off&&isQuiver(eq.off)?eq.off:null,col:bowTint(),show:1,held:!V.aim,aim:!!V.aim,t:V.t};T.begin();T.home=sc;drawHero(T,o,0,0,0,[0,0,0,0],[...H3(CL().rgb),.25],V.aim?0:1,1.2);T.home=undefined;T.end();T.m.visible=true;sc.add(T.m);
  if(V.head){c2.position.set(2.6,2.5,-.7);c2.lookAt(0,2.3,0);}else{const up=WORN.some(s=>['H1','H3','H5','C5','C6','N2'].includes(bossPart(eq[s])))?1.12:1;c2.position.set(7*up,1.85*up,-2.2*up);c2.lookAt(0,1.36*up,0);} // tall crowns and rays need more room
  const dc=ren.getClearColor(new THREE.Color()),da=ren.getClearAlpha();ren.setRenderTarget(rt);ren.setClearColor(0x000000,0);ren.clear();ren.render(sc,c2);const px=new Uint8Array(W*H*4);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);ren.setClearColor(dc,da);home.add(T.m);
  const g=cv.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=((H-1-y)*W+x)*4,b=(y*W+x)*4;for(let k=0;k<3;k++)im.data[b+k]=255*Math.pow(px[a+k]/255,1/2.2);im.data[b+3]=px[a+3];}g.putImageData(im,0,0);}
