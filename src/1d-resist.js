// ============================================================ resistances. Four kinds of magic can hurt you, and each has its own resistance on gear. Weapons and claws are no magic: Life and less damage taken help there
const RES={fire:{n:'Fire',k:'fres',c:'#ff8a4a'},frost:{n:'Frost',k:'nres',c:'#8fe4ff'},bolt:{n:'Lightning',k:'sres',c:'#ffe066'},dark:{n:'Dark',k:'xres',c:'#9be07a',d:'Void and poison'}};
const RESMAX=75;
AFF.push(...Object.values(RES).map(r=>({id:r.k,f:v=>`+${v}% ${r.n} Resistance`,min:8,max:17,w:5,cap:1})),{id:'ares',f:v=>`+${v}% to all Resistances`,min:2,max:6,w:4,cap:1});
// monsters resist too. From the second act on every place has one or two elements that most of its monsters resist. What penetrates takes that away again, never below nothing
const PEN={pfi:{e:['fire'],n:'Fire'},pfr:{e:['frost'],n:'Frost'},pli:{e:['bolt'],n:'Lightning'},pda:{e:['void','poison','shade'],n:'Dark'}},PENOF={};for(const k in PEN)for(const e of PEN[k].e)PENOF[e]=k;
AFF.push(...Object.keys(PEN).map(k=>({id:k,f:v=>`Penetrates ${v}% ${PEN[k].n} Resistance`,min:3,max:7,w:4,cap:1})));
const KINDS4=['fire','frost','bolt','dark'],kindEls=k=>k==='dark'?PEN.pda.e:[k];
const placeRes=I=>{if(!I||I.apex||I.side&&!I.realm||!I.rift&&!(I.act>0))return[];const l=I.realm.el?[I.realm.el]:[];if(I.rift){let h=I.L;for(const c of I.name)h=(h*31+c.charCodeAt(0))>>>0;const r=KINDS4.filter(k=>!l.includes(k));l.push(r[h%r.length]);}return l;};
const RESPACK=.7,resHow=I=>I.rift?(I.L>=90?.4:.35):.14+.03*I.act;
const resSay=I=>{const l=placeRes(I);return l.length?`Most monsters resist ${l.map(resDot).join(' and ')}, ${Math.round(resHow(I)*100)}%`:'';};
const ELITERES={molten:'fire',frost:'frost',storm:'bolt'};
// what one monster resists, as what is left of a hit: {fire:.65}. Champions resist the element they fight with, wherever they are
function giveRes(m,on){const I=G.info,o={};let any=0;if(I&&I.realm&&on)for(const k of placeRes(I))for(const e of kindEls(k)){o[e]=1-resHow(I);any=1;}if(I&&(I.act>0||I.rift))for(const q of m.mods||[])if(ELITERES[q]){o[ELITERES[q]]=Math.min(o[ELITERES[q]]||1,1-resHow(I));any=1;}m.res=any?o:null;}
const resOn=m=>m.res?Object.keys(RES).filter(k=>m.res[k==='dark'?'void':k]).map(k=>RES[k].n):[];
const penOf=(e,s=ST)=>s[PENOF[e]]||0;
// what penetrating is worth on the whole: about four in ten places resist an element, and most of the monsters there
const penWorth=(e,s)=>PENOF[e]&&prog.level>=11?1-.28*Math.max(0,.37-penOf(e,s)/100):1;
const BANEX=4;
AFF.push({id:'bane',f:v=>`${v*BANEX}% increased Damage, but −${v}% to all Resistances`,min:5,max:14,w:2,cap:1});
for(const a of AFF)AFFBY[a.id]=a;
// what lives in an act hits with its magic
[null,'bolt','fire','dark','frost','dark'].forEach((e,i)=>REALMS[i].el=e);
// the kind of a shot or a marked spot is told by its colour, so what you see is what you resist
const HITEL={0x9dff5a:'dark',0xd860ff:'dark',0xff6a20:'fire',0xff7a20:'fire',0x9fe4ff:'frost',0x9fd0ff:'bolt',0xff4fe0:'dark',0x5ff0ff:'bolt',0xffa030:'fire',0x9dff6a:'dark',0x8fdcff:'frost',0xc070ff:'dark',0xa0ff5a:'dark',0xffb030:'fire',0x9fe0ff:'frost',0xe070ff:'dark',0xffffff:'dark'};
const mobEl=m=>m.mods.includes('molten')?'fire':m.mods.includes('frost')?'frost':m.mods.includes('storm')||m.type==='wisp'?'bolt':m.type==='bloater'?'dark':m.type==='husk'?G.info.realm.el:null;
// the deeper you go, the more it takes away from all four
const resPenAt=I=>I.rift?Math.min(45,25+I.rift):I.act*5,resPen=()=>resPenAt(G.mode==='level'&&G.info&&G.info.realm?G.info:levelInfo(Math.min(LAST,Math.max(1,G.maxLevel||1))));
const resAll=(el,s=ST)=>s[RES[el].k]+s.ares-resPen(),resOf=(el,s=ST)=>Math.min(RESMAX,resAll(el,s));
// how far above or below the most, for when you point at a resistance
const resOver=(e,s=ST)=>{const a=Math.floor(resAll(e,s)+1e-6),n=RES[e].n,more=45-resPen();return `<b>${n}: ${a<0?'−':''}${Math.abs(a)}% in total</b>${a>RESMAX?`<em>${a-RESMAX}% over the cap of ${RESMAX}%</em>`:a===RESMAX?'<em>Exactly at the cap</em>':`<em class="lo">${RESMAX-a}% short of the cap of ${RESMAX}%</em>`}<span>You take ${Math.round(100-Math.min(RESMAX,a))}% of ${RES[e].d||n} damage.${more>0?` The hardest maps take away ${more}% more.`:''}</span>`;};
// the lowest of your four, for what lives on being below zero. It never counts for more than 100% below
const lowRes=(s=ST)=>Math.max(-100,Math.min(...Object.keys(RES).map(e=>resOf(e,s))));
const resAt=(el,I)=>Math.min(RESMAX,ST[RES[el].k]+ST.ares-resPenAt(I));
const resTake=(el,s=ST)=>1-resOf(el,s)/100;
// about half of what hits you is magic
const resWorth=s=>1/(.5+.5*Object.keys(RES).reduce((n,e)=>n+resTake(e,s),0)/4);
const resDot=el=>`<b style="color:${RES[el].c}">${RES[el].n}</b>`;
// which kinds wait in a level, the ones of the guardian first
const levelEls=I=>[...new Set([I.boss&&HITEL[BOSSES[I.boss].glow],I.realm.el].filter(Boolean))];
const resRows=()=>`<h4 class="resh">Resistances <small>${resPen()?`You have lost ${resPen()}% due to progression. `:''}${RESMAX}% is the most</small></h4><div class="res">${Object.keys(RES).map(e=>{const v=Math.floor(resOf(e)+1e-6);return `<div style="--c:${RES[e].c}" tabindex="0"><b class="num ${v<0?'neg':''}">${v<0?'−':''}${Math.abs(v)}%</b><span>${RES[e].n}</span><div class="rtip num" role="tooltip">${resOver(e)}</div></div>`;}).join('')}</div>`;
// the first time each kind really hurts, the game says what helps
function resHint(el,d){if(!el||d<ST.maxLife*.12||resOf(el)>25)return;const k='res-'+el;if(prog.seen[k])return;prog.seen[k]=1;UI.resHint(el);}
