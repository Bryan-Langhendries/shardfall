// ============================================================ what you wear is what you see: every slot swaps a piece of the hero's model, and rarity and Relics colour it
const PIECE={'Threadbare Hood':1,'Iron Visage':2,'Seer Circlet':3,'Wayfarer Robe':1,'Scaled Vest':2,'Warden Plate':3,'Starforged Plate':5,'Linen Wraps':1,'Studded Grips':2,'Channeler Gloves':3,'Soft Wraps':1,'Iron Greaves':2,'Strider Boots':3,'Starforged Rod':7};
for(const c in CLASSES)CLASSES[c].weapons.forEach((w,i)=>{PIECE[w]=i+(c==='void'?4:1);});
// what each hero has on where a slot is empty, and the colours that are theirs
const PLAIN={storm:{helm:0,armor:1,gloves:0,boots:1,weapon:0},ember:{helm:0,armor:1,gloves:0,boots:1,weapon:0},void:{helm:0,armor:4,gloves:1,boots:1,weapon:0}};
const DYE={storm:{cloth:'#2f5a9c',cloth2:'#1c2c4c',trim:'#d6b25c',steel:'#8e9db4',chain:'#7f8da4',leather:'#54402f',skin:'#c48a68',hair:'#3a2a20',gem:'#58c8ff',eye:'#4aa8e0',horn:'#5c5048'},
  ember:{cloth:'#9c2a20',cloth2:'#3c1620',trim:'#d8963a',steel:'#a08c84',chain:'#8c7c74',leather:'#5e2e1c',skin:'#dca284',hair:'#8a2a10',gem:'#ff8a30',eye:'#5aa04a',horn:'#4a2c22'},
  void:{cloth:'#4e3a7c',cloth2:'#1e1830',trim:'#a58fd0',steel:'#6c6888',chain:'#6a6484',leather:'#33273c',skin:'#b89888',hair:'#17141a',gem:'#c070ff',eye:'#a868e0',horn:'#38303c'}};
// pieces shared by several outfits, see art/heroes.py
const ARMS={1:['c1','P0'],2:['T0','L0','A0'],3:['c3','L0','A0'],4:['T0','L0','A0'],5:['c5','L0','A0'],6:['c6','P0']},GLOVE={0:['g0'],1:['g1'],2:['G0','g2'],3:['G0','g3'],4:['G0','g4']},BOOT={1:['b1'],2:['B0','b2'],3:['B0','b3']};
// what a Relic adds to its piece. Helms: 1 tall crown, 2 halo of light, 3 horns, 4 antlers. Shoulders: 1 crystals, 2 spikes, 3 wings, 4 round shields. Gloves: 1 claws, 2 crystals. Boots: 1 wings, 2 crystals
const ORN={'Halo of the Sunwheel':2,'The Glass Halo':2,'Crown of the Long Count':1,'Eye of the Tempest':4,'The Crater Crown':3,"Gravemother's Embrace":2,'Briar of the Regent':2,'Heart of the Glacier':1,'Ashen Veil':3,'Sash of Thirteen Blades':3,'Shell of the Abyss':4,'Hands of the Hollow Star':2,'Kingbreaker Gauntlets':1,'The Borrowed Hand':1,'Cinderwake Treads':1,'Stormstep Sandals':1,'Comet Striders':1,'Boots of the Long Night':2,'Dervish Slippers':2};
// every Relic has a colour of its own, the same as the glow around its picture
const RCOL=['#ff6e1e','#aa5aff','#5adc5a','#50aaff','#ffc846','#ff5028','#5abeff','#96dc3c','#e62832','#ffbe3c','#aa50ff','#3cdcc8','#ffbe50','#5a78ff','#ffe6e6','#ffe196','#ffaa32','#b4beff','#be6eff','#ff8c3c','#46aaff','#6ec8ff','#78dcff','#aaebff','#508cff','#6ee682','#ff6e3c','#ff7828','#ff5014','#ff8c3c','#ff641e','#ff5a46','#e6325a','#ff323c','#9646ff','#be5aff','#aa50ff','#8c3ce6'];
const relicCol=it=>{const i=RELICS.findIndex(r=>r.name===it.name);return i<0?(it.rarity==='star'?'#ffffff':null):RCOL[i];};
const MATS={Skin:'skin',Hair:'hair',Eye:'eye',Gem:'gem',Cloth:'cloth',Cloth2:'cloth2',Linen:'linen',Leather:'leather',Steel:'steel',Chain:'chain',Scale:'scale',Trim:'trim',Star:'star',Dark:'dark',Horn:'horn',Wood:'wood'};
const SLOTP={h:'helm',r:'helm',d:'helm',x:'helm',c:'armor',T:'armor',L:'armor',A:'armor',P:'armor',S:'armor',p:'armor',k:'armor',g:'gloves',G:'gloves',j:'gloves',b:'boots',B:'boots',n:'boots',w:'weapon',y:'weapon',f:'helm',q:'armor'};
function outfit(eq,look){const O={};for(const s in PLAIN.storm){const it=eq[s];let p=it?PIECE[it.base]??PLAIN[look][s]:PLAIN[look][s];if(it&&s==='gloves'&&p===2&&RK[it.rarity]>=2)p=4;O[s]={p,it,r:it?RK[it.rarity]:0};}return O;}
// the parts of the model that make up an outfit
function partsOf(O,look){const on=new Set(['f0']),add=l=>l.forEach(p=>on.add(p)),orn=(o,n)=>{if(!o.it||o.r!==3)return 0;let h=0;for(const ch of o.it.name)h=(h*31+ch.charCodeAt(0))%997;return ORN[o.it.name]||1+h%n;},H=O.helm,A=O.armor,x=orn(H,4);
  add(ARMS[A.p]||ARMS[1]);add(GLOVE[O.gloves.p]||GLOVE[0]);add(BOOT[O.boots.p]||BOOT[1]);
  if(H.p&&!(H.p===2&&x===1)&&x!==4)on.add('h'+H.p);if(H.r===4)on.add('x2');if(x)on.add('x'+x);if(!on.has('h2'))on.add(look==='void'?'r1':'r0');if(look==='storm'&&!on.has('h2'))on.add('d0');
  const p=orn(A,4);if(p)on.add('p'+p);else if(A.p===2)on.add('S0');if(A.r>=2)on.add('k'+((A.r===3?2:1)+(A.p===1?2:0)));
  const g=orn(O.gloves,2),b=orn(O.boots,2);if(g)on.add('j'+g);if(b)on.add('n'+b);if(O.weapon.p){on.add('w'+O.weapon.p);if(O.weapon.r===3)on.add(look==='void'?'y2':'y1');}return on;}
