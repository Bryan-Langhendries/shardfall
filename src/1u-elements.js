// ============================================================ every hero can mix elements: gear can carry more damage of any of the five shard elements, and flat elemental damage that comes on top of every hit
// they roll at full odds for everyone, so a piece with just the right ones takes work
const UNI=['sdmg','ndmg','mdmg','tdmg','pdmg'],ADDE={adf:'fire',adn:'frost',ads:'bolt',adt:'poison'},ASX={xf:'fire',xn:'frost',xs:'bolt',xt:'poison',xp:'steel'};
for(const k in ADDE){const a={id:k,f:v=>`Adds ${v} ${EL[ADDE[k]].n} Damage to your hits`,min:3,max:9,w:4};AFF.push(a);AFFBY[k]=a;}
// [element, how much of a hit comes on top as that element]. Flat damage counts next to a skill of 60 damage, just like Attack does
function addsOf(s){const o=[],m=1+(s.addm||0)/100;for(const [k,e] of [...Object.entries(ADDE),['','steel']]){const x=Object.keys(ASX).find(q=>ASX[q]===e),r=(k?s[k]||0:0)*FLAT/60*m+(s[x]||0)/100*m;if(r>0)o.push([e,r]);}return o;}
const addsX=(s,base)=>s.adds?s.adds.reduce((n,[e,r])=>n+r*s.mult[e]/base,0):0;
