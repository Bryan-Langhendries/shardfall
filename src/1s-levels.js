// ============================================================ what levels give. Every level makes any hero a little stronger, and every 5th one adds what the class is made for
const LVSTEP=5,LVGIVE={
  storm:{all:2,mana:8},          // all: Lightning, Frost and Fire Damage
  void: {life:25,arm:5},
  rogue:{crit:1,cmul:3},
  hunt: {pro:3,cast:1},
  war:  {pdmg:2,life:15},
  sun:  {es:25,ldmg:2},
  necro:{cln:3,bdmg:2},
};
const LVN={all:v=>`+${v}% Elemental Damage`,mana:v=>`+${v} Mana`,life:v=>`+${v} Life`,arm:v=>`+${v} Armour`,crit:v=>`+${v}% Critical Chance`,cmul:v=>`+${v}% Critical Damage`,pro:v=>`+${v}% Projectile Damage`,cast:v=>`+${v}% Cast Speed`,pdmg:v=>`+${v}% Physical Damage`,es:v=>`+${v} Energy Shield`,ldmg:v=>`+${v}% Light Damage`,cln:v=>`+${v}% Minion Damage`,bdmg:v=>`+${v}% Bone Damage`};
const lvSteps=(lv=prog.level)=>Math.floor(lv/LVSTEP),lvText=(n=1,c=prog.look)=>Object.entries(LVGIVE[c]||{}).map(([k,v])=>LVN[k](v*n)).join(', ');
function levelStats(s){const n=lvSteps(),g=LVGIVE[prog.look]||{};for(const k in g)for(const q of k==='all'?['sdmg','ndmg','mdmg']:[k])s[q]=(s[q]||0)+g[k]*n;}
const lvRow=()=>{const n=lvSteps();return `<h4>${CL().n} levels</h4><div class="full lvb"><p>Every ${LVSTEP} levels: ${lvText()}</p>${n?`<p>You have ${lvText(n)}</p>`:''}</div>`;};
