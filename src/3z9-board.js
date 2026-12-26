// ============================================================ the Waygate board: what your maps are about. Pick a theme and it is on every map; play it and it grows
// 1: it pays more, 2: one rule of your choice, 3: it pays even more. All of it counts on maps only, never in the acts
const BDNEED=[5,20,50],BDPAY=[1,1.25,1.25,1.5],BDSLOT2=66;
const BOARD={
  shrine:{w:'Shrines give you a strong power for a short time',i:'M9 22 7 7 12 2 17 7 15 22ZM5 22H19',s:'last',u:'used',c:['Shrines last twice as long','4 in 10 shrines also drop a rare item']},
  fissure:{w:'Fill the bar with kills to go deeper',i:'M13 1 16 9 12 12 17 15 9 23 7 15 11 12 7 9Z',u:'closed',c:['Fissures open at depth 3','Time in a Fissure runs a quarter slower']},
  cache:{w:'Survive the waves to break the seal',i:'M3 10V7C3 5 5 4 7 4H17C19 4 21 5 21 7V10ZM3 12H10V15H14V12H21V20H3Z',u:'opened',c:['A fourth wave, and twice the drops','Each chest also holds a crafting shard']},
  nest:{w:'Break the eggs before they hatch',i:'M8 5C11 5 13 10 13 14A5 6 0 0 1 3 14C3 10 5 5 8 5ZM17 9C19 9 21 13 21 16A4 5 0 0 1 14.500 19.500C15 17 15 14 14.500 12C15 10 16 9 17 9Z',u:'cleared',c:['Eggs hatch much slower','All five eggs broken: a Void Prism']},
  runner:{w:'Catch it before it gets away',i:'M8 3H16L14 7C19 10 21 14 20 18 19 21 16 22 12 22S5 21 4 18C3 14 5 10 10 7Z',u:'caught',c:['Two of them on every map','1 in 10 sacks holds a legendary']},
  lights:{w:'Catch five in a row before they fade',i:'M12 1 14.500 9.500 23 12 14.500 14.500 12 23 9.500 14.500 1 12 9.500 9.500Z',u:'followed',c:['Seven lights, and twice the drops','Each light makes you fast, and the next one waits longer']},
  duel:{w:'One strong enemy, alone in a ring',i:'M4 22V9A8 8 0 0 1 20 9V22ZM11 7V10H8V12H11V18H13V12H16V10H13V7Z',u:'beaten',c:['Twice the Life, and twice the drops','The champion also drops a crafting shard']},
  pact:{w:'Two bargains, each with a price',i:'M12 1C16 6 19 9 19 14A7 8 0 0 1 5 14C5 10 9 9 12 1Z',u:'signed',c:['You may take both bargains','A Void Prism with every bargain']},
  circle:{w:'Only what dies inside the ring counts',i:'M12 2A10 10 0 1 0 12 22 10 10 0 1 0 12 2ZM12 6A6 6 0 1 1 12 18 6 6 0 1 1 12 6ZM12 10A2 2 0 1 0 12 14 2 2 0 1 0 12 10Z',u:'fed',c:['Needs 45 kills, and pays twice as much','You deal 40% more damage inside the ring']}};
const bdOf=()=>{const B=prog.board=prog.board&&typeof prog.board==='object'?prog.board:{};B.on=(Array.isArray(B.on)?B.on:[]).filter(k=>ENC[k]);B.n=B.n||{};B.c=B.c||{};if(!ENC[B.no])B.no=null;return B;};
const bdSlots=()=>G.riftMax?mapNo(topL())>=BDSLOT2?2:1:0,bdRank=k=>BDNEED.filter(n=>(bdOf().n[k]||0)>=n).length;
const bdHere=()=>!!(G.mode==='level'&&G.info&&G.info.card),bdRule=k=>bdHere()&&bdRank(k)>1?bdOf().c[k]||0:0,bdPay=k=>bdHere()&&BOARD[k]?BDPAY[bdRank(k)]*(bdRule(k)===1&&['cache','lights','duel','circle'].includes(k)?2:1):1;
// the board bends what a map card offers: your picks first, the one you crossed out never
function bdMix(ev){const B=bdOf(),l=[...new Set([...B.on.slice(0,bdSlots()),...ev,...ENCK])].filter(k=>k!==B.no||!G.riftMax);return l.slice(0,3);}
const bdMore=k=>bdHere()?(bdOf().on.slice(0,bdSlots()).includes(k)?1:0)+(k==='runner'&&bdRule(k)===1?1:0):0;
const lightsN=()=>bdRule('lights')===1?7:5,circN=()=>bdRule('circle')===1?45:CIRC,wavesN=()=>bdRule('cache')===1?4:3;
const boardMore=m=>bdRule('circle')===2&&events.some(e=>e.type==='circle'&&e.state==='open'&&Math.hypot(m.x-e.x,m.y-e.y)<e.r+m.r)?1.4:1;
const bdWon={lights:e=>e.n>0,circle:e=>e.got>3,nest:e=>e.good>0,runner:e=>!e.fled};
function stepBoard(){if(!bdHere())return;for(const e of events)if(!e.bd&&BOARD[e.type]&&(e.state==='done'||e.took)){e.bd=true;if(bdWon[e.type]&&!bdWon[e.type](e))continue;bdExtra(e);const B=bdOf(),k=e.type,a=bdRank(k);B.n[k]=(B.n[k]||0)+1;const b=bdRank(k);
  if(b>a){SND.shrine();toast(`<b style="color:${ENC[k].c}">${ENC[k].n}, rank ${b}.</b> ${b===2?'Choose a new rule for them on the board at the Waygate':`They pay ${b===1?25:50}% more from now on`}`,6500);}}}
function bdExtra(e){const r=bdRule(e.type);if(r!==2)return;const g=t=>after(.35,()=>drop(e.x,e.y,t));
  if(e.type==='shrine'){if(Math.random()<.4)g('rare');}else if(e.type==='cache'||e.type==='duel')g('shard');else if(e.type==='nest'){if(e.good>=5)g('prism');}else if(e.type==='runner'){if(Math.random()<.1)g('relic');}else if(e.type==='pact')g('prism');}
function bdPick(k){const B=bdOf(),n=bdSlots();if(B.on.includes(k))B.on=B.on.filter(o=>o!==k);else{B.on=[...B.on,k].slice(-n);if(B.no===k)B.no=null;}}
function bdNever(k){const B=bdOf();B.no=B.no===k?null:k;B.on=B.on.filter(o=>o!==B.no);}
