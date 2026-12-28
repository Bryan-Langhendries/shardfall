// ============================================================ weapons a hero's own body has no model for: an axe for the Wizard, a staff for the Rogue. The shape is borrowed from the hero it belongs to and follows the hand
// home of every kind: the heroes whose bodies can already show it
const OWNK={storm:['wand','staff','sabre','wand1'],sun:['wand','staff','wand1'],necro:['wand','staff','wand1'],hunt:['wand','staff','wand1','bow'],void:['wand','staff','sword','hammer','wand1'],rogue:['dagger'],war:['dual','shield','great']};
const foreignW=(it,look)=>{const k=it&&it.slot==='weapon'?kindOf(it):'';return !!k&&k!=='any'&&k!=='bow'&&!(OWNK[look]||[]).includes(k);};
// [body it comes from, part in the right hand, part that sits on the left arm]
function lentArt(it){const k=kindOf(it),p=PIECE[it.base]||1,top=RK[it.rarity]>=3;
  if(k==='dagger'){const y=it.rarity==='relic'?RBLADE[it.name]||1+it.name.length%4:BSHAPE[it.base]||0;return['rogue',y?'y'+y:'w'+Math.min(3,p)];}
  if(k==='sword')return['man','w'+clamp(p,4,6)];if(k==='hammer')return['man','w'+clamp(p,10,12)];if(k==='sabre')return['woman','w'+clamp(p,10,12)];if(k==='wand1')return['woman','w'+clamp(p,13,15)];
  if(k==='dual'||k==='shield'||k==='great'){const l=top?WARL[k]:WARH[p]||WARH[{dual:22,shield:41,great:31}[k]];return['war',l[0],k==='shield'?l[1]:null];}
  return[CLASSES.storm.weapons.includes(it.base)||WEAP.storm.staff.includes(it.base)?'man':'woman','w'+clamp(p,1,3)];}
// from the space of a hand to the body at rest
const FISTOF={man:'man',war:'man',rogue:'man',woman:'woman'},fistM=(who,left)=>{const F=FIST[FISTOF[who]],m=new THREE.Matrix4().makeBasis(V3(...F.a),V3(...F.b),V3(...F.c)).setPosition(V3(...F.o));return left?new THREE.Matrix4().makeScale(1,1,-1).multiply(m):m;};
function lentModel(who,part,left,i){const B=R3.bows||(R3.bows={}),id='l:'+who+part+(left?'L':'')+i;if(B[id])return B[id];const R=RAW[who],get=(s,T)=>new T(b64(s).buffer),P=get(R.p,Uint16Array),N=get(R.n,Int8Array),M=matsOf(R),I=get(R.i,R.big?Uint32Array:Uint16Array),q=R.q,g=new THREE.Group(),
    side=/^s/.test(part),inv0=fistM(who,side).invert(),nm=new THREE.Matrix3().getNormalMatrix(inv0),by=new Map(),v=new THREE.Vector3();
  for(let t=0;t<I.length;t++){const [p,n]=R.mats[M[I[t]]][0].split('|');if(p!==part)continue;if(!by.has(n))by.set(n,[]);const j=I[t]*3,o=by.get(n);v.set(P[j]/65535*q[3]+q[0],P[j+1]/65535*q[3]+q[1],P[j+2]/65535*q[3]+q[2]).applyMatrix4(inv0);o.push(v.x,v.y,v.z);v.set(N[j],N[j+1],N[j+2]).applyMatrix3(nm).normalize();o.push(v.x,v.y,v.z);}
  for(const [n,a] of by){const k=MATS[n]||'steel',met=['steel','trim','star','chain','scale','gem','glass'].includes(k),b=new THREE.InterleavedBuffer(new Float32Array(a),6),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.InterleavedBufferAttribute(b,3,0));geo.setAttribute('normal',new THREE.InterleavedBufferAttribute(b,3,3));
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({roughness:met?.36:.78,metalness:met?.5:0,side:THREE.DoubleSide}));m.userData.k=k;m.castShadow=true;m.frustumCulled=false;g.add(m);}
  g.matrixAutoUpdate=false;g.visible=false;scene.add(g);return B[id]=g;}
const lentDye=(g,it,look)=>{const key=it.name+it.rarity+look;if(g.userData.dye===key)return;g.userData.dye=key;const D=dyes(it,look);for(const m of g.children){const c=D[m.userData.k]||D.steel;m.material.color.setRGB(c[0],c[1],c[2]);m.material.emissive.setRGB(c[0]*c[3],c[1]*c[3],c[2]*c[3]);}};
// what the body cannot show by itself: a list of [item, left hand]
function lentList(eq,look){const l=[];if(foreignW(eq.weapon,look))l.push([eq.weapon,false]);if(eq.off&&eq.off.slot==='weapon'&&foreignW(eq.off,look)&&!twoH(eq.weapon))l.push([eq.off,true]);return l;}
const _lm=new THREE.Matrix4();
function placeLent(T,o,B,x,h,z,s,lean,home=scene){if(!T.lent||!T.lent.length)return;const who=T.L.m,W=new THREE.Matrix4().compose(V3(x,h,z),(lean?_yq:new THREE.Quaternion().setFromAxisAngle(_Y,-o.face)).clone(),V3(s,s,s));
  const put=(part,src,it,left,i)=>{const g=lentModel(src,part,left,i);lentDye(g,it,T.lentL);if(g.parent!==home)home.add(g);g.visible=true;g.matrix.copy(W).multiply(bRead(B,left?10:who==='rogue'?32:34,_lm)).multiply(fistM(who,left));g.updateMatrixWorld(true);};
  for(const [it,left] of T.lent){const [src,r,l]=lentArt(it);put(r,src,it,left,0);if(l&&!left)put(l,src,it,true,1);}}
