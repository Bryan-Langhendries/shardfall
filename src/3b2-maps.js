// ============================================================ maps, once all six acts are done: three random ones at a time, one of them always in the place you like best
const mapNo=L=>L>LAST?LAST+Math.round((L-LAST)/2):L,MAPTOP=90,RIFTTOP=MAPTOP-60,topL=()=>G.riftMax?LAST+2*Math.min(G.riftMax,RIFTTOP):G.maxLevel,placesOpen=()=>Math.min(REALMS.length,1+Math.floor((G.maxLevel-1)/10));
const stepL=(L,d)=>clamp(L+d*2,LAST,topL());
const TWISTS=['swarm','hard','vicious','haste','elite','fracture'],HARDER=['h1','h2','h3'];
function newCard(r=null){const n=placesOpen(),k=r??(Math.random()<.35?n-1:ri(0,n-1)),b=G.maxLevel<5?0:Math.random()<.28?1:Math.random()<.24?2:0;return{r:k,n:b===2?9:b===1?4:pick([0,1,2,3,5,6,7,8]),b,tw:G.maxLevel>=8&&Math.random()<.85?pick(TWISTS):null,ev:drawMix(lastMix)};}
let lastMix=[];
function mapCards(fresh){const M=prog.maps=prog.maps||{},n=placesOpen();if(!(M.fav>=0&&M.fav<n))M.fav=null;
  if(fresh||!Array.isArray(M.l)||M.l.length!==3||M.at!==n){M.at=n;M.l=[newCard(M.fav),newCard(),newCard()];if(G.maxLevel>=5&&!M.l.some(c=>c.b)){M.l[1].b=1;M.l[1].n=4;}for(let i=0;i<30&&new Set(M.l.map(c=>c.r+'-'+c.n)).size<3;i++){const k=c=>c.r+'-'+c.n;if(k(M.l[0])===k(M.l[1])){const b=M.l[1].b;M.l[1]=newCard(ri(0,n-1));if(b)Object.assign(M.l[1],{b,n:b===2?9:4});}else M.l[2]=newCard(i%2?null:ri(0,n-1));}
    // three cards, three different maps: no twist twice, and as few of the same encounters as there can be
    if(G.info&&G.info.card&&G.info.card.ev)lastMix=G.info.card.ev;const used=[...lastMix];for(const c of M.l){for(let i=0;i<20&&c.tw&&M.l.some(o=>o!==c&&o.tw===c.tw);i++)c.tw=pick(TWISTS);c.ev=drawMix(used);used.push(...c.ev);}}
  return M.l;}
const shuffleCost=()=>3+Math.floor(G.maxLevel/6);
function cardInfo(c,L){const I=levelInfo(L);if(!c)return I;const R=REALMS[c.r];return Object.assign(I,{realm:R,name:R.maps[c.n],boss:c.b===2?R.boss:c.b===1?R.mid:null,shape:ACTSHAPE[c.r][c.n],card:c});}
// harder maps cost Fated Orbs and give more of everything
SIGILS.push(
  {id:'h1',df:1,name:'Hard',  d:'Monsters have 60% more Life and hit 25% harder',b:'+40% items, +40% rarity',cost:1,hp:1.6,dmg:1.25,quant:40,rar:40},
  {id:'h2',df:2,name:'Brutal',d:'2.5 times the Life, 60% harder hits, bigger packs',b:'+90% items, +90% rarity, legendaries ×1.5, item level +2',cost:3,hp:2.5,dmg:1.6,size:1.2,quant:90,rar:90,relic:1.5,ilvl:2},
  {id:'h3',df:3,name:'Insane',d:'4.5 times the Life, twice the damage, twice the leaders',b:'+180% items, +180% rarity, legendaries ×2.5, Starforged ×3, item level +4',cost:6,hp:4.5,dmg:2,size:1.3,elite:2,quant:180,rar:180,relic:2.5,star:3,ilvl:4});
const sigBy=id=>SIGILS.find(s=>s.id===id);
