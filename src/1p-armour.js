// ============================================================ what armour is made of decides what can be on it. Plate and mail: Armour and more Life. Leather: Evasion. Cloth: Energy Shield
// items from before this rule keep everything they have
const HEAVY=['Iron Visage','Scaled Vest','Warden Plate','Studded Grips','Iron Greaves','Starforged Plate'],CLOTH=['Threadbare Hood','Seer Circlet','Wayfarer Robe','Linen Wraps','Channeler Gloves','Soft Wraps'],
  HIDES=['Hunter Cowl','Ranger Coat','Leather Gloves','Strider Boots'],WEIGHTN={heavy:'Plate and mail',quick:'Leather',cloth:'Cloth'};
const isQuiver=it=>!!it&&QUIVERS.includes(it.base);
const weightOf=it=>HEAVY.includes(it.base)||it.slot==='off'&&['Buckler','Spiked Buckler'].includes(it.base)?'heavy':HIDES.includes(it.base)?'quick':CLOTH.includes(it.base)||it.base==='Moon Buckler'?'cloth':'';
AFF.push({id:'arm',f:v=>`+${v} Armour`,min:14,max:55,w:12},{id:'eva',f:v=>`+${v} Evasion`,min:14,max:55,w:12});for(const k of ['arm','eva'])AFFBY[k]=AFF.find(a=>a.id===k);
// quivers: what an Archer has in the free hand
const QUIVERS=['Leather Quiver','Barbed Quiver','Feathered Quiver','Venom Quiver','Star Quiver'],QUIVLV=[1,8,8,12,40];
Object.assign(IMPL,{'Hunter Cowl':['crit',1,3],'Ranger Coat':['life',8,16],'Leather Gloves':['cast',3,7],'Leather Quiver':['pro',6,12],'Barbed Quiver':['cmul',10,18],'Feathered Quiver':['cast',4,8],'Venom Quiver':['dot',8,16],'Star Quiver':['xproj',1,1]});
BASES.helm.push('Hunter Cowl');BASES.armor.push('Ranger Coat');BASES.gloves.push('Leather Gloves');
const NEWBASE=['Hunter Cowl','Ranger Coat','Leather Gloves'];
// pictures at the end of the sheet
const NEWPICS=['Recurve Bow','Longbow','Thorn Bow','War Bow',...QUIVERS,...NEWBASE,...CLASSES.necro.weapons],PICROWS=31;
const usesQuiver=()=>inv.equip.weapon?bowIn(inv.equip.weapon):prog.look==='hunt',bowIn=w=>!!w&&w.slot==='weapon'&&handKind(w)==='bow',pairs=(w,o)=>isQuiver(o)?bowIn(w):!twoH(w);
// may this stat be on this item?
function gearTakes(id,it){const s=it.slot,w=weightOf(it),worn=['helm','armor','gloves','boots'].includes(s);
  if(id==='block')return s==='off'&&!isQuiver(it)||bigShield(it);if(id==='move')return s==='boots';if(id==='mcost')return s==='ring';if(id==='arm')return w==='heavy';if(id==='eva')return w==='quick';
  if(id==='es')return w==='cloth'||s==='ring'||s==='amulet';if(id==='dr')return worn||s==='off'?w==='heavy':s!=='weapon';if(id==='cast'&&(isQuiver(it)||s==='weapon'&&!casting(it))||id==='aspd'&&s==='weapon'&&casting(it))return false;if(isQuiver(it))return id!=='thorn'&&id!=='life';return true;}
