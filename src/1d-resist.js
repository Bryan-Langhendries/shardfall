// ============================================================ resistances. Four kinds of magic can hurt you, and each has its own resistance on gear. Weapons and claws are no magic: Life and less damage taken help there
const RES={fire:{n:'Fire',k:'fres',c:'#ff8a4a'},frost:{n:'Frost',k:'nres',c:'#8fe4ff'},bolt:{n:'Lightning',k:'sres',c:'#ffe066'},dark:{n:'Dark',k:'xres',c:'#9be07a',d:'Void and poison'}};
const RESMAX=75;
AFF.push(...Object.values(RES).map(r=>({id:r.k,f:v=>`+${v}% ${r.n} Resistance`,min:8,max:17,w:5,cap:1})),{id:'ares',f:v=>`+${v}% to all Resistances`,min:2,max:6,w:4,cap:1});
const BANEX=4;
AFF.push({id:'bane',f:v=>`+${v*BANEX}% Damage, but −${v}% to all Resistances`,min:5,max:14,w:2,cap:1});
for(const a of AFF)AFFBY[a.id]=a;
// what lives in an act hits with its magic
[null,'bolt','fire','dark','frost','dark'].forEach((e,i)=>REALMS[i].el=e);
// the kind of a shot or a marked spot is told by its colour, so what you see is what you resist
const HITEL={0x9dff5a:'dark',0xd860ff:'dark',0xff6a20:'fire',0xff7a20:'fire',0x9fe4ff:'frost',0x9fd0ff:'bolt',0xff4fe0:'dark',0x5ff0ff:'bolt',0xffa030:'fire',0x9dff6a:'dark',0x8fdcff:'frost',0xc070ff:'dark',0xa0ff5a:'dark',0xffb030:'fire',0x9fe0ff:'frost',0xe070ff:'dark',0xffffff:'dark'};
const mobEl=m=>m.mods.includes('molten')?'fire':m.mods.includes('frost')?'frost':m.mods.includes('storm')||m.type==='wisp'?'bolt':m.type==='bloater'?'dark':m.type==='husk'?G.info.realm.el:null;
// the deeper you go, the more it takes away from all four
const resPenAt=I=>I.rift?Math.min(45,25+I.rift):I.act*5,resPen=()=>resPenAt(G.mode==='level'&&G.info&&G.info.realm?G.info:levelInfo(Math.min(LAST,Math.max(1,G.maxLevel||1))));
const resOf=(el,s=ST)=>Math.min(RESMAX,s[RES[el].k]+s.ares-resPen());
// the lowest of your four, for what lives on being below zero. It never counts for more than 100% below
const lowRes=(s=ST)=>Math.max(-100,Math.min(...Object.keys(RES).map(e=>resOf(e,s))));
const resAt=(el,I)=>Math.min(RESMAX,ST[RES[el].k]+ST.ares-resPenAt(I));
const resTake=(el,s=ST)=>1-resOf(el,s)/100;
// about half of what hits you is magic
const resWorth=s=>1/(.5+.5*Object.keys(RES).reduce((n,e)=>n+resTake(e,s),0)/4);
const resDot=el=>`<b style="color:${RES[el].c}">${RES[el].n}</b>`;
// which kinds wait in a level, the ones of the guardian first
const levelEls=I=>[...new Set([I.boss&&HITEL[BOSSES[I.boss].glow],I.realm.el].filter(Boolean))];
const resRows=()=>`<h4 class="resh">Resistances <small>${resPen()?`You have lost ${resPen()}% due to progression. `:''}${RESMAX}% is the most</small></h4><div class="res">${Object.keys(RES).map(e=>{const v=Math.floor(resOf(e)+1e-6);return `<div style="--c:${RES[e].c}" title="${RES[e].d||RES[e].n} damage. You take ${Math.round(100-v)}% of it"><b class="num ${v<0?'neg':''}">${v<0?'−':''}${Math.abs(v)}%</b><span>${RES[e].n}</span></div>`;}).join('')}</div>`;
// the first time each kind really hurts, the game says what helps
function resHint(el,d){if(!el||d<ST.maxLife*.12||resOf(el)>25)return;const k='res-'+el;if(prog.seen[k])return;prog.seen[k]=1;UI.resHint(el);}
