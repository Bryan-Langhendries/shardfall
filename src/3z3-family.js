// ============================================================ one basic skill, one look for each element. Storm is a Thunderstorm, a Blizzard or a Rain of Fire: the element button on its card decides
// m: the skill for each element. shard: you need that shard for it, the plain one is free
const FAMS=[
  {n:'Bolt',m:{bolt:'spark',frost:'fbolt',fire:'cinder'}},
  {n:'Storm',m:{bolt:'tempest',frost:'blizzard',fire:'rain'}},
  {n:'Blast',m:{bolt:'strike',fire:'combust'}},
  {n:'Ring of Power',m:{bolt:'field',fire:'inferno'}},
  {n:'Great Bolt',m:{bolt:'spear',fire:'magma'}},
  {n:'Skyfall',m:{frost:'glacier',fire:'sunfall'}},
  {n:'Arrow',m:{steel:'arrow',poison:'viper'},shard:'arrow'},
  {n:'Slash',m:{shade:'sslash',poison:'fangs'},shard:'sslash'},
  {n:'Cloud',m:{shade:'smoke',poison:'gas'},shard:'smoke'},
  {n:'Backstab',m:{shade:'assn',poison:'dcut'},shard:'assn'}];
const FAMBY={};for(const F of FAMS){F.l=Object.values(F.m);for(const k of F.l)FAMBY[k]=F;}
const famOf=id=>FAMBY[id]||null,onBar=id=>Object.values(prog.skills).includes(id);
// does this element come with the skill itself, without a shard?
const elFree=(id,el)=>{if(VSK.includes(id))return glFits(id)&&VSEL.includes(el);const F=famOf(id);return !!F&&!F.shard&&!!F.m[el];};
// the skill a family stands for in a list: the one with the element you use most
const famPick=F=>F.shard||F.l.slice().sort((a,b)=>famUse(b)-famUse(a))[0],famUse=id=>Object.values(prog.skills).filter(s=>s&&!SKILLS[s].aura&&skEl(s)===SKILLS[id].el).length;
// a list of skills where every family is there once
const famList=l=>{const seen=new Set(),o=[];for(const k of l){const F=famOf(k);if(!F){o.push(k);continue;}if(seen.has(F))continue;seen.add(F);if(!F.l.some(onBar)){const q=famPick(F);o.push(l.includes(q)?q:k);}}return o;};
// an element for a skill: the skill of its family that already is that element, or its shard
// traps, curses and servants: with the shard it is the shard that does it, without one you only pick the element
function velEl(id,g){const el=GLYPHS[g].el,V=prog.vel=prog.vel||{},cur=glKind(id,'el');
  if(g==='prism'||cur===g||glLv(g)&&VEL()!==el){if(cur!==g)delete V[id];return{r:putGlyph(id,g),id};}
  if(cur)prog.gl[id]=prog.gl[id].filter(x=>GLYPHS[x].k!=='el');else if(velOf(id)===el&&!V[id])return{r:'same',id};
  if(el===VEL()||V[id]===el&&!cur)delete V[id];else V[id]=el;return{r:'in',id};}
function putEl(id,g){if(VSK.includes(id)&&glFits(id))return velEl(id,g);const F=famOf(id),el=GLYPHS[g].el,slot=Object.keys(prog.skills).find(s=>prog.skills[s]===id);if(!F||!slot)return{r:putGlyph(id,g),id};
  const rest=((prog.gl&&prog.gl[id])||[]).filter(x=>GLYPHS[x].k!=='el'),go=(to,l)=>{if(onBar(to))return{r:'dup',id,to};if(l.length>glSlots())return{r:'full',id};prog.gl=prog.gl||{};prog.gl[id]=[];prog.gl[to]=l;bindSkill(slot,to);return{r:'in',id:to};};
  let to=F.m[el];
  if(to===id&&F.shard&&F.m[el]!==F.shard)return go(F.shard,rest);                      // take the shard out again
  if(to&&to!==id){if(F.shard&&!glLv(g))return{r:'',id};return go(to,F.shard?[...rest,g]:rest);}
  if(!to&&F.shard&&id!==F.shard){if(!glLv(g))return{r:'',id};return go(F.shard,[...rest,g]);}
  if(!glLv(g)&&glKind(id,'el'))prog.gl[id]=rest;return{r:putGlyph(id,g),id};}
// heroes from before: a shard that turned a skill into what another skill already was
function famFix(){for(const s in prog.skills){const id=prog.skills[s],F=id&&famOf(id);if(!F)continue;if(F.shard&&id!==F.shard){const g=Object.keys(GLYPHS).find(x=>GLYPHS[x].el===SKILLS[id].el);if(g&&!prog.gly[g])prog.gly[g]=1;}
  const g=glKind(id,'el'),e=g&&g!=='prism'&&GLYPHS[g].el,to=e&&F.m[e];if(to&&to!==id&&!onBar(to)&&id!==prog.borrow){moveRanks([id],[to]);prog.skills[s]=to;prog.gl[to]=prog.gl[id].filter(x=>F.shard||GLYPHS[x].k!=='el');prog.gl[id]=[];}}
  for(const id in prog.gl){const F=famOf(id);if(!SKILLS[id]||F&&F.shard&&id!==F.shard)continue;prog.gl[id]=(prog.gl[id]||[]).filter(g=>!sameEl(id,g));}}
const elSay=r=>r.r==='same'?`${SKILLS[r.id].n} is ${EL[SKILLS[r.id].el].n} already, so that shard would change nothing`:r.r==='dup'?`${SKILLS[r.to].n} is already on your bar`:`${skName(r.id)} holds ${glSlots()} shard${glSlots()>1?'s':''} for now. Take one out under Skill Shards`;