// where a stat feels at home, as in Path of Exile: what hurts enemies belongs on weapons, quivers, rings and necklaces, helms carry skill levels, gloves speed and flat damage. Everything else on armour is a rare surprise, and the bench never adds it there
const HURTS=new Set(['dmg','flat','cast','aspd','spd','area','crit','cmul','pro','aoe','mel','tot','dot','cold','cln','xproj',...['s','n','m','v','t','h','l','p','b'].flatMap(e=>[e+'dmg',e+'rk']),'adf','adn','ads','adt']),GUARDS=new Set(['life','es','arm','eva','dr','block','thorn','heal','fres','nres','sres','xres','ares']);
const GLOVES=new Set(['cast','aspd','spd','flat','cmul','adf','adn','ads','adt']);
function homeK(id,it){const s=it.slot;if(s==='ring'||s==='amulet'||bigShield(it))return 1;if(isQuiver(it)||s==='weapon')return GUARDS.has(id)?.1:1;if(!HURTS.has(id))return 1;if(s==='off')return .35;return s==='helm'&&id.length===3&&id.endsWith('rk')?.8:s==='gloves'&&GLOVES.has(id)?.8:.08;}
// and where it feels most at home it rolls higher
let HV=1;const homeV=(id,it)=>!HV||!HURTS.has(id)||bigShield(it)||!(it.slot==='weapon'||it.slot==='ring'||it.slot==='amulet'||isQuiver(it))?1:AFFBY[id].cap?1.15:1.4;
const atHome=(id,it)=>homeK(id,it)>=.3;
// a weapon for both hands counts every stat twice, so that is the number to show
const dblH=it=>twoH(it)&&handKind(it)!=='bow',bothH=(it,a)=>!!it&&!a.bd&&!a.nd&&a.id!=='xproj'&&dblH(it),affV=(it,a,v=a.v)=>bothH(it,a)?v*2:v,affT=(it,a)=>fmtAff(a.id,affV(it,a));
// every piece brings some of what it is made for
const IMPARM={helm:[14,24],armor:[26,42],gloves:[10,18],boots:[10,18],off:[16,28],weapon:[44,70]};
// grows steadily with the item's level, about eleven times from the first to the last. Pieces made of nothing but Energy Shield hold a quarter more
const baseSc=il=>1+.1*(il-1);
function armourImp(it){const w=it.slot==='weapon'?bigShield(it)?'heavy':'':isQuiver(it)?'':weightOf(it),id={heavy:'arm',quick:'eva',cloth:'es'}[w];if(!id||!IMPARM[it.slot])return null;
  const k=(id==='es'?.8:1)*((IMPL[it.base]||[])[0]===id?1.25:1)*baseSc(it.ilvl||1)*(it.fine?1.5:1),[a,b]=IMPARM[it.slot],lo=Math.round(a*k),hi=Math.round(b*k);return{id,v:ri(lo,hi),lo,hi,imp:true,bd:1};}
// legendary pieces too, and gear from before: it keeps how well it rolled and never gets less than it had
function giveBase(it){if(it.affixes.some(a=>a.bd))return;const n=armourImp(it);if(!n)return;const i=it.affixes.findIndex(a=>a.imp&&a.id===n.id),o=it.affixes[i];
  if(o){const at=o.hi>o.lo?clamp((o.v-o.lo)/(o.hi-o.lo),0,1):1;n.v=Math.max(o.v,Math.round(n.lo+(n.hi-n.lo)*at));it.affixes.splice(i,1);}it.affixes.unshift(n);}
// what falls is more often what your hero likes to wear
const LIKES={storm:'cloth',sun:'cloth',necro:'cloth',void:'heavy',war:'heavy',rogue:'quick',hunt:'quick'};
function basePick(slot,il){if(slot==='off'&&usesQuiver())return pick(QUIVERS.filter((_,i)=>il>=QUIVLV[i]));const l=BASES[slot].filter(b=>il>=DEEPBASE||!b.startsWith('Prism'));return wpick(l.map(b=>[b,weightOf({slot,base:b})===LIKES[prog.look]?3*l.filter(q=>weightOf({slot,base:q})!==LIKES[prog.look]).length/Math.max(1,l.filter(q=>weightOf({slot,base:q})===LIKES[prog.look]).length)/2:1]));}
// armour stops small blows best: against ordinary monsters it does far more than while a Guardian or great boss is awake
const armTake=(s,boss=!!(G.boss&&G.bossAwake))=>Math.pow(1-armOf(s),boss?1:1.6);
// how much a number is worth goes down as enemies grow, so armour has to keep up with you
// Evasion also softens the hits that land: a glancing blow. Half as much while a Guardian or great boss is awake
const glanceOf=s=>s.eva>0?.5*s.eva/(s.eva+guardK()*1.6):0;
const guardK=()=>110*(1+.12*(PW(prog.level)-1)),armOf=s=>s.arm>0?Math.min(.65,s.arm/(s.arm+guardK()*1.6)):0,evaOf=s=>1-(1-(s.eva>0?Math.min(.6,s.eva/(s.eva+guardK()*3)):0))*(1-(s.dg||0)/100);
