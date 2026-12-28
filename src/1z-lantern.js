// ============================================================ the Lantern Expedition: who goes, where to, and what waits in the dark. The rules are in 3z95-lantern.js, the window in 6e2-lantern-ui.js
const CREW={ // the four who dare. b: what each is good at
  tobin:{n:'Tobin',m:'v_a',c:'#d08a50',b:'Finds 10% more'},
  marga:{n:'Marga',m:'v_b',c:'#5fb0b8',b:'Careful, 8% safer'},
  wenna:{n:'Wenna',m:'v_d',c:'#e0705a',b:'Deep trips take 1 map'},
  osk:  {n:'Osk',  m:'v_c',c:'#9ab05a',b:'14% safer in the deep'}};
const CREWRANK=['New','Walker','Pathfinder','Guide','Veteran','Old hand'],RANKAT=[0,1,3,6,10,15];
const ROADS={mine:{n:'The Sunken Mine',d:'Crafting shards'},field:{n:'The Old Battlefield',d:'Weapons and armor'},shrine:{n:'The Broken Shrine',get d(){return keyDeep()?'Pieces of boss keys':'Prisms and legendaries';}}};
// how far. safe: with an empty basket and somebody new. drop: how much of that a full basket costs. cap: what the basket holds in Glimmer at the first levels. base: what they find with little cargo, mul: what the cargo turns into, with a little on the cart and with a full one
const FARS=[{n:'Near',safe:95,drop:25,cap:150,base:30,mul:[1.2,1.34],maps:1,hp:1.7,hard:1.2,g:35,p:1},{n:'Far',safe:82,drop:30,cap:350,base:55,mul:[1.24,1.57],maps:1,hp:2.2,hard:1.4,g:80,p:3},{n:'Deep',safe:66,drop:35,cap:800,base:95,mul:[1.36,1.93],maps:2,hp:2.8,hard:1.6,g:140,p:6}],LAMPFROM=11;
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
