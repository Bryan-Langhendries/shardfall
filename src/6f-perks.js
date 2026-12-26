// ============================================================ the perk window
const perkIcon=k=>`<i class="gly" style="--c:#d9a860;--hi:#ffe9bd">${iconSvg(PERKS[k].i)}</i>`;
function perkPage(){const f=perkFree(),o=f?perkOffer():[],own=Object.keys(PERKS).filter(k=>prog.perks[k]),next=(Math.floor(prog.level/PERKEV)+1)*PERKEV;
  return `<div class="hd"><div><h2>${f?'Pick a perk':'Your perks'}</h2><p>${f>1?`${f} to pick. `:''}You get one every ${PERKEV} levels and keep it for good.${next<=MAXLV&&!f?` The next one comes at level ${next}.`:''}</p></div><button class="btn" data-close>Close <span class="kb">Esc</span></button></div>
  ${o.length?`<div class="perks">${o.map(k=>`<button data-perk="${k}">${perkIcon(k)}<b>${PERKS[k].n}</b><span>${PERKS[k].d}</span><small>${prog.perks[k]?`You have ${prog.perks[k]} of ${PERKMAX}`:PERKS[k].one?'<b class="chg">Changes your build</b>':'New'}</small></button>`).join('')}</div>`:''}
  ${own.length?`<div class="owned">${own.map(k=>`<div>${perkIcon(k)}<span><b>${PERKS[k].n}${prog.perks[k]>1?` ×${prog.perks[k]}`:''}</b>${PERKS[k].d}${prog.perks[k]>1?', each':''}</span></div>`).join('')}</div><button class="btn" data-perkclear ${inv.glimmer>=perkCost()?'':'disabled'}>Pick them all again ${cost(perkCost(),'glimmer')}</button>`:''}`;}
function openPerks(){openVeil('#vPerk');$('#perk').innerHTML=perkPage();}
function perkClick(d){if('perks' in d)openPerks();
  else if(d.perk){if(takePerk(d.perk)){SND.keystone();buildBar();save();if(perkFree())$('#perk').innerHTML=perkPage();else closeAll(true);}}
  else if('perkclear' in d){const c=perkCost();if(inv.glimmer>=c){inv.glimmer-=c;prog.perks={};prog.offer=[];refresh();SND.node();save();}$('#perk').innerHTML=perkPage();}
  else return false;return true;}
