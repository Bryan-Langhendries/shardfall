// ============================================================ what levels give. Every level makes any hero a little stronger, and every 5th one adds what the class is made for
const LVSTEP=5,LVGIVE={
  storm:{all:2,mana:8,tk:1},          // all: Lightning, Frost and Fire Damage
  void: {life:25,arm:5,tk:.75},
  rogue:{crit:1,cmul:3,dg:1},
  hunt: {pro:3,cast:1},
  war:  {pdmg:2,life:15,tk:1},
  sun:  {es:25,ldmg:2,tk:1},
  necro:{cln:3,bdmg:2,tk:1.25},
};
// who hits less, lasts longer. Late in the game the classes drift apart, so this pulls their damage back in line: 1 up to level 25, then to the first number at 50 and the second at 100. The Archer hits hardest and is the easiest to kill
const LATE={hunt:[.85,.65],rogue:[.85,.95],storm:[1.3,2.2],void:[2.2,4],war:[1.4,2.5],sun:[1.6,4],necro:[2.5,5]};
const lateX=()=>{const k=LATE[prog.look],l=prog.level;return !k||l<=25?1:l<=50?Math.pow(k[0],(l-25)/25):k[0]*Math.pow(k[1]/k[0],(l-50)/50);};
// a free left click must stay behind the main skill it stands next to. Early on it is most of what you have, so this only comes in between level 8 and 30
const FREEX={arrow:.6,tknife:.85},freeX=id=>{const k=FREEX[id];return k?1+(k-1)*clamp((prog.level-8)/22,0,1):1;};
const AURATK=3; // % less damage taken for every aura a Priest has on
const natureTake=s=>(1-(s.tk||0)/100)*(prog.look==='sun'?1-Math.min(30,AURATK*liveAuras().length)/100:1);
const LVN={tk:v=>`${v}% less damage taken`,dg:v=>`+${v}% chance to dodge`,all:v=>`${v}% increased Elemental Damage`,mana:v=>`+${v} Mana`,life:v=>`+${v} Life`,arm:v=>`+${v} Armour`,crit:v=>`+${v}% Critical Chance`,cmul:v=>`+${v}% Critical Damage`,pro:v=>`${v}% increased Projectile Damage`,cast:v=>`${v}% increased Attack and Cast Speed`,pdmg:v=>`${v}% increased Physical Damage`,es:v=>`+${v} Energy Shield`,ldmg:v=>`${v}% increased Light Damage`,cln:v=>`${v}% increased Minion Damage`,bdmg:v=>`${v}% increased Bone Damage`};
const lvSteps=(lv=prog.level)=>Math.floor(lv/LVSTEP),lvText=(n=1,c=prog.look)=>Object.entries(LVGIVE[c]||{}).map(([k,v])=>LVN[k](v*n)).join(', ');
function levelStats(s){const n=lvSteps(),g=LVGIVE[prog.look]||{};for(const k in g)for(const q of k==='all'?['sdmg','ndmg','mdmg']:[k])s[q]=(s[q]||0)+g[k]*n;}
const lvRow=()=>{const n=lvSteps();return `<h4>${CL().n} levels</h4><div class="full lvb"><p>Every ${LVSTEP} levels: ${lvText()}</p>${n?`<p>You have ${lvText(n)}</p>`:''}</div>`;};

for(const [k,v] of [['focus',2.4],['sslash',2.4],['clones',1.4],['bspear',1.5],['sspark',1.4],['sbash',1.8],['hnova',2.5]])TUNE[k]=(TUNE[k]||1)*v; // too weak against one enemy next to the other skills of their class
