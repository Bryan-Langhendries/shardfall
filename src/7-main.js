// ============================================================ loading a hero
function blank0(){shBase={};for(const s of WORN)inv.equip[s]=null;Object.assign(inv,{bag:[],stash:[],glimmer:0,prism:0,mastery:0,attune:0,shards:noShards()});Object.assign(prog,{wl:0,level:1,xp:0,build:'thunder',picks:{},borrow:null,pair:0,skills:{...CLASSES.storm.start,f:null},off:{},auras:[],ranks:{},mods:{},tree:[],tv:2,fs:1,pkx:0,totg:1,trg:1,skin:null,asc:null,alife:{},vel:{},gly:{},gl:{},gems:{},sock:{},apex:{},keys:{},seals:{},codex:{},best:{},seen:{},bounties:[],shop:[],boon:null,hunt:null,deep:0,stamps:0,dry:0,perks:{},offer:[],vars:{},luck:{},look:'storm',maps:{},board:{},exp:newExp(),wear:2,name:'',log:{}});mapDiff=0;selL=0;Object.assign(G,{maxLevel:1,riftMax:0,totalKills:0,relicsFound:0,starsFound:0,comboBest:0,migrated:false,newBag:0});uid=1;}
blank0();
// a button that is open but has nothing on it gets the skill of your build back
function fillBar(){const b=STY();SLOTORD.forEach((s,i)=>{if(prog.skills[s]||prog.off[s]||KITLV[i]>prog.level||i===2&&prog.look==='rogue')return;const F=famOf(b.k[i]),id=F&&F.shard||b.k[i];if(id&&!onBar(id))prog.skills[s]=id;else prog.skills[s]=b.k.find(k=>!onBar(k)&&!(famOf(k)&&famOf(k).shard&&onBar(famOf(k).shard)))||CL().skills.find(k=>!onBar(k))||null;});}
const oldLevel=t=>1+Math.round((t-1)/PK); // tiers from before the campaign, placed on the same power curve
function load(i){
  blank0();undo.length=0;slot=i;lastBody='';lastRaw=null;lastId='';taken='';const d=read(i);if(!d)return false;hid=d.id||newId();lastRaw=LS.get(KEYS[i]);lastId=hid;const old=!(d.v>=4);
  const ok=okItem,fix=it=>fixItem(it,d);if((d.inv.stash||[]).length){if(!d.sh&&d.id)LS.set('shardfall-old-stash-'+d.id,JSON.stringify(d.inv.stash));const S=readShared();if(!d.id)d.id=hid;if(adopt(S,d)&&!writeShared(S))inv.stash=d.inv.stash.filter(ok).map(fix);} // a full disk: they stay with this hero until there is room
  G.needLeft=!(d.inv.equip&&'off' in d.inv.equip);for(const s of WORN)inv.equip[s]=ok(d.inv.equip&&d.inv.equip[s])?fix(d.inv.equip[s]):null;inv.bag=(d.inv.bag||[]).filter(ok).map(fix);
  for(const k of ['glimmer','prism','mastery','attune'])inv[k]=Math.max(0,Math.floor(+d.inv[k]||0));
  for(const k in SHARDS)inv.shards[k]=Math.max(0,Math.floor(+(d.inv.shards||{})[k]||0));
  const p=d.prog||{},open=old?oldLevel(Math.max(1,d.maxTier||1)):d.maxLevel||1;G.maxLevel=clamp(open,1,LAST);G.riftMax=old?(open>LAST?1:0):Math.min(RIFTTOP,d.riftMax||0);G.totalKills=d.totalKills||0;G.relicsFound=d.relicsFound||0;G.starsFound=d.starsFound||0;G.comboBest=d.comboBest||0;
  const all=[...inv.bag,...Object.values(inv.equip)].filter(Boolean);uid=Math.max(d.uid||1,1,...[...all,...(d.inv.stash||[]).filter(Boolean)].map(i=>(i.id||0)+1));for(const it of all)if(!it.id)it.id=uid++;
  if(d.opt)for(const k in opt)if(k!=='mute'&&k!=='pad'&&typeof d.opt[k]===typeof opt[k])opt[k]=d.opt[k]; // sound off lasts until you close the page, so a stray key never keeps a hero silent
  prog.level=clamp(p.level|0,1,MAXLV);if(old){prog.level=clamp(Math.max(prog.level,Math.round(G.maxLevel*.9)),1,MAXLV);G.migrated=G.maxLevel>1||prog.level>1;}else prog.xp=+p.xp||0;
  if(!(p.wear>=2))for(const s of WORN)if(inv.equip[s])inv.equip[s].old=1; // worn before the best stats asked for a higher level: it stays wearable
  {const m=p.maps&&typeof p.maps==='object'?p.maps:{},n=placesOpen(topL());prog.wl=Number.isInteger(p.wl)&&p.wl>=LAST?p.wl:0;prog.maps={fav:Number.isInteger(m.fav)&&m.fav>=0&&m.fav<n?m.fav:null};if(Array.isArray(m.l)&&m.l.length===3&&m.l.every(c=>c&&Number.isInteger(c.r)&&c.r>=0&&c.r<n&&c.n>=0&&c.n<10&&c.b>=0&&c.b<3&&(c.tw==null||TWISTS.includes(c.tw))))Object.assign(prog.maps,{l:m.l.map(c=>({r:c.r,n:c.n|0,b:c.b|0,tw:c.tw||null,...(Array.isArray(c.ev)&&c.ev.length&&c.ev.every(k=>ENC[k])?{ev:c.ev.slice(0,3)}:{})})),at:m.at|0});}
  prog.board=p.board||{};bdOf();all.push(...loadExp(p,d));
  loadTals(p);loadGems(p);loadLog(p.log);if(CLASSES[p.look])prog.look=p.look;prog.skin=p.skin==='ember'?'ember':null;prog.asc=ASC[p.asc]&&ASC[p.asc].cls===prog.look?p.asc:p.auto&&prog.look==='sun'?'auto':null;prog.vel={};for(const k of VSK)if(p.vel&&VSEL.includes(p.vel[k]))prog.vel[k]=p.vel[k];prog.alife={};for(const k in p.alife||{})if(AURAS[k]&&p.alife[k])prog.alife[k]=true;if(!prog.asc)G.ascNote=true;prog.name=cleanName(p.name);prog.build=buildsOf(prog.look)[0].id;Object.assign(prog.skills,CL().start);
  if(d.v>=6){if(BUILDS[p.build]&&BUILDS[p.build].cls===prog.look)prog.build=p.build;if(SKILLS[p.borrow]&&!CL().skills.includes(p.borrow))prog.borrow=p.borrow;}
  if(d.v>=5&&p.skills)for(const s of SKILL_SLOTS){const k=p.skills[s.id];prog.skills[s.id]=SKILLS[k]&&((CL().skills.includes(k)||prog.look==='storm'&&['totem','colossus'].includes(k))||k===prog.borrow)?k:null;} // what stood on a button stays there
  for(const k in p.ranks||{})if(SKILLS[k])prog.ranks[k]=clamp(p.ranks[k]|0,0,RANKMAX);for(const k in p.mods||{})if(MODS[k]&&Array.isArray(p.mods[k]))prog.mods[k]=[0,1,2].map(t=>MODS[k][t]&&MODS[k][t][p.mods[k][t]-1]?p.mods[k][t]:0);if(!p.mods&&opt.filter<1){opt.filter=1;G.hidNote=true;}{const b=trimRanks();if(b)G.capNote=b;}prog.auras=Array.isArray(p.auras)?[...new Set(p.auras)].filter(auraOk):[];auraBar(p);if(!hasTal('aura.v')&&prog.look==='sun'&&prog.auras.some(k=>(p.alife||{})[k])&&!prog.seen.vow)G.vowNote=true;prog.pair=p.pair===1?1:0;while(prog.auras.length&&(heldPct()>MANAMOST()||lifePct()>LIFEMOST))dropOver();prog.codex=p.codex||{};prog.seen=p.seen||{};if(!old)prog.best=p.best||{};
  if(hasPair()&&prog.skills.e){ // the Rogue's third button swaps auras now: what stood there leaves, and what its ranks cost comes back
    const k=prog.skills.e;prog.skills.e=null;if(k===prog.borrow)prog.borrow=null;let c=0;for(let n=0;n<(prog.ranks[k]||0);n++)c+=rankCost(n);if(CL().skills.includes(k)){prog.ranks[k]=0;inv.glimmer+=c;}G.pairNote=true;for(const [s,i] of [['r',1],['f',3]])if(!prog.skills[s]&&KITLV[i]<=prog.level&&!Object.values(prog.skills).includes(BU().k[i]))prog.skills[s]=BU().k[i];}
  prog.off={};for(const s of SLOTORD)if(p.off&&p.off[s]&&!prog.skills[s])prog.off[s]=SKILLS[p.off[s]]?p.off[s]:1; // buttons you emptied on purpose
  if(!prog.skills.l&&!prog.off.l)prog.skills.l=basic();loadGlyphs(p);loadGems(p);famFix();totFix(p);fillBar();prog.tv=2;if(!LS.get('shardfall-keys'))setBinds(opt.keys);
  prog.bounties=(p.bounties||[]).filter(b=>b&&b.n>0&&b.rw&&b.t);prog.boon=p.boon&&BOONS[p.boon.id]&&p.boon.n>0?{id:p.boon.id,n:Math.min(3,p.boon.n|0)}:null;prog.hunt=SLOTN[p.hunt]?p.hunt:null;prog.deep=Math.max(0,p.deep|0);prog.stamps=Math.max(0,p.stamps|0);prog.dry=Math.max(0,p.dry|0);prog.luck={};for(const k in p.luck||{})if(HOMEB.includes(k))prog.luck[k]=clamp(p.luck[k]|0,0,20);prog.lastW=p.lastW;prog.keys={};for(const k in p.keys||{})if(APEX[k])prog.keys[k]=clamp(p.keys[k]|0,0,99);prog.seals={};for(const k of GREAT)prog.seals[k]=p.seals?clamp(p.seals[k]|0,0,99):p.apex&&p.apex[k]?1:0;prog.perks={};for(const k in p.perks||{})if(PERKS[k])prog.perks[k]=clamp(p.perks[k]|0,0,PERKMAX);prog.offer=(p.offer||[]).filter(k=>PERKS[k]);prog.shop=(p.shop||[]).filter(o=>o&&o.g&&(o.it?ok(o.it):o.gem?GEMS[o.gem]&&Array.isArray(o.v):SHARDS[o.id]&&o.n>0));
  G.migNote='';
  if(p.mig==='hunt'){for(const it of all)for(const a of it.affixes){const k=ownEl(a.id);if(k!==a.id&&!it.affixes.some(b=>b!==a&&b.id===k))a.id=k;}if(!prog.skills.e&&prog.level>=KITLV[2])prog.skills.e=BU().k[2];G.migNote=`You are an Archer now, a hero of your own. Your third skill is back on ${kb('e')}, and you can switch on auras in the Spellbook`;}
  if(prog.movedTot){G.migNote='Lightning Totem and Thunder Totem are gone. Any skill with a Totem shard is a totem now, and yours are set up';prog.movedTot=false;}
  if(p.mig==='ember')G.migNote='You are a Wizard now: all fire, ice and lightning spells are yours';
  if(p.fs)prog.pkx=clamp(p.pkx|0,0,3);else{toFree(p);prog.fs=1;if(prog.level>=5)G.freeNote=true;}
  if(p.mig==='ember'&&!prog.perks.wild){prog.perks.wild=1;prog.pkx++;}
  if(Object.keys(prog.perks).length){G.perkNote=true;prog.oldPerks={...prog.perks};}else if(p.oldPerks)prog.oldPerks=p.oldPerks;prog.perks={};prog.offer=[];
  for(const o of prog.shop)if(o.it){newMana(o.it);if(!d.spd)oldSpeed(o.it,inv.equip.weapon,prog.look);giveBase(o.it);}
  for(const it of all){renameBase(it);renewRelic(it);}
  for(const it of all)if(RK[it.rarity]>2&&!prog.codex[it.name])prog.codex[it.name]=1;
  syncStash();return true;
}
let eraseArm=-1,pickNew=-1,pickAuto=false,newLook='storm',newBuild='thunder',newAsc='arch',newSkin=null;
const heroLine=d=>{const old=!(d.v>=4),L=old?clamp(oldLevel(d.maxTier||1),1,LAST):d.maxLevel||1,lv=old?Math.max((d.prog&&d.prog.level)||1,Math.round(L*.9)):d.prog.level;return `Level ${lv}, ${d.riftMax?`map level ${LAST+d.riftMax}`:`act ${ROMAN[Math.floor((L-1)/10)]}`}`;},lookOf=d=>d&&d.prog&&CLASSES[d.prog.look]?d.prog.look:'storm';
// the new hero page: a row of faces, the three paths of the hero you picked, and the name with the start button. Everything fits a phone without scrolling
function heroPick(old){const c=CLASSES[newLook],q=ASC[newAsc];return `<div class="hpk" style="--c:${c.c}">
  <div class="hpf">${HEROES.map((h,i)=>`<button data-look="${h.id}" class="${h.id===newLook?'on':''}" style="--c:${h.c}" aria-pressed="${h.id===newLook}"><i style="background-position:${i*100/(HEROES.length-1)}% 0"></i><b>${h.n}</b></button>`).join('')}</div>
  ${pickAuto?'':`<button class="xb" data-newhero="-1" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`}
  <div class="hpi"><div class="hpn"><h2>${c.n}</h2>${newLook==='storm'?`<span class="robe"><button data-skin="" class="${newSkin?'':'on'}" style="--r:#2f4fd8" aria-label="Storm robe"></button><button data-skin="ember" class="${newSkin?'on':''}" style="--r:#d8431c" aria-label="Ember robe"></button></span>`:''}</div>
    <p>${old?`${heroLine(old)}. Pick what this hero is. You keep the level, gear and Glimmer.`:c.role+'.'}</p>
    <div class="hpp">${ascsOf(newLook).map(k=>`<button class="${k===newAsc?'on':''}" data-newasc="${k}" aria-pressed="${k===newAsc}">${iconSvg(ASC[k].i)}<b>${ASC[k].n}</b><span>${ASC[k].s}</span></button>`).join('')}</div>
    <p class="hpt">${q.t[0]}<small class="lvl">Every ${LVSTEP} levels: ${lvText(1,newLook)}</small></p>${!storeOk||saveBad?'<p class="note">This browser blocks saving for this page, so heroes only last until you close it.</p>':''}</div>
  <div class="hpg">${old?'':nameField()}<button class="btn pri" data-hero="${pickNew}">${startLabel()}</button></div></div>`;}
