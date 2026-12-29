// ============================================================ Attack Speed and Cast Speed. Every skill is an attack or a spell: attacks follow Attack Speed, spells follow Cast Speed, whatever you hold. What talents, auras, sets and levels give counts for both
const SPD={cast:'Cast Speed',aspd:'Attack Speed',spd:'Attack and Cast Speed'},CASTKINDS=new Set(['wand','staff','wand1']),CASTCLS=new Set(['storm','sun','necro']);
AFF.push({id:'aspd',f:v=>`${v}% increased Attack Speed`,min:4,max:14,w:7});AFFBY.aspd=AFF[AFF.length-1];
AFFBY.spd={id:'spd',f:v=>`${v}% increased Attack and Cast Speed`,min:4,max:14,w:0}; // only on legendaries, rings and gifts: it never rolls
// attacks are made with a weapon or the body: every skill that needs a weapon, every melee skill, and these
const ATKS=new Set(['tknife','knives','fissure','rampage','warcry','swall','sthrow','faxes','shackle','sdecoy']),NOATK=new Set(['mark']);
const isAtk=id=>!!SKILLS[id]&&!SKILLS[id].aura&&!NOATK.has(id)&&(!!NEEDS[id]||ATKS.has(id)||SKILLS[id].tags.includes('mel')),spX=(id,s=ST)=>isAtk(id)?s.atkX:s.castX,kindName=id=>isAtk(id)?'Attack':'Spell';
const casting=(w=inv.equip.weapon)=>CASTKINDS.has(w?handKind(w):typeOfB(BU())),usedSk=()=>Object.values(prog.skills||{}).filter(k=>k&&SKILLS[k]&&!SKILLS[k].aura),mainAtk=b=>isAtk(b.k[0]),mySpd=b=>{if(b)return mainAtk(b)?'aspd':'cast';const l=usedSk(),n=l.filter(isAtk).length;return n*2===l.length?mySpd(BU()):n*2>l.length?'aspd':'cast';};
// the name a stat has on gear for the hero as they stand now. Builds only know "cast"
const forHand=(k,b)=>k==='cast'?mySpd(b):k,bestIds=()=>Object.keys(fitNow().best).map(k=>forHand(k));
const spdNo=id=>(id==='aspd'||id==='cast')&&!usedSk().some(k=>isAtk(k)===(id==='aspd')),spdNote=id=>!spdNo(id)?'':id==='aspd'?'<small>None of your skills is an attack</small>':'<small>None of your skills is a spell</small>';
function gearSpeed(s){s.castG=s.cast;s.cast=s.spd||0;} // from here on s.cast is what counts for both
const speedX=s=>{const k=s.big1?.65:1;s.castP=s.cast+s.castG;s.atkP=s.cast+s.aspd;s.castX=(1+s.castP/100)*k;s.atkX=(1+s.atkP/100)*k;};
// what the bases are made with
for(const b in IMPL)if(IMPL[b][0]==='cast'){if(b==='Opal Ring')IMPL[b][0]='spd';else if(b!=='Channeler Gloves'&&!CASTKINDS.has(KINDOF[b]))IMPL[b][0]='aspd';}
// legendaries: made for one class they carry its kind of speed, made for everyone they carry both
const relSpd=r=>r.slot==='weapon'&&!r.cls?CASTKINDS.has(r.kind||KINDOF[r.base])?'cast':'aspd':r.b&&BUILDS[r.b]?mySpd(BUILDS[r.b]):r.cls?CASTCLS.has(r.cls)||r.cls==='ember'?'cast':'aspd':'spd';
for(const r of [...RELICS,...STARS])for(const a of r.aff)if(a[0]==='cast')a[0]=r.slot==='amulet'&&!r.cls?'spd':relSpd(r);
for(const k in APEX)if(APEX[k].core&&APEX[k].core[2]==='cast')APEX[k].core[2]='spd';
// gear from before there were two: every piece keeps working for the hero who has it
function oldSpeed(it,w,cls){const c=w?KINDOF[w.base]?CASTKINDS.has(KINDOF[w.base]):CASTCLS.has(cls):CASTCLS.has(cls),r=[...RELICS,...STARS].find(r=>r.name===it.name),im=IMPL[it.base];
  for(const a of it.affixes){if(a.id!=='cast')continue;const has=k=>it.affixes.some(b=>b!==a&&b.id===k);let k=c?'cast':'aspd';if(a.mk)k='spd';else if(a.imp&&im&&SPD[im[0]])k=im[0];else if(r&&r.aff.some(q=>SPD[q[0]]))k=r.aff.find(q=>SPD[q[0]])[0];else if(it.slot==='weapon'&&KINDOF[it.base])k=CASTKINDS.has(KINDOF[it.base])?'cast':'aspd';
    if(k!=='spd'&&k!==(c?'cast':'aspd')&&w!==it&&it.slot!=='weapon'&&!r)k=c?'cast':'aspd';if(!has(k)||a.imp)a.id=k;}}
