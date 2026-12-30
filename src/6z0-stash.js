// ============================================================ the stash. One for all your heroes, kept on its own next to them
// every item in it has a mark of its own (sid): the hero who put it in and the number it had there. An item that was taken out leaves its mark behind,
// so two tabs, two devices or an old copy of a hero can be put together again and nothing is lost or doubled
const SHK='shardfall-stash',SHBAK='shardfall-stash-copy',SHN=4;let shBase={},shRaw=null; // shBase: what this page last read or wrote, by mark
const strHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);},stashSig=it=>strHash([it.name,it.base,it.slot,it.rarity,it.ilvl||1].join('|'));
const okItem=it=>!!it&&(SLOTS.includes(it.slot)||it.slot==='off')&&!!RARITY[it.rarity]&&Array.isArray(it.affixes);
// brings an item from an older version up to date. d is the hero it was saved with
function fixItem(it,d){newName(it);newMana(it);if(!d.spd)oldSpeed(it,d.inv.equip&&d.inv.equip.weapon,(d.prog||{}).look);it.affixes=it.affixes.filter(a=>AFFBY[a.id]&&isFinite(a.v));if(!(d.v>=4))it.ilvl=oldLevel(it.ilvl||1);{const q=d.inv.equip||{},on=it.slot==='weapon'&&(q.weapon===it||q.off===it);giveBase(it,on?Math.max(it.ilvl||1,(d.prog||{}).level||1):undefined);}return it;}
const shParse=s=>{try{const d=JSON.parse(s);return d&&d.items&&d.out?d:null;}catch(e){return null;}},readShared=()=>shParse(LS.get(SHK))||shParse(LS.get(SHBAK))||{v:1,items:{},out:{}};
const writeShared=S=>LS.set(SHK,JSON.stringify(S)),bare=it=>{const c={...it};delete c.sid;delete c.id;return JSON.stringify(c);};
const bucket=sid=>parseInt(strHash(sid),36)%SHN,shPart=(S,n)=>{const f=o=>Object.fromEntries(Object.entries(o).filter(e=>bucket(e[0])===n));return {v:1,items:f(S.items),out:f(S.out)};};
// adds what is new in B to A. Taken out wins over still there, and the later change to an item wins over the earlier one
function mergeShared(A,B){let ch=false;for(const k in B.out)if(!(k in A.out)){A.out[k]=B.out[k];delete A.items[k];ch=true;}
  for(const k in B.items){const b=B.items[k],a=A.items[k];if(k in A.out||!b||!okItem(b.it))continue;if(!a||b.r>a.r||b.r===a.r&&JSON.stringify(b.it)>JSON.stringify(a.it)){A.items[k]=b;ch=true;}}return ch;}
// a hero you get for a name brings the same items every time (gift), so those come in only once
// moves the stash a hero still carries into the shared one. Safe to repeat: what was moved before is known by its mark
function adopt(S,d){const l=(d.inv.stash||[]).filter(okItem);if(!l.length||!d.id)return false;let ch=false;const used={},seen=d.gift?new Set([...Object.values(S.items).map(e=>e.h),...Object.values(S.out)]):null;
  l.forEach((raw,i)=>{const h=stashSig(raw);if(seen&&seen.has(h))return;let sid=(d.gift||d.id)+':'+(raw.id||'n'+i);if(used[sid])sid+='.'+i;used[sid]=1;
    for(let n=0;n<9;n++){const had=S.items[sid]?S.items[sid].h:S.out[sid];if(had===undefined)break;if(had===h)return;sid+='.'+h;}
    const it=JSON.parse(JSON.stringify(raw));asHero(lookOf(d),()=>{fixItem(it,d);renameBase(it);renewRelic(it);});delete it.id;delete it.sid;S.items[sid]={r:1,h,it};ch=true;});return ch;}
// all heroes on this device, once the ones from your account are here. A hero with sh set already uses the shared stash: what they carry lies on the floor of a map
function adoptAll(){const S=readShared();let ch=false;KEYS.forEach((_,i)=>{const d=read(i);if(d&&!d.sh&&adopt(S,d))ch=true;});if(ch&&writeShared(S))queueStash();if(LS.get(SHK))LS.set(SHBAK,LS.get(SHK));}
const seeStash=()=>{if(who&&who.id==='stash'&&$('#vNpc').classList.contains('on'))renderNpc();};
function queueStash(){for(let n=0;n<SHN;n++)Cloud.queue('stash'+n);}
// weapons that lay in the stash before weapons had damage get the middle of what theirs can be, so that every tab and device gives them the same. Their count stays as it was: a real change somewhere else still wins
function wpnShared(S){let ch=false;for(const k in S.items){const it=(S.items[k]||{}).it;if(!okItem(it)||it.slot!=='weapon'||it.affixes.some(a=>a.id==='wdmg'))continue;const [lo,hi]=wpnRange(it);it.affixes.unshift({id:'wdmg',v:Math.round((lo+hi)/2),lo,hi,imp:true,bd:1});ch=true;}return ch;}
// writes down what this hero changed in the stash and takes over what others changed. Everywhere else inv.stash is simply a list of items
function syncStash(){if(takenOver())return false;if(shRaw&&G.mode!=='town'&&inv.stash.length===Object.keys(shBase).length&&inv.stash.every(i=>i.sid in shBase)&&LS.get(SHK)===shRaw)return true; // out on a map nothing in it can change
  const S=readShared();let ch=wpnShared(S);const now=new Set();
  for(const it of [...inv.bag,...Object.values(inv.equip)])if(it&&it.sid)delete it.sid;
  for(const it of inv.stash){const b=bare(it);if(!it.sid){let id=hid+':'+it.id;while(id in S.items||id in S.out)id=hid+':'+(it.id=uid++);it.sid=id;S.items[id]={r:1,h:stashSig(it),it:JSON.parse(b)};ch=true;}
    else if(shBase[it.sid]!==b&&S.items[it.sid]){S.items[it.sid]={...S.items[it.sid],r:S.items[it.sid].r+1,it:JSON.parse(b)};ch=true;}now.add(it.sid);}
  for(const k in shBase)if(!now.has(k)&&!(k in S.out)){S.out[k]=S.items[k]?S.items[k].h:'';delete S.items[k];ch=true;}
  if(ch&&!writeShared(S)){for(const it of inv.stash)if(!(it.sid in shBase))delete it.sid;return false;}
  const have=new Map(inv.stash.map(i=>[i.sid,i])),base={};let l=[],other=false;
  for(const k in S.items){const b=bare(S.items[k].it),o=have.get(k);base[k]=b;if(o&&bare(o)===b)l.push(o);else{other=true;l.push({...JSON.parse(b),id:uid++,sid:k});}}
  if(other||l.length!==inv.stash.length)inv.stash=l;shBase=base;shRaw=LS.get(SHK);if(ch)queueStash();return true;}