// who stands in front of the menu: the hero you point at in their own gear, or a new one in the best of what is waiting
const DREAM={storm:['Threadbare Hood','Wayfarer Robe','Channeler Gloves','Strider Boots','Gloam Scepter'],ember:['Seer Circlet','Wayfarer Robe','Channeler Gloves','Strider Boots','Sunfire Scepter'],void:['Iron Visage','Warden Plate','Studded Grips','Iron Greaves','Hollow Greatsword'],rogue:['Threadbare Hood','Wayfarer Robe','Linen Wraps','Strider Boots','Serpent Blade'],hunt:['','Ranger Coat','Studded Grips','Strider Boots','Star Bow'],necro:['','Wayfarer Robe','Channeler Gloves','Strider Boots','Skull Scepter'],sun:['Seer Circlet','Wayfarer Robe','Channeler Gloves','Strider Boots','Dawn Scepter'],war:['','Warden Plate','Studded Grips','Iron Greaves','Raider Axe']};let titleOf=-1;
// a new hero holds what the four skills they start with need: two blades, a shield, a bow or one big axe
const DREAMW={wand:'Gloam Scepter',staff:'Sunfire Scepter',sabre:'Sunfire Sabre',sword:'Hollow Greatsword',hammer:'Gravestone Maul',dagger:'Serpent Blade',bow:'Star Bow'};
function titleGear(){const d=pickNew<0&&titleOf>=0?read(titleOf):null,key=[titleOf,prog.look,prog.skin,pickNew,newBuild].join();if(titleGear.k===key)return titleGear.v;titleGear.k=key;if(d&&d.inv.equip)return titleGear.v=d.inv.equip;
  const it=(s,b)=>b?{slot:s,base:b,name:b,rarity:'rare',affixes:[]}:null,D=DREAM[bodyOf()]||DREAM.storm,B=BUILDS[newBuild],t=B&&B.cls===prog.look?typeOfB(B):Object.keys(WEAP[prog.look])[0],w=prog.look==='sun'?'Dawn Scepter':prog.look==='necro'?'Skull Scepter':DREAMW[t]||WEAP[prog.look][t][2]||WEAP[prog.look][t][0],e=Object.fromEntries(['helm','armor','gloves','boots'].map((s,i)=>[s,it(s,D[i])]));
  e.weapon=it('weapon',w);e.off=t==='dagger'||t==='dual'||t==='sabre'?it('weapon',w):null;return titleGear.v=e;}
