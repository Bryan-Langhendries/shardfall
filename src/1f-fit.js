// ============================================================ what each build lives off. The same gear is never best for two builds: the stats a build is made for count for more, two or three hardly count at all
const FITBY={dot:['ember','rogue'],cold:['storm'],cln:['rogue'],thorn:['void']}; // stats that only some heroes can find
AFF.push(
  {id:'flat', f:v=>`+${v} Attack`,min:2,max:8,w:6},
  {id:'dot',  f:v=>`${v}% increased Damage over Time`,min:10,max:40,w:4},
  {id:'cold', f:v=>`${v}% increased Damage to cold enemies`,min:10,max:40,w:4},
  {id:'cln',  f:v=>`${v}% increased Clone Damage`,min:10,max:40,w:4},
  {id:'thorn',f:v=>`+${v} Spikes`,min:4,max:14,w:4});
for(const a of AFF)AFFBY[a.id]=a;
// best: how much more a stat on gear counts. low: it counts for less than half. by: a plain stat that turns into damage, [stat, every so much, percent more damage]
const LOW=.4;
const FIT={
  thunder:{n:'Critical hits and speed',         best:{crit:1.6,cast:1.4},      low:['area','flat']},
  frost:  {n:'Damage to cold enemies and size', best:{cold:1.6,area:1.4},      low:['crit','cmul','flat']},
  totem:  {n:'Totem damage and flat attack',    best:{tot:1.6,flat:1.5},       low:['crit','cmul','area']},
  burn:   {n:'Damage over time and size',       best:{dot:2.2,area:1.5},       low:['crit','cmul','flat','aoe']},
  sky:    {n:'Heavy critical hits',             best:{cmul:1.6,aoe:1.5},       low:['cast','flat','dot']},
  dance:  {n:'Melee damage and running speed',  best:{mel:1.6,move:1.2},       low:['crit','cmul','dot'],by:['move',10,10]},
  reaver: {n:'Flat attack and speed',           best:{flat:1.6,cast:1.4},      low:['area','cmul']},
  warden: {n:'Life and spikes',                 best:{life:1.25,thorn:1.6},    low:['crit','cmul','cast'],by:['life',100,9]},
  caller: {n:'Projectile damage and Mana',      best:{pro:1.6,mana:1.5},       low:['crit','cmul','flat'],by:['mana',10,3]},
  venom:  {n:'Poison and damage over time',     best:{dot:2.2,tdmg:1.4},       low:['crit','cmul','flat']},
  // poison: what the path is called once its clones are poisoned, and crits are worth nothing to them
  shade:  {n:'Clone damage and critical hits',  best:{cln:2.2,area:1.5,crit:1.1,cmul:1.2}, low:['flat','dot'],poison:'Clone damage and size'},
  blinker:{n:'Critical chance and damage',      best:{crit:1.3,cmul:1.5},      low:['area','dot','cln']},
};
for(const id in FIT){const b=BUILDS[id],f=FIT[id];b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k)&&k!=='dmg')];}
const fitOf=id=>{if(id==='wdmg')return 2;if(PEN[id])return penUse(id)?1:-1;const f=fitNow();if(SPD[id]){if(spdNo(id))return -1;id='cast';}return f.best[id]?2:f.low.includes(id)||fitDead(id)?-1:f.els.includes(id)||suits(id)?1:0;};
// what the stars mean for the hero as they stand now: the stats of the path, without those that none of the skills on the bar can use, and the damage of the element those skills have
const fitDead=k=>{const l=usedSk();if(!l.length)return false;if(k==='tot')return !totOn();if(k==='cold')return !elOn('frost');if(k==='dot')return !(elOn('fire')||elOn('poison'))&&!(BU().fitS.best.dot&&prog.look!=='storm');return (ELK[k]||k==='pdmg'||k==='prk'||TAGS.includes(k))&&!l.some(s=>boosts(k,s));};
// crits follow the skills too, whatever the path is made for. Precise blows and shots live off them, poison gets next to nothing out of them
const CRITSK=new Set(['tknife','sslash','clones','myriad','flash','srush','frenzy','assn','mark','arrow','earrow','sarrow','multi','arain','snipe']),CRITBEST={crit:1.1,cmul:1.2};
// 2: at least half of what you use, and the right click skill counts for more. 1: some of it, so crits count in full. 0: as the path says
function critFit(l){let all=0,c=0,some=false;for(const s in prog.skills){const k=prog.skills[s];if(!l.includes(k)||!SKILLS[k].dmg)continue;const v=s==='r'?1.5:1,hit=isTri(k)||skEl(k)!=='poison';all+=v;if(hit&&CRITSK.has(k))c+=v;if(hit&&(CRITSK.has(k)||VSK.includes(k)&&(prog.look==='rogue'||prog.look==='hunt')))some=true;}return c&&c>=all/2?2:some?1:0;}
let FITNOWC={key:null,f:null};
function fitNow(){const b=BU().fitS,l=usedSk();if(!l.length)return{...b,els:[]};const key=[prog.look,prog.build,SLOTORD.map(s=>prog.skills[s]).map(k=>l.includes(k)?k+(isTri(k)?'tri':skEl(k))+isTot(k):'').join()].join();if(FITNOWC.key===key)return FITNOWC.f;
  const best={};let free=0;const cf=critFit(l),noCrit=b.poison&&cf<2;for(const k in b.best)if(noCrit&&CRITBEST[k])continue;else if(fitDead(k)||k==='flat'&&!l.some(isAtk))free=Math.max(free,b.best[k]);else best[k]=b.best[k];
  // the element of most skills, and of the right click skill when it is a draw
  const n={},add=(e,v)=>n[e]=(n[e]||0)+v;for(const s in prog.skills){const k=prog.skills[s];if(!l.includes(k))continue;const v=s==='r'?1.5:1;if(isTri(k))for(const e of TRI)add(e,v/3);else add(skEl(k),v);}
  const top=Object.keys(n).sort((x,y)=>n[y]-n[x]).filter((e,i,a)=>n[e]>=n[a[0]]*.9),els=Object.keys(n).map(e=>EL[e]&&EL[e].k).filter(Boolean);
  for(const e of top){const k=EL[e]&&EL[e].k;if(k&&!best[k])best[k]=free||1;}
  if(cf===2)for(const k in CRITBEST)best[k]=Math.max(best[k]||0,CRITBEST[k]);
  return(FITNOWC={key,f:{...b,n:noCrit?b.poison:b.n,best,low:[...b.low,...(noCrit&&!cf?['crit','cmul']:[])].filter(k=>!best[k]&&!(cf&&CRITBEST[k])),els}}).f;}
