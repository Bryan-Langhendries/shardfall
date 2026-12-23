// ============================================================ loading a hero
function blank0(){for(const s of SLOTS)inv.equip[s]=null;Object.assign(inv,{bag:[],stash:[],glimmer:0,prism:0,mastery:0,attune:0,shards:noShards()});armS=null;Object.assign(prog,{level:1,xp:0,build:'thunder',picks:{},borrow:null,skills:{...CLASSES.storm.start,f:null},ranks:{},mods:{},codex:{},best:{},seen:{},bounties:[],shop:[],look:'storm'});Object.assign(G,{maxLevel:1,riftMax:0,totalKills:0,relicsFound:0,starsFound:0,comboBest:0,migrated:false,newBag:0});uid=1;}
blank0();
const oldLevel=t=>1+Math.round((t-1)/PK); // tiers from before the campaign, placed on the same power curve
function load(i){
  blank0();undo.length=0;slot=i;lastBody='';const d=read(i);if(!d)return false;hid=d.id||newId();const old=!(d.v>=4);
  const ok=it=>it&&SLOTS.includes(it.slot)&&RARITY[it.rarity]&&Array.isArray(it.affixes);const fix=it=>{it.affixes=it.affixes.filter(a=>AFFBY[a.id]&&isFinite(a.v));if(old)it.ilvl=oldLevel(it.ilvl||1);return it;};
  for(const s of SLOTS)inv.equip[s]=ok(d.inv.equip&&d.inv.equip[s])?fix(d.inv.equip[s]):null;for(const k of ['bag','stash'])inv[k]=(d.inv[k]||[]).filter(ok).map(fix);
  for(const k of ['glimmer','prism','mastery','attune'])inv[k]=Math.max(0,Math.floor(+d.inv[k]||0));
  for(const k in SHARDS)inv.shards[k]=Math.max(0,Math.floor(+(d.inv.shards||{})[k]||0));
  const p=d.prog||{},open=old?oldLevel(Math.max(1,d.maxTier||1)):d.maxLevel||1;G.maxLevel=clamp(open,1,LAST);G.riftMax=old?(open>LAST?1:0):d.riftMax||0;G.totalKills=d.totalKills||0;G.relicsFound=d.relicsFound||0;G.starsFound=d.starsFound||0;G.comboBest=d.comboBest||0;
  const all=[...inv.bag,...inv.stash,...Object.values(inv.equip)].filter(Boolean);uid=Math.max(d.uid||1,1,...all.map(i=>(i.id||0)+1));for(const it of all)if(!it.id)it.id=uid++;
  if(d.opt)for(const k in opt)if(typeof d.opt[k]===typeof opt[k])opt[k]=d.opt[k];
  prog.level=clamp(p.level|0,1,MAXLV);if(old){prog.level=clamp(Math.max(prog.level,Math.round(G.maxLevel*.9)),1,MAXLV);G.migrated=G.maxLevel>1||prog.level>1;}else prog.xp=+p.xp||0;
  if(CLASSES[p.look])prog.look=p.look;prog.build=buildsOf(prog.look)[0].id;Object.assign(prog.skills,CL().start);
  if(d.v>=6){if(BUILDS[p.build]&&BUILDS[p.build].cls===prog.look)prog.build=p.build;for(const b in p.picks||{})if(BUILDS[b]&&Array.isArray(p.picks[b]))prog.picks[b]=TIERS.map((_,i)=>p.picks[b][i]|0);if(SKILLS[p.borrow]&&SKILLS[p.borrow].cls!==prog.look)prog.borrow=p.borrow;}
  if(d.v>=5&&p.skills)for(const s of SKILL_SLOTS){const k=p.skills[s.id];prog.skills[s.id]=SKILLS[k]&&(SKILLS[k].cls===prog.look&&lvOf(k)<=prog.level||k===prog.borrow)?k:null;}
  for(const k in p.ranks||{})if(SKILLS[k])prog.ranks[k]=clamp(p.ranks[k]|0,0,RANKMAX);for(const k in p.mods||{})if(MODS[k]&&Array.isArray(p.mods[k]))prog.mods[k]=[0,1].map(t=>[1,2].includes(p.mods[k][t])?p.mods[k][t]:0);if(!p.mods&&opt.filter<1){opt.filter=1;G.hidNote=true;}prog.codex=p.codex||{};prog.seen=p.seen||{};if(!old)prog.best=p.best||{};
  prog.bounties=(p.bounties||[]).filter(b=>b&&b.n>0);prog.shop=(p.shop||[]).filter(o=>o&&ok(o.it));
  for(const it of all)if(RK[it.rarity]>2&&!prog.codex[it.name])prog.codex[it.name]=1;
  return true;
}
let eraseArm=-1,pickNew=-1,pickAuto=false,newLook='storm',newBuild='thunder';
const heroLine=d=>{const old=!(d.v>=4),L=old?clamp(oldLevel(d.maxTier||1),1,LAST):d.maxLevel||1,lv=old?Math.max((d.prog&&d.prog.level)||1,Math.round(L*.9)):d.prog.level;return `Level ${lv}, reached ${d.riftMax?'Endless Rift '+d.riftMax:'level '+L}`;},lookOf=d=>d&&d.prog&&CLASSES[d.prog.look]?d.prog.look:'storm';
function classSheet(id){const c=CLASSES[id];return `<div class="sheet" style="--c:${c.c}"><h3>${c.n}</h3><p>${c.role}. ${c.stTxt}.</p><p class="lab"><b>${c.pas[0]}:</b> ${c.pas[1]}.</p><p class="lab"><b>${c.dash[0]}:</b> ${c.dash[1]}.</p><div class="kit">${c.skills.map(k=>{const L=BUILDS[newBuild].k[0]===k?1:SKILLS[k].lv;return `<div title="${esc(SKILLS[k].d)}">${icon(k)}<span><b>${SKILLS[k].n}</b>${L>1?'Level '+L:'From the start'}</span></div>`;}).join('')}</div><h4>How do you want to play? You can change this at any time</h4><div class="bcards">${buildsOf(id).map(b=>buildCard(b,b.id===newBuild,`data-newbuild="${b.id}"`)).join('')}</div><p>${BUILDS[newBuild].play}</p></div>`;}
// who stands in front of the menu: the hero you point at in their own gear, or a new one in the best of what is waiting
const DREAM={storm:['Threadbare Hood','Wayfarer Robe','Channeler Gloves','Strider Boots','Gloam Scepter'],ember:['Seer Circlet','Wayfarer Robe','Channeler Gloves','Strider Boots','Sunfire Scepter'],void:['Iron Visage','Warden Plate','Studded Grips','Iron Greaves','Hollow Greatsword']};let titleOf=-1;
function titleGear(){const d=pickNew<0&&titleOf>=0?read(titleOf):null;if(titleGear.k===titleOf+prog.look+pickNew)return titleGear.v;titleGear.k=titleOf+prog.look+pickNew;return titleGear.v=d&&d.inv.equip?d.inv.equip:Object.fromEntries(['helm','armor','gloves','boots','weapon'].map((s,i)=>[s,{base:DREAM[prog.look][i],name:DREAM[prog.look][i],rarity:'rare'}]));}
function showTitle(){
  if(!G.title){save();Cloud.queue(hid,true);}G.title=true;away=null;enterTown();G.state='title';$('#hud').classList.add('off');$('#title').classList.add('on');octx.clearRect(0,0,innerWidth,innerHeight);
  const have=KEYS.map((_,i)=>read(i)),any=have.some(Boolean),bin=readBin(),free=freeSlot();if(pickNew<0&&!any&&!bin.length){pickNew=0;pickAuto=true;}
  let last=+LS.get('shardfall-slot')||0;if(!have[last])last=have.findIndex(Boolean);const old=pickNew>=0&&have[pickNew];$('#title').classList.toggle('pick',pickNew>=0);$('#title').classList.toggle('many',have.filter(Boolean).length>1);
  const where=!storeOk?'This browser blocks saving for this page, so heroes only last until you close it.':Cloud.state==='on'?'Your heroes are saved in your Claude account, so they follow you to every device.':Cloud.state==='wait'?'Looking for heroes in your Claude account':'Heroes are saved in this browser only, because your Claude account could not be reached.';
  if(pickNew>=0)$('#heroes').innerHTML=`<h2 style="font-size:24px">${old?'What is this hero?':'Choose your hero'}</h2>${old?`<p class="note" style="font-size:17px;margin:0">${heroLine(old)}. Heroes now have skills of their own, so pick one. Level, gear and Glimmer stay, and Glimmer spent on skills comes back.</p>`:''}<div class="looks">${HEROES.map(h=>`<button data-look="${h.id}" class="${h.id===newLook?'on':''}" style="--c:${h.c}">${h.n}</button>`).join('')}</div>${classSheet(newLook)}<div><button class="btn pri" data-hero="${pickNew}">Start as ${CLASSES[newLook].n}</button>${pickAuto?'':'<button class="btn del" data-newhero="-1">Back</button>'}</div>${pickAuto?`<p class="note">${where}</p>`:''}`;
  else $('#heroes').innerHTML=have.map((d,i)=>d?`<div class="hero" style="--c:${CLASSES[lookOf(d)].c}"><button class="btn ${i===last?'pri':''}" data-hero="${i}"><b>${d.v>=5?CLASSES[lookOf(d)].n:'Your hero'}</b><span>${heroLine(d)}</span></button><button class="btn del ${eraseArm===i?'bad':''}" data-erase="${i}">${eraseArm===i?'Really erase?':'Erase'}</button></div>`:'').join('')+(free>=0?`<div><button class="btn ${any?'':'pri'}" data-newhero="${free}">New hero</button></div>`:'')+(bin.length&&free>=0?`<div><button class="btn del" data-unerase>Bring back your erased ${bin[0].v>=5?CLASSES[lookOf(bin[0])].n:'hero'}, ${heroLine(bin[0]).toLowerCase()}</button></div>`:'')+`<p class="note">${where}</p>`;
  prog.look=pickNew>=0?newLook:lookOf(have[last]);titleOf=pickNew>=0?-1:last;titleGear.k=null;setCursors();cursor('point');
  for(const b of document.querySelectorAll('#heroes [data-hero]'))if(pickNew<0)b.onmouseenter=()=>{titleOf=+b.dataset.hero;prog.look=lookOf(read(titleOf));};
}
function playHero(i){
  const d=read(i);if(d&&!(d.v>=5)&&pickNew!==i){pickNew=i;pickAuto=false;newLook=lookOf(d);newBuild=buildsOf(newLook)[0].id;showTitle();return;}
  if(d)LS.set(bak(i),JSON.stringify(d));const had=load(i);let back=-1,moved=false;if(!had){prog.look=newLook;prog.build=newBuild;buildBarFor(BU());hid=newId();starter();}else if(!(d.v>=5)){back=toClass(newLook);prog.build=newBuild;buildBarFor(BU());prog.shop=[];}else if(d.v<6){LS.set('shardfall-before-builds-'+hid,JSON.stringify(d));prog.build=guessBuild();moved=true;}
  pickNew=-1;pickAuto=false;G.title=false;R3.shot=null;refresh();setCursors();applyQuality();setVolumes();newStock(true);fillBounties();$('#title').classList.remove('on');$('#heroes').innerHTML='';$('#hud').classList.remove('off');G.paused=false;enterTown();save();Cloud.queue(hid,true);
  if(back>=0)toast(`You are a ${CL().n} now. ${back?`. ${back} Glimmer came back from skills you no longer have`:''}`,10000);
  else if(moved){openBook('build');toast(`The passive tree is gone. Your level is worth the same power, and now it comes from a build. ${BU().n} fits the skills you use, and you can switch for free`,14000);}
  else if(G.hidNote){G.hidNote=false;toast('Common items are now hidden and turn into Glimmer when you walk over them. Press <span class="kb">F</span> in a level to change that',9000);}
  else if(!had||G.maxLevel===1)toast(`Walk with <span class="kb">Z</span> <span class="kb">Q</span> <span class="kb">S</span> <span class="kb">D</span>. The blue Waygate takes you to level 1`,9000);
}

