// ============================================================ every hero can mix elements: gear can carry more damage of any of the five shard elements, and flat elemental damage that comes on top of every hit
// they roll at full odds for everyone, so a piece with just the right ones takes work
const UNI=['sdmg','ndmg','mdmg','tdmg','pdmg'],ADDE={adf:'fire',adn:'frost',ads:'bolt',adt:'poison'},ASX={xf:'fire',xn:'frost',xs:'bolt',xt:'poison',xp:'steel'};
for(const k in ADDE){const a={id:k,f:v=>`Adds ${v} ${EL[ADDE[k]].n} Damage to your hits`,min:3,max:9,w:4};AFF.push(a);AFFBY[k]=a;}
// [element, how much of a hit comes on top as that element]. Flat damage counts next to a skill of 60 damage, just like Attack does
function addsOf(s){const o=[],m=1+(s.addm||0)/100;for(const [k,e] of [...Object.entries(ADDE),['','steel']]){const x=Object.keys(ASX).find(q=>ASX[q]===e),r=(k?s[k]||0:0)*FLAT/60*m+(s[x]||0)/100*m;if(r>0)o.push([e,r]);}return o;}
// what a skill is multiplied by: the % of its own and of its new element in one sum. With all three elements, everything you have for the three counts together
// a physical skill that turns to fire, ice, lightning or all three leaves its physical bonuses behind. Only poison grows from both
const steelOff=(a,b)=>a==='steel'&&b!=='steel'&&b!=='poison';
const pairM=(a,b,s=ST)=>steelOff(a,b)&&s.elG?Math.max(s.mult[b],s.elM*(1+(s.elOwn+s.elG[b])/100)*(s.tree.has(b+'.k')?1.08:1)):a===b||!s.elG?Math.max(s.mult[a],s.mult[b]):Math.max(s.mult[a],s.mult[b],s.elM*(1+(s.elOwn+s.elG[a]+s.elG[b])/100)*(s.tree.has(a+'.k')?1.08:1)*(s.tree.has(b+'.k')?1.08:1));
const PHYSX=1.2;
const baseM=(id,s=ST)=>isTri(id)?SKILLS[id].el==='steel'?s.triM:Math.max(s.triM,s.mult[SKILLS[id].el]):pairM(SKILLS[id].el,skEl(id),s)*(isSteel(id)?PHYSX:1);
// what added damage of element e is multiplied by on that skill
const addE=(id,e,s=ST)=>isSteel(id)?baseM(id,s):isTri(id)&&TRI.includes(e)?baseM(id,s):s.addM[e];
const addsX=(s,id)=>{const b=baseM(id,s);return s.adds?s.adds.reduce((n,[e,r])=>n+r*addE(id,e,s)/b,0):0;};
// the % for all three elements in one sum. What a Wizard gets for each of them by levelling counts once
function triStats(s,more){const g=growth(BU(),prog.level),k=e=>EL[e].k,own=g[k(CL().el)]||0,sum=TRI.reduce((n,e)=>n+Math.max(0,(s[k(e)]||0)-(g[k(e)]||0)),0);let m=(1+s.dmg/100)*(1+(own+sum)/100)*more;for(const e of TRI)if(s.tree.has(e+'.k'))m*=1.05;s.triM=m;
  s.elM=(1+s.dmg/100)*more;s.elOwn=own;s.elG={};for(const e in EL)s.elG[e]=Math.max(0,(s[k(e)]||0)-(g[k(e)]||0));
  s.addM={};for(const e in EL)s.addM[e]=(1+s.dmg/100)*(1+((g[k(e)]?0:own)+(s[k(e)]||0))/100)*more*(s.tree.has(e+'.k')?1.12:1);}
