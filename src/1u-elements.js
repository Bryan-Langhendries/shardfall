// ============================================================ every hero can mix elements: gear can carry more damage of any of the five shard elements, and flat elemental damage that comes on top of every hit
// they roll at full odds for everyone, so a piece with just the right ones takes work
const UNI=['sdmg','ndmg','mdmg','tdmg','pdmg'],ADDE={adf:'fire',adn:'frost',ads:'bolt',adt:'poison'},ASX={xf:'fire',xn:'frost',xs:'bolt',xt:'poison',xp:'steel'};
for(const k in ADDE){const a={id:k,f:v=>`Adds ${v} ${EL[ADDE[k]].n} Damage to your hits`,min:3,max:9,w:4};AFF.push(a);AFFBY[k]=a;}
// [element, how much of a hit comes on top as that element]. Flat damage counts next to a skill of 60 damage, just like Attack does
function addsOf(s){const o=[],m=1+(s.addm||0)/100;for(const [k,e] of [...Object.entries(ADDE),['','steel']]){const x=Object.keys(ASX).find(q=>ASX[q]===e),r=(k?s[k]||0:0)*FLAT/60*m+(s[x]||0)/100*m;if(r>0)o.push([e,r]);}return o;}
// what a skill is multiplied by: the better one of its own and its new element. With all three elements, everything you have for the three counts together
const PHYSX=1.35;
const baseM=(id,s=ST)=>isTri(id)?Math.max(s.triM,s.mult[SKILLS[id].el]):Math.max(s.mult[SKILLS[id].el],s.mult[skEl(id)])*(isSteel(id)?PHYSX:1);
// what added damage of element e is multiplied by on that skill
const addE=(id,e,s=ST)=>isSteel(id)?baseM(id,s):isTri(id)&&TRI.includes(e)?baseM(id,s):s.addM[e];
const addsX=(s,id)=>{const b=baseM(id,s);return s.adds?s.adds.reduce((n,[e,r])=>n+r*addE(id,e,s)/b,0):0;};
// the % for all three elements in one sum. What a Wizard gets for each of them by levelling counts once
function triStats(s,more){const g=growth(BU(),prog.level),k=e=>EL[e].k,own=g[k(CL().el)]||0,sum=TRI.reduce((n,e)=>n+Math.max(0,(s[k(e)]||0)-(g[k(e)]||0)),0);let m=(1+s.dmg/100)*(1+(own+sum)/100)*more;for(const e of TRI)if(s.tree.has(e+'.k'))m*=1.05;s.triM=m;
  s.addM={};for(const e in EL)s.addM[e]=(1+s.dmg/100)*(1+((g[k(e)]?0:own)+(s[k(e)]||0))/100)*more*(s.tree.has(e+'.k')?1.12:1);}
