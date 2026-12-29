// ============================================================ saves. Every hero has an id of their own, lives in this browser and, when it can be reached, in your Claude account
// nothing here ever throws a hero away: a slot that belongs to someone else is never written, and erasing only moves a hero to the bin
const KEYS=['shardfall-save-v2',...[2,3,4,5,6,7,8].map(i=>'shardfall-hero-'+i)],BIN='shardfall-bin',bak=i=>'shardfall-copy-'+(i+1);let slot=0,hid='',lastBody='',lastRaw=null,lastId='',storeOk=true;
const LS={get(k){try{return localStorage.getItem(k);}catch(e){storeOk=false;return null;}},set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){storeOk=false;return false;}}};
const parse=s=>{try{const d=JSON.parse(s);if(!d||!d.inv)return null;if(!d.prog||typeof d.prog!=='object')d.prog={};oldHero(d.prog);return d;}catch(e){return null;}},newId=()=>'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const read=i=>{const s=LS.get(KEYS[i]);return s?parse(s)||parse(LS.get(bak(i))):null;},readBin=()=>{try{return JSON.parse(LS.get(BIN))||[];}catch(e){return [];}};
const freeSlot=()=>KEYS.findIndex((_,i)=>!read(i)),slotOf=id=>KEYS.findIndex((_,i)=>{const d=read(i);return d&&d.id===id;});
// the same hero open in two tabs: the tab that opened it last plays on, the other one stops, so an old copy never lands on top of a newer one
let taken='',titleSay='',saveBad=false;const NOROOM='This browser refused to save your hero. Free some space or allow storage for this page';
function takenOver(){if(taken)return true;if(G.title||!hid||lastId!==hid||LS.get(KEYS[slot])===lastRaw)return false;const j=slotOf(hid);
  if(j>=0){if(LS.get(KEYS[j])===lastRaw){slot=j;return false;}taken='open';}else if(readBin().some(b=>b.id===hid))taken='gone';else return false;setTimeout(stepAside);return true;}
function stepAside(){if(!taken)return;if(!G.title){titleSay=taken==='open'?'This hero was opened in another tab, so it stopped here. Nothing is lost, you can play on in the other tab.':'This hero was erased in another tab.';closeAll(true);showTitle();hid='';}taken='';}
addEventListener('storage',e=>{if(e.key!==null&&e.key!==BIN&&!KEYS.includes(e.key))return;if(!G.title)takenOver();else if(booted&&pickNew<0&&KEYS.some((_,i)=>!sameHero(i))){eraseArm=-1;showTitle();}});
function save(){
  if(G.title||!hid||takenOver())return;syncStash();const body={v:7,spd:1,sh:1,id:hid,inv:{...inv,stash:[...inv.stash.filter(i=>!i.sid),...onFloor()]},prog,opt,maxLevel:G.maxLevel,riftMax:G.riftMax,uid,totalKills:G.totalKills,relicsFound:G.relicsFound,starsFound:G.starsFound,comboBest:G.comboBest},s=JSON.stringify(body);
  if(s===lastBody)return;const cur=lastRaw!==null&&lastId===hid&&LS.get(KEYS[slot])===lastRaw?null:read(slot); // word for word what this page wrote last: nobody else was here, so there is nothing to look up
  if(cur&&cur.id!==hid){const j=slotOf(hid),f=j>=0?j:freeSlot();if(f<0)return;slot=f;}
  const raw=s.slice(0,-1)+',"at":'+Date.now()+'}';if(LS.set(KEYS[slot],raw)){lastBody=s;lastRaw=raw;lastId=hid;storeOk=true;saveBad=false;}else{saveBad=true;if(gate2('full disk',60000))toast(NOROOM,7000);}LS.set('shardfall-slot',slot);Cloud.queue(hid);
}
// older saves get an id the first time they are seen, and saves left under a forgotten name are picked up
function sweep(){
  KEYS.forEach((k,i)=>{const d=read(i);if(d&&!d.id){d.id=newId();d.at=Date.now();LS.set(k,JSON.stringify(d));}});
  try{for(const k of Object.keys(localStorage)){if(!/^shardfall/i.test(k)||KEYS.includes(k)||k===BIN||/^shardfall-copy-/.test(k))continue;const d=parse(LS.get(k));if(!d||d.id)continue;const f=freeSlot();if(f<0)break;d.id=newId();d.at=Date.now();LS.set(KEYS[f],JSON.stringify(d));LS.set(k,JSON.stringify(d));}}catch(e){}
}
const BINMAX=24; // when the browser is full the oldest ones make room, but the last six always stay
function eraseHero(i){const d=read(i);if(!d)return true;const raw=LS.get(KEYS[i]),copy=LS.get(bak(i));d.gone=Date.now();const b=[d,...readBin().filter(x=>x.id!==d.id)].slice(0,BINMAX);
  try{localStorage.removeItem(KEYS[i]);localStorage.removeItem(bak(i));}catch(e){}let ok=false;for(let n=b.length;!ok&&n>=Math.min(b.length,6);n--)ok=LS.set(BIN,JSON.stringify(b.slice(0,n)));
  if(!ok){LS.set(KEYS[i],raw);if(copy)LS.set(bak(i),copy);return false;}Cloud.queue(d.id,true);return true;}
