// ============================================================ skill shards (glyphs in the code): loot that you put into your skills. One for the element, one for how it is cast, one for the effect (k 'shape' is the Cast place: it was called Shape once). A shard you own fits in every skill at once
let GC=null; // the cast that whatever happens now belongs to
// a list of things in the world. Whatever is added remembers the cast it came from, and that cast is back in charge while the thing moves, hits or is drawn
class Kept extends Array{
  push(...a){if(GC)for(const o of a)if(!o.gc)o.gc=GC;return super.push(...a);}
  [Symbol.iterator](){const a=this,was=GC;let i=0;return{next(){if(i<a.length){const v=a[i++];GC=v&&v.gc||null;return{value:v,done:false};}GC=was;return{value:undefined,done:true};},return(){GC=was;return{value:undefined,done:true};},[Symbol.iterator](){return this;}};}
  forEach(f){const was=GC;try{for(let i=0;i<this.length;i++){GC=this[i]&&this[i].gc||null;f(this[i],i,this);}}finally{GC=was;}}
}
const GLK={el:{n:'Element',c:'#ff9a5a',d:'What the skill deals'},shape:{n:'Cast',c:'#ffcf6e',d:'How or when it goes off'},fx:{n:'Effect',c:'#7fdcff',d:'What it does when it hits'}};
// d: what it does, by its level. s: how it reads in the sentence under a skill. p: the drawing
const GLYPHS={
  fire:{k:'el',el:'fire',n:'Fire',d:l=>`The skill deals Fire Damage and sets enemies on fire${gup(l)}`,s:'burns',p:'M32 6C36 18 50 24 50 40A18 18 0 0 1 14 40C14 30 20 26 22 16 27 20 29 24 29 28 33 22 34 14 32 6M32 56A8 8 0 0 1 24 48C24 42 30 40 32 34 35 41 40 43 40 48A8 8 0 0 1 32 56'},
  frost:{k:'el',el:'frost',n:'Ice',d:l=>`The skill deals Frost Damage, slows and can freeze${gup(l)}`,s:'freezes',p:'M32 6V58M9 19 55 45M55 19 9 45M25 11 32 18 39 11M25 53 32 46 39 53'},
  bolt:{k:'el',el:'bolt',n:'Lightning',d:l=>`The skill deals Lightning Damage. Shocked enemies take 20% more damage from everything${gup(l)}`,s:'shocks',p:'M38 6 16 36H30L25 58 48 26H34Z'},
  poison:{k:'el',el:'poison',n:'Poison',d:l=>`The skill deals Poison Damage, and every hit adds more poison${gup(l)}`,s:'poisons',p:'M32 6C38 18 50 28 50 40A18 18 0 0 1 14 40C14 28 26 18 32 6M24 40A8 8 0 0 0 32 48'},
  steel:{k:'el',el:'steel',n:'Physical',d:l=>`The skill deals 20% more, all of it Physical, and makes enemies bleed${gup(l)}. All damage that is added to it becomes Physical too, and its critical hits deal 40% more`,s:'cuts deep',p:'M54 10 26 38M54 10V20L31 43 21 33 44 10ZM16 32 32 48M22 42 10 54M12 48 16 52'},
  prism:{k:'el',el:'tri',mana:.3,n:'Prism Gem',d:l=>`For one skill at a time. It deals Fire, Ice and Lightning Damage at once: it burns, freezes and shocks. All your Fire, Frost and Lightning Damage counts for the whole skill${gup(l)}`,s:'burns, freezes and shocks',p:'M32 8 54 46H10ZM32 8V32M10 46 32 32 54 46'},
  techo:{k:'shape',one:1,n:'Echo',d:l=>`The skill casts itself as soon as it is ready and an enemy is near, for ${gpc(.7,l)} damage and its normal mana`,s:'casts itself',p:'M32 10A22 22 0 1 1 12 23M12 11V23H24M32 21V33L41 39'},
  tcrit:{k:'shape',one:1,n:'On Crit',d:l=>`Your critical hits cast the skill at the enemy, for ${gpc(.6,l)} damage and half the mana`,s:'goes off when you crit',p:'M32 5 38 26 59 32 38 38 32 59 26 38 5 32 26 26Z'},
  tkill:{k:'shape',one:1,n:'On Kill',d:l=>`Your kills cast the skill at the next enemy, for ${gpc(.6,l)} damage and half the mana`,s:'goes off when you kill',p:'M14 41C5 22 17 8 32 8S59 22 50 41L42 44V55H22V44ZM24 27V32M40 27V32M32 38V42M32 49V55'},
  thurt:{k:'shape',one:1,n:'When Hit',d:l=>`When an enemy hits you, the skill strikes back at the nearest one, for ${gpc(.9,l)} damage and half the mana`,s:'goes off when you are hit',p:'M34 10 50 9V30C50 44 42 52 32 56 22 52 14 44 14 32V27M6 8 31 33M31 21V33H19'},
  totem:{k:'shape',n:'Totem',d:l=>`You place a totem that casts the skill for you, each time for ${gpc(.4,l)} damage. It stands for 10 seconds, and you can have 2`,s:'is cast by a totem',p:'M24 58V26H40V58M18 58H46M32 6 42 16 32 26 22 16ZM24 36H40M24 47H40M10 14 16 18M54 14 48 18'},
  twice:{k:'shape',n:'Twice',d:l=>`You cast the skill two times with one press, each for ${gpc(.65,l)} damage`,s:'goes off twice',p:'M10 14 28 32 10 50M34 14 52 32 34 50'},
  heavy:{k:'shape',n:'Heavy',d:l=>`One huge hit: ${gpc(1.2,l)} more damage, but it comes back half as often`,s:'hits like a hammer',p:'M12 12H46V30H12ZM26 30V58M34 30V58M46 16H56V26H46M26 58H34'},
  split:{k:'fx',mana:.35,n:'Split',d:l=>`Two extra copies fly out to the sides, each for ${gpc(.4,l)} damage`,s:'splits in three',p:'M32 56V34M32 34V10M25 17 32 10 39 17M32 36 12 18M12 28V18H22M32 36 52 18M52 28V18H42'},
  bounce:{k:'fx',mana:.35,n:'Chain',d:l=>`The hit jumps on to 3 more enemies, for ${gpc(.6,l)} damage each`,s:'jumps from enemy to enemy',p:'M8 14 22 48 34 24 46 48 56 20M46 22 56 20 58 30'},
  giant:{k:'fx',mana:.35,n:'Giant',d:l=>`${gpc(.5,l)} more damage and 35% more area, but it comes back a third slower`,s:'is giant',p:'M20 10H10V20M10 10 26 26M44 10H54V20M54 10 38 26M20 54H10V44M10 54 26 38M44 54H54V44M54 54 38 38'},
  pull:{k:'fx',n:'Pull',d:l=>`Drags enemies together where it hits, and deals ${gpc(.2,l)} damage`,s:'pulls enemies together',p:'M8 8 24 24M24 14V24H14M56 8 40 24M40 14V24H50M8 56 24 40M24 50V40H14M56 56 40 40M40 50V40H50'},
  blast:{k:'fx',n:'Aftershock',d:l=>`The spot it hits explodes a moment later for ${gpc(.45,l)} damage`,s:'explodes a moment later',p:'M32 22A10 10 0 1 1 31.900 22M32 4V14M32 50V60M4 32H14M50 32H60M12 12 19 19M45 45 52 52M52 12 45 19M19 45 12 52'},
  deton:{k:'fx',n:'Detonate',d:l=>`Poison, burning and bleeding on what it hits explode at once: all the damage that was still to come, plus ${gpc(.5,l)}, and half of it to everything around`,s:'sets off poison and burning',p:'M32 24A12 12 0 1 1 31.900 24M41 27 50 18M50 6V12M56 18H62M55 9 59 13M10 10 16 18M8 30 16 32M20 52 14 58M46 52 52 58'},
  leech:{k:'fx',n:'Leech',d:l=>`Every hit gives back ${(.4*glx(l)).toFixed(1)}% Life and ${(.8*glx(l)).toFixed(1)}% Mana, for up to 10 hits each time you use it`,s:'heals you',p:'M32 54C14 42 8 32 8 23A12 12 0 0 1 32 18 12 12 0 0 1 56 23C56 32 50 42 32 54M32 26V42M24 34H40'},
  weak:{k:'fx',n:'Weaken',d:l=>`Enemies near the hit take 30% more damage from everything for ${(3*glx(l)).toFixed(1)} seconds`,s:'weakens what it hits',p:'M32 8 52 16V32C52 44 42 52 32 56 22 52 12 44 12 32V16ZM32 8 26 24 38 32 28 42 32 56'},
};
const gup=l=>l>1?`, ${6*(l-1)}% stronger`:'';
const GLMAX=5,GLSLOT=[1,10,25],glx=l=>1+.12*(l-1),gpc=(f,l)=>Math.round(f*glx(l)*100)+'%';
// a Detonate shard does nothing where nothing burns, so it tells you which skills go with it
const GLMANA={el:.1,shape:.35,fx:.2};
// these move you, change you or stay around you, so a copy of the skill itself makes no sense: their glyphs send out a blow of the same strength instead
const GLSELF=['pblades','leap','fjump','srush','flash','frenzy','eleap','rush','cyclone','totem','colossus','guardian','field','inferno','barrier','wrath','bburst','swall','warcry','guard','vburst','grip','wwind','smoke','swarm','serve','prey','mark','halo','dawn','assn','splitter','host','tempest','blizzard','gas','hground','raise','golem','smages','wither'];
const GLNONE=['setoff','bless','rampage','pact'],GLHERE=['nova','knives','quake','hnova','fslam','cata','myriad','blizzard'].filter(k=>k!=='blizzard');
const glFits=id=>!!SKILLS[id]&&!SKILLS[id].aura&&!GLNONE.includes(id);
const glSlots=()=>GLSLOT.filter(l=>prog.level>=l).length,triOn=()=>!!(prog.gly&&prog.gly.prism&&gemOn('prism')),glLv=g=>g==='prism'?(triOn()?Math.max(1,Math.min(...TRI.map(glLv))):0):(prog.gly&&prog.gly[g])?glLevel(prog.gly[g]):0;
// how many you found decides the level: the 2nd copy makes it level 2, then 2, 3 and 4 more
const GLNEED=[0,1,2,4,7,11],glLevel=n=>{let l=0;for(let i=1;i<=GLMAX;i++)if(n>=GLNEED[i])l=i;return l;};
const glRaw=id=>{const l=prog.gl&&prog.gl[id];return l&&glFits(id)?l.includes('prism')&&!triOn()?l.filter(g=>g!=='prism'):l:null;},glOf=id=>{const l=glRaw(id);return toothOn(id)?[...(l||[]),'split']:l;},glKind=(id,k)=>{const l=glOf(id);return l&&l.find(g=>GLYPHS[g].k===k)||null;};
const glX=(id,k)=>{const g=glKind(id,k);return g?glx(glLv(g)||1):1;};
// Split, Chain and Giant change how the skill spreads. The other effects do something where it hits. With the Butcher's Tooth a skill has one of each
const SPREAD=['split','bounce','giant'],glSpread=id=>{const l=glOf(id);return l&&l.find(g=>SPREAD.includes(g))||null;},glEff=id=>{const l=glOf(id);return l&&l.find(g=>GLYPHS[g].k==='fx'&&!SPREAD.includes(g))||null;},gX=g=>g?glx(glLv(g)||1):1;
// ---- Echo and the three triggers cast a skill for you. Each of them works on one skill at a time. ev: what sets it off, the strength is the damage they leave
const TRIGS={tcrit:.6,tkill:.6,thurt:.9},glSelf=id=>{const g=glKind(id,'shape');return g==='techo'||TRIGS[g]?g:null;};
// these carry you somewhere, so nothing casts them for you: a blow of the same strength lands on the enemy instead
const GLMOVES=['leap','fjump','srush','flash','frenzy','eleap','rush','bash','grip','rampage','smoke'];
// why a shard does nothing for a skill, or '' when it fits
const glNo=(id,g)=>{const S=SKILLS[id];if(!S)return'';if(g==='techo'&&S.cd<1)return'Only for skills that take 1 second or more to come back';if((g==='twice'||g==='heavy')&&(!(S.dmg>0)||['raise','golem','smages'].includes(id)))return'Only for skills that deal damage themselves';if((g==='twice'||g==='heavy')&&['cyclone','inferno','field'].includes(id))return'Not for a skill that stays around you';return'';};
const glMana=id=>{const l=glRaw(id);return l&&l.length?1+l.reduce((s,g)=>s+(GLYPHS[g].mana||GLMANA[GLYPHS[g].k]),0):1;},glCd=id=>{const s=glKind(id,'shape');return(glSpread(id)==='giant'?1.35:1)*(s==='heavy'?2:s==='totem'?Math.max(1,.9/SKILLS[id].cd):1);},isTot=id=>glKind(id,'shape')==='totem',totOn=()=>Object.values(prog.skills).some(id=>id&&isTot(id));
// what is left for the main hit once a Split Shard spreads it out
const GLMAIN={split:.75},glMain=(id,sh)=>toothOn(id)?1:GLMAIN[sh]||1;
function glSay(id){const l=glOf(id);if(!l||!l.length)return'';const s=['el','shape','fx'].map(k=>glKind(id,k)).filter(Boolean).map(g=>GLYPHS[g].s);return s.length<2?s[0]:s.slice(0,-1).join(', ')+' and '+s[s.length-1];}
// the element a skill really has: that of its shard, or its own
// a skill with all three elements wears another one with every cast, and every hit is all three
const TRI=['fire','frost','bolt'],isTri=id=>!!id&&glKind(id,'el')==='prism',isSteel=id=>!!id&&glKind(id,'el')==='steel',glCol=g=>GLYPHS[g].el==='tri'?'#f3e6c4':GLYPHS[g].el?EL[GLYPHS[g].el].c:GLK[GLYPHS[g].k].c;
// the beam is made of the element you are strongest in, so it fits every wizard
const beamEl=()=>{const M=ST&&ST.mult;if(!M)return null;const b=TRI.reduce((a,e)=>(M[e]||0)>(M[a]||0)*1.001?e:a,'bolt');return b==='bolt'?null:b;};
const shardEl=id=>{const g=glKind(id,'el');return !g?gemEl(id)||(id==='focus'?beamEl():null):g==='prism'?GC&&GC.id===id&&GC.el||TRI[(P&&P.triN||0)%3]:GLYPHS[g].el;},pEl=el=>GC&&GC.el&&EL[el]?GC.el:el,skEl=id=>shardEl(id)||SKILLS[id].el;
const elX=id=>{const g=glKind(id,'el');return g?1+.06*((glLv(g)||1)-1):1;};
// a skill that already is of an element takes no shard of it, unless a gem in the tree turned it into something else
const bornEl=id=>VSK.includes(id)?VEL():SKILLS[id].el; // a trap you made Physical yourself can still take a Physical Shard
const sameEl=(id,g)=>!!GLYPHS[g]&&!!GLYPHS[g].el&&GLYPHS[g].el===bornEl(id)&&(gemEl(id)||bornEl(id))===bornEl(id);
// + to the skills of an element counts for the element a skill was turned into, or for its own: the better of the two
const rkEl=(id,s)=>{const r=e=>s[RKS[e]]||0,b=r(SKILLS[id].el);return isTri(id)?Math.max(b,...TRI.map(r)):Math.max(b,r(skEl(id)));};
const penUse=k=>PEN[k].e.some(elOn);
const elOn=e=>Object.values(prog.skills).some(id=>id&&SKILLS[id]&&!SKILLS[id].aura&&(skEl(id)===e||isTri(id)&&TRI.includes(e))); // is there a skill on your bar with this element?
// for the parts of a skill that come later or by themselves: they keep its element, and leave its other shards alone
// trig: this cast was set off by a critical hit. It never sets off another one, or a slow skill would go on forever
const passC=id=>{const e=id&&shardEl(id),t=GC&&GC.trig;return e?{id,el:e,n:9,b:9,...(t?{trig:1}:{})}:t?TRIGC:null;},TRIGC={n:9,b:9,trig:1},redo=(id,k)=>withGC(passC(id),()=>DO[id](k));
// puts a shard in a skill, or takes it out. A skill holds one of each kind
function putGlyph(id,g){if(!glFits(id))return'';prog.gl=prog.gl||{};const cur=prog.gl[id]||[],k=GLYPHS[g].k;
  if(sameEl(id,g)&&!cur.includes(g)){const l=cur.filter(x=>GLYPHS[x].k!=='el');if(l.length===cur.length)return'same';prog.gl[id]=l;return'in';} // back to what the skill was born with
  if(!glLv(g))return'';
  if(cur.includes(g)){prog.gl[id]=cur.filter(x=>x!==g);return'out';}
  if(glNo(id,g))return'no';const same=cur.filter(x=>GLYPHS[x].k!==k);if(same.length>=glSlots())return'full';
  if(g==='prism'||GLYPHS[g].one)for(const q in prog.gl)if(q!==id)prog.gl[q]=prog.gl[q].filter(x=>x!==g);
  prog.gl[id]=[...same,g];return'in';}