// ============================================================ input. Letters follow the keyboard layout, so ZQSD and WASD both work
const mouse={x:innerWidth/2,y:innerHeight/2,l:false,r:false},keys=new Set();
const DIR={z:'u',w:'u',arrowup:'u',q:'l',a:'l',arrowleft:'l',s:'d',arrowdown:'d',d:'r',arrowright:'r'};
const FILT=['Showing every item','Hiding common items. Glimmer always shows','Hiding common and magic items. Glimmer always shows']; // hidden items still turn into Glimmer when you walk over them
// Esc always steps back once: out of a conversation or window first. A second quick tap never opens the menu by accident
let escDown=false,escAt=0;
const talking=()=>$('#vNpc').classList.contains('on')||$('#vDev').classList.contains('on')||(atSmith&&$('#vBook').classList.contains('on'));
function onEsc(){const t=performance.now();if(G.title){if((pickNew>=0&&!pickAuto)||eraseArm>=0){pickNew=eraseArm=-1;showTitle();}return;}
  if($('.veil.on')){closeTop();escAt=t;}else if(t-escAt>450)openSet();}
addEventListener('keydown',e=>{
  const k=(e.key||'').toLowerCase();if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.tagName==='INPUT'&&k!=='escape')return;
  if([' ','tab','arrowup','arrowdown'].includes(k))e.preventDefault();
  if(k==='escape'){e.preventDefault();e.stopPropagation();escDown=true;if(!e.repeat)onEsc();return;}
  if(DIR[k]&&talking()&&!e.repeat){closeAll();}
  if(e.repeat)return;const book=$('#vBook').classList.contains('on'),p={i:'items',tab:'items',b:'items',k:'skills',p:'build',c:'codex'}[k];
  if(p&&!$('#title').classList.contains('on')){atSmith=false;if(book&&page===p)closeTop();else if(book){page=p;if(p==='items')G.newBag=0;if(p==='build')G.newPow=false;if(p==='skills')G.newSkill=false;renderBook();}else if(!$('.veil.on'))openBook(p);return;}
  if(k==='x'&&book&&page==='items'){const it=hoverIt||(sel&&inv.bag.includes(sel)?sel:null);if(it){quickSalvage(it);save();renderBook();retip();}return;}
  if(k==='m'){opt.mute=!opt.mute;setVolumes();toast(opt.mute?'Sound off':'Sound on',1200);save();return;}
  if(anyOpen()){if(k==='f'&&$('#vNpc').classList.contains('on'))closeTop();return;}
  if(k==='n'&&G.cleared){openExit();return;}
  if(k==='t'){if(G.mode==='town'){if(G.portal&&P)P.goal={x:G.portal.x,y:G.portal.y,portal:true};}else if(G.state==='play'){if(G.bossAwake)toast('Not while a Guardian is watching',1500);else openTown();}return;}
  if(k==='f'&&G.portal&&G.portal.t<0&&Math.hypot(P.x-G.portal.x,P.y-G.portal.y)<150)return; // still forming
  if(k==='f'&&G.nearPortal&&!(G.nearNpc&&Math.hypot(P.x-G.nearNpc.x,P.y-G.nearNpc.y)<Math.hypot(P.x-G.portal.x,P.y-G.portal.y))){usePortal();return;}
  if(k==='f'&&G.mode==='town'){if(G.nearNpc)openNpc(G.nearNpc);return;}
  if(k==='f'){opt.filter=(opt.filter+1)%3;toast(FILT[opt.filter],1500);save();return;}
  if(DIR[k])keys.add(DIR[k]);else if(k==='e')pend.e=true;else if(k==='r')pend.f=true;else if(k===' ')pend.dash=true;else if(e.code==='Digit1'||k==='1'||k==='&')pend.flask=true;
});
addEventListener('keyup',e=>{const k=(e.key||'').toLowerCase();if(k==='escape'){if(!escDown)onEsc();escDown=false;return;}if(DIR[k])keys.delete(DIR[k]);if(k==='e')pend.e=false;if(k==='r')pend.f=false;});
addEventListener('blur',()=>{keys.clear();for(const k of ['l','r','e','f'])pend[k]=false;if(G.state==='play'&&!anyOpen())openSet();});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
$('#gl').addEventListener('mousedown',e=>{initAudio();if(anyOpen()||G.state!=='play')return;
  const q=G.portalBox,onP=q&&e.clientX>q.x&&e.clientX<q.x+q.w&&e.clientY>q.y&&e.clientY<q.y+q.h&&(G.mode==='town'||!mobs.some(m=>!m.dead&&m.awake&&Math.hypot(m.x-P.x,m.y-P.y)<420));
  if(e.button===0){const l=labels.find(a=>e.clientX>a.x&&e.clientX<a.x+a.w&&e.clientY>a.y&&e.clientY<a.y+a.h);if(l){P.goal=l.l;return;}if(onP){if(G.nearPortal)usePortal();else P.goal={x:G.portal.x,y:G.portal.y,portal:true};return;}
    if(G.mode==='town'){const n=npcs.find(n=>n.box&&e.clientX>n.box.x&&e.clientX<n.box.x+n.box.w&&e.clientY>n.box.y&&e.clientY<n.box.y+n.box.h);if(n)P.goal=n;else{const g=groundAt(e.clientX,e.clientY,0);P.goal={x:g[0],y:g[1],npc:true,walk:true};}return;}pend.l=true;}else if(e.button===2)pend.r=true;});
