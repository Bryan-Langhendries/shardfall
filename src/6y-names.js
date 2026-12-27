// ============================================================ a hero can have a name. On the website some names bring a hero along: what they own lies in assets/hero-<name>.json. The name tester brings one level 50 hero of every class
const NAMED={lati:'assets/hero-lati.json',tester:'assets/heroes-tester.json'};let typedName='';
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} '\-]/gu,'').trim().slice(0,16);
const nameField=()=>`<label class="hname">Name<input id="hname" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done" spellcheck="false" placeholder="Hero name" value="${esc(typedName)}"></label>`;
addEventListener('input',e=>{if(e.target.id==='hname'){typedName=e.target.value;startText();}});
addEventListener('keydown',e=>{if(e.target.id==='hname'&&e.key==='Enter')e.target.blur();});
// the start button says so when the typed name brings a hero along
const isTester=()=>cleanName(typedName).toLowerCase()==='tester';
const startLabel=()=>isTester()&&!window.claude&&!read(pickNew)?'Add a level 50 hero of every class':NAMED[cleanName(typedName).toLowerCase()]&&!window.claude&&!read(pickNew)?`Play ${esc(cleanName(typedName))}'s hero`:`Start as ${CLASSES[newLook].n}`;
function startText(){const b=$('#heroes .btn.pri[data-hero]');if(b&&pickNew>=0)b.innerHTML=startLabel();}
// the hero that belongs to a name, as a new hero in slot i. True when it is there
async function giftHero(i){const f=NAMED[cleanName(typedName).toLowerCase()];if(!f||window.claude||read(i))return false;
  try{const r=await fetch(f);if(!r.ok)throw 0;const d=parse(await r.text());if(!d||!d.prog)throw 0;d.id=newId();d.at=Date.now();d.prog.name=cleanName(typedName);return LS.set(KEYS[i],JSON.stringify(d));}catch(e){toast('That hero could not be fetched. Check your connection and try again',5000);return null;}}
// the heroes for testers go into every free place, the class you picked first. A class whose test hero is still there is left alone
const testName=d=>'Test '+CLASSES[d.prog.look].n;let testBusy=false;
async function testHeroes(){if(testBusy)return;testBusy=true;
  try{const r=await fetch(NAMED.tester);if(!r.ok)throw 0;const all=(await r.json()).map(d=>parse(JSON.stringify(d)));if(!all.length||all.some(d=>!d||!d.prog))throw 0;
    const have=KEYS.map((_,i)=>read(i)).filter(Boolean).map(d=>d.prog.name),todo=all.filter(d=>!have.includes(testName(d))).sort((a,b)=>(b.prog.look===newLook)-(a.prog.look===newLook));let n=0;
    for(const d of todo){const f=freeSlot();if(f<0)break;d.id=newId();d.at=Date.now();d.prog.name=testName(d);if(!LS.set(KEYS[f],JSON.stringify(d)))break;n++;}
    typedName='';pickNew=-1;pickAuto=false;showTitle();const left=todo.length-n;
    toast(!todo.length?'You already have a test hero of every class':`${n} test hero${n===1?'':'es'} added${left?`. ${left} more did not fit. Erase a hero to make room and type tester again`:''}`,3900);
  }catch(e){toast('The test heroes could not be fetched. Check your connection and try again',3900);}testBusy=false;}
async function startHero(i){if(pickNew===i&&!read(i)){if(isTester()&&!window.claude){await testHeroes();return;}const g=await giftHero(i);if(g===null)return;if(g){pickNew=-1;pickAuto=false;}}playHero(i);}
