// ============================================================ the mist. Now and then a map has a wall of mist on it. Behind it lies a small place of its own with a pool at the end. What you dip into the pool comes out wrapped in mist, and only Sister Avenna can lift it: 6e6-mist-ui.js
const MISTLV=12;let mist=null; // the map that waits while you are in the mist
SHAPES.mist=(d,s)=>{const a=rnd(0,TAU),c=Math.cos(a),n=Math.sin(a),f=Math.random()<.5?1:-1,at=(x,y)=>({x:42+x*c-y*f*n,y:42+x*n+y*f*c}),S=at(-19,-5),M=at(-3,7),B=at(17,-3);
  d.road([S,at(-12,4),M,at(6,6),B].map(q=>[q.x,q.y]),2.1,.4);d.disc(S.x,S.y,4.4);d.disc(M.x,M.y,6);d.disc(B.x,B.y,9.4);return[{...S,r:4.4},{...M,r:6},{...B,r:9.4}];};
Object.assign(ENC,{mist:{n:'Wall of mist',c:'#cfe6ea',lv:MISTLV},pool:{n:'The misted pool',c:'#dff4f2',lv:MISTLV}});
// the first map you play from level 12 on always has one, later about one map in 25. Every map without one makes the next a little likelier
function mistPlace(add){if(mapNo(G.level)<MISTLV)return;const n=prog.mistN;if(n!==undefined&&Math.random()>=.012+.0018*n){prog.mistN=n+1;return;}
  prog.mistN=0;add('mist',1);const e=events[events.length-1];mobs=mobs.filter(m=>m.run||m.type==='boss'||m.champ||Math.hypot(m.x-e.x,m.y-e.y)>130);}
const MKEEP=['info','boss','champ','bossAwake','cleared','portal','tw','wanted','duel','roam','roamN','skyN','kills','mapTotal','quiet'];
function mistIn(e){if(mist||G.mode!=='level')return;const I=G.info;e.state='done';
  mist={g:Object.fromEntries(MKEEP.map(k=>[k,G[k]])),w:{...World,cells:World.cells.slice(),seen:World.seen.slice()},at:[e.x,e.y],l:{mobs,fires,loot,events,timers,totems,boxes}};
  G.leaving=true;clearLists();G.leaving=false;genMap(6,'mist');Object.assign(G,{info:{...I,name:'The Misted Hollow',boss:null},boss:null,champ:null,bossAwake:false,cleared:false,portal:null,tw:{},wanted:null,duel:null});
  Object.assign(P,{x:World.start.x,y:World.start.y,goal:null,mx:0,my:0,ifr:2});shots=[];teles=[];
  const mix=Object.entries(G.realm.mix),put=(x,y,rar,t,pack)=>{const p=openNear(x,y,World.boss.x,World.boss.y),m=spawnMob(t||wpick(mix),p[0],p[1],rar,pack);m.extra=true;collide(m,m.r);return m;};
  const ring=(q,n,r0,k)=>{const pack={awake:false};for(let i=0;i<n;i++){const a=i*2.4,r=r0+i*7;put(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,i<k?'magic':'normal',null,pack);}return pack;};
  ring(World.rooms[1],11,24,2);const B=World.boss,pack=ring(B,10,95,3),k=put(B.x+60,B.y,'rare',wpick(mix.filter(q=>!['gnasher','wisp','bloater'].includes(q[0]))),pack);
  Object.assign(k,{name:'The Mistkeeper',scale:k.scale*1.35,r:k.r*1.25});k.hp=k.maxhp*=2.8;k.keeper=true;
  events.push({type:'pool',x:B.x,y:B.y,state:'idle',t:0,r:0,kills:0,wave:0,mobs:[],k});
  buildFlow(P.x,P.y);reveal(P.x,P.y);FX.newMap();UI.rift();UI.banner('The Misted Hollow','Something waits at the pool','#dff4f2',2.6);}
function mistBack(){const a=mist;if(!a)return;mist=null;gather(loot);G.leaving=true;clearLists();G.leaving=false;({mobs,fires,loot,events,timers,totems,boxes}=a.l);const cells=World.cells,seen=World.seen,flow=World.flow;cells.set(a.w.cells);seen.set(a.w.seen);Object.assign(World,a.w,{cells,seen,flow});
  Object.assign(G,a.g,{portalLatch:true});if(G.portal&&G.portal.town)G.portal=G.portal.prev||null;Object.assign(P,{x:a.at[0],y:a.at[1],goal:null,mx:0,my:0,ifr:2});shots=[];teles=[];refresh();buildFlow(P.x,P.y);reveal(P.x,P.y);FX.newMap();UI.resumed();save();}