const startKit=a=>{const k=[...BUILDS[ASC[a].b].k];if(ASC[a].r){const i=k.indexOf(ASC[a].r);if(i>=0)k[i]=k[1];k[1]=ASC[a].r;}if(ASC[a].l)k[0]=ASC[a].l;return k;};
let titleIds=[];const heroAt=i=>{const d=read(i);return d?d.id||'?':'';},sameHero=i=>heroAt(i)===(titleIds[i]||''); // which hero stood in each place when the list was drawn
function showTitle(){
  if(!G.title){save();Cloud.queue(hid,true);}G.title=true;away=null;enterTown();G.state='title';drawDark();$('#hud').classList.add('off');$('#title').classList.add('on');octx.clearRect(0,0,innerWidth,innerHeight);
  const have=KEYS.map((_,i)=>read(i)),any=have.some(Boolean),bin=[lastGone()].filter(Boolean),free=freeSlot();titleIds=have.map(d=>d?d.id||'?':'');if(pickNew<0&&!any&&!bin.length){pickNew=0;pickAuto=true;}
  let last=+LS.get('shardfall-slot')||0;if(!have[last])last=have.findIndex(Boolean);const old=pickNew>=0&&have[pickNew];$('#title').classList.toggle('pick',pickNew>=0);$('#title').classList.toggle('many',have.filter(Boolean).length>1);
  const where=!storeOk||saveBad?'This browser blocks saving for this page, so heroes only last until you close it.':WEB?'Your heroes are saved in this browser.':Cloud.state==='on'?'Your heroes are saved in your Claude account, so they follow you to every device.':Cloud.state==='wait'?'Looking for heroes in your Claude account':'Heroes are saved in this browser only, because your Claude account could not be reached.';
  if(pickNew>=0){const typing=document.activeElement&&document.activeElement.id==='hname';$('#heroes').innerHTML=heroPick(old);if(typing&&$('#hname')){const h=$('#hname');h.focus();h.setSelectionRange(99,99);}}
  else $('#heroes').innerHTML=have.map((d,i)=>d?`<div class="hero" style="--c:${CLASSES[lookOf(d)].c}"><button class="btn ${i===last?'pri':''}" data-hero="${i}"><b>${d.v>=5?esc(cleanName(d.prog.name))||CLASSES[lookOf(d)].n:'Your hero'}</b><span>${d.v>=5&&cleanName(d.prog.name)?CLASSES[lookOf(d)].n+', '+heroLine(d).toLowerCase():heroLine(d)}${lampHeld(d)}</span></button><button class="btn del ${eraseArm===i?'bad':''}" data-erase="${i}">${eraseArm===i?'Really erase?':'Erase'}</button></div>`:'').join('')+(free>=0?`<div><button class="btn ${any?'':'pri'}" data-newhero="${free}">New hero</button></div>`:'')+(bin.length&&free>=0?`<div><button class="btn del" data-unerase>Bring back your erased ${bin[0].v>=5?CLASSES[lookOf(bin[0])].n:'hero'}, ${heroLine(bin[0]).toLowerCase()}</button></div>`:'')+`${titleSay?`<p class="note"><b>${titleSay}</b></p>`:''}<p class="note">${where}</p>`;
  prog.look=pickNew>=0?newLook:lookOf(have[last]);prog.skin=pickNew>=0?newSkin:have[last]&&have[last].prog.skin;titleOf=pickNew>=0?-1:last;titleGear.k=null;setCursors();cursor('point');
  for(const b of document.querySelectorAll('#heroes [data-hero]'))if(pickNew<0)b.onmouseenter=()=>{titleOf=+b.dataset.hero;{const h=read(titleOf);prog.look=lookOf(h);prog.skin=h&&h.prog.skin;}};
}
// a hero from before builds had their own spells: the new four take over the ranks you paid for
function toKits(){moveRanks(Object.keys(prog.ranks).filter(k=>SKILLS[k].cls===prog.look),STY().k);if(prog.borrow&&!Object.values(prog.skills).includes(prog.borrow))prog.borrow=null;buildBarFor(STY());}
// how many villagers wait for this hero at the great lantern
const lampHeld=d=>{const x=d.prog&&d.prog.exp,t=x&&Array.isArray(x.trips)&&x.trips.find(t=>t&&(t.st!=='away'||t.end<=Date.now()));return t?`<em class="hbk">${t.st==='home'||t.st==='away'&&t.ok?'The ship is home':'The ship did not come home'}</em>`:'';};
function playHero(i){titleSay='';
  const d=read(i);if(d&&!(d.v>=5)&&pickNew!==i){pickNew=i;pickAuto=false;newLook=lookOf(d);newAsc=ascsOf(newLook)[0];newBuild=ASC[newAsc].b;showTitle();return;}
  if(d)LS.set(bak(i),JSON.stringify(d));const had=load(i);let back=-1,moved=false;if(!had){const test=isTester();prog.look=newLook;prog.name=cleanName(typedName);typedName='';prog.skin=newLook==='storm'?newSkin:null;prog.asc=ASC[newAsc]&&ASC[newAsc].cls===newLook?newAsc:null;prog.build=newBuild;buildBarFor(STY());if(prog.asc&&ASC[prog.asc].r)prog.skills.r=ASC[prog.asc].r;if(prog.asc&&ASC[prog.asc].l)prog.skills.l=ASC[prog.asc].l;for(const s in prog.skills){const F=prog.skills[s]&&famOf(prog.skills[s]);if(F&&F.shard)prog.skills[s]=F.shard;}hid=newId();starter();if(test)testKit(test);}else if(!(d.v>=5)){back=toClass(newLook);prog.build=newBuild;buildBarFor(STY());prog.shop=[];}else if(d.v<7){LS.set('shardfall-before-kits-'+hid,JSON.stringify(d));if(d.v<6)prog.build=guessBuild();moved=true;}if(had&&!(d.v>=7))toKits();
  let wmsg='';prog.seen.tal2=1;refresh();if(!had)prog.seen.kinds=1;else if(!prog.seen.kinds)wmsg=oldWeapon();if(had&&G.needLeft){G.needLeft=false;if(leftBlade('magic')){refresh();wmsg=`You can hold two weapons and wear two rings now. Your left blade is an item of its own${wmsg?`. ${wmsg}`:''}`;}else wmsg=wmsg||'You can wear two rings now';}
  pickNew=-1;pickAuto=false;G.title=false;R3.shot=null;refresh();setCursors();applyQuality();setVolumes();newStock(true);fillBounties();$('#title').classList.remove('on');$('#heroes').innerHTML='';$('#hud').classList.remove('off');G.paused=false;enterTown();save();Cloud.queue(hid,true);if(G.lampAway)setTimeout(()=>{if(G.lampAway&&!G.title&&G.mode==='town'&&!$('.veil.on'))openNpc(npcs.find(n=>n.id==='lamp'));},700);
  if(G.perkNote&&back<0&&!moved){G.perkNote=false;toast('Perks are gone. Loot is rarer now, and the captain in the barracks pays with currencies. His chest holds a key piece for a great boss once your maps are high enough',12000);}
  else if(back>=0)toast(`You are a ${CL().n} now.${back?` ${back} Glimmer came back from skills you no longer have`:''}`,10000);
  else if(moved){openBook('skills');toast(`Every build has four spells of its own now. You are a ${BU().n}. All your spell ranks moved along, and your old spells are further down`,14000);}
  else if(G.hidNote){G.hidNote=false;toast(`Common items are now hidden and turn into Glimmer when you walk over them. Press ${kb('filter')} to change that`,9000);}
  else if(G.glNote&&!G.talNote){G.glNote=false;G.newGl=true;toast(`Skill shards work on every attack now. An element shard turns Arrow into Venom Arrow or Fire Arrow. Press ${kb('skills')} and try one`,14000);}
  else if(G.pairNote){G.pairNote=false;toast(`Rogues have two main skills now, and two pairs of auras. ${kb('e')} swaps between attack and defence. Ranks in your old third skill came back as Glimmer`,14000);}
  else if(G.trgNote&&!G.freeNote&&!G.talNote&&!G.totNote){G.trgNote=false;G.newGl=true;toast(`Skill shards are new. Circle, March and Hunter became Twice, Heavy and Chain, and what cast skills in the talent tree is a shard now. You got an Echo Shard: it casts a skill for you. Press ${kb('skills')}`,14000);}
  else if(G.totNote&&!G.freeNote&&!G.talNote){G.totNote=false;G.newGl=true;toast(`${G.migNote?G.migNote:'You got two new shards. With Totem, a totem casts the skill for you. With Detonate, the skill sets off all poison and burning on what it hits'}. Press ${kb('skills')}`,11000);}
  else if(G.ascNote&&had&&!G.talNote){G.ascNote=false;G.newPow=true;toast(`Every hero has a path now, with rules no talent or shard can give. Yours is free to choose. Press ${kb('build')}`,14000);}
  else if(G.freeNote&&!G.talNote){G.freeNote=false;G.newSkill=true;toast(`${G.migNote?G.migNote+'. ':''}Your build is simply your four skills now, and you can swap every one of them. Press ${kb('skills')}. What you chose on the old Build page moved into your skills${wmsg?`. ${wmsg}`:''}`,14000);}
  else if(G.talNote){G.freeNote=false;G.talNote=false;G.newPow=true;if(G.glNote)G.newGl=true;toast(`The talent tree has many small steps now, so you got all your points back. You have ${talFree()} points to place, and the plans on the right show you how. Press ${kb('build')}${G.glNote?`. Elements are shards in your skills now: press ${kb('skills')}`:''}${wmsg?`. ${wmsg}`:''}`,14000);G.glNote=false;}
  else if(G.vowNote){G.vowNote=false;toast('Reserving Life for auras is a talent now: Blood Vow, in the area Auras. Until you take it your auras reserve mana, and those without room are off',14000);}
  else if(G.barNote){toast(`Auras cannot stand on a skill button any more. Yours moved to the aura page, where they reserve mana${G.barNote>1?`, and ${G.barNote} Glimmer for their levels came back`:''}`,12000);G.barNote=0;}
  else if(G.capNote){toast(`A skill can now go as high as your hero level allows, ${rankCap()} for you. ${G.capNote} Glimmer came back for the levels above it.${wmsg?`. ${wmsg}`:''}`,14000);G.capNote=0;}
  else if(wmsg)toast(wmsg,9000);
  else if(prog.level>=AURALV&&!hasPair()&&!prog.seen.aura){G.newSkill=true;toast(`New: auras. They stay on and make you stronger, but hold back some of your mana. Press ${kb('skills')} to switch one on`,11000);}
  else if(!had||G.maxLevel===1)toast(`Walk with ${walkKeys()}. The blue Waygate takes you to level 1`,9000);
  if(saveBad)toast(NOROOM,14000); // nothing else is more important to know
}

