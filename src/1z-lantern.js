// ============================================================ the Lantern Expedition: who goes, where to, and what waits in the dark. The rules are in 3z95-lantern.js, the window in 6e2-lantern-ui.js
const CREW={ // the four who dare. b: what each is good at
  tobin:{n:'Tobin',m:'v_a',c:'#d08a50',b:'Finds 10% more'},
  marga:{n:'Marga',m:'v_b',c:'#5fb0b8',b:'Careful, 8% safer'},
  wenna:{n:'Wenna',m:'v_d',c:'#e0705a',b:'A quarter faster'},
  osk:  {n:'Osk',  m:'v_c',c:'#9ab05a',b:'14% safer in the deep'}};
const CREWRANK=['New','Walker','Pathfinder','Guide','Veteran','Old hand'],RANKAT=[0,3,10,30,70,150],FARXP=[1,3,8];
const ROADS={mine:{n:'The Sunken Mine',d:'Crafting currencies'},field:{n:'The Old Battlefield',d:'Weapons and armour'},shrine:{n:'The Broken Shrine',get d(){return keyDeep()?'Pieces of boss keys':'Fated Orbs and legendaries';}}};
// how far. safe: with an empty basket and somebody new. drop: how much of that a full basket costs. cap: what the basket holds in Glimmer at the first levels. base: what they find with little cargo, mul: what the cargo turns into, with a little on the cart and with a full one. min: how many minutes it takes
const FARS=[{n:'Near',safe:95,drop:12,cap:40,base:12,mul:[1.15,1.25],min:10,hp:1.4,hard:.6,g:35,p:1},{n:'Far',safe:88,drop:18,cap:130,base:60,mul:[1.35,1.55],min:60,hp:1.9,hard:.8,g:80,p:3},{n:'Deep',safe:80,drop:22,cap:300,base:250,mul:[1.7,2.1],min:360,hp:2.5,hard:1.1,g:140,p:6}],LAMPFROM=11;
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