// what the pool takes: any weapon that can still change
const mistWhy=it=>!it||it.slot!=='weapon'?'Only weapons':it.corrupted?'It is corrupted, nothing can change it':it.copy?'A copy cannot change':it.mist||it.vl?'It is wrapped in mist already':'';
const enchOf=it=>it.affixes.filter(a=>a.en),misty=()=>[...WORN.map(s=>inv.equip[s]),...inv.bag].filter((i,n,l)=>i&&i.slot==='weapon'&&l.indexOf(i)===n);
function dropEnch(it){it.affixes=it.affixes.filter(a=>!a.en);delete it.enn;delete it.vl;}
function mistDip(it){const e=events.find(e=>e.type==='pool');if(!mist||!e||e.state==='done'||mistWhy(it))return false;dropEnch(it);it.mist=1;e.state='done';refresh();save();Cloud.queue(hid,true);
  const p=openNear(e.x+95,e.y+95,e.x,e.y);G.portal={x:p[0],y:p[1],t:0,mist:true};G.portalLatch=false;SND.mist();FX.blast(e.x,e.y,170,'frost',true);UI.banner('Wrapped in mist','Sister Avenna in town can lift it','#dff4f2',3.4);return true;}
Object.assign(XEV,{
  mist(e,dt,d){if(e.state!=='idle')return;puff(e.x+rnd(-46,46),e.y+rnd(-46,46),dt*26,2.6);if(d<44&&!bossUp()&&!UI.going)UI.travel(()=>mistIn(e));},
  pool(e,dt,d){if(e.state==='done')return;puff(e.x+rnd(-50,50),e.y+rnd(-50,50),dt*14,1.5);if(e.state==='idle'){if(!e.k.dead)return;e.state='open';SND.chest();payOut(e,3,1.6);UI.banner('The pool is free','Dip a weapon into it','#dff4f2',2.4);return;}
    if(d>120)e.far=true;else if(d<62&&e.far!==false&&!anyOpen()){e.far=false;openPool();}}});
function puff(x,y,n,h){while(n>0&&(n>=1||Math.random()<n)){n--;spark(x*U,rnd(.1,h),y*U,rnd(-.35,.35),rnd(.1,.45),rnd(-.35,.35),rnd(1.4,2.6),rnd(1.1,2.2),[.16,.2,.21],0,.3);}}
{const f=drawEnc;drawEnc=(e,t,gput)=>{if(e.state!=='done'&&e.type==='mist'){for(let i=0;i<5;i++){const a=i*TAU/5+t*.35;gput(e.x+Math.cos(a)*26,e.y+Math.sin(a)*26,62,62,0,0,[.42,.52,.54],.55,0,.06+i*.01);}gput(e.x,e.y,58+4*Math.sin(t*2),58+4*Math.sin(t*2),7,0,[.8,1.05,1.05],.7,0,.12);}
  else if(e.type==='pool'){const k=e.state==='idle'?.35:e.state==='done'?.2:1;gput(e.x,e.y,92,92,0,0,[.25,.5,.52],k,0,.05);gput(e.x,e.y,66,66,7,0,[.7,1.2,1.15],k,0,.1);gput(e.x,e.y,40+6*Math.sin(t*1.7),40+6*Math.sin(t*1.7),7,0,[.5,.9,.9],k*.7,0,.12);}
  else f(e,t,gput);};}
{const f=encModels;encModels=(e,t,vis)=>{f(e,t,vis);if(e.state==='done'&&e.type!=='pool'||!vis(e.x,e.y))return;if(e.type==='mist')for(const i of [-1,1])R3.shr.put((e.x+i*46)*U,0,(e.y-i*46)*U,.4+i*.3,1.25,null,[.75,1,1,.7]);
  else if(e.type==='pool')for(let i=0;i<5;i++){const a=i*TAU/5+.3;R3.shr.put((e.x+Math.cos(a)*78)*U,0,(e.y+Math.sin(a)*78)*U,-a,.62,null,[.6,.95,.95,e.state==='open'?1:.35]);}};}