// ============================================================ input. Letters follow the keyboard layout, so ZQSD and WASD both work
const mouse={x:innerWidth/2,y:innerHeight/2,l:false,r:false},keys=new Set();
const FILT=['Showing every item','Hiding common items. Glimmer always shows','Hiding common and magic items. Glimmer always shows']; // hidden items still turn into Glimmer when you walk over them
// Esc always steps back once: out of a conversation or window first. A second quick tap never opens the menu by accident
let escDown=false,escAt=0;
const talking=()=>$('#vNpc').classList.contains('on')||$('#vDev').classList.contains('on')||(atSmith&&$('#vBook').classList.contains('on'));
function onEsc(){const t=performance.now();if(held){dropCur();return;}if(G.title){if((pickNew>=0&&!pickAuto)||eraseArm>=0){pickNew=eraseArm=-1;showTitle();}return;}
  if(bigOn()){bigMap(false);escAt=t;}else if($('.veil.on')){closeTop();escAt=t;}else if(t-escAt>450)openSet();}
const HOLD=['l','r','e','f'];
// one action begins, whichever key or button it is on
function press(a){if(!booted||UI.going&&!WALK[a]&&!HOLD.includes(a)&&a!=='cmp')return;
  if(a==='cmp'){setComparing(true);return;}
  if(atExit()&&(a==='use'||a==='next'||a==='portal')){toTown();return;}
  if(WALK[a]&&talking())closeAll();
  const book=$('#vBook').classList.contains('on'),p={bag:'items',skills:'skills',build:'tree',codex:'codex'}[a];
  if(a==='map'){if($('#vDev').classList.contains('on')||bigOn()){if(bigOn())bigMap(false);else closeTop();}else if(G.title||anyOpen()&&!live());else if(G.mode==='town'){closeAll(true);openWay();}else if(!anyOpen())bigMap(true);return;}
  if(p&&!$('#title').classList.contains('on')){atSmith=false;if(book&&(page===p||p==='items'||p==='skills'&&page==='glyph'))closeTop();else if(book){page=p;pathOpen=false;clearFind();freshPage(p);renderBook();$('#page').scrollTop=0;}else if(!$('.veil.on'))openBook(p);return;}
  if((a==='salvage'||a==='drop')&&book&&page==='items'&&!drag)retip();
  if(a==='salvage'&&book&&page==='items'){const it=hoverIt||(sel&&inv.bag.includes(sel)?sel:null);if(it){quickSalvage(it);save();renderBook();retip();}return;}
  if(a==='drop'){if(book&&page==='items'&&!drag){const it=hoverIt||sel;if(it&&owned(it)){letGo(it);save();renderBook();retip();}}return;}
  if(a==='filter'){if(book||anyOpen())return;opt.filter=(opt.filter+1)%3;toast(FILT[opt.filter],1500);save();return;}
  if(a==='mute'){muteAll(!opt.mute);return;}
  if(live()&&(WALK[a]||a==='dash'||a==='flask')){if(WALK[a])keys.add(WALK[a]);else pend[a]=true;return;} // with the bag open you can still run, dash and drink
  if(anyOpen()){if(a==='use'&&$('#vNpc').classList.contains('on'))closeTop();return;}
  if(a==='next'){if(G.cleared)openExit();return;}
  if(a==='portal'){if(G.mode==='town'){if(G.portal&&P)P.goal={x:G.portal.x,y:G.portal.y,portal:true};}else if(G.state==='play'){if(G.bossAwake)toast('Not while a Guardian is watching',1500);else if(G.cleared&&G.info.apex){if(goodLeft())openExit();else toTown();}else openTown();}return;}
  if(a==='use'){if(G.portal&&G.portal.t<0&&Math.hypot(P.x-G.portal.x,P.y-G.portal.y)<150)return; // still forming
    if(G.nearPortal&&!(G.nearNpc&&Math.hypot(P.x-G.nearNpc.x,P.y-G.nearNpc.y)<Math.hypot(P.x-G.portal.x,P.y-G.portal.y))){usePortal();return;}
    if(G.mode==='town'){if(G.nearNpc)openNpc(G.nearNpc);}else if(G.nearVein)mineStart(G.nearVein);return;}
  if(a==='e'&&hasPair()){if(!swapPair()&&prog.level<PAIRLV)toast(`Your auras come at level ${PAIRLV}`,1500);save();return;}
  if(WALK[a])keys.add(WALK[a]);else if(HOLD.includes(a)||a==='dash'||a==='flask')pend[a]=true;
}
function release(a){if(a==='cmp'){setComparing(false);return;}if(WALK[a])keys.delete(WALK[a]);else if(HOLD.includes(a))pend[a]=false;}
const heldBy={}; // a key lets go of what it started, even when its action changed in between
addEventListener('keydown',e=>{
  const k=keyName(e);if(catching){e.preventDefault();e.stopPropagation();if(!e.repeat)caught(k);if(k==='escape')escDown=true;return;}
  if(e.code==='KeyQ'&&(k==='a'||k==='q'))learnLayout(k==='a');
  const a=padAct(k)||keyMap[k];if((e.ctrlKey||e.metaKey||e.altKey)&&!['control','alt'].includes(k))return;if(e.target.tagName==='INPUT'&&k!=='escape')return;
  if([' ','tab','arrowup','arrowdown','alt','/',"'"].includes(k))e.preventDefault();
  if(k==='escape'){e.preventDefault();e.stopPropagation();escDown=true;if(!e.repeat)onEsc();return;}
  if(!a||e.repeat)return;heldBy[e.code||k]=a;press(a);
});
addEventListener('keyup',e=>{const k=keyName(e);if(k==='escape'){if(!escDown)onEsc();escDown=false;return;}const c=e.code||k,a=heldBy[c];if(a){release(a);delete heldBy[c];}}); // by its place on the keyboard: with Shift or AltGr the same key can have another letter when it comes up
addEventListener('blur',()=>{setComparing(false);for(const k in heldBy)delete heldBy[k];keys.clear();for(const k of HOLD)pend[k]=false;if(G.state==='play'&&(!anyOpen()||(G.mode==='level'&&!G.paused)))openSet();});
addEventListener('mousemove',e=>{if(Math.hypot(e.clientX-mouse.x,e.clientY-mouse.y)>2)mouse.at=performance.now();mouse.x=e.clientX;mouse.y=e.clientY;});
$('#gl').addEventListener('mousedown',e=>{initAudio();if(anyOpen()||G.state!=='play')return;if(e.button===1)e.preventDefault();
  const q=G.portalBox,onP=q&&e.clientX>q.x&&e.clientX<q.x+q.w&&e.clientY>q.y&&e.clientY<q.y+q.h&&(G.mode==='town'||!mobs.some(m=>!m.dead&&m.awake&&Math.hypot(m.x-P.x,m.y-P.y)<420));
  if(e.button===0){const l=labels.find(a=>e.clientX>a.x&&e.clientX<a.x+a.w&&e.clientY>a.y&&e.clientY<a.y+a.h);if(l){P.goal=l.l;return;}const vn=veinAt(e.clientX,e.clientY);if(vn){veinGo(vn);return;}if(onP){if(G.nearPortal)usePortal();else P.goal={x:G.portal.x,y:G.portal.y,portal:true};return;}
    if(G.mode==='town'){const n=npcs.find(n=>n.box&&e.clientX>n.box.x&&e.clientX<n.box.x+n.box.w&&e.clientY>n.box.y&&e.clientY<n.box.y+n.box.h);if(n){P.goal=n;return;}if(!G.yard){const g=groundAt(e.clientX,e.clientY,0);P.goal={x:g[0],y:g[1],npc:true,walk:true};return;}}}
  if(touchOn)return;const k='m'+e.button,a=keyMap[k];if(a){heldBy[k]=a;press(a);}});
