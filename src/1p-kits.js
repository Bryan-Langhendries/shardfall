// ============================================================ your build is whatever stands on your four buttons. The ready ways to play are only a start: the one that looks most like your four skills decides what your levels give and which gear is worth more
const STY=()=>{const b=BUILDS[prog.build];return b&&b.cls===prog.look?b:buildsOf(prog.look)[0];};
function styleOf(sk){if(prog.look==='storm'&&totOn())return BUILDS.totem;let best=null,v=-1;for(const b of buildsOf(prog.look)){let n=b.id===prog.build?.5:0;for(let i=0;i<4;i++)if(sk[i]&&b.k.includes(sk[i]))n+=[2.2,2,1,1.5][i];if(n>v){v=n;best=b;}}return best||buildsOf(prog.look)[0];}
let buNow=null,buKey=[];
// the hero as it plays now: k holds the skills on the buttons. A button that is still locked, or that holds an aura, counts as the skill the style would have there
const BU=()=>{const s=prog.skills||{},a=buKey;if(buNow&&a[0]===s.l&&a[1]===s.r&&a[2]===s.e&&a[3]===s.f&&a[4]===prog.look&&a[5]===prog.build&&a[6]===totOn())return buNow;
  buKey=[s.l,s.r,s.e,s.f,prog.look,prog.build,totOn()];const sk=['l','r','e','f'].map(q=>SKILLS[s[q]]&&!SKILLS[s[q]].aura?s[q]:null),b=styleOf(sk),k=[...sk],left=b.k.filter(x=>!sk.includes(x));
  for(let i=0;i<4;i++)if(!k[i]){const w=left.includes(b.k[i])?b.k[i]:left[0]||b.k[i];k[i]=w;const j=left.indexOf(w);if(j>=0)left.splice(j,1);}
  return buNow=Object.assign(Object.create(b),{id:b.id,cls:b.cls,k,style:b});};
const varKind=()=>['l','r','e','f'].map(q=>prog.skills[q]).find(k=>VSK.includes(k))||null;
function varStats(s){s.vk=varKind();s.dmgP=(s.dmgP||0)+12;}
// ---- the third choice of a skill, at skill level 5: one of these two powers. P is what a build used to be about, the numbers are its old choices
const PWR={
  thunder:{spark:['30','+'],arc:['P','01'],strike:['00','41'],tempest:['40','31']},
  frost:{fbolt:['00','01'],nova:['30','40'],orb:['31','+'],blizzard:['P','41']},
  totem:{ball:['31','+'],totem:['P','01'],field:['30','40'],colossus:['00','41']},
  burn:{flame:['00','30'],wave:['P','01'],combust:['40','31']},
  sky:{cinder:['00','30'],meteor:['P','01'],rain:['31','burn41'],phoenix:['41','+']},
  dance:{slash:['41','40'],cyclone:['P','30'],fjump:['00','+'],inferno:['01','31']},
  reaver:{cleave:['P','01'],leap:['00','41'],harrow:['40','30'],execute:['31','+']},
  warden:{slam:['00','31'],guard:['30','40'],grip:['P','01'],quake:['41','+']},
  caller:{vblades:['40','+'],lance:['31','01'],swarm:['P','30'],well:['00','41']},
  venom:{fangs:['00','01'],knives:['31','+'],gas:['41','30'],vburst:['P','40']},
  shade:{sslash:['P','41'],clones:['00','01'],smoke:['31','30'],myriad:['40','+']},
  blinker:{tknife:['30','01'],flash:['00','31'],srush:['41','+'],frenzy:['40','P']},
  archer:{arrow:['30','40'],sarrow:['00','01'],earrow:['P','31'],arain:['41','+']},
  toxic:{viper:['30','31'],pods:['P','41']},
  light:{smite:['00','01'],hnova:['P','30'],hground:['31','+'],dawn:['40','41']},
  aegis:{ray:['31','01'],halo:['30','+'],barrier:['P','40'],wrath:['41','00']},
  spirit:{sbolt:['01','+'],guardian:['P','00'],bless:['41','31'],host:['30','40']},
  twin:{dstrike:['00','01'],wwind:['30','P'],faxes:['31','+'],rampage:['40','41']},
  bulwark:{sbash:['00','P'],sthrow:['30','+'],swall:['01','40'],fslam:['31','41']},
  army:{raise:['P','31'],smages:['40','+']},
  grave:{cexp:['P','30'],wither:['00','01'],bshard:['40','+']},
  binder:{golem:['P','30'],pact:['00','01']},
  chains:{clash:['00','01'],hookc:['30','P'],shackle:['31','+'],cstorm:['40','41']},
  quaker:{gcleave:['00','01'],eleap:['P','+'],fissure:['30','40'],cata:['41','31']},
};
const MOREP=['Raw Power','This skill hits 30% harder','+'],POW3={},PWAT={}; // PWAT: where an old choice went, by build
const powOf=(b,r)=>r==='+'?MOREP:/^[a-z]/.test(r)?powOf(BUILDS[r.slice(0,-2)],r.slice(-2)):r==='P'?b.pow:b.t[+r[0]][+r[1]];
for(const id in PWR)for(const k in PWR[id])POW3[k]=PWR[id][k].map((r,i)=>{if(r!=='+')PWAT[(/^[a-z]/.test(r)?r.slice(0,-2):id)+':'+r.slice(-2).replace(/^.*P$/,'P')]=[k,i+1];return powOf(BUILDS[id],r);});
const statLine=o=>{const l=Object.entries(o[3]||{}).filter(([k])=>AFFBY[k]).map(([k,v])=>fmtAff(k==='cast'?'spd':k,v)).join(', ');return l?`${o[1]}. ${l}`:o[1];};
function buildStats(s){const b=BU(),g=growth(b,prog.level);for(const k in g)s[k]=(s[k]||0)+g[k];
  for(const q of ['l','r','e','f']){const id=prog.skills[q],n=id&&POW3[id]?up(id,2):0,o=n&&POW3[id][n-1];if(!o||o===MOREP)continue;for(const k of [].concat(o[2]||[]))s.sp[k]=true;for(const k in o[3]||{})s[k]=(s[k]||0)+o[3][k];}}
const rawPow=id=>POW3[id]&&POW3[id][up(id,2)-1]===MOREP?1.3:1;
// ---- a hero from before this: what they had chosen in their build stays, as the third choice of a skill or as a perk
const OLDT1={mirror:'mirror',breath:'breath',stone:'stone',bloodfire:'drink'},OLDT2=['keen','trophy','gilded'];
function toFree(p){const b=STY(),pk=(p.picks||{})[b.id]||[],L=prog.level,put=r=>{const a=PWAT[b.id+':'+r];if(!a||!MODS[a[0]]||!Object.values(prog.skills).includes(a[0]))return;const m=prog.mods[a[0]]=prog.mods[a[0]]||[0,0,0];if(!m[2]){m[2]=a[1];prog.ranks[a[0]]=Math.max(prog.ranks[a[0]]||0,Math.min(5,rankCap()));}};
  if(L>=9){for(const [i,lv] of [[4,42],[3,30],[0,5]])if(L>=lv)put(''+i+(pk[i]?1:0));put('P');}
  prog.pkx=0;const give=k=>{if(PERKS[k]&&!prog.perks[k]){prog.perks[k]=1;prog.pkx++;}};if(L>=12){const o=b.t[1][pk[1]||0];give(OLDT1[o[2]]||'skin');}if(L>=20)give(OLDT2[pk[2]||0]);}