addEventListener('mouseup',e=>{if(e.button===0)pend.l=false;else if(e.button===2)pend.r=false;});
function readInput(){
  // screen directions become world directions: the camera looks along the grid's diagonal
  const sx=(keys.has('r')?1:0)-(keys.has('l')?1:0),sy=(keys.has('d')?1:0)-(keys.has('u')?1:0);pend.mx=(sx+sy)*Math.SQRT1_2;pend.my=(sy-sx)*Math.SQRT1_2;
  const a=groundAt(mouse.x,mouse.y,.9);pend.ax=a[0];pend.ay=a[1];cursor(hoverL||(G.portalBox&&mouse.x>G.portalBox.x&&mouse.x<G.portalBox.x+G.portalBox.w&&mouse.y>G.portalBox.y&&mouse.y<G.portalBox.y+G.portalBox.h)||(G.mode==='town'&&npcs.some(n=>n.box&&mouse.x>n.box.x&&mouse.x<n.box.x+n.box.w&&mouse.y>n.box.y&&mouse.y<n.box.y+n.box.h))?'hand':G.mode==='town'?'point':'aim');
}

// ============================================================ quality and loop
let perfN=0,perfT=0,autoQ='high';
function applyQuality(){autoQ='high';perfN=perfT=0;setQuality(opt.quality==='auto'?autoQ:opt.quality);}
function watchPerf(rdt){ // on Auto, step down when the machine cannot hold 45 frames per second
  if(opt.quality!=='auto'||G.state!=='play'||document.hidden||rdt>.2)return;perfN++;perfT+=rdt;if(perfT<3)return;const f=perfT/perfN;perfN=perfT=0;if(f>.0225&&autoQ!=='low'){autoQ=autoQ==='high'?'medium':'low';setQuality(autoQ);perfT=-1;}
}
function advance(rdt){ // game time for one drawn frame, in short steps
  if(G.state==='title'||(G.paused&&G.state!=='dead'))return;
  if(G.slowT>0){G.slowT-=rdt;G.timeScale+=(G.slowTo-G.timeScale)*Math.min(1,rdt*14);}else G.timeScale+=(1-G.timeScale)*Math.min(1,rdt*6);
  if(G.hitstop>0){G.hitstop-=rdt;stepFx(rdt*.12);return;}
  let t=rdt*G.timeScale;while(t>1e-5){const d=Math.min(t,1/50);if(G.state==='play')step(d);stepFx(d);t-=d;if(G.hitstop>0)break;}
}
// the title: your hero up close, with the town behind
function titleShot(){R3.dist=38;P.x=World.start.x+40;P.y=World.start.y+34;camTarget.x=P.x;camTarget.y=P.y;P.moving=false;P.face=.62+Math.sin(R3.time*.35)*.1;const a=.8+Math.sin(R3.time*.16)*.1,x=P.x*U,z=P.y*U,k=Math.min(1.7,innerWidth/innerHeight*.85);
  R3.shot=[x+Math.cos(a)*8,2.1,z+Math.sin(a)*8,x+Math.sin(a)*-k,1.62,z+Math.cos(a)*k];}
