// ============================================================ the board at the Waygate: nine themes on the left, the one you point at on the right
let bdSel=null;
const bdSign=k=>`<svg class="bsg" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${BOARD[k].i}"/></svg>`,bdPips=k=>`<span class="bpp">${[1,2,3].map(i=>`<i class="${bdRank(k)>=i?'on':''}"></i>`).join('')}</span>`;
const bdTodo=()=>G.riftMax>0&&(bdOf().on.length<bdSlots()||ENCK.some(k=>bdRank(k)>1&&!bdOf().c[k]));
function boardPage(){const B=bdOf(),n=bdSlots(),k=bdSel=bdSel||B.on[0]||'fissure',on=B.on.slice(0,n),E=ENC[k],D=BOARD[k],r=bdRank(k),c=B.n[k]||0,next=BDNEED[r],last=r?BDNEED[r-1]:0;
  return `<p class="bdh"><b>Choose what your maps are about.</b> <span>${n===1?`One pick, a second from map level ${BDSLOT2}.`:'Two picks.'} You can change it any time, for free.</span></p>
  <div class="bdp"><div class="bdg">${ENCK.map(q=>`<button data-bd="${q}" class="${q===k?'sel':''} ${on.includes(q)?'on':''} ${B.no===q?'no':''}" style="--c:${ENC[q].c}">${bdSign(q)}<b>${ENC[q].n}</b>${bdPips(q)}${on.includes(q)?'<em>On every map</em>':B.no===q?'<em>Never</em>':''}</button>`).join('')}</div>
  <section class="bdi" style="--c:${E.c}"><h3>${E.n}</h3><p>${D.w}.</p>
    <div class="bdr"><button class="btn ${on.includes(k)?'':'pri'}" data-bdon="${k}">${on.includes(k)?'Take it off':n<2&&on.length?'Pick this instead':'Pick this'}</button><button class="btn" data-bdno="${k}">${B.no===k?'Allow it again':'Never on my maps'}</button></div>
    <p class="lab">${on.includes(k)?'You find it on every map, with one more than usual.':B.no===k?'You never find it on your maps. You can leave out one.':'Picked, it is on every map, with one more than usual.'}</p>
    <div class="bdbar"><i style="width:${next?Math.min(100,(c-last)/(next-last)*100):100}%"></i><span>${next?`${c} of ${next} ${D.u}`:`${c} ${D.u}, highest rank`}</span></div>
    <ol><li class="${r>0?'gt':''}"><b>1</b><span>${k==='shrine'?'Shrines last 25% longer':'Pays 25% more'}</span></li>
    <li class="${r>1?'gt':''}"><b>2</b><div>${r>1?'Choose a rule':'A rule of your choice'}<div class="bdc">${D.c.map((t,i)=>`<button data-bdc="${k}:${i+1}" class="${B.c[k]===i+1&&r>1?'on':''}" ${r>1?'':'disabled'} aria-pressed="${B.c[k]===i+1}">${t}</button>`).join('')}</div></div></li>
    <li class="${r>2?'gt':''}"><b>3</b><span>${k==='shrine'?'Shrines last 50% longer':'Pays 50% more'}</span></li></ol></section></div>`;}
function boardClick(d){if(d.bd)bdSel=d.bd;else if(d.bdon)bdPick(d.bdon);else if(d.bdno)bdNever(d.bdno);else if(d.bdc){const [k,i]=d.bdc.split(':');if(bdRank(k)<2)return true;bdOf().c[k]=+i;}else return false;SND.ui();renderWay();return true;}