// older saves had triggers here. Those moved to the talent tree, and two effects became elements
const GLOLD={burn:'fire',chill:'frost',kill:'bolt',crit:'bolt',dodge:'bolt',hurt:'poison',pulse:'poison',fourth:'poison',
  wheel:'twice',march:'heavy',seek:'bounce'}; // Circle, March and Hunter did nearly the same as Split
function loadGlyphs(p){prog.gly={};prog.gl={};for(const g0 in p.gly||{}){const g=GLOLD[g0]||g0;if(GLYPHS[g])prog.gly[g]=clamp((prog.gly[g]||0)+(p.gly[g0]|0),0,GLNEED[GLMAX]);}
  for(const id in p.gl||{})if(SKILLS[id]&&Array.isArray(p.gl[id])){const K=new Set(),was=p.gl[id].map(g=>GLOLD[g]||g).sort((a,b)=>SPREAD.includes(b)-SPREAD.includes(a));prog.gl[id]=was.filter(g=>GLYPHS[g]&&prog.gly[g]&&!glNo(id,g)&&!K.has(GLYPHS[g].k)&&K.add(GLYPHS[g].k)).slice(0,3);}
  loadTrigs(p);
  if(!(p.tv>=2)&&prog.level>=3){ // what the element at the start of the old tree did, a shard does now
    const h=[p.path,...(Array.isArray(p.tree)?p.tree:[]).filter(t=>/\.k$/.test(t)).map(t=>t.slice(0,-2))].filter(e=>GLYPHS[e]&&GLYPHS[e].k==='el');for(const e of h)prog.gly[e]=Math.max(1,prog.gly[e]||0);
    const e=h[0]||(Object.keys(prog.gly).some(g=>GLYPHS[g].k==='el')?null:pick(['fire','frost','bolt','poison']));if(e)prog.gly[e]=Math.max(1,prog.gly[e]||0);
    if(h[0])for(const id of Object.values(prog.skills))if(id&&glFits(id))prog.gl[id]=[h[0],...(prog.gl[id]||[]).filter(g=>GLYPHS[g].k!=='el')].slice(0,Math.max(1,glSlots()));
    for(const g of ['split','pull'])if(prog.level>=5&&!p.gly)prog.gly[g]=Math.max(1,prog.gly[g]||0);G.glNote=true;}}
