// ============================================================ what you wear is what you see: every slot swaps a piece of the hero's model, and rarity and Relics colour it
const PIECE={'Threadbare Hood':1,'Iron Visage':2,'Seer Circlet':3,'Wayfarer Robe':1,'Scaled Vest':2,'Warden Plate':3,'Starforged Plate':3,'Linen Wraps':1,'Studded Grips':2,'Channeler Gloves':3,'Soft Wraps':1,'Iron Greaves':2,'Strider Boots':3,'Starforged Rod':3};
for(const c in CLASSES)CLASSES[c].weapons.forEach((w,i)=>{PIECE[w]=i+1;});
// what each hero has on where a slot is empty, and the colours that are theirs
const PLAIN={storm:{helm:0,armor:1,gloves:3,boots:3,weapon:0},ember:{helm:0,armor:1,gloves:3,boots:3,weapon:0},void:{helm:0,armor:4,gloves:2,boots:4,weapon:0}};
const DYE={storm:{cloth:'#2a4c86',trim:'#d0b468',steel:'#7f8ea4',chain:'#8693a8',leather:'#4a382c',skin:'#c08a66',hair:'#2a2430',gem:'#58c8ff'},
  ember:{cloth:'#8e2420',trim:'#e0a548',steel:'#a07a62',chain:'#a8876c',leather:'#5a2a1c',skin:'#d09a78',hair:'#4a1810',gem:'#ff8a30'},
  void:{cloth:'#4a3272',trim:'#9a86c4',steel:'#6a6584',chain:'#767090',leather:'#33243f',skin:'#a8806a',hair:'#1c1820',gem:'#c070ff'}};
// every Relic has a colour of its own, the same as the glow around its picture
const RCOL=['#ff6e1e','#aa5aff','#5adc5a','#50aaff','#ffc846','#ff5028','#5abeff','#96dc3c','#e62832','#ffbe3c','#aa50ff','#3cdcc8','#ffbe50','#5a78ff','#ffe6e6','#ffe196','#ffaa32','#b4beff','#be6eff','#ff8c3c','#46aaff','#6ec8ff','#78dcff','#aaebff','#508cff','#6ee682','#ff6e3c','#ff7828','#ff5014','#ff8c3c','#ff641e','#ff5a46','#e6325a','#ff323c','#9646ff','#be5aff','#aa50ff','#8c3ce6'];
const relicCol=it=>{const i=RELICS.findIndex(r=>r.name===it.name);return i<0?(it.rarity==='star'?'#ffffff':null):RCOL[i];};
const MATDYE=[[/skin/i,'skin'],[/hair|brow/i,'hair'],[/crystal/i,'gem'],[/chain/i,'chain'],[/trim|gold|guard|pommel/i,'trim'],[/steel|silver|blade|metal/i,'steel'],[/leather|grip|wrap|black/i,'leather'],[/wood/i,'wood'],[/white$/i,'white'],[/cloth/i,'cloth']];
const dyeOf=n=>{for(const [r,k] of MATDYE)if(r.test(n))return k;return 'cloth';};
const SLOTP={h:'helm',c:'armor',l:'armor',g:'gloves',b:'boots',w:'weapon'};
function outfit(eq,look){const O={};for(const s in PLAIN.storm){const it=eq[s];let p=it?PIECE[it.base]??PLAIN[look][s]:PLAIN[look][s];if(it){if(s==='gloves'&&p===2&&RK[it.rarity]>=2)p=4;if(s==='weapon'&&it.base==='Starforged Rod')p=3;if(s==='helm'&&p===1&&look==='void')p=4;if(s==='armor'&&p===2&&look==='ember')p=4;}if(s==='weapon'&&p&&look==='void')p+=3;O[s]={p,it};}return O;}
// the colours of one worn piece
function dyes(it,look){const D=DYE[look],o={},c=new THREE.Color(),q=new THREE.Color(),r=it?RK[it.rarity]:0;let h=0;if(it)for(const ch of it.name)h=(h*31+ch.charCodeAt(0))%997;const a=(h%23)/22-.5,b=(h%17)/16-.5,rc=it&&relicCol(it);
  for(const k in D){c.set(D[k]);if(k!=='skin'&&k!=='hair'&&k!=='gem'){const s={h:0,s:0,l:0};c.getHSL(s);if(r===4)c.setHSL(s.h,.25,k==='trim'?.8:.55);else if(r===3){q.set(rc);if(k==='trim')c.copy(q);else c.lerp(q,k==='cloth'||k==='leather'?.42:.3);}
      else c.setHSL((s.h+a*(r?.09:0)+1)%1,s.s*(r===0?.5:r===1?.85:1.1),s.l*(r===0?.72:r===1?.9:1.12)+b*.05*(r?1:0));}else if(k==='gem'&&rc)c.set(rc);o[k]=[c.r,c.g,c.b,k==='trim'?r===4?1.1:r===3?.75:0:k==='gem'?2.6:k==='steel'&&r===4?.12:0];}
  o.wood=look==='ember'?[.12,.05,.025,0]:[.16,.09,.045,0];o.white=[.75,.72,.68,0];return o;}
