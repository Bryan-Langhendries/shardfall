// ============================================================ glyphs: loot that you put into your skills. One for the shape, one for when it goes off by itself, one for what it leaves behind
let GC=null; // the cast that whatever happens now belongs to
const GLK={shape:{n:'Shape',c:'#ffcf6e',d:'How the skill flies'},trig:{n:'Trigger',c:'#ff8a78',d:'When it goes off by itself'},fx:{n:'Effect',c:'#7fdcff',d:'What it leaves behind'}};
// d: what it does, by its level. s: how it reads in the sentence under a skill. p: the drawing
const GLYPHS={
  split:{k:'shape',n:'Split',d:l=>`Two extra copies fly out to the sides, each for ${gpc(.4,l)} damage`,s:'splits in three',p:'M32 56V34M32 34V10M25 17 32 10 39 17M32 36 12 18M12 28V18H22M32 36 52 18M52 28V18H42'},
  wheel:{k:'shape',n:'Circle',d:l=>`Five smaller copies go off all around you, each for ${gpc(.22,l)} damage`,s:'goes off all around you',p:'M32 10A22 22 0 1 1 12 23M12 11V23H24M32 25V39M25 32H39'},
  bounce:{k:'shape',n:'Bounce',d:l=>`What it hits sends a bolt on to 3 more enemies, for ${gpc(.6,l)} damage each`,s:'bounces between enemies',p:'M8 14 22 48 34 24 46 48 56 20M46 22 56 20 58 30'},
  march:{k:'shape',n:'March',d:l=>`Goes off three more times, each a step further away, for ${gpc(.28,l)} damage`,s:'marches forward',p:'M8 20 20 32 8 44M24 20 36 32 24 44M40 20 52 32 40 44'},
  seek:{k:'shape',n:'Hunter',d:l=>`Also goes off at two other enemies nearby, for ${gpc(.42,l)} damage each`,s:'hunts two more enemies',p:'M32 14A18 18 0 1 1 31.900 14M32 6V20M32 44V58M6 32H20M44 32H58M32 31V33'},
  giant:{k:'shape',n:'Giant',d:l=>`${gpc(.5,l)} more damage and 35% more area, but it comes back a third slower`,s:'is giant',p:'M20 10H10V20M10 10 26 26M44 10H54V20M54 10 38 26M20 54H10V44M10 54 26 38M44 54H54V44M54 54 38 38'},
  kill:{k:'trig',n:'Slayer',d:l=>`Cast again when you kill something, for ${gpc(.6,l)} damage`,s:'is cast again when you kill',p:'M32 8C46 8 52 18 52 28 52 36 47 39 45 42V50H19V42C17 39 12 36 12 28 12 18 18 8 32 8M23 28V31M41 28V31M27 50V56M37 50V56'},
  crit:{k:'trig',n:'Sharp Eye',d:l=>`Cast again when you land a critical hit, for ${gpc(.6,l)} damage`,s:'is cast again on a critical hit',p:'M32 6 38 26 58 32 38 38 32 58 26 38 6 32 26 26Z'},
  dodge:{k:'trig',n:'Sidestep',d:l=>`Cast at the nearest enemy when you dodge, for ${gpc(.8,l)} damage`,s:'goes off when you dodge',p:'M30 14 48 32 30 50M48 32H18M8 22H22M8 42H22'},
  hurt:{k:'trig',n:'Payback',d:l=>`Cast at the nearest enemy when you are hit, for ${gpc(.9,l)} damage`,s:'hits back when you are hurt',p:'M32 8 52 16V32C52 44 42 52 32 56 22 52 12 44 12 32V16ZM35 18 26 33H38L29 47'},
  pulse:{k:'trig',n:'Heartbeat',d:l=>`Cast by itself every 4 seconds while enemies are near, for ${gpc(.8,l)} damage`,s:'casts itself every 4 seconds',p:'M4 34H18L24 18 34 50 42 28 46 34H60'},
  fourth:{k:'trig',n:'Fourth Blow',d:l=>`Every 4th use hits for ${gpc(1.3,l)} more damage`,s:'hits far harder every 4th time',p:'M12 40V54M24 34V54M36 28V54M50 6V54M42 14 50 6 58 14'},
  burn:{k:'fx',n:'Embers',d:l=>`Leaves burning ground for 3 seconds, ${gpc(.35,l)} damage in all`,s:'leaves burning ground',p:'M32 6C36 18 50 24 50 40A18 18 0 0 1 14 40C14 30 20 26 22 16 27 20 29 24 29 28 33 22 34 14 32 6M32 56A8 8 0 0 1 24 48C24 42 30 40 32 34 35 41 40 43 40 48A8 8 0 0 1 32 56'},
  pull:{k:'fx',n:'Pull',d:l=>`Drags enemies together where it hits, and deals ${gpc(.2,l)} damage`,s:'pulls enemies together',p:'M8 8 24 24M24 14V24H14M56 8 40 24M40 14V24H50M8 56 24 40M24 50V40H14M56 56 40 40M40 50V40H50'},
  blast:{k:'fx',n:'Aftershock',d:l=>`The spot it hits explodes a moment later for ${gpc(.45,l)} damage`,s:'explodes a moment later',p:'M32 22A10 10 0 1 1 31.900 22M32 4V14M32 50V60M4 32H14M50 32H60M12 12 19 19M45 45 52 52M52 12 45 19M19 45 12 52'},
  chill:{k:'fx',n:'Frost',d:l=>`Chills everything near the hit and can freeze it, ${gpc(.15,l)} damage`,s:'freezes what stands close',p:'M32 6V58M9 19 55 45M55 19 9 45M25 11 32 18 39 11M25 53 32 46 39 53'},
  leech:{k:'fx',n:'Leech',d:l=>`Every use that hits gives back ${(2*glx(l)).toFixed(1)}% Life and ${Math.round(4*glx(l))} Mana`,s:'heals you',p:'M32 54C14 42 8 32 8 23A12 12 0 0 1 32 18 12 12 0 0 1 56 23C56 32 50 42 32 54M32 26V42M24 34H40'},
  weak:{k:'fx',n:'Weaken',d:l=>`Enemies near the hit take 30% more damage from everything for ${(3*glx(l)).toFixed(1)} seconds`,s:'weakens what it hits',p:'M32 8 52 16V32C52 44 42 52 32 56 22 52 12 44 12 32V16ZM32 8 26 24 38 32 28 42 32 56'},
};
const GLMAX=5,GLSLOT=[1,15,30],glx=l=>1+.12*(l-1),gpc=(f,l)=>Math.round(f*glx(l)*100)+'%';
const GLMANA={shape:.35,trig:.2,fx:.2};
// these move you, change you or stay around you, so a copy of the skill itself makes no sense: their glyphs send out a blow of the same strength instead
const GLSELF=['leap','fjump','srush','flash','frenzy','eleap','rush','cyclone','totem','colossus','guardian','field','inferno','barrier','wrath','bburst','swall','warcry','guard','vburst','grip','wwind','smoke','swarm','serve','prey','mark','halo','dawn','assn','splitter','host','tempest','blizzard','gas','hground'];
const GLNONE=['bless','rampage'],GLHERE=['nova','knives','quake','hnova','fslam','cata','myriad','blizzard'].filter(k=>k!=='blizzard');
const glFits=id=>!!SKILLS[id]&&!SKILLS[id].aura&&!GLNONE.includes(id);
const glSlots=()=>GLSLOT.filter(l=>prog.level>=l).length,glLv=g=>(prog.gly&&prog.gly[g])?glLevel(prog.gly[g]):0;
// how many you found decides the level: the 2nd copy makes it level 2, then 2, 3 and 4 more
const GLNEED=[0,1,2,4,7,11],glLevel=n=>{let l=0;for(let i=1;i<=GLMAX;i++)if(n>=GLNEED[i])l=i;return l;};
const glOf=id=>{const l=prog.gl&&prog.gl[id];return l&&glFits(id)?l:null;},glKind=(id,k)=>{const l=glOf(id);return l&&l.find(g=>GLYPHS[g].k===k)||null;};
const glX=(id,k)=>{const g=glKind(id,k);return g?glx(glLv(g)||1):1;};
const glMana=id=>{const l=glOf(id);return l&&l.length?1+l.reduce((s,g)=>s+GLMANA[GLYPHS[g].k],0):1;},glCd=id=>glKind(id,'shape')==='giant'?1.35:1;
// what is left for the main hit once a shape spreads it out
const GLMAIN={split:.75,wheel:.75,march:.75,seek:.75};
function glSay(id){const l=glOf(id);if(!l||!l.length)return'';const s=['shape','fx','trig'].map(k=>glKind(id,k)).filter(Boolean).map(g=>GLYPHS[g].s);return s.length<2?s[0]:s.slice(0,-1).join(', ')+' and '+s[s.length-1];}
// puts a glyph in a skill, or takes it out. A glyph sits in one skill at a time, and a skill holds one of each kind
function putGlyph(id,g){if(!glLv(g)||!glFits(id))return'';prog.gl=prog.gl||{};const cur=prog.gl[id]||[],k=GLYPHS[g].k;
  if(cur.includes(g)){prog.gl[id]=cur.filter(x=>x!==g);return'out';}
  const same=cur.filter(x=>GLYPHS[x].k!==k);if(same.length>=glSlots())return'full';
  for(const q in prog.gl)prog.gl[q]=prog.gl[q].filter(x=>x!==g);prog.gl[id]=[...same,g];return'in';}
function loadGlyphs(p){prog.gly={};prog.gl={};for(const g in p.gly||{})if(GLYPHS[g])prog.gly[g]=clamp(p.gly[g]|0,0,GLNEED[GLMAX]);
  for(const id in p.gl||{})if(SKILLS[id]&&Array.isArray(p.gl[id])){const K=new Set();prog.gl[id]=p.gl[id].filter(g=>GLYPHS[g]&&prog.gly[g]&&!K.has(GLYPHS[g].k)&&K.add(GLYPHS[g].k)).slice(0,3);}
  if(!p.gly&&prog.level>=5){prog.gly={split:1,kill:1,pull:1};G.glNote=true;}}
