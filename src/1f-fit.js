// ============================================================ what each build lives off. The same gear is never best for two builds: the stats a build is made for count for more, two or three hardly count at all
const FITBY={dot:['ember','rogue'],cold:['storm'],cln:['rogue'],thorn:['void']}; // stats that only some heroes can find
AFF.push(
  {id:'flat', f:v=>`+${v} Attack`,min:2,max:8,w:6},
  {id:'dot',  f:v=>`+${v}% Damage over Time`,min:10,max:40,w:4},
  {id:'cold', f:v=>`+${v}% Damage to cold enemies`,min:10,max:40,w:4},
  {id:'cln',  f:v=>`+${v}% Clone Damage`,min:10,max:40,w:4},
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
  shade:  {n:'Clone damage and size',           best:{cln:2.2,area:1.5},       low:['crit','cmul','flat','dot']},
  blinker:{n:'Critical chance and damage',      best:{crit:1.3,cmul:1.5},      low:['area','dot','cln']},
};
for(const id in FIT){const b=BUILDS[id],f=FIT[id];b.fitS=f;b.want=[...Object.keys(f.best),...b.want.filter(k=>!f.best[k]&&!f.low.includes(k)&&k!=='dmg')];}
const fitOf=id=>{const f=BU().fitS;if(SPD[id]){if(spdNo(id))return -1;id='cast';}return f.best[id]?2:f.low.includes(id)?-1:suits(id)?1:0;};
// runs over the stats from gear only, before the levels are added
function fitStats(s){const f=BU().fitS;for(const k in f.best)s[k]*=f.best[k];for(const k of f.low)s[k]*=LOW;for(const k of [...Object.keys(f.best),...f.low])s[k]=Math.round(s[k]);{const c=f.best.cast||(f.low.includes('cast')?LOW:1);if(c!==1)for(const k of ['castG','aspd'])s[k]=Math.round(s[k]*c);}s.byP=f.by?Math.max(0,s[f.by[0]])/f.by[1]*f.by[2]:0;}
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
  smite:1.6,hnova:1.5,hground:1.35,dawn:1.35,fangs:1.4,knives:1.25,vburst:1.5,bshard:1.35,raise:1.25,smages:1.25,golem:1.3,trap:.8,vblades:1.2,cexp:1.3,wither:1.3},tuneOf=id=>TUNE[id]||1;
// legendary items made for one build carry the stats of that build where they had plain damage
{const amt=(id,v)=>Math.max(1,Math.round(v*(AFFBY[id].cap?.75:1)*AFFBY[id].max/30));
for(const r of RELICS){if(!r.b)continue;const ks=Object.keys(FIT[r.b].best),low=FIT[r.b].low;
  r.aff=r.aff.map(([id,v])=>{if(id!=='dmg'&&!low.includes(id))return[id,v];const have=k=>r.aff.some(a=>a[0]===k),k=ks.find(k=>!have(k)&&!(k==='move'&&r.slot!=='boots'))||BUILDS[r.b].want.find(k=>!have(k)&&!AFFBY[k].cap)||'dmg';return[k,amt(k,id==='dmg'?v:35)];});
  const seen={};r.aff=r.aff.filter(([id,v])=>{if(seen[id]){return false;}return seen[id]=true;});}}
