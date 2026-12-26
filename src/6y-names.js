// ============================================================ a hero can have a name. On the website some names bring a hero along: what they own lies in assets/hero-<name>.json
const NAMED={lati:'assets/hero-lati.json'};let typedName='';
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '\-]/gu,'').trim().slice(0,16);
const nameField=()=>`<label class="hname">Name<input id="hname" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done" spellcheck="false" placeholder="Hero name" value="${esc(typedName)}"></label>`;
addEventListener('input',e=>{if(e.target.id==='hname'){typedName=e.target.value;startText();}});
addEventListener('keydown',e=>{if(e.target.id==='hname'&&e.key==='Enter')e.target.blur();});
// the start button says so when the typed name brings a hero along
const startLabel=()=>NAMED[cleanName(typedName).toLowerCase()]&&!window.claude&&!read(pickNew)?`Play ${esc(cleanName(typedName))}'s hero`:`Start as ${CLASSES[newLook].n}`;
function startText(){const b=$('#heroes .btn.pri[data-hero]');if(b&&pickNew>=0)b.innerHTML=startLabel();}
// the hero that belongs to a name, as a new hero in slot i. True when it is there
async function giftHero(i){const f=NAMED[cleanName(typedName).toLowerCase()];if(!f||window.claude||read(i))return false;
  try{const r=await fetch(f);if(!r.ok)throw 0;const d=parse(await r.text());if(!d||!d.prog)throw 0;d.id=newId();d.at=Date.now();d.prog.name=cleanName(typedName);return LS.set(KEYS[i],JSON.stringify(d));}catch(e){toast('That hero could not be fetched. Check your connection and try again',5000);return null;}}
async function startHero(i){if(pickNew===i&&!read(i)){const g=await giftHero(i);if(g===null)return;if(g){pickNew=-1;pickAuto=false;}}playHero(i);}