// the colours of one worn piece: common is worn and dull, magic clean, rare rich with bright gold, a Relic dark with its own colour in the trim, cape and stones, Starforged white and gold
function dyes(it,look){const D=DYE[look],o={},c=new THREE.Color(),q=new THREE.Color(),r=it?RK[it.rarity]:0;let h=0;if(it)for(const ch of it.name)h=(h*31+ch.charCodeAt(0))%997;const a=(h%23)/22-.5,b=(h%17)/16-.5,rc=it&&relicCol(it);if(rc)q.set(rc);
  const E={...D,linen:'#b8a888',scale:'#6e7480',star:'#b4aebf',dark:'#1c1a20',wood:look==='ember'?'#4a2a1c':'#6a4a30'};
  for(const k in E){c.set(E[k]);let e=0;const s={h:0,s:0,l:0};c.getHSL(s);
    if(k==='skin'||k==='hair'||k==='eye'||k==='dark');else if(k==='gem'){if(rc)c.copy(q);else if(r<1)c.multiplyScalar(.45);e=[.12,.45,.8,1.1,1][r];if(r===4)c.set('#ffd488');}else if(k==='star')e=.05;
    else if(r===4){if(k==='trim')c.set('#ffcf6a');else if(k==='cloth')c.set('#d8d2e4');else if(k==='cloth2'||k==='leather')c.set('#4a4660');else if(k!=='horn')c.set('#a9a4b4');e=k==='trim'?.10:0;}
    else if(r===3){if(k==='trim')c.lerp(q,.55),e=.18;else if(k==='cloth2')c.copy(q).lerp(new THREE.Color('#404048'),.35).multiplyScalar(.13);else if(k==='cloth')c.multiplyScalar(.55).lerp(q,.16);else if(k==='steel'||k==='scale'||k==='chain')c.multiplyScalar(.62).lerp(q,.14);else if(k==='horn')c.lerp(q,.2);}
    else{const w=it?r:.6;c.setHSL((s.h+(r?a*.10:0)+1)%1,s.s*(w===0?.42:w<1?.8:r===1?.9:1.12),s.l*(w===0?.62:w<1?.85:r===1?.92:1.12)+b*.05*(r?1:0));if(k==='trim'&&r<2)c.lerp(new THREE.Color(r?'#a8a294':'#4c443c'),.8);}
    o[k]=[c.r,c.g,c.b,e];}
  return o;}
