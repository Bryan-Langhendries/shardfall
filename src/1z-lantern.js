// ============================================================ the Mist Ship: ore from the maps, a ship to load it on, and what waits in the mist. The rules are in 3z95-lantern.js, the veins in 3z96-ore.js, the window in 6e2-lantern-ui.js
// four kinds of ore. w: how much of the hold one piece takes, and how much it counts. lv: from which map on you find it. per: pieces in one vein. b: what it turns into
const ORE={
  iron:  {n:'Grave Iron', c:'#c3ccd4',w:1, lv:4, per:5,odds:45,b:'Rare gear'},
  silver:{n:'Moonsilver', c:'#74d4ff',w:2, lv:11,per:3,odds:33,b:'Currencies'},
  glass: {n:'Emberglass', c:'#ff8436',w:4, lv:35,per:2,odds:22,b:'Legendaries and top orbs'},
  star:  {n:'Starmetal',  c:'#d592ff',w:25,lv:70,per:1,odds:0, b:'Opens the biggest wonders'}};
const OREK=Object.keys(ORE);
// what the ore buys. Five steps each, and every step says what it does. cost: the same for all four, by step
const DIGUP={
  pick:{n:'Pickaxe',   d:['60% more ore from every vein','2.5 times the ore of a plain pickaxe, in fewer swings','4 times the ore','6.5 times the ore, and more Starmetal','10 times the ore, in one swing']},
  nose:{n:'Ore map',   d:['Veins show on your map from the start, and there is one more on every map','6 veins on every map','7 veins on every map','8 veins, and Starmetal more often','9 veins, and Starmetal twice as often']},
  crew:{n:'Miners',    d:['Start a vein, walk on, and your miners finish it','Miners start by themselves on every vein you walk past','They see further and work faster','When a map is cleared they fetch every vein you missed','They keep digging while you are away']},
  hold:{n:'The ship',  d:['Holds 250','Holds 650','Holds 1,500','Holds 3,800','Holds 8,000']}};
const DIGCOST=[{iron:35},{iron:90,silver:35},{iron:240,silver:110},{iron:600,silver:300,glass:130},{iron:1500,silver:750,glass:380,star:3}];
const PICKX=[1,1.6,2.5,4,6.5,10],SWINGS=[5,4,3,3,2,1],VEINS=[4,5,6,7,8,9],STARODDS=[.09,.1,.12,.14,.18,.24];
// the hold, how many maps of loot a full one is worth on quiet water, and how much of the best chance a ship this size can reach
const SHIPCAP=[80,250,650,1500,3800,8000],HOLDV=[1.2,1.7,2.2,2.7,3.2,3.7],HOLDW=[.2,.3,.45,.65,.85,1];
// three ways through the mist. min: how long. lose: percent lost with an empty hold, and what a full one adds. v: times the loot. w: chance of a wonder with the largest ship, full. star: how much Starmetal counts. hp, hard: how strong Morrow is there
const FARS=[{n:'Quiet water',min:30,lose:[4,6],v:1,w:.04,star:.5,hp:1.4,hard:.6},{n:'Open mist',min:120,lose:[12,13],v:1.7,w:.1,star:.75,hp:1.9,hard:.8},{n:'The Black Deep',min:480,lose:[25,20],v:2.7,w:.22,star:1,hp:2.5,hard:1.1}],LAMPFROM=11; // she sails once the first act is done
// who sails her. Only a face and a name
const CREW={tobin:{n:'Tobin',m:'v_a',c:'#d08a50'},marga:{n:'Marga',m:'v_b',c:'#5fb0b8'},wenna:{n:'Wenna',m:'v_d',c:'#e0705a'},osk:{n:'Osk',m:'v_c',c:'#9ab05a'}};
// ---- the one who takes them. He stands among the great bosses in the code, but out of every list of them: no key, no seal, no talent point
Object.defineProperty(APEX,'snuffer',{enumerable:false,value:{n:'The Snuffer',at:'Where No Light Reaches',c:'#ffb24a',el:'void',weak:'fire',r:0,model:'snuffer',name:'Morrow, the Snuffer',glow:0xffb24a,aux:'lines',hard:1.4,
  kit:[['cross',4],['fork',4],['spiral',3],['pounce',2]],marks:[.75,.5,.25],turn:['lit','flame','lit'],sig:'flame'}});
BOSSES.snuffer={model:'snuffer',name:APEX.snuffer.name,glow:0xffb24a,scale:1.5,hp:2.2,kit:APEX.snuffer.kit,res:{void:.55,fire:1.35},apex:'snuffer'};HITEL[0xffb24a]='dark';
const LAMPREL=[
  {name:'Hands of the Snuffer',slot:'gloves',base:'Linen Wraps',aff:[['cast',14],['dmg',40],['life',45]],special:'lnsnuff',desc:'Every 2 seconds your next hit lands 5 times as hard'},
  {name:"Wick's End",slot:'ring',base:'Hollow Loop',aff:[['dmg',40],['crit',5],['cmul',30]],special:'lnwick',desc:'Each hit on a leader or boss makes you deal 2% more damage, up to 40%. It goes out after 3 seconds without one'},
  {name:'The Caged Flame',slot:'amulet',base:'Jade Torc',aff:[['dmg',50],['life',50],['ares',10]],special:'lnlight',desc:'Enemies near you take 25% more damage, and while they are there you take 15% less'}];
for(const r of LAMPREL){r.apex='snuffer';r.late=1;r.aff=r.aff.map(([id,v])=>[id,AFFBY[id].cap?v:Math.round(v*1.5)]);for(const [id,v] of RELMORE[r.slot]){const h=r.aff.find(a=>a[0]===id);if(h)h[1]=Math.max(h[1],Math.round(v*1.25));else r.aff.push([id,v]);}}
APREL.push(...LAMPREL);RELICS.push(...LAMPREL);
BX.snuffer=['bxsee','bxbrave'];Object.assign(BXR,{bxsee:[10,18],bxbrave:[6,10]});
for(const [id,f] of [['bxsee',v=>`${v}% more damage to enemies near you`],['bxbrave',v=>`You take ${v}% less damage`]]){const a={id,f,min:1,max:1,w:0,cap:1,bx:1};AFF.push(a);AFFBY[id]=a;}