Skin.prototype.wear=function(eq,look){const O=outfit(eq,look),R=RAW[this.L.m],key=look+Object.values(O).map(o=>o.p+':'+(o.it?o.it.name+o.it.rarity:'')).join();if(key===this.worn)return;this.worn=key;const g=this.m.geometry,on={},D={};
  for(const s in O)D[s]=dyes(O[s].it,look);const show=p=>{const s=SLOTP[p[0]],n=+p[1],o=O[s];if(p[0]==='h')return n===o.p||(n===0&&o.p===3);if(p[0]==='w')return n===o.p;return n===o.p;};
  const M=R.mats.map(m=>{const [p,n]=m[0].split('|'),d=D[SLOTP[p[0]]][/^Black$/.test(n)&&p[0]==='h'?'hair':dyeOf(n)];on[p]=show(p);return[on[p],d];}),mi=this.mi,I=this.I0,ix=g.index.array,C=g.attributes.aC.array,X=g.attributes.aO.array;let n=0;
  for(let i=0;i<I.length;i+=3)if(M[mi[I[i]]][0]){ix[n++]=I[i];ix[n++]=I[i+1];ix[n++]=I[i+2];}
  for(let i=0;i<mi.length;i++){const d=M[mi[i]][1];C[i*4]=d[0];C[i*4+1]=d[1];C[i*4+2]=d[2];X[i*2+1]=d[3];}
  g.setDrawRange(0,n);g.index.needsUpdate=g.attributes.aC.needsUpdate=g.attributes.aO.needsUpdate=true;};
// the brightest thing you wear lights you from behind
const auraOf=eq=>{let b=null;for(const s of SLOTS){const it=eq[s];if(it&&RK[it.rarity]>2&&(!b||RK[it.rarity]>RK[b.rarity]))b=it;}return b&&relicCol(b);};
// ---- a small picture of the hero for the bag, drawn once per change of clothes
function portrait(cv,eq=inv.equip){if(!cv||!R3.ok||!R3.heroes)return;const W=cv.width,H=cv.height,T=R3.heroes[prog.look],rt=R3.prt||(R3.prt=new THREE.WebGLRenderTarget(W,H,{encoding:THREE.LinearEncoding,samples:4})),c2=R3.pcam||(R3.pcam=new THREE.PerspectiveCamera(24,W/H,.5,60)),sc=R3.psc||(R3.psc=new THREE.Scene());
  if(!R3.plit){R3.plit=true;const k=new THREE.DirectionalLight(0xfff0dc,2.3),f=new THREE.DirectionalLight(0x8090ff,1.3),b=new THREE.HemisphereLight(0xb8b0d8,0x3a2a2a,1.1);k.position.set(3,4,4);f.position.set(-4,2,-3);sc.add(k,f,b);}
  T.wear(eq,prog.look);const home=T.m.parent,o={face:0,castT:0,walk:0,moving:false,dashT:0};T.begin();drawHero(T,o,0,0,0,[0,0,0,0],[...H3(CL().rgb),.25],1,1.2);T.end();T.m.visible=true;sc.add(T.m);
  c2.position.set(7,1.75,-2.2);c2.lookAt(0,1.24,0);const dc=ren.getClearColor(new THREE.Color()),da=ren.getClearAlpha();ren.setRenderTarget(rt);ren.setClearColor(0x000000,0);ren.clear();ren.render(sc,c2);const px=new Uint8Array(W*H*4);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);ren.setClearColor(dc,da);home.add(T.m);
  const g=cv.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=((H-1-y)*W+x)*4,b=(y*W+x)*4;for(let k=0;k<3;k++)im.data[b+k]=255*Math.pow(px[a+k]/255,1/2.2);im.data[b+3]=px[a+3];}g.putImageData(im,0,0);}