// ---- the enchants: [name, stats]. A stat is [id, share of the best roll this weapon could have] or [id, from, to] for powers with numbers of their own. Four grades, from hardly worth it to the thing you hunted for
const ENG=[null,{n:'Faint',c:'#a9b3b2',w:33},{n:'Clear',c:'#8fd6ff',w:37},{n:'Bright',c:'#ffd45a',w:23},{n:'Radiant',c:'#ff7a45',w:7}];
const ENCHS=[null,
 [['Old Warmth',['life',.5]],['Still Water',['mana',.6]],['Thin Veil',['es',.5]],['Dented Edge',['arm',.6]],['Loose Grip',['eva',.6]],['Slow Spring',['mreg',.7]],['Cinder Skin',['fres',.9]],['Frost Skin',['nres',.9]],['Copper Skin',['sres',.9]],['Ash Skin',['xres',.9]],['Lucky Scratch',['rar',.6]],['Loose Purse',['quant',.7]],['Kind Hands',['heal',.7]],['Borrowed Bones',['mlife',.7]],['Quick Feet',['bxdash',8,14]]],
 [['Warm Steel',['mdmg',.9]],['Cold Steel',['ndmg',.9]],['Live Wire',['sdmg',.9]],['Bad Blood',['tdmg',.9]],['Heavy Hand',['pdmg',.9]],['Second Nature',['own',1]],['Hot Rivets',['adf',.9]],['Rime Teeth',['adn',.9]],['Static',['ads',.9]],['Green Drip',['adt',.9]],['Far Reach',['pro',.9]],['Wide Swing',['aoe',.9]],['Close Work',['mel',.9]],['Spread',['area',.9]],['Keen Eye',['crit',.9]],['Deep Notch',['cmul',.9]],['Light Handle',['speed',.9]],['Four Winds',['ares',1.2]],['Slow Burn',['dot',.9]],['Many Hands',['cln',.9]],['Raw Power',['dmg',.8]]],
 [['Assassin\'s Promise',['crit',1],['cmul',1.1]],['Storm of Blows',['speed',1.3]],['Glass Song',['dmg',1.4],['bane',.5]],['Three Tongues',['adf',.7],['adn',.7],['ads',.7]],['Kindling',['bxburn',16,26]],['Deep Winter',['bxcold',16,26]],['Weeping Edge',['bxven',16,28]],['Kingbreaker',['bxrule',18,28]],['Easy Breath',['bxcost',18,28]],['Good Harvest',['bxheal',1,2]],['Popping Seeds',['bxboom',5,9]],['Higher Learning',['bxlvl',1,1]],['Masterwork',['own',1.3],['speed',.7]],['Wide Open',['area',1.5],['aoe',.9]],['Cruel Patience',['dot',1.6]],['Heart of the Hill',['life',1.5],['ares',1]]],
 [['The Second Voice',['bxtwice',16,24]],['The Last Lesson',['bxlvl',2,3]],['One More Arrow',['xproj',1,1],['pro',1]],['Headsman',['cmul',2.4]],['The Red Garden',['bxboom',12,18]],['World on Fire',['bxburn',34,48],['mdmg',1]],['The Long Night',['bxcold',34,48],['ndmg',1]],['Queen\'s Kiss',['bxven',34,48],['tdmg',1]],['Thunderhand',['sdmg',1.6],['speed',1.2]],['Giant\'s Oath',['pdmg',1.7],['cmul',1.2]],['Regicide',['bxrule',36,50]],['No Hands',['speed',2.1]]]];
// powers with numbers of their own start at six tenths, are whole at level 60 and a third stronger at 100
const powK=il=>il<60?.6+.4*clamp((il-12)/48,0,1):1+.3*clamp((il-60)/40,0,1);
// one stat of an enchant for this weapon. It grows with the item level and with the best tier the weapon can hold
function enchStat(it,[id,a,b],g){if(id==='own')id=EL[CL().el].k;if(id==='speed')id=CASTKINDS.has(kindOf(it))?'cast':'aspd';const A=AFFBY[id];if(!A)return null;let lo,hi,nd=0;
  if(b!==undefined){const k=id==='xproj'?1:powK(it.ilvl||1);lo=Math.max(1,Math.round(a*k));hi=Math.max(lo,Math.round(b*k));nd=1;}else{if(g===4)a*=1-.25*clamp(((it.ilvl||1)-75)/25,0,1);[lo,hi]=tierRange(A,topTier(it),homeV(id,it),it.ilvl||1);lo=Math.max(1,Math.round(lo*a));hi=Math.max(lo,Math.round(hi*a));}
  const q={id,v:ri(lo,hi),lo,hi,imp:true,en:g};if(nd)q.nd=1;return q;}
function enchRoll(it,not){for(let k=0;k<40;k++){const g=wpick([1,2,3,4].map(i=>[i,ENG[i].w])),[n,...l]=pick(ENCHS[g]);if(n===not||kindOf(it)!=='bow'&&n==='One More Arrow'&&!BU().k.some(q=>SKILLS[q]&&SKILLS[q].x))continue;const a=l.map(s=>enchStat(it,s,g)).filter(Boolean);if(a.length===l.length)return{n,g,a};}return{n:'Raw Power',g:2,a:[enchStat(it,['dmg',.8],2)]};}
// Avenna lifts the mist: two enchants, kept on the weapon until you choose, so closing the window changes nothing
function mistLift(it){if(!it||!it.mist)return false;const a=enchRoll(it),b=enchRoll(it,a.n);it.vl=[a,b];delete it.mist;save();Cloud.queue(hid,true);return true;}
function mistTake(it,i){const o=it&&it.vl&&it.vl[i];if(!o)return null;dropEnch(it);it.affixes.unshift(...o.a);it.enn=o.n;refresh();save();Cloud.queue(hid,true);return o;}