const lastGone=()=>readBin().find(d=>slotOf(d.id)<0); // a hero who is still here cannot come back a second time
function bringBack(){const d=lastGone(),f=freeSlot();if(!d||f<0)return true;const was=LS.get(BIN),b=readBin().filter(x=>x.id!==d.id);delete d.gone;d.at=Date.now();if(LS.set(BIN,JSON.stringify(b))&&LS.set(KEYS[f],JSON.stringify(d))){Cloud.queue(d.id,true);return true;}LS.set(BIN,was);return false;}
// ---- the copy in your account. The game never waits for it and works the same without it
const WEB=false;// build.js turns this on in the website's page, where there is no Claude account
const Cloud={state:WEB?'off':'wait',col:null,at:{},todo:new Set(),busy:false,last:0,
  async start(){sweep();if(WEB){adoptAll();if(G.title)showTitle();return;}for(let i=0;i<20&&!window.claude;i++)await new Promise(r=>setTimeout(r,250));
    try{const db=await window.claude.use('db'),user=await window.claude.use('user'),id=db&&user&&await user.id();if(!id)throw 0;Cloud.col=db.collection('data/users/'+id);await Cloud.pull();Cloud.state='on';}catch(e){Cloud.state='off';}
    adoptAll();if(!G.title){syncStash();seeStash();}if(G.title)showTitle();if(Cloud.state==='on'){if(LS.get(SHK))queueStash();KEYS.forEach((_,i)=>{const d=read(i);if(d&&(d.at||0)>(Cloud.at[d.id]||0))Cloud.queue(d.id,true);});Cloud.run();}},
  async pull(){const snap=await Cloud.col.get();let found=0;for(const q of snap.docs){const c=q.data();if(!c)continue;if(/^stash\d$/.test(q.id)){const B=shParse(c.save),S=readShared();if(B&&mergeShared(S,B))writeShared(S);continue;}Cloud.at[q.id]=c.at||0;const i=slotOf(q.id),L=i>=0?read(i):null,playing=!G.title&&hid===q.id;if(playing)continue;
      if(c.gone){if(L&&(L.at||0)<=c.at)eraseHero(i);else if(!L&&!readBin().some(b=>b.id===q.id)){const d=parse(c.save);if(d){d.gone=c.gone;LS.set(BIN,JSON.stringify([...readBin(),d].slice(0,BINMAX)));}}continue;}
      const d=parse(c.save);if(!d)continue;d.at=c.at;if(!L){if(readBin().some(b=>b.id===q.id)){Cloud.queue(q.id,true);continue;}const f=freeSlot();if(f>=0&&LS.set(KEYS[f],JSON.stringify(d)))found++;}
      else if(c.at>(L.at||0)){LS.set(bak(i),JSON.stringify(L));LS.set(KEYS[i],JSON.stringify(d));found++;}}
    if(found&&G.title&&pickAuto)pickNew=-1;},
  queue(id,now){if(Cloud.state==='off')return;Cloud.todo.add(id);if(now)Cloud.last=0;if(Cloud.state==='on')Cloud.run();},
  // one part of the shared stash: first take over what another device wrote, then write both together
  sent:{},async stash(id){const n=+id.slice(5);try{const q=await Cloud.col.doc(id).get(),B=q.exists&&q.data()&&shParse(q.data().save),S=readShared();if(B&&mergeShared(S,B)&&writeShared(S)&&!G.title)syncStash();
      const s=JSON.stringify(shPart(readShared(),n));if(s===Cloud.sent[id]||B&&s===q.data().save||s.length>240000)return true;await Cloud.col.doc(id).set({save:s,at:Date.now(),level:0,hero:'stash',gone:0});Cloud.sent[id]=s;return true;}
    catch(e){Cloud.todo.add(id);if(e&&/revoked|granted|disabled|removed|invalid|quota/.test(e.code||''))Cloud.state='off';return false;}},
  // looks for changes from another device when you open the stash
  async fresh(){if(Cloud.state!=='on')return;for(let n=0;n<SHN;n++)await Cloud.stash('stash'+n);if(!G.title){syncStash();seeStash();}},
  async run(){if(Cloud.busy||!Cloud.col||Date.now()-Cloud.last<40000||!Cloud.todo.size)return;Cloud.busy=true;Cloud.last=Date.now();
    for(const id of [...Cloud.todo]){Cloud.todo.delete(id);if(/^stash\d$/.test(id)){if(!await Cloud.stash(id))break;continue;}const i=slotOf(id),d=i>=0?read(i):readBin().find(b=>b.id===id);if(!d)continue;const at=d.gone||d.at||Date.now(),s=JSON.stringify(d);if(s.length>240000||(at<=(Cloud.at[id]||0)))continue;
      try{await Cloud.col.doc(id).set({save:s,at,level:d.prog&&d.prog.level||1,hero:d.prog&&d.prog.look||'',gone:d.gone||0});Cloud.at[id]=at;}catch(e){Cloud.todo.add(id);if(e&&/revoked|granted|disabled|removed|invalid|quota/.test(e.code||'')){Cloud.state='off';if(G.title)showTitle();}break;}}
    Cloud.busy=false;if(!Cloud.last&&Cloud.state==='on')Cloud.run();},
};
