// ============================================================ a hero can have a name. On the website some names bring a hero along: what they own lies in assets/hero-<name>.json. The name tester makes the hero you picked a level 50 one, for trying out a build, and tester2 a level 100 one
const NAMED={lati:'assets/hero-lati.json'};let typedName='';
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '\-]/gu,'').trim().slice(0,16);
const nameField=()=>`<label class="hname">Name<input id="hname" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done" spellcheck="false" placeholder="Hero name" value="${esc(typedName)}"></label>`;
addEventListener('input',e=>{if(e.target.id==='hname'){typedName=e.target.value;startText();}});
addEventListener('keydown',e=>{if(e.target.id==='hname'&&e.key==='Enter')e.target.blur();});
// the start button says so when the typed name brings a hero along
const isTester=()=>({tester:50,tester2:100}[cleanName(typedName).toLowerCase()]||0);
const startLabel=()=>isTester()&&!read(pickNew)?`Start as a level ${isTester()} ${CLASSES[newLook].n}`:NAMED[cleanName(typedName).toLowerCase()]&&!window.claude&&!read(pickNew)?`Play ${esc(cleanName(typedName))}'s hero`:`Start as ${CLASSES[newLook].n}`;
function startText(){const b=$('#heroes .btn.pri[data-hero]');if(b&&pickNew>=0)b.innerHTML=startLabel();}
// the hero that belongs to a name, as a new hero in slot i. True when it is there
async function giftHero(i){const f=NAMED[cleanName(typedName).toLowerCase()];if(!f||window.claude||read(i))return false;
  try{const r=await fetch(f);if(!r.ok)throw 0;const d=parse(await r.text());if(!d||!d.prog)throw 0;d.id=newId();d.gift='gift-'+cleanName(typedName).toLowerCase();d.at=Date.now();d.prog.name=cleanName(typedName);return LS.set(KEYS[i],JSON.stringify(d));}catch(e){toast('That hero could not be fetched. Check your connection and try again',5000);return null;}}
// a hero for testers: the class and path you picked at level 50 in act 5, in plain rare gear of the highest level that drops there. Nothing is spent, no talent and no skill rank, but there is plenty to craft with
// tester2 is level 100 with every map open and twice the currency
const TESTGLIM=40000;let TESTLV=50;
function testPiece(slot,kind,n=4){let b=null,v=-1;const worn=['helm','armor','gloves','boots'].includes(slot);for(let i=0,k=0;i<60&&k<n;i++){huntSlot=slot;kindForce=kind||null;const it=makeItem('rare',TESTLV);huntSlot=kindForce=null;if(!canWear(it)||worn&&i<40&&weightOf(it)!==LIKES[prog.look])continue;k++;delete it.rune;const s=spotsOf(it)[0];if(!s)continue;const x=rate(calcStats(tryOn(it,s))).all;if(!b||x>v){b=it;v=x;}}return b;}
function testKit(lv=50){TESTLV=lv;const X=lv>50?2:1;prog.name=(X>1?'Test 2 ':'Test ')+CLASSES[prog.look].n;prog.level=lv;G.maxLevel=Math.min(LAST,lv);if(X>1)G.riftMax=RIFTTOP;prog.exp.fast=1;prog.xp=0;const r=prog.skills.r,l0=prog.skills.l;buildBarFor(STY());if(prog.asc&&ASC[prog.asc].r)prog.skills.r=r;if(prog.asc&&ASC[prog.asc].l)prog.skills.l=l0;for(const s in prog.skills){const F=prog.skills[s]&&famOf(prog.skills[s]);if(F&&F.shard)prog.skills[s]=F.shard;}
  for(const s of WORN)inv.equip[s]=null;refresh();const k=typeOfB(BU());for(const s of ['weapon','off','helm','armor','gloves','boots','ring','ring2','amulet']){if(s==='off'&&twoH(inv.equip.weapon)&&!usesQuiver())continue;const it=s==='off'&&['dagger','dual'].includes(k)?testPiece('weapon',k):testPiece(s==='ring2'?'ring':s,s==='weapon'?k:null);if(it){inv.equip[s]=it;refresh();}}
  inv.bag=[];inv.glimmer=TESTGLIM*X;inv.prism=100*X;for(const q in inv.shards)inv.shards[q]=DEEPONLY.includes(q)||SHARDS[q]&&SHARDS[q].core?0:['crown','zenith','soul','ruin'].includes(q)?5*X:40*X;
  for(const g in GEMS)prog.gems[g]=rollGem(g);
  for(const g in GLYPHS)prog.gly[g]=Math.max(1,prog.gly[g]||0);
  for(const q of ['0','1','2','3','4','city','craft','orsa','orsa2','aura','vars','path','mway','res-fire','res-frost','res-bolt','res-dark',...Object.keys(SHARDS).map(q=>'sh_'+q)])prog.seen[q]=1;prog.seen.trophies=X>1?6:4;P&&(P.life=ST.maxLife);}
async function startHero(i){if(pickNew===i&&!read(i)){const g=await giftHero(i);if(g===null)return;if(g){pickNew=-1;pickAuto=false;}}playHero(i);}
