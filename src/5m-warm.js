// ============================================================ warm-up: everything the page can draw later is drawn once into a tiny hidden picture, so the graphics card has its shaders, models and textures ready before the fight
// it only uses the normal render call, so it does not matter how the materials are made. It works in short pieces with a real picture in between, so the page stays alive
let warming=false,warmAgain=false;const WARMED={done:new Set(),ui:false,ms:0,programs:0};
const breath=()=>new Promise(r=>{let d=false;const f=()=>{if(!d){d=true;r();}};requestAnimationFrame(()=>setTimeout(f));setTimeout(f,120);});
// what makes three.js build new programs: how many lights there are and whether there are shadows. The detail decides which model is used
const warmKey=()=>[R3.pl.filter(l=>l.visible).length,R3.sun.castShadow,!R3.half&&R3.q>0].join();
// draws these things, and nothing else, once in a scene. Everything is put back before it returns
function warmDraw(sc,c,list,to){const back=[],kids=[],home=list.map(o=>o.parent),old=ren.getRenderTarget();
  if(sc!==scene)for(const o of list)sc.add(o);
  try{for(const o of sc.children)if(!o.isLight&&!list.includes(o)){kids.push([o,o.visible]);o.visible=false;}
    for(const u of list)u.traverse(o=>{const g=o.geometry,r=g&&g.drawRange;back.push([o,o.visible,o.frustumCulled,o.count,g,g&&g.instanceCount,r&&r.count]);o.visible=true;o.frustumCulled=false;if(o.isInstancedMesh&&!o.count)o.count=1;if(g&&g.isInstancedBufferGeometry&&!g.instanceCount)g.instanceCount=1;if(r&&!r.count)r.count=3;});
    ren.shadowMap.needsUpdate=true;ren.setRenderTarget(to);ren.render(sc,c);}
  finally{for(const [o,v,f,n,g,i,r] of back.reverse()){o.visible=v;o.frustumCulled=f;if(o.isInstancedMesh)o.count=n;if(g&&g.isInstancedBufferGeometry)g.instanceCount=i;if(g)g.drawRange.count=r;}
    for(const [o,v] of kids)o.visible=v;if(sc!==scene)list.forEach((o,i)=>{if(home[i])home[i].add(o);else sc.remove(o);});ren.setRenderTarget(old);}}
// hide: cover the page while it runs, for a change of quality on the way into a map
async function warm(hide){
  if(warming){warmAgain=true;return;}if(!R3.ok||!ren||WARMED.done.has(warmKey()))return;
  warming=true;const t0=performance.now(),v=$('#fade'),say=booted&&$('#prep');if(say)say.hidden=false;if(hide){v.style.transition='none';v.style.opacity=1;}
  const to=new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:R3.aa}),ok=f=>{try{f();}catch(e){console.warn('warm-up',e);}};let t=0;
  const each=async(l,n,f,a,z)=>{for(let i=0;i<l.length;i+=n){if(z)msStep(a+(z-a)*i/l.length);ok(()=>f(l.slice(i,i+n)));if(performance.now()-t>24){await breath();t=performance.now();}}};
  try{await breath();t=performance.now();
    do{warmAgain=false;const key=warmKey(),hero=R3.heroes[bodyOf()]||R3.heroes.storm;
      // these are otherwise made at the moment they are needed
      ok(()=>{if(!R3.gateLight)R3.gateLight=gateLight();outline(hero);});
      const held=[];ok(()=>held.push(bowModel('Hunting Bow'),bowModel('Leather Quiver',true),lentModel('man','w1',false,0)));
      // the other heroes share the shaders of this one, and are far too large to send along for nothing
      const skip=new Set(Object.values(R3.heroes).filter(h=>h!==hero).map(h=>h.m));
      await each(scene.children.filter(o=>!o.isLight&&o!==R3.sun.target&&!skip.has(o)),4,l=>warmDraw(scene,cam,l,to),.82,.94);
      if(!WARMED.ui){WARMED.ui=true;
        // a phone gets the ground of an act when it goes there, to save memory
        await each([...Object.values(R3.maps),...(PHONE?[R3.surf.rock]:Object.values(R3.surf))],1,l=>ren.initTexture(l[0]),.94,.97);
        // the picture in the bag and the boss window have lights of their own, so also shaders of their own. The lights here must be the same kinds and numbers as in bossView()
        ok(()=>{const c=document.createElement('canvas');c.width=560;c.height=760;portrait(c,titleGear());});await breath();
        if(R3.psc)await each(held,1,l=>warmDraw(R3.psc,R3.pcam,l,to));
        const bs=new THREE.Scene();bs.add(new THREE.DirectionalLight(),new THREE.DirectionalLight(),new THREE.PointLight(),new THREE.HemisphereLight());
        await each([...new Set(Object.values(APEX).map(a=>TYPES[a.model]).filter(Boolean))],1,l=>warmDraw(bs,cam,[l[0].m],to),.97,1);}
      WARMED.done.add(key);}while(warmAgain&&!WARMED.done.has(warmKey()));
  }finally{to.dispose();R3.fresh=true;warming=warmAgain=false;WARMED.ms=Math.round(performance.now()-t0);WARMED.programs=ren.info.programs.length;if(say)say.hidden=true;if(hide){v.style.transition='';v.style.opacity='';}}
}
