// ============================================================ what skills cost. There are no mana potions, so this has to carry a fight on its own
// the cost at skill level 0, by hand for every skill. A plain attack costs so little that you can hold it down. What clears a whole pack costs more, and what sets off damage that is already there costs little
// then it grows: 4% for every skill level, 8% for every upgrade you picked, and shards add their own part (GLMANA)
const COSTS={
  // plain attacks, for the left button
  spark:2.2,fbolt:1.1,ball:2,flame:.4,cinder:1.1,slash:1.2,cleave:1.2,slam:2.4,vblades:1.5,fangs:1,sslash:2,tknife:1.3,dstrike:1.5,sbash:1.8,gcleave:2.4,smite:1.8,ray:2.1,sbolt:1,sspark:4,bshard:1.2,arrow:1,viper:1.6,
  // the slow ones with a wind-up
  spear:6,magma:6,execute:5,assn:5,dcut:5.5,splitter:5.5,bspear:6,
  // what you use all the time
  arc:4.5,strike:9,nova:8,wave:8,orb:12,meteor:13,cyclone:8,fjump:8,leap:9,harrow:13,lance:8,knives:7,pblades:4,clones:12,flash:2.8,srush:8,wwind:2.4,faxes:8,sthrow:8,eleap:9,fissure:12,hnova:6.5,halo:8,guardian:8,raise:7,smages:10,sarrow:5,earrow:5,multi:9,pods:6.5,trap:5.5,
  // sets off what is already there
  combust:7,vburst:7,cexp:6,
  // the ones with a long wait
  tempest:17,blizzard:14,field:12,rain:12,phoenix:13,inferno:15,glacier:17,sunfall:18,well:12,guard:12,grip:7,quake:15,swarm:12,doom:16,gas:11,smoke:9,myriad:18,frenzy:17,mark:12,rampage:10,swall:9,fslam:14,cata:16,warcry:7,hground:11,dawn:17,barrier:10,wrath:12,bless:11,host:16,hammer:15,golem:11,wither:8,pact:6,arain:17,hex:8,serve:12,prey:7,
};
const upsOn=id=>[0,1,2].reduce((n,t)=>n+(up(id,t)?1:0),0);
const manaOf=id=>(COSTS[id]??SKILLS[id].mana)*(1+.04*(prog.ranks[id]||0))*(1+.08*upsOn(id))*(onPath('auto')&&!onPath('auto',2)?1.4:1);
// gear that takes mana off can never take more than two thirds of it
const lessCost=(c,s=ST)=>Math.max(c/3,c-flatLess(s));
const costTxt=c=>c<=0?'0':c<10?String(+c.toFixed(1)):String(Math.round(c));
const manaRegen=(lv,mreg)=>(7+lv*.13)*(1+mreg/100);
// ---- the middle of the talent tree: mana for every hero, one step from the start
const MANAC='#6fa4ff';
// every hit gives back this much of all your mana, in percent. No limit per second: many enemies hit is a lot of mana, one lone boss is little
const leechHit=()=>(hasTal('mana.a')?.5:0)+(hasTal('mana.b')?.3:0);
// a slow, heavy blow on one enemy would get next to nothing that way. So the first hit of such a skill counts for more: the slower the skill, the more. A miss gives nothing
const HITW=.13,LEECHONE=new Set(['breaker','impale','snipe','execute','assn','splitter','dcut','bspear','hammer','doom','sentence']),leechW=id=>LEECHONE.has(id)?clamp(Math.round((SKILLS[id].cd+(SKILLS[id].wind||0))/HITW),1,12):1;
function leechCast(id){const w=leechW(id);if(w>1){P.lwN=w;P.lwT=G.t+1.5;}}
function manaLeech(){const k=leechHit();if(!k||!P||ST.sp.blood)return;let w=1;if(P.lwN>1){if(P.lwT>G.t)w=P.lwN;P.lwN=0;}const n=ST.maxMana*k/100*w;gaveBack(1,n);P.mana=Math.min(ST.manaCap,P.mana+n);}