addEventListener('mouseup',e=>{const k='m'+e.button,a=heldBy[k];if(a){release(a);delete heldBy[k];}});
// the wheel brings the camera closer. All the way out is the normal view. Open windows keep the wheel for scrolling
const ZOOM_IN=.4;
addEventListener('wheel',e=>{if(anyOpen()||G.state==='title')return;e.preventDefault();const d=clamp(e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1)*(e.ctrlKey?6:1),-160,160);opt.zoom=clamp((opt.zoom||1)*Math.exp(d*.0013),ZOOM_IN,1);},{passive:false});
function readInput(){
  // screen directions become world directions: the camera looks along the grid's diagonal
  const sx=(keys.has('r')?1:0)-(keys.has('l')?1:0),sy=(keys.has('d')?1:0)-(keys.has('u')?1:0);pend.mx=(sx+sy)*Math.SQRT1_2;pend.my=(sy-sx)*Math.SQRT1_2;
  if(touchOn){touchInput();return;}
  if(live()){if(pend.mx||pend.my){pend.ax=P.x+pend.mx*200;pend.ay=P.y+pend.my*200;}cursor('point');return;}
  const a=groundAt(mouse.x,mouse.y,.9);pend.ax=a[0];pend.ay=a[1];if(opt.pad&&canFight()&&!(performance.now()-mouse.at<700)){const m=autoAim(),w=pend.mx||pend.my;if(m){pend.ax=m.x;pend.ay=m.y;}else{pend.ax=P.x+(w?pend.mx:Math.cos(P.face))*260;pend.ay=P.y+(w?pend.my:Math.sin(P.face))*260;}}cursor(hoverL||G.mode==='level'&&veinAt(mouse.x,mouse.y)||(G.portalBox&&mouse.x>G.portalBox.x&&mouse.x<G.portalBox.x+G.portalBox.w&&mouse.y>G.portalBox.y&&mouse.y<G.portalBox.y+G.portalBox.h)||(G.mode==='town'&&npcs.some(n=>n.box&&mouse.x>n.box.x&&mouse.x<n.box.x+n.box.w&&mouse.y>n.box.y&&mouse.y<n.box.y+n.box.h))?'hand':calmTown()?'point':'aim');
}

