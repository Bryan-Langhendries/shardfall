// ============================================================ the bench of Orsa. Shards are luck, the bench is choice: it lets you pick, or it takes away the worst of the luck, and it asks for it
// full price from item level 30 on, so that the first items stay within reach
const glim=(it,b)=>{const l=it.ilvl||1;return Math.round(b*(1+l/12)*Math.min(1,.4+l/50));};
const noWork=it=>!it?'Put an item on the anvil':it.corrupted?'Corrupted items cannot be changed':!forMe(it)?'Made for another hero':fixedIt(it)?FIXED:!isRM(it)?'Only for magic and rare items':'';
// big: what makes the next shard safer. [name, what it does, glimmer, prisms, why not, do it]
const BENCH={
  keepP:{n:'Keep the prefixes',d:'The next currency that changes this item cannot touch its prefixes',g:70,p:15,no:it=>it.keep?'One side is already kept':'',run(it){it.keep='P';return 'The prefixes are safe for one currency';}},
  keepS:{n:'Keep the suffixes',d:'The next currency that changes this item cannot touch its suffixes',g:70,p:15,no:it=>it.keep?'One side is already kept':'',run(it){it.keep='S';return 'The suffixes are safe for one currency';}},
  sure:{n:'Guide the orb',d:'The next Shattering Orb or Branding Orb surely gives one ★ stat of your build',g:45,p:8,no:it=>it.sure?'Already guided':bestIds().some(k=>!useless(k)&&rollsOn(k,it)&&atHome(k,it))?'':'No ★ stat of yours belongs on this kind of item',run(it){it.sure=1;return 'The next Shattering or Branding Orb brings a stat your build lives off';}},
  strip:{n:'Cut a stat you pick',d:'Removes exactly the stat you choose',g:45,p:6,pick:1,no:it=>it.affixes.some(a=>real(a)&&!a.fix)?'':'There is nothing to cut',run(it,i){const a=it.affixes[i];if(!a||!real(a)||a.fix)return null;it.affixes.splice(i,1);return `${say(a,it)} is gone`;}},
};
// small: one stat you pick yourself, of a middling tier. An item carries one of these at a time
const ADDS=[['fres',30],['nres',30],['sres',30],['xres',30],['life',35],['es',35],['arm',35],['eva',35],['dmg',45],['flat',45],['mana',25],['mcost',45],['aspd',50],['cast',50],['crit',50],['area',40],['move',50]];
function benchAdds(it){const b=bestIds().filter(k=>!ADDS.some(a=>a[0]===k)).map(k=>[k,65,3]);return[...b,...ADDS].filter(([k])=>!useless(k)&&(!it||rollsOn(k,it)&&atHome(k,it))).sort((x,y)=>fitOf(y[0])-fitOf(x[0]));}
const benchT=it=>Math.max(3,topTier(it));
function addWhy(it,k){const n=noWork(it);if(n)return n;const o=it.affixes.find(a=>a.ben&&!a.fix);if(it.affixes.some(a=>real(a)&&a.id===k&&a!==o))return 'Already on this item';return sideRoom(it,sideOf(k))+(o&&sideOf(o.id)===sideOf(k)?1:0)>0?'':`No free ${SIDEN[sideOf(k)].toLowerCase()}`;}
const short=(g,p)=>inv.glimmer<g?`Needs ${g} Glimmer`:inv.prism<p?`Needs ${p} ${curName('prism',p)}`:'';
function bench(k,it,i){const B=BENCH[k];const no=noWork(it)||B.no(it)||short(glim(it||{},B.g),B.p);if(no){SND.deny();return{ok:false,msg:no};}const msg=B.run(it,i);if(!msg)return{ok:false,msg:''};inv.glimmer-=glim(it,B.g);inv.prism-=B.p;refresh();SND.craft(k==='strip'?'reforge':'exalt');return{ok:true,msg};}
function benchAdd(k,it){const e=it&&benchAdds(it).find(a=>a[0]===k);const no=!e?noWork(it)||'?':addWhy(it,k)||short(glim(it,e[1]),e[2]||0);if(no){SND.deny();return{ok:false,msg:no};}
  const o=it.affixes.find(a=>a.ben&&!a.fix);if(o)it.affixes.splice(it.affixes.indexOf(o),1);const a=rollMod(AFFBY[k],benchT(it),homeV(k,it),it.ilvl||1);a.ben=1;it.affixes.push(a);inv.glimmer-=glim(it,e[1]);inv.prism-=e[2]||0;refresh();SND.craft('temper');return{ok:true,msg:`Added ${say(a,it)}`+(o?`, in place of ${say(o,it)}`:'')};}