let last=0;
function frame(ts){
  requestAnimationFrame(frame);const rdt=Math.min(.05,(ts-last)/1000||.016);watchPerf((ts-last)/1000);last=ts;tick(rdt);}
function tick(rdt){
  if(P&&!anyOpen())readInput();else{pend.mx=pend.my=0;}
  if(G.state==='title'){titleShot();stepFx(rdt);}else R3.dist+=((G.mode==='town'?34:G.bossAwake&&G.boss?52:41)-R3.dist)*Math.min(1,rdt*2.5);
  advance(rdt);if(G.portalLatch&&G.portal&&P&&Math.hypot(P.x-G.portal.x,P.y-G.portal.y)>105)G.portalLatch=false;
  G.trauma=Math.max(0,G.trauma-rdt*1.9);G.dim=Math.max(0,G.dim-rdt*(G.slowT>0?0:.8));G.flash=Math.max(0,G.flash-rdt*2.6);
  draw(rdt);if(G.state!=='title'){updateHud(rdt);drawOverlay();drawMini(rdt);}stepMusic(rdt);
}
let booted=false;
async function boot(){
  let good=true,why='';try{if(typeof THREE==='undefined')throw 0;try{await loadArt();}catch(e){why='art';throw e;}initRender($('#gl'));if(!ren.capabilities.isWebGL2)throw 0;}catch(e){good=false;}
  if(!good){$('#lost').style.display='grid';if(typeof THREE==='undefined'||why)$('#lost h2').textContent='Shardfall could not load',$('#lost p').textContent='Some files did not arrive. Check your connection and reload the page.';return;}
  FX=RFX;sizeOverlay();refresh();applyQuality();Cloud.start();showTitle();
  addEventListener('resize',()=>{sizeTargets();sizeOverlay();});setInterval(()=>{if(!G.title&&!G.paused)save();if(Cloud.state==='on')Cloud.run();},15000);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(!G.title)Cloud.queue(hid,true);}});
  booted=true;requestAnimationFrame(frame);
}
boot();