// ============================================================ quality and loop
let perfN=[],perfT=0,autoQ='high',calm=0;
const STEPS=PHONE?['phone','low','tiny']:['high','medium','low','tiny'],QKEY=PHONE?'shardfall-auto-phone':'shardfall-auto',LASTQ=STEPS.length-1;
function applyQuality(){const w=LS.get(QKEY);autoQ=STEPS.includes(w)?w:STEPS[0];perfN=[],perfT=0;calm=2;Auto.sc=0;Auto.next=-1;R3.sc=1;setQuality(opt.quality==='auto'?(opt.saver&&PHONE&&autoQ==='phone'?'low':autoQ):opt.quality);if(booted)warm(!G.paused&&!G.title);}
// how often the picture is drawn. A computer draws as fast as its screen, a phone 40 times where the screen can do that and 30 where it cannot, because every picture makes it warmer. 60 is a setting, and the battery saver keeps it at 30. Behind the pause menu the picture stands still
let stillT=0;
function drawRate(){if(G.paused&&G.state!=='dead'&&G.state!=='title')return 10;if(!PHONE)return 0;if(opt.saver||G.state==='title'||anyOpen())return 30;return stillT>1?30:opt.fast?60:40;}
// on Auto the picture first gets a little less sharp, in small steps that cost nothing to make: when more than one in seven pictures comes too late, two looks in a row (about 2 seconds). It comes back after a calm while, and waits longer when that was too early
// only when that is not enough, the next step of quality follows on the way into the next map, behind the dark, because other lights and shadows mean new shaders
// it also goes back up: on the way into a new map it tries one step better, and if that turns out too slow it waits longer before the next try
// some screens and browsers never draw more than 30 pictures a second. If less detail did not help at all, the detail was not the problem, and it goes back to where it was
const SHARP=[1,.87,.76,.65],Auto={bad:0,ok:0,good:0,sc:0,upW:12,upT:0,q:1,next:-1,from:null,wait:PHONE?1800:60,tryT:-1,at:'',stuck:false};
const sharpTo=i=>{Auto.sc=i;R3.sc=SHARP[i];sizeTargets();perfN=[];perfT=0;calm=.6;Auto.bad=Auto.good=0;};
const saveAuto=q=>{autoQ=q;Auto.sc=0;Auto.next=-1;R3.sc=1;setQuality(q);LS.set(QKEY,q);perfN=[];perfT=0;calm=3;Auto.bad=Auto.good=0;warm(true);};
function resetAuto(){Object.assign(Auto,{bad:0,ok:0,good:0,upW:12,upT:0,next:-1,from:null,wait:PHONE?1800:60,tryT:-1,stuck:false});}
// when a picture is late. A computer aims at 60 a second: a screen faster than 80 shows 16.7 or the next step after it, a slower one 16.7 or 33. A phone has its own aim
const lateAt=()=>PHONE?drawRate()<60?.042:.0255:Auto.q<.0125?.0185:.0235;
function watchPerf(rdt){
  if(opt.quality!=='auto'||drawRate()===10||G.state!=='play'||G.paused||document.hidden||rdt>1.5){perfN=[],perfT=0;return;}
  const at=G.mode+G.run,i=STEPS.indexOf(autoQ);
  if(at!==Auto.at){Auto.at=at;Auto.bad=0;perfN=[];perfT=0;calm=3;if(Auto.next>=0&&Auto.next!==i)saveAuto(STEPS[Auto.next]);else if(!Auto.stuck&&i>0&&!Auto.sc&&Auto.ok>=Auto.wait&&!(PHONE&&opt.saver)){Auto.tryT=20;Auto.ok=0;Auto.from=null;saveAuto(STEPS[i-1]);}return;}
  if(calm>0){calm-=rdt;return;}perfN.push(rdt);perfT+=rdt;if(perfT<1||perfN.length<3)return;const N=perfN.sort((a,b)=>a-b),T=perfT,f=N[N.length>>1];Auto.q=Math.min(Auto.q,N[N.length*.1|0]);const L=lateAt(),late=N.filter(x=>x>L).length/N.length;perfN=[],perfT=0;
  if(late<=.15){Auto.bad=0;Auto.ok+=T;Auto.good=late<=.03?Auto.good+T:0;if(Auto.ok>30){Auto.from=null;if(!Auto.stuck)Auto.next=-1;}if(Auto.tryT>0)Auto.tryT-=T;if(Auto.upT>0)Auto.upT-=T;
    if(Auto.sc&&Auto.good>=Auto.upW){Auto.upT=8;sharpTo(Auto.sc-1);}return;}
  Auto.good=0;if(Auto.stuck||Auto.next>=0||++Auto.bad<2)return;
  if(Auto.tryT>0){Auto.tryT=-1;Auto.wait=Math.min(3600,Auto.wait*4);} // the better picture was too much, so the next try comes later
  if(Auto.upT>0){Auto.upT=0;Auto.upW=Math.min(240,Auto.upW*2);}
  Auto.ok=0;if(!Auto.from)Auto.from={i,f};
  if(Auto.sc<SHARP.length-1&&R3.pr*SHARP[Auto.sc+1]>=.5){sharpTo(Auto.sc+1);return;}
  const F=Auto.from,helped=f<=F.f*.9;if(!helped&&Auto.sc)sharpTo(0); // a softer picture that is not faster is only softer
  if(i>=2&&!helped){Auto.stuck=true;if(F.i<i)Auto.next=F.i;return;}
  if(i<LASTQ)Auto.next=Math.min(LASTQ,Math.max(i+1,f>.05?LASTQ-1:0,helped?0:2));
}
const HOLDGAP=8;
function advance(rdt){ // game time for one drawn frame, in short steps
  if(G.state==='title'||(G.paused&&G.state!=='dead'))return;
  if(G.slowT>0){G.slowT-=rdt;G.timeScale+=(G.slowTo-G.timeScale)*Math.min(1,rdt*14);}else G.timeScale+=(1-G.timeScale)*Math.min(1,rdt*6);
  // a heavy blow holds the picture for a blink. Once in a while that feels strong, but a hero who kills a pack with every shot would stutter along, so it comes at most once every HOLDGAP seconds, and never at the training dummies, with screen shake at zero, or for a hero who strikes fast. Killing a pack does not hold it either
  G.held=(G.held||0)-rdt;if(G.hitstop>0&&!G.holding){if(G.held>0||!opt.shake||G.mode==='town'||Math.max(ST.atkX||1,ST.castX||1)>2.5)G.hitstop=0;else{G.holding=true;G.hitstop=Math.min(G.hitstop,.05);}}
  if(G.hitstop>0){G.hitstop-=rdt;stepFx(rdt*.12);return;}if(G.holding){G.holding=false;G.held=HOLDGAP;}
  // equal steps of 26 ms at most, so a phone that draws 40 pictures a second needs only one. The effects move once per picture
  const t=rdt*G.timeScale;if(t<=1e-5)return;const n=Math.ceil(t/.026),d=t/n;let done=0;while(done<n){if(G.state==='play')step(d);done++;if(G.hitstop>0)break;}stepFx(d*done);
}
// the title: your hero up close, with the town behind
function titleShot(){R3.dist=38;P.x=World.show[0]+40;P.y=World.show[1]+34;camTarget.x=P.x;camTarget.y=P.y;P.moving=false;P.face=.62+Math.sin(R3.time*.35)*.1;const a=.8+Math.sin(R3.time*.16)*.1,x=P.x*U,z=P.y*U,k=Math.min(1.7,innerWidth/innerHeight*.85);
  R3.shot=[x+Math.cos(a)*8,2.1,z+Math.sin(a)*8,x+Math.sin(a)*-k,1.62,z+Math.cos(a)*k];}