const SWAP={'2T0Cloth':'scale','3A0Cloth':'chain','3A0Cloth2':'chain','5A0Cloth':'chain','5A0Cloth2':'chain','3G0Leather':'cloth','4G0Cloth2':'chain','4G0Cloth':'chain'};
const DCLS={skin:4,hair:5,eye:12,gem:7,cloth:2,cloth2:2,linen:2,leather:2,steel:1,chain:8,scale:8,trim:1,star:11,dark:2,horn:3,wood:6};
Skin.prototype.wear=function(eq,look){const O=outfit(eq,look),R=RAW[this.L.m],key=look+Object.values(O).map(o=>o.p+':'+(o.it?o.it.name+o.it.rarity:'')).join();if(key===this.worn)return;this.worn=key;const g=this.m.geometry,D={},on=partsOf(O,look);
  for(const s in O)D[s]=dyes(O[s].it,look);
  const M=R.mats.map(m=>{const [p,n]=m[0].split('|'),s=SLOTP[p[0]],k=SWAP[O[s].p+p+n]||MATS[n]||'cloth';return[on.has(p),D[s][k],DCLS[k]];}),mi=this.mi,I=this.I0,ix=g.index.array,C=g.attributes.aC.array,X=g.attributes.aO.array;let n=0;
  for(let i=0;i<I.length;i+=3)if(M[mi[I[i]]][0]){ix[n++]=I[i];ix[n++]=I[i+1];ix[n++]=I[i+2];}
  for(let i=0;i<mi.length;i++){const m=M[mi[i]],d=m[1];C[i*4]=d[0];C[i*4+1]=d[1];C[i*4+2]=d[2];C[i*4+3]=m[2];X[i*2+1]=d[3];}
  g.setDrawRange(0,n);g.index.needsUpdate=g.attributes.aC.needsUpdate=g.attributes.aO.needsUpdate=true;};
// the brightest thing you wear lights you from behind
const auraOf=eq=>{let b=null;for(const s of SLOTS){const it=eq[s];if(it&&RK[it.rarity]>2&&(!b||RK[it.rarity]>RK[b.rarity]))b=it;}return b&&relicCol(b);};
// ---- a small picture of the hero for the bag, drawn once per change of clothes
function portrait(cv,eq=inv.equip,V={}){if(!cv||!R3.ok||!R3.heroes)return;const W=cv.width,H=cv.height,T=R3.heroes[prog.look],rt=R3.prt||(R3.prt=new THREE.WebGLRenderTarget(W,H,{encoding:THREE.LinearEncoding,samples:4})),c2=R3.pcam||(R3.pcam=new THREE.PerspectiveCamera(25.5,W/H,.5,60)),sc=R3.psc||(R3.psc=new THREE.Scene());
  if(!R3.plit){R3.plit=true;const k=new THREE.DirectionalLight(0xfff0dc,1.75),f=new THREE.DirectionalLight(0x8090ff,1.3),b=new THREE.HemisphereLight(0xb8b0d8,0x3a2a2a,.75);k.position.set(3,4,4);f.position.set(-4,2,-3);sc.add(k,f,b);}
  T.wear(eq,prog.look);const home=T.m.parent,o={face:V.yaw||0,castT:0,walk:0,moving:false,dashT:0};T.begin();drawHero(T,o,0,0,0,[0,0,0,0],[...H3(CL().rgb),.25],1,1.2);T.end();T.m.visible=true;sc.add(T.m);
  if(V.head){c2.position.set(2.6,2.5,-.7);c2.lookAt(0,2.3,0);}else{c2.position.set(7,1.85,-2.2);c2.lookAt(0,1.36,0);}const dc=ren.getClearColor(new THREE.Color()),da=ren.getClearAlpha();ren.setRenderTarget(rt);ren.setClearColor(0x000000,0);ren.clear();ren.render(sc,c2);const px=new Uint8Array(W*H*4);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);ren.setClearColor(dc,da);home.add(T.m);
  const g=cv.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=((H-1-y)*W+x)*4,b=(y*W+x)*4;for(let k=0;k<3;k++)im.data[b+k]=255*Math.pow(px[a+k]/255,1/2.2);im.data[b+3]=px[a+3];}g.putImageData(im,0,0);}