// what a skill is called once a shard gives it another element: Arrow becomes Venom Arrow, Frost Nova becomes Fire Nova
const ELPRE={fire:'Fire',frost:'Ice',bolt:'Lightning',poison:'Venom',steel:'Steel'};
const ELNOUN={pblades:'Blades',bshard:'Shards',raise:'Skeletons',cexp:'Corpses',golem:'Golem',smages:'Mages',wither:'Field',bspear:'Spear',spark:'Spark',sspark:'Spark',arc:'Chain',strike:'Strike',tempest:'Storm',fbolt:'Bolt',nova:'Nova',orb:'Orb',blizzard:'Hail',ball:'Ball',totem:'Totem',field:'Field',colossus:'Great Totem',flame:'Breath',wave:'Wave',combust:'Burst',cinder:'Ball',rain:'Rain',slash:'Slash',cyclone:'Pyre',fjump:'Jump',cleave:'Slash',harrow:'Spikes',well:'Vortex',guard:'Shield',grip:'Grip',vblades:'Blades',lance:'Beam',fangs:'Fangs',gas:'Cloud',vburst:'Burst',sslash:'Slash',clones:'Clones',myriad:'Clone Army',flash:'Flash',srush:'Rush',earrow:'Blast Arrow',viper:'Heavy Arrow',pods:'Spores',hnova:'Nova',hground:'Ground',ray:'Ray',barrier:'Barrier',sbolt:'Bolt',guardian:'Spirit',host:'Host',hammer:'Hammer',hex:'Curse',trap:'Trap',serve:'Servants',bburst:'Blood Burst',spear:'Spear',magma:'Boulder'};
const skName=id=>{const e=shardEl(id);if(isTri(id))return `Elemental ${ELNOUN[id]||SKILLS[id].n}${isTot(id)?' Totem':''}`;return e&&e!==SKILLS[id].el?`${ELPRE[e]} ${ELNOUN[id]||SKILLS[id].n}${isTot(id)?' Totem':''}`:SKILLS[id].n+(isTot(id)?' Totem':'');};
// what used to cast skills in the talent tree are shards now. Who had those talents gets the shards, and every hero past level 10 gets an Echo to try
const TALTRIG={'blood.t':'tkill','crit.t':'tcrit','crit.K':'tcrit','guard.t':'thurt','aura.t':'techo'};
function loadTrigs(p){prog.trg=1;if(p.trg)return;const had=Object.keys(p.gly||{}).some(g=>['wheel','march','seek'].includes(g)),T=Array.isArray(p.tree)?p.tree:[],give=new Set(T.map(t=>TALTRIG[t]).filter(Boolean));if(prog.level>=10)give.add('techo');
  for(const g of give)prog.gly[g]=Math.max(1,prog.gly[g]||0);if(give.size||had)G.trgNote=true;}