let last=0;
let noPic=false; // the graphics card can take the picture away for a moment. The game waits until it is back
function picGone(on){noPic=on;if(on&&G.state==='play'&&(!anyOpen()||live()))openSet();}
function frame(ts){
  requestAnimationFrame(frame);if(warming||noPic){last=ts;return;}const fps=drawRate();if(fps&&!R3.fresh&&ts-last<1000/fps-4)return;const rdt=Math.min(.05,(ts-last)/1000||.016);watchPerf((ts-last)/1000);const gap=ts-last;last=ts;const t0=performance.now();if(!warming)tick(rdt);if(opt.meter)meter(gap,performance.now()-t0);else if(Meter.el){Meter.el.remove();Meter.el=null;}}
// the speed meter from the settings: pictures a second, the longest wait for one, and how long the game itself worked on a picture. A long wait with little work means the graphics card or the browser was busy
const Meter={el:null,n:0,sum:0,max:0,work:0,top:0};
function meter(gap,work){const M=Meter;if(gap>1500)return;if(!M.el){M.el=document.createElement('div');M.el.id='meter';M.el.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:60;pointer-events:none;font:600 12px/1.4 ui-monospace,Consolas,monospace;color:#d9e6d0;background:rgba(8,10,12,.72);padding:3px 9px;border-radius:6px;white-space:nowrap';document.body.append(M.el);}
  M.n++;M.sum+=gap;M.max=Math.max(M.max,gap);M.work+=work;M.top=Math.max(M.top,work);if(M.sum<1000)return;M.el.textContent=`${Math.round(M.n*1000/M.sum)} fps, longest ${Math.round(M.max)} ms, game ${(M.work/M.n).toFixed(1)} / ${Math.round(M.top)} ms, ${R3.qn} ${Math.round((R3.sc||1)*100)}%`;M.n=M.sum=M.max=M.work=M.top=0;}
function tick(rdt){
  if(P&&(!anyOpen()||live()))readInput();else{pend.mx=pend.my=0;}
  if(G.state==='title'){titleShot();stepFx(rdt);}else R3.dist+=((G.mode==='town'?44:G.bossAwake&&G.boss?52:41)-R3.dist)*Math.min(1,rdt*2.5);
  R3.zoom=(R3.zoom||1)+(clamp(opt.zoom||1,ZOOM_IN,1)-(R3.zoom||1))*Math.min(1,rdt*9);
  stillT=G.mode==='town'&&P&&!P.moving&&!pend.mx&&!pend.my?stillT+rdt:0;
  advance(rdt);if(G.portalLatch&&G.portal&&P&&Math.hypot(P.x-G.portal.x,P.y-G.portal.y)>105)G.portalLatch=false;
  G.trauma=Math.max(0,G.trauma-rdt*1.9);G.dim=Math.max(0,G.dim-rdt*(G.slowT>0?0:.8));G.flash=Math.max(0,G.flash-rdt*2.6);
  draw(rdt);if(G.state!=='title'){updateHud(rdt);stepBook();drawDark();drawOverlay();drawMini(rdt);bossView(rdt);}stepMusic(rdt);
}
let booted=false;
async function boot(){
  let good=true,why='';try{if(typeof THREE==='undefined')throw 0;try{await loadArt();msStep(.78);await breath();makeWar();warFlying();chainModels();forgeArms();leftHands();bossGear();}catch(e){why='art';throw e;}initRender($('#gl'));if(!ren.capabilities.isWebGL2)throw 0;}catch(e){good=false;}
  if(!good){$('#ms-load').remove();$('#lost').style.display='grid';if(typeof THREE==='undefined'||why)$('#lost h2').textContent='Mistgrave could not load',$('#lost p').textContent='Some files did not arrive. Check your connection and reload the page.';return;}
  FX=RFX;opt.pad=LS.get('shardfall-pad')==='1';sizeOverlay();refresh();applyQuality();Cloud.start();try{setBinds(JSON.parse(LS.get('shardfall-keys'))||{});}catch(e){setBinds({});}showTitle();msStep(.82);
  addEventListener('resize',()=>{sizeTargets();sizeOverlay();});setInterval(()=>{if(!G.title&&!G.paused)save();if(Cloud.state==='on')Cloud.run();},15000);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(!G.title)Cloud.queue(hid,true);}});
  // the load screen stays in front until everything is ready, the heroes wait behind it
  $('#title').inert=true;try{await warm();}catch(e){}$('#title').inert=false;msDone();
  booted=true;$('#gl').addEventListener('webglcontextlost',()=>picGone(true));$('#gl').addEventListener('webglcontextrestored',()=>picGone(false));requestAnimationFrame(frame);
}
boot();
