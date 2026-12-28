// ============================================================ two hands and two ring fingers. SLOTS names the kinds of gear, WORN the places on your hero. Two places can take the same kind
const WORN=['weapon','off','helm','armor','gloves','boots','ring','ring2','amulet'];
// these weapons leave the other hand free. All others need both hands, and their stats count twice for it
const ONEH=new Set(['dagger','dual','sword','sabre']);
const handKind=it=>{const k=kindOf(it);return k==='any'?typeOfB(BU()):k;};
const twoH=it=>!!it&&it.slot==='weapon'&&!ONEH.has(handKind(it));
const oneHanded=()=>ONEH.has(typeOfB(BU()))||!!inv.equip.weapon&&!twoH(inv.equip.weapon);
// the small shield. It gives up the damage of a second blade for a chance to take no damage at all
BASES.off=['Buckler','Moon Buckler','Spiked Buckler'];
Object.assign(IMPL,{'Buckler':['life',15,28],'Moon Buckler':['es',18,32],'Spiked Buckler':['dmg',6,14]});
const BLOCKIMP=[14,18],BLOCKMAX=50,BIGBLOCK=20; // BIGBLOCK: what a tower shield brings by itself. It fills both hands, so it has to beat the small one
AFF.push({id:'block',f:v=>`+${v}% Chance to Block`,min:4,max:7,w:9,cap:1});AFFBY.block=AFF[AFF.length-1];
const rollsOn=(id,it)=>gearTakes(id,it); // see 1p-armour.js
// what can drop for you. Rings and one-handed weapons come more often, since you wear two
const KINDS=()=>oneHanded()||usesQuiver()?[...SLOTS,'off']:SLOTS,dropKinds=()=>[...KINDS(),'ring',...(oneHanded()?['weapon']:[])];
// ---- which places an item fits, and which one it would take
const spotOf=it=>WORN.find(s=>inv.equip[s]===it)||null;
const forMe=it=>!it.own||it.own===prog.look||it.slot==='weapon'; // every hero can hold every weapon. See 3z10-others.js
function spotsOf(it,eq=inv.equip){if(!forMe(it))return[];const w=eq.weapon;if(it.slot==='ring')return['ring','ring2'];if(it.slot==='off')return isQuiver(it)?bowIn(w)||!w&&usesQuiver()?['off']:[]:w&&twoH(w)?[]:['off'];if(it.slot==='weapon')return twoH(it)||!w||twoH(w)?['weapon']:['weapon','off'];return[it.slot];}
const filled=it=>spotsOf(it).every(s=>inv.equip[s]); // no empty place left for it
const freeSpot=it=>twoH(it)&&inv.equip.off&&!pairs(it,inv.equip.off)?undefined:spotsOf(it).find(s=>!inv.equip[s]);
const tryOn=(it,s,eq=inv.equip)=>{const o={...eq,[s]:it};if(s==='weapon'&&o.off&&!pairs(it,o.off))o.off=null;return o;};
function bestSpot(it){let l=spotsOf(it);if(l.length<2)return l[0]||null;const e=l.find(s=>!inv.equip[s]);if(e)return e;if(it.slot==='weapon'&&BU().k.some(k=>!canUse(k,it)))return'off';let b=l[0],v=-1;for(const s of l){const r=rate(calcStats(tryOn(it,s))).all;if(r>v){v=r;b=s;}}return b;}
// both hands on one weapon leave no room for a second one, and a lone blade moves to the right hand
function tidyHands(){const q=inv.equip;if(q.off&&q.weapon&&!pairs(q.weapon,q.off)){inv.bag.push(q.off);q.off=null;}if(!q.weapon&&q.off&&q.off.slot==='weapon'){q.weapon=q.off;q.off=null;}}
// puts it on and says what came off, or null when the bag has no room for that
function wearAt(it,s){const q=inv.equip,off=s==='weapon'&&q.off&&!pairs(it,q.off)&&q.off,out=[q[s],off].filter(Boolean),i=inv.bag.indexOf(it);if(inv.bag.length-(i>=0?1:0)+out.length>BAG)return null;if(i>=0)inv.bag.splice(i,1,...out);else inv.bag.push(...out);if(off)q.off=null;q[s]=it;refresh();return out;}
// a hero who always fought with two blades gets the left one as an item of its own
function leftBlade(rar){const w=inv.equip.weapon;if(!w||inv.equip.off||!['dagger','dual'].includes(handKind(w)))return false;const lv=Math.min(w.ilvl||1,prog.level),it={id:uid++,ilvl:Math.max(1,lv),slot:'weapon',base:RK[w.rarity]<3?w.base:pick(poolOf(handKind(w),lv)),rarity:rar,affixes:[]};rerollItem(it);addImplicit(it);inv.equip.off=it;return true;}
// ---- blocking
// 50% is the most, unless the hero is built for it: 15 more from the Bulwark talent, 10 more on the Guardian's path
const blockMax=()=>BLOCKMAX+(hasTal('guard.n')?15:0)+(onPath('guard')?10:0),blockOf=s=>Math.min(blockMax(),s.block||0),bigShield=it=>!!it&&it.slot==='weapon'&&handKind(it)==='shield';
function handBlock(){if(!ST.block||Math.random()*100>=blockOf(ST))return false;P.ifr=Math.max(P.ifr,.2);FX.block(P.x,P.y,P.face);SND.block();return true;}
// weapons had names for a pair when one item was both blades
const OLDNAME={'Twin Hatchets':'Hatchet','Soldier Blades':'Soldier Blade','Raider Axes':'Raider Axe','Phantom Daggers':'Phantom Dagger','Twin Katanas':'Moon Katana','War Glaives':'War Glaive','Storm Swords':'Storm Sword'};
function newName(it){const n=OLDNAME[it.base];if(n){it.name=it.name.replace(it.base,n);it.base=n;}}