// runs over the stats from gear only, before the levels are added
function fitStats(s){const f=fitNow();for(const k in f.best)s[k]*=f.best[k];for(const k of f.low)s[k]*=LOW;for(const k of [...Object.keys(f.best),...f.low])s[k]=Math.round(s[k]);{const c=f.best.cast||(f.low.includes('cast')?LOW:1);if(c!==1)for(const k of ['castG','aspd'])s[k]=Math.round(s[k]*c);}s.byP=f.by?Math.max(0,s[f.by[0]])/f.by[1]*f.by[2]:0;}
const byTxt=f=>f.by?`Every ${f.by[1]}${f.by[0]==='move'||f.by[0]==='heal'?'%':''} ${STATN[f.by[0]]} on your gear gives ${f.by[2]}% more damage`:'';
// extra damage of one kind counts together with the element, as the tags do
const kindX=(k,el,s=ST)=>1+(s[k]||0)/(100+(s[EL[el].k]||0)+(GC&&GC.el===el&&SKILLS[GC.id]&&SKILLS[GC.id].el!==el?s[EL[SKILLS[GC.id].el].k]||0:0));
// what plain attack adds to a skill before anything multiplies it. Fast and small skills gain the most
const FLAT=.4,flatOf=s=>(s.flat||0)*FLAT;
// a heavy hit carries more of your Attack than a quick one, or whatever shoots the most would always win. Around 60 damage is the middle
const flatX=id=>clamp((SKILLS[id].dmg||60)/60,.5,2.2);
// what t/paths21.js measured: skills that hit far too hard or far too softly next to the others
const TUNE={arrow:.72,dstrike:.7,tknife:.8,frenzy:.85,guardian:.85,host:.85,sbolt:.9,sspark:2.5,
  flame:2.9,spark:.88,cinder:2.6,wave:2.4,combust:2.1,meteor:4,rain:2.6,sunfall:4,glacier:4.5,phoenix:4,slash:2.2,arc:1.4,field:1.5,fjump:4.5,cyclone:5,blizzard:.8,fbolt:2.6,nova:1.6,orb:1.15,cleave:1.7,leap:1.6,harrow:1.5,well:1.4,lance:1.4,slam:1.25,quake:1.3,sbash:1.15,gcleave:1.6,eleap:1.4,fissure:1.5,cata:1.3,
  smite:1.6,hnova:1.5,hground:1.35,dawn:1.35,fangs:1.4,knives:1.25,vburst:1.5,bshard:1.35,raise:1.25,smages:1.25,golem:1.3,trap:.8,vblades:1.2,cexp:1.3,wither:1.3},tuneOf=id=>(TUNE[id]||1)*(id==='flash'?flX():1);
// legendary items made for one build carry the stats of that build where they had plain damage
{const amt=(id,v)=>Math.max(1,Math.round(v*(AFFBY[id].cap?.75:1)*AFFBY[id].max/30));
for(const r of RELICS){if(!r.b)continue;const ks=Object.keys(FIT[r.b].best),low=FIT[r.b].low;
  r.aff=r.aff.map(([id,v])=>{if(id!=='dmg'&&!low.includes(id))return[id,v];const have=k=>r.aff.some(a=>a[0]===k),k=ks.find(k=>!have(k)&&!(k==='move'&&r.slot!=='boots'))||BUILDS[r.b].want.find(k=>!have(k)&&!AFFBY[k].cap)||'dmg';return[k,amt(k,id==='dmg'?v:35)];});
  const seen={};r.aff=r.aff.filter(([id,v])=>{if(seen[id]){return false;}return seen[id]=true;});}}
