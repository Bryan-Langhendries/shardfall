// ============================================================ characters made by artists: skinned, animated, drawn as crowds
// The models and their movements come from the game Flare (CC BY-SA 3.0) and Grab3D (CC0). art/export.py turns the originals into assets/models.json
const RAW={};// filled by loadArt() before the first frame
const b64=s=>{if(typeof s!=='string')return new Uint8Array(s.buffer);if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return u;};
const half1=h=>{const e=(h>>10)&31,f=h&1023,s=h&32768?-1:1;return e?s*Math.pow(2,e-15)*(1+f/1024):s*Math.pow(2,-14)*f/1024;},HALF=Float32Array.from({length:65536},(_,i)=>half1(i)),half=h=>HALF[h];// every value worked out once
async function loadArt(){
  const j=await msJson('assets/models.json');Object.assign(RAW,j);
  let got=0;const tex=n=>new Promise((ok,no)=>{const i=new Image();i.onload=async()=>{msStep(.44+.34*++got/(SURF.length*2+6));if(!document.hidden)try{await Promise.race([i.decode(),new Promise(r=>setTimeout(r,4000))]);}catch(e){}const t=new THREE.Texture(i);t.flipY=true;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true;ok(t);};i.onerror=no;i.src='assets/'+n;});
  const surf=async(n,c)=>{const t=await tex(n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=c?THREE.sRGBEncoding:THREE.LinearEncoding;return t;};R3.surf={};
  msStep(.44);R3.maps={};await Promise.all([...SURF.map(async k=>{R3.surf[k]=await surf(k,1);}),...SURF.map(async k=>{R3.surf[k+'_n']=await surf(k+'_n',0);}),...['fire','earth','air','water'].map(async k=>{R3.maps[k]=await tex(`wyvern_${k}.jpg`);}),...['d','n'].map(async k=>{const t=await tex('hero_'+k+'.jpg');t.encoding=THREE.LinearEncoding;t.anisotropy=8;R3.maps['hero_'+k]=t;})]);
}
const SURF=['tiles','brick','cracked','forest','gravel','marble','rock','dirt','cliff'];
// ground of each act: main surface, patches, wall, and how many units one picture covers. 6 is the town
const GROUND=[["brick","dirt","brick",4.4,9,3.6,1.5],['tiles','cracked','cliff',7,9,6,.4],['cracked','gravel','rock',10,6,7,.3],['forest','tiles','cliff',8,7,6,.8],['gravel','rock','rock',6,12,8,.7],['marble','cracked','marble',9,9,6,.6],["tiles","dirt","brick",5,9,3.6,.8]];
// what each material is made of, read from the name the artist gave it. This picks the surface detail in the shader
const MATCLS=[[/\|Star$/,11],[/\|Eye$/,12],[/\|Trim$/,1],[/crystal|gem|ember|lilac|liquid/i,7],[/chain$/i,8],[/steel|metal|silver|iron|gold|brass|blade|gray|shiny|dull/i,1],[/fur|hair|hay|straw/i,5],[/bone|teeth|horn/i,3],[/stone|rock|marble|cave|plaster|testa/i,10],[/wood|bark|fence/i,6],[/chitin|scale/i,8],[/skin/i,4],[/bloody/i,9]];
const clsOf=n=>{for(const [r,c] of MATCLS)if(r.test(n))return c;return 2;};
// frames of each performance: [first, count]
const RAW_MOVES={idle:[0,8],run:[8,12],att:[20,8],cast:[28,6],die:[34,6],walk:[40,8]},HERO={idle:[0,8],run:[8,12],att:[20,8],cast:[28,6],shoot:[28,6],die:[34,6],walk:[40,8],guard:[48,8]},HUMAN={idle:[0,4],run:[4,8],att:[12,4],die:[18,6],cast:[24,4],shoot:[28,4]},SKELE={idle:[0,4],run:[4,8],att:[12,4],cast:[16,4],die:[22,6],shoot:[28,4]},
  GOBL={idle:[0,4],run:[4,8],att:[28,4],cast:[8,4],die:[42,6]},STAND={idle:[0,4]},BEAST={idle:[6,2],run:[8,8],walk:[0,8]};
const MOVES={antlion:{idle:[0,4],run:[4,8],att:[12,4],cast:[12,4],die:[18,6]},zombie:{idle:[0,4],run:[4,8],att:[12,4],cast:[16,4],die:[22,6]},goblin:GOBL,hob:GOBL,archer:SKELE,smage:{...SKELE,shoot:[16,4]},skel:SKELE,sknight:SKELE,smhigh:SKELE,socc:SKELE,
  minotaur:{idle:[0,8],run:[8,8],att:[16,8],cast:[32,8],die:[40,8]},wyvern:{idle:[0,8],run:[8,8],att:[24,8],cast:[24,8],die:[48,8]},stealth:{idle:[0,4],run:[4,8],att:[44,4],cast:[24,4],die:[16,6]},golem:BEAST,wolf:BEAST,man:HERO,woman:HERO,rogue:{...HERO,throw:[56,6]}};
// who wears which model. s size, st stride in model units per run cycle, c colours by material name, hide parts to leave out, map picture, glow
const LOOK={
  gnasher:{m:'antlion',s:1.25,st:2.2,c:{Chitin:'#7d8a3c'}},
  husk:{m:'zombie',s:1.22,st:2.8,c:{Skin:'#8f9a86',Rags:'#4b4036',Rags2:'#3a3d49',Bloody:'#6e1410'}},
  spitter:{m:'wyvern',s:.72,st:3,map:'earth',fly:-.25},
  brute:{m:'minotaur',s:1.24,st:3.4,c:{Skin:'#a98563',SkinNoNormal:'#a98563',Fur:'#5b3322'}},
  bloater:{m:'zombie',s:1.28,st:2.2,fat:.24,c:{Skin:'#a9b04a',Rags:'#5c4a26',Rags2:'#4a3f2a',Bloody:'#8a7a18'},gl:['Bloody',.8,'#b8d020']},
  hexer:{m:'smage',s:1.2,st:2.8,c:{Bone:'#b9ad92',ChitinArmor:'#4a2f66',LegCloth:'#3d1d52',Crystal:'#ff50e0'}},
  leaper:{m:'wolf',s:1.02,st:3.6,lean:1},
  archer:{m:'archer',s:1.16,st:2.8,c:{Bone:'#c4b894',ChitinArmor:'#6d5b43',LegCloth:'#4d3d2c'}},
  shaman:{m:'goblin',s:1.42,st:2.4,c:{Skin:'#5f8a3a',Hair:'#c93a20',Rags:'#4a3428'}},
  wisp:{m:'stealth',s:1.12,st:3,fly:.12,ghost:'#7fd0ff',c:{ShadowStealth:'#16202c'}},
  goblin:{m:'hob',s:1.5,st:2.2},
  legion:{m:'skel',s:1.12,st:2.8,c:{Bone:'#c4b894',ChitinArmor:'#55606e',Fur:'#2f2a3a','Steel.001':'#9fc4e8',Steel:'#6b7078'}},
  regent:{m:'sknight',s:2.5,st:2.8,c:{Bone:'#d8c8a4',ChitinArmor:'#3a2a4c',Fur:'#2a1626',Feather:'#a01c5a',Steel:'#6a6474','Steel.001':'#e070ff'}},
  choir:{m:'smhigh',s:2.6,st:2.8,fly:.3,c:{Bone:'#9fc0ba','Black.001':'#0c2a33',Fur:'#113642',Leather:'#1d3c3e',Metal:'#5fa8a0',Silver:'#8fc4c8','SteelRough.001':'#1c3a44','Steel.001':'#4a7078','Steel.002':'#5ff0ff'}},
  maw:{m:'wyvern',s:2.6,st:3.4,map:'fire',fly:-1.2},
  weaver:{m:'antlion',s:4.1,st:2.2,c:{Chitin:'#a9b494'}},
  colossus:{m:'golem',s:2.05,st:3.2,lean:1,tint:'#9fc6e4'},
  breaker:{m:'sknight',s:3.5,st:2.8,c:{Bone:'#1d1a1c',ChitinArmor:'#d8cdb8',Fur:'#5c0a14',Feather:'#ff2438',Steel:'#3a3436','Steel.001':'#ff5a50'}},
  sovereign:{m:'socc',s:2.8,st:2.8,fly:.35,c:{Bone:'#8f86b4',Fur:'#1a0f30',Silver:'#6a5aa0','Steel.001':'#3c3560','Steel.002':'#c070ff'}},
  king:{m:'man',s:3.05,st:5.7,fit:'T0 L0 A0 c5 G0 g4 B0 b3 h2 x1 k4 p2 w8',c:{cloth:'#2a2038',cloth2:'#17111f',trim:'#d8b868',star:'#b9b2c6',steel:'#a29bb0',chain:'#6c6878',leather:'#221a2a',linen:'#3a3046',gem:'#d49bff',eye:'#e0b8ff',dark:'#050308',horn:'#d8d0c0',skin:'#0a080e',hair:'#0a080e'}}, // a suit of royal plate with nobody inside
  h_storm:{m:'man',s:1.36,st:5.7,gear:1},h_ember:{m:'woman',s:1.38,st:5.6,gear:1},h_void:{m:'man',s:1.42,st:5.7,gear:1,melee:1,fist:[50,48,46,56]},h_hunt:{m:'woman',s:1.36,st:5.8,gear:1},h_rogue:{m:'rogue',s:1.36,st:6.6,gear:1,melee:1,lean0:.12},h_sun:{m:'woman',s:1.36,st:5.6,gear:1},h_necro:{m:'woman',s:1.36,st:5.6,gear:1},h_war:{m:'war',s:1.5,st:5.7,gear:1,melee:1,fist:[48,46,44,56]}, // coloured by what they wear, see 5b-gear.js
  ghost:{m:'rogue',s:1.36,st:6.6,fit:'f0 h1 d1 T0 L0 A0 c7 G0 g2 B0 w2 Ow2',ghost:'#0a4438',cells:62,c:{cloth:'#0c1614',cloth2:'#080e0d',linen:'#101a18',leather:'#0a1210',steel:'#3f6a60',trim:'#1c332e',skin:'#0c1816',hair:'#080c0c',gem:'#40e0b8',eye:'#7affd8',dark:'#050808'}}, // a clone made of smoke
  snuffer:{m:'stealth',s:3.3,st:3,fly:.2,ghost:'#ff9a30',c:{ShadowStealth:'#1a1410'}},
  // people who live in town: the same bodies in other clothes. fit names the parts, c their colours
  v_a:{m:'man',s:1.3,st:2.6,fit:'f0 r0 c6 P0 g0 b1',c:{cloth:'#5c4634',cloth2:'#4a3426',linen:'#b0a080',leather:'#5a3c26',skin:'#c08a68',hair:'#3a2616'}},
  v_b:{m:'woman',s:1.3,st:2.5,fit:'f0 r1 c6 P0 g0 b1',c:{cloth:'#35606a',cloth2:'#35505c',linen:'#c8bc9c',leather:'#6a4428',skin:'#d0a080',hair:'#6a3418'}},
  v_c:{m:'man',s:1.34,st:2.6,fit:'f0 r1 d0 c6 P0 g1 b1',c:{cloth:'#4c5a38',cloth2:'#3e4a30',linen:'#a08c68',leather:'#4a3828',skin:'#a87454',hair:'#7a746a'}},
  v_d:{m:'woman',s:1.28,st:2.5,fit:'f0 r0 c1 P0 g0 b1',c:{cloth:'#7a4a30',cloth2:'#4a3226',trim:'#a08a5c',linen:'#c8bc9c',leather:'#4a3020',skin:'#8a5c44',hair:'#1c1614'},dull:1},
  n_smith:{m:'woman',s:1.42,st:2.6,fit:'f0 r1 c6 P0 G0 g2 b1 q1 q2',c:{cloth:'#7a3420',cloth2:'#4a4038',linen:'#b8a888',leather:'#4a3020',skin:'#b87a58',hair:'#8a3a18',steel:'#8a8e98',trim:'#b08848'}},
  n_trader:{m:'man',s:1.36,st:2.6,fit:'f0 r0 d0 c1 P0 g0 b1 h3',c:{cloth:'#2c6a48',cloth2:'#5a2c50',trim:'#d8b45a',leather:'#4a3020',skin:'#c08a66',hair:'#c8c0b0',gem:'#50d890'}},
  n_sage:{m:'woman',s:1.36,st:2.6,fit:'f0 r0 c1 P0 G0 g3 b1 h3 k1',c:{cloth:'#6a58a8',cloth2:'#2e2850',trim:'#c8c0e0',leather:'#4a4060',skin:'#9a6a50',hair:'#d8d4e0',gem:'#b898ff',eye:'#b898ff'}},
  n_sister:{m:'woman',s:1.36,st:2.6,fit:'f0 r0 c1 P0 G0 g3 b1 h3 k1',c:{cloth:'#9c8e74',cloth2:'#7a4e2c',trim:'#e0b85a',leather:'#6a4a30',skin:'#c89478',hair:'#7a4a28',gem:'#ffd070',eye:'#ffd890'}},
  n_keeper:{m:'woman',s:1.36,st:2.6,fit:'f0 r1 c1 P0 G0 g3 b1',c:{cloth:'#8a5a20',cloth2:'#2f3a48',trim:'#e8b860',linen:'#c8bc9c',leather:'#4a3828',skin:'#a87050',hair:'#d8d2c8',gem:'#ffc060',eye:'#ffd890'}},
  n_host:{m:'man',s:1.42,st:2.6,fit:'f0 r1 d0 c6 P0 g1 b1',c:{cloth:'#6a3a2c',cloth2:'#5c4a34',linen:'#7a6448',leather:'#5a3a24',skin:'#b87c5c',hair:'#8a4a24'}},
  n_captain:{m:'man',s:1.42,st:2.6,fit:'f0 r1 d0 c3 L0 A0 G0 g4 B0 b2 k1 w5',c:{cloth:'#9a2824',cloth2:'#3a2c30',trim:'#c89c4c',steel:'#8e939e',leather:'#4a3222',skin:'#b88464',hair:'#3a2818',gem:'#ff6a50'}},
};
// scenery and things on the ground
const STUFF={
  statue:{m:'s_statue',s:1,c:{WhiteMarble:'#8d8a92'}},brazier:{m:'s_brazier',s:1,c:{RustySteel:'#5a4638',Embers:'#ff8a30'}},candles:{m:'s_candles',s:.95,c:{Gold:'#7a5c2e',Candle:'#ffcf8a',Black:'#ffb040'},gl:['Black',3,'#ffb040']},
  pillar:{m:'s_pillar',s:.92,c:{Rock:'#8a868c'}},stump:{m:'s_stump',s:.8,c:{Rock:'#8a868c'}},bones:{m:'s_bones',s:1,c:{Bone:'#a89c80'}},bones2:{m:'s_bones2',s:1,c:{Bones:'#a89c80'}},rubble:{m:'s_rock',s:.42,c:{Rockface:'#8a868c'}},rub1:{m:'s_rub1',s:.8,c:{Cave:'#8a868c'}},rub2:{m:'s_rub2',s:.8,c:{Cave:'#8a868c'}},
  stal:{m:'s_stal',s:1,c:{Cave:'#86848c'}},stal2:{m:'s_stal2',s:1,c:{Cave:'#86848c'}},tree:{m:'s_tree',s:1,c:{Bark:'#4a3c30'}},grave:{m:'s_grave',s:1,c:{Stone:'#7a7a80'}},cross:{m:'s_cross',s:1,c:{Stone:'#7a7a80'}},shroom:{m:'s_shroom',s:1,c:{Shroom:'#7fae8a'}},
  banner:{m:'s_banner',s:1,flat:'#8f8a86'},barrel:{m:'s_barrel',s:1,c:{Wood:'#6b4a2e',Brass:'#5a4a3a'}},crate:{m:'s_crate',s:1,c:{Wood:'#74553a'}},shelf:{m:'s_shelf',s:1,c:{Marble:'#5c4632'}},lectern:{m:'s_lectern',s:1,c:{Wood:'#5a3f28'}},altar:{m:'s_altar',s:1,c:{Cloth:'#6a2028','Cloth.001':'#b08a40',Marble:'#77757c'}},barrier:{m:'s_barrier',s:1,c:{FenceMat:'#5a4632',StoneMat:'#77757c'}},
  chest:{m:'s_chest',s:1.5,c:{Wood:'#6a4226',Brass:'#b08a44'}},stall:{m:'s_stall',s:1},tent:{m:'s_tent',s:1.1,c:{Straw:'#7a6a3c',Fur:'#4a3a2c',Hide:'#8a6a4a',Bark:'#4a3826'}},wood:{m:'s_wood',s:1,c:{Wood:'#8a6a48',Bark:'#4a3826'}},campfire:{m:'s_fire',s:.8,c:{Rockface:'#77757c',Wood:'#5a3a24',Bark:'#33241a'},gl:['Wood',.5,'#c0461a']},
  cart:{m:'s_cart',s:1.2},well:{m:'s_well',s:1},cauldron:{m:'s_cauldron',s:1,gl:['Soup',.7,'#5fae3a']},hay:{m:'s_hay',s:1},bags:{m:'s_bags',s:.8},house:{m:'s_house',s:1,gl:['Windows',1.5,'#ffb050']},smithy:{m:'s_smithy',s:1,gl:['Windows',1.5,'#ffb050']},house2:{m:'s_house2',s:1,gl:['Windows',1.5,'#ffb050']},house3:{m:'s_house3',s:1},inn:{m:'s_inn',s:1,gl:['Windows',1.7,'#ffb050']},belltower:{m:'s_bell',s:1,gl:['Windows',1.4,'#ffb050']},bench:{m:'s_bench',s:1},arms:{m:'s_arms',s:1},pack:{m:'s_package',s:1},feast:{m:'t_table',s:1,c:{WoodPlank:'#7a5a3a',Wood:'#54402c',Straw:'#9a7c48',Bread:'#a8713a',Clay:'#8a5638',Paper:'#c8a858',Wax:'#d8caa2',Flame:'#ffc060'},gl:['Flame',4,'#ffb050']},
  // the city, made in art/city.py
  cwall:{m:'c_cwall',s:1,c:{Stone:'#8a8790',StoneIn:'#6d6a72'}},ctower:{m:'c_ctower',s:1,c:{Stone:'#8a8790',StoneIn:'#6d6a72',Roof:'#33566a',RoofR:'#27424f',Cloth:'#7c2f26',Gold:'#d8b058',Iron:'#3a3632',Glow:'#ffb658'},gl:['Glow',1.7,'#ffb050']},keep:{m:'c_keep',s:1,c:{Stone:'#8a8790',StoneIn:'#6d6a72',Roof:'#33566a',RoofR:'#27424f',Cloth:'#7c2f26',Gold:'#d8b058',Iron:'#3a3632',Wood:'#4a3424',Glow:'#ffb658'},gl:['Glow',1.7,'#ffb050']},
  valtar:{m:'c_valtar',s:1,c:{Stone:'#4c4648',StoneIn:'#38323a',Horn:'#8a7a68',Iron:'#7a5a34',Rune:'#ff3a2a'},gl:['Rune',1.5,'#ff2a1a']},
  cgate:{m:'c_cgate',s:1,c:{Stone:'#8a8790',StoneIn:'#6d6a72',Roof:'#33566a',RoofR:'#27424f',Cloth:'#7c2f26',Gold:'#d8b058',Iron:'#4a4640',Glow:'#ffb658'},gl:['Glow',2.6,'#ffb050']},chapel:{m:'c_chapel',s:1,c:{Stone:'#a29a90',StoneIn:'#7d766e',Roof:'#7a4436',RoofR:'#5a3228',Gold:'#d8b058',Wood:'#4a3424',Glow:'#ffd890'},gl:['Glow',1.9,'#ffcf80']},
  dummy:{m:'c_dummy',s:1.1,c:{Straw:'#b0904e',Wood:'#5e432c',Leather:'#5a3a24',Cloth:'#9a8a68',Paint:'#a83a2a',PaintB:'#d8ccb0'}},oak:{m:'c_tree',s:1.15,c:{Bark:'#4a3626',Leaf:'#3f5a2c',LeafB:'#55702f'}},bed:{m:'c_bed',s:1,c:{Stone:'#807a72',Soil:'#33261c',Leaf:'#46652f',LeafB:'#5d7a38',Bloom:'#c8503a',BloomB:'#e0b050'}},hedge:{m:'c_hedge',s:1,c:{Leaf:'#35502a',LeafB:'#45622f'}},
  flag:{m:'c_flag',s:1,c:{Stone:'#8a8790',StoneIn:'#6d6a72',Wood:'#54402c',Iron:'#3a3632',Cloth:'#7c2f26',Gold:'#d8b058'}},sign:{m:'c_sign',s:1,c:{Wood:'#5e432c',Iron:'#3a3632',Gold:'#d0a040',Paper:'#e0d6be',Glow:'#ffb658'},gl:['Glow',2.8,'#ffb050']},fence:{m:'c_fence',s:1,c:{Wood:'#6a4c32'}},
  // Lanternrest, made in art/town.py. An act's trophy stands on a plinth whose lantern burns in the colour of that act
  plinth:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#6a5230',Iron:'#38332f',Glow:'#26221e'}},
  lit1:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#ff5a4a'},gl:['Glow',2.8,'#ff5a4a']},trophy1:{m:'t_trophy1',s:1.75,c:{Bone:'#a08e6c',Dark:'#1a1216',Horn:'#4a3a34',Gold:'#c89a40',Gem:'#ff5a4a'},gl:['Gem',2.2,'#ff5a4a']},
  lit2:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#4fe0ee'},gl:['Glow',2.8,'#4fe0ee']},trophy2:{m:'t_trophy2',s:1.6,c:{Shell:'#6f9490',Gem:'#4fe0ee'},gl:['Gem',1.5,'#4fe0ee']},
  lit3:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#ff8a2a'},gl:['Glow',2.8,'#ff8a2a']},trophy3:{m:'t_trophy3',s:1.4,c:{Bone:'#7e6a50',Tooth:'#c8b890',Horn:'#5a2c1c',Gem:'#ff8a2a'},gl:['Gem',2.6,'#ff8a2a']},
  lit4:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#8dff5a'},gl:['Glow',2.8,'#8dff5a']},trophy4:{m:'t_trophy4',s:1.45,c:{Chitin:'#5a6a3a',Silk:'#8f947c',Thread:'#c0c4a8',Gem:'#8dff5a'},gl:['Gem',2.4,'#8dff5a']},
  lit5:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#8fc8ff'},gl:['Glow',2.8,'#8fc8ff']},trophy5:{m:'t_trophy5',s:1.6,c:{Rock:'#5a6470',Ice:'#6f9fc0',Gem:'#8fc8ff'},gl:['Gem',1.8,'#8fc8ff']},
  lit6:{m:'t_plinth',s:1,c:{Stone:'#8d8780',Brass:'#b8863a',Iron:'#38332f',Glow:'#c070ff'},gl:['Glow',2.8,'#c070ff']},trophy6:{m:'t_trophy6',s:1.65,c:{Dark:'#1c1628',Gold:'#b08a48',Gem:'#c070ff'},gl:['Gem',2.4,'#c070ff']},
  waterwell:{m:'t_well',s:1,c:{Stone:'#807a72',Wood:'#5e432c',RoofTiles:'#7a4030',Iron:'#46423e',Rope:'#a08a5a',Water:'#2c4a5a'}},
  biglantern:{m:'t_lantern',s:1,c:{Stone:'#8d8780',StoneIn:'#6e6962',Iron:'#3a3632',Brass:'#a07a38',Glow:'#ffb658'},gl:['Glow',2.6,'#ffb050']},post:{m:'t_post',s:1,c:{Stone:'#807a72',WoodPost:'#54402c',Iron:'#38332f',Glow:'#ffb658'},gl:['Glow',2.8,'#ffb050']},
  waygate:{m:'t_gate',s:1,c:{Stone:'#8a8a90',StoneIn:'#66666e',Rune:'#7fdcff'},gl:['Rune',2.6,'#5cc8ff']},hearth:{m:'t_hearth',s:1,c:{Stone:'#7d7670',StoneIn:'#5c5650',Coal:'#2a1d18',Glow:'#ff8a30',Iron:'#46423e',Wood:'#5e432c',Leather:'#4a2f20',Water:'#39505c'},gl:['Glow',3,'#ff7a20']},
  shed:{m:'t_shed',s:1,c:{Stone:'#7d7670',Wood:'#5e432c',RoofTiles:'#7a4030'}},board:{m:'t_board',s:1,c:{Stone:'#7d7670',Wood:'#5a402a',WoodPlank:'#7a5a3a',RoofTiles:'#4d5a62',Paper:'#d8caa2',Seal:'#a02c2c',Ink:'#7a6a50',Iron:'#38332f',Glow:'#ffb658'},gl:['Glow',2.8,'#ffb050']},
  study:{m:'t_study',s:1,c:{WoodPlank:'#6a4c32',Wood:'#54402c',Carpet:'#7a2f38',CarpetIn:'#2f4a4e',Iron:'#38332f',Glow:'#ffb658'},gl:['Glow',2.8,'#ffb050']},desk:{m:'t_desk',s:1,c:{WoodPlank:'#7a5a3a',Wood:'#54402c',BookA:'#7a2f38',BookB:'#35566e',BookC:'#4a6a40',Paper:'#dccfae',Wax:'#d8caa2',Flame:'#ffc060'},gl:['Flame',4,'#ffb050']},
  guard:{m:'t_guard',s:1,c:{Wood:'#5e432c',Straw:'#a88a50',Leather:'#4a2f20',Iron:'#6a6e76',Brass:'#a07a38'}},slab:{m:'t_slab',s:1,c:{Stone:'#8d8780',StoneIn:'#6e6962'}},cloths:{m:'t_cloths',s:1,c:{BookA:'#8a3038',BookB:'#2f6a72',Carpet:'#b08a40',Straw:'#9a7c48',Fruit:'#b8402c',FruitB:'#8aa03c',Clay:'#8a5638'}},
  cache:{m:'s_chest',s:1.6,rim:1,c:{Wood:'#2c1a24',Brass:'#a83a50'}},shrine:{m:'s_altar',s:1.05,rim:1,c:{Cloth:'#2a2632','Cloth.001':'#8a7a58',Marble:'#77757c'}},
  l_weapon:{m:'l_weapon',s:1,rim:1,c:{ClothWrap:'#6a4a34',Wood:'#7a5a3c','Crystal.001':'#9adfff'}},l_armor:{m:'l_armor',s:1,rim:1,c:{Steel:'#8a8e98','WhiteCloth.001':'#5a4a3a','Leather.001':'#4a3222'}},l_boots:{m:'l_boots',s:1,rim:1},l_ring:{m:'l_ring',s:1,rim:1,c:{RoughSteel:'#d8b860',BlackenedIron:'#7a5a2a'}},l_helm:{m:'l_helm',s:1,rim:1,c:{Steel:'#8a8e98',SteelDull:'#5c606a'}},l_gloves:{m:'l_gloves',s:1,rim:1,c:{Steel:'#8a8e98','Leather.001':'#4a3222'}},l_amulet:{m:'l_amulet',s:1,rim:1},
};
Object.assign(LOOK,STUFF);
const DRESS=[['statue','candles','bones','banner','shelf','barrel','lectern'],['statue','candles','bones','banner','barrel','shroom','rub2'],['bones','bones2','candles','barrier','rub1','banner','statue'],['tree','shroom','grave','cross','bones','stal','tree'],['stal','stal2','rub1','rub2','bones','stal','tree'],['stal2','candles','statue','bones2','rub1','altar','bones'],['barrel','crate','bags','hay','wood','barrel','crate']];
const N3=`vec4 nz(vec3 x){vec3 i=floor(x),w=fract(x);vec3 u=w*w*w*(w*(w*6.-15.)+10.),d=30.*w*w*(w*(w-2.)+1.);
#define HH(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5453)
float a=HH(vec3(0)),b=HH(vec3(1,0,0)),c=HH(vec3(0,1,0)),e=HH(vec3(1,1,0)),f=HH(vec3(0,0,1)),g=HH(vec3(1,0,1)),h=HH(vec3(0,1,1)),k=HH(vec3(1,1,1));
float k1=b-a,k2=c-a,k3=f-a,k4=a-b-c+e,k5=a-c-f+h,k6=a-b-f+g,k7=-a+b+c-e+f-g-h+k;
return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}\n`;
// the same body with far fewer triangles, for slower computers: vertices that share a small cell and a bone become one
function thin(P,J,idx,cells){let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const k=i%3;if(P[i]<lo[k])lo[k]=P[i];if(P[i]>hi[k])hi[k]=P[i];}
  const s=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/cells,at=new Map(),to=i=>{const k=((((P[i*3]-lo[0])/s|0)*128+((P[i*3+1]-lo[1])/s|0))*128+((P[i*3+2]-lo[2])/s|0))*256+J[i*4],v=at.get(k);if(v!==undefined)return v;at.set(k,i);return i;};
  const seen=new Set(),out=[];for(let i=0;i<idx.length;i+=3){const a=to(idx[i]),b=to(idx[i+1]),c=to(idx[i+2]);if(a===b||b===c||a===c)continue;const m=Math.min(a,b,c),M=Math.max(a,b,c),k=(m*65536+M)*65536+(a+b+c-m-M);if(seen.has(k%9007199254740881))continue;seen.add(k%9007199254740881);out.push(a,b,c);}
  return new Uint16Array(out);}
// the heroes and the people of the town have a picture with the grain of skin, hair, cloth and leather. Metal borrows its shine from a sky that is not there
const HEROGL='uniform sampler2D tHero;uniform sampler2D tHeroN;uniform float uT;varying vec2 vU;vec3 hd;bool pic;\n',
  HEROC=`{pic=vU.x<.625||vU.y>.2;hd=vec3(.5,.8,.5);vec3 b0=vC4.rgb;float ao2=smoothstep(.05,.95,vO.x);if(pic){hd=texture2D(tHero,vU).rgb;dS*=cl==8?1.:0.;float k=hd.r*2.;
      if(cl==4){b0*=pow(k,1.7);b0*=mix(vec3(1.),vec3(1.12,.74,.70),clamp((hd.b-.5)*2.4,0.,1.));}else if(cl==12){b0=mix(vec3(hd.r)*vec3(.72,.70,.68),vC4.rgb*(.25+hd.r*2.2),smoothstep(.35,.75,hd.b));}else b0*=cl==5?pow(k,2.2):pow(k,1.5);}
      else b0*=cl==13?.20+.22*dN.x:cl==1||cl==11?.88+.24*dN.x:cl==7?.8+.5*dN.x:.78+.44*dN.x;
      if(cl==8){vec2 q=vR.zy*vec2(30.,34.);q.x+=mod(floor(q.y),2.)*.5;vec2 f=vec2(fract(q.x)-.5,1.-fract(q.y));b0*=mix(1.3,.28,smoothstep(.22,.60,length(f*vec2(1.,.62))));}
      b0*=mix(cl==4?vec3(.42,.24,.2):vec3(.2,.18,.22),vec3(1.),ao2);b0*=.8+.2*clamp(vR.y*.9,0.,1.);diffuseColor.rgb=mix(b0,vec3(.16,.36,.52),vA.w*.72);}`,
  HERON=`
      if(pic&&uDet>.5&&cl!=12){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0),T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B)),sc=d==0.?0.:faceDirection*inversesqrt(d);vec3 mn=texture2D(tHeroN,vU).xyz*2.-1.;normal=normalize(T*mn.x*sc+B*mn.y*sc+normal*mn.z);}`,
  HEROE=`if(cl==1||cl==11||cl==8){vec3 rv=reflect(-normalize(vViewPosition),normal);float sk=smoothstep(-.15,.75,rv.y),ln=smoothstep(.10,.0,abs(rv.y-.12))*.5+pow(max(0.,rv.y*.6+rv.x*.55+.25),9.)*.9;totalEmissiveRadiance+=vC4.rgb*(.05+sk*.22+ln*(cl==8?.35:1.))*(cl==11?.8:.62)*smoothstep(.1,.9,vO.x);
      if(cl==11){float w=vR.y*3.2+vR.z*1.3-uT*.55;totalEmissiveRadiance+=(.5+.5*cos(6.2832*(w*.35+vec3(0.,.33,.67))))*(.05+.30*pow(.5+.5*sin(w*3.),14.));}}
    if(cl==13){float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 rv=reflect(-normalize(vViewPosition),normal);float e=pow(1.-nv,1.5),q=smoothstep(.2,.9,rv.y)*.55+.45*pow(max(0.,sin(rv.x*5.+rv.y*3.+vR.y*7.)),6.);totalEmissiveRadiance+=vC4.rgb*(.05+.75*e+.34*q)+vec3(.55,.75,.9)*(pow(max(0.,rv.y*.7+rv.x*.5+.2),12.)*1.1+e*e*.35);}`;
// one outfit cut out of a wardrobe, for people who never change clothes
const FITC={cloth:'#6a5a48',cloth2:'#40382e',linen:'#b0a488',leather:'#4a3424',steel:'#80848e',chain:'#70747e',scale:'#6a6e78',trim:'#a08a5c',star:'#c0bac8',dark:'#1c1a20',gem:'#80c0ff',glass:'#80c0ff',eye:'#6a8a9a',horn:'#5c5048',wood:'#6a4a30',skin:'#c08a68',hair:'#3a2616'};
const matsOf=R=>R.m instanceof Uint16Array?R.m:b64(R.m); // the Rogue carries more materials than one byte can count
function fitted(L){const R=RAW[L.m],on=new Set(L.fit.split(' ')),I=new (R.big?Uint32Array:Uint16Array)(b64(R.i).buffer),mi=matsOf(R),keep=R.mats.map(m=>on.has(m[0].split('|')[0])),at=new Map(),ix=[];for(const i of I){if(!keep[mi[i]])continue;let k=at.get(i);if(k===undefined)at.set(i,k=at.size);ix.push(k);}
  const from=[...at.keys()],cut=(s,T,w)=>{const a=new T(b64(s).buffer),o=new T(from.length*w);from.forEach((f,i)=>{for(let k=0;k<w;k++)o[i*w+k]=a[f*w+k];});return o;};
  return{...R,v:from.length,p:cut(R.p,Uint16Array,3),n:cut(R.n,Int8Array,3),m:Uint16Array.from(from,f=>mi[f]),ao:cut(R.ao,Uint8Array,1),j:cut(R.j,Uint8Array,4),w:cut(R.w,Uint8Array,4),uv:cut(R.uv,Uint16Array,2),i:new Uint16Array(ix)};}
// the recorded fists are clenched so tight that every handle runs through the fingers. Here the fingers are opened until they lie around it. L.fist: the angles of the three joints, and of the thumb
const FINGERS=n=>n===18?[[1,2,3,4],[5,6,7,8],[9,10,11],[12,13,14,15],[16,17,18]]:[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
function handsRound(F,R,L){const rog=L.m==='rogue',n=rog?18:20,w=R.b*12,M=(f,b)=>{const k=f*w+b*12;return new THREE.Matrix4().set(...F.subarray(k,k+12),0,0,0,1);},ang=L.fist||[60,54,50,64],R0=f=>f;
  for(const hb of [10,rog?32:34]){const rel={};for(const c of FINGERS(n)){let par=hb;c.forEach((q,i)=>{const j=hb+q,r=M(0,par).invert().multiply(M(0,j)),rq=new THREE.Quaternion().setFromRotationMatrix(r);if(rq.w<0)rq.set(-rq.x,-rq.y,-rq.z,-rq.w);const a=2*Math.acos(Math.min(1,rq.w)),thumb=c[0]===n-(rog?2:3),want=thumb?(i===2?ang[3]/57.3:a):i<3?ang[i]/57.3:a;
        if(a>.05&&Math.abs(want-a)>.01){const v=new THREE.Vector3(rq.x,rq.y,rq.z).normalize(),t=new THREE.Vector3().setFromMatrixPosition(r),sl=t.dot(v);t.addScaledVector(v,-sl);const p=t.clone().multiplyScalar(.5).add(v.clone().cross(t).multiplyScalar(.5/Math.tan(a/2))),Q=new THREE.Matrix4().makeRotationAxis(v,want);r.copy(new THREE.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(Q).multiply(new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)));}
        rel[j]=[par,r];par=j;});}
    for(let f=0;f<R.fr;f++)for(let j=hb+1;j<=hb+n;j++){if(!rel[j])continue;const e=M(f,rel[j][0]).multiply(rel[j][1]).elements,k=f*w+j*12;for(let y=0;y<3;y++)for(let x=0;x<4;x++)F[k+y*4+x]=e[x*4+y];}}}
class Skin{
  constructor(key,max){const L=LOOK[key],R=L.fit?fitted(L):RAW[L.m],n=R.v,C=key==='h_void'&&VOIDMOVES||MOVES[L.m],still=!R.f;this.L=L;this.C=C;this.still=still;this.max=max;this.n=0;
    const q=R.q,pu=new Uint16Array(b64(R.p).buffer),ni=new Int8Array(b64(R.n).buffer),mi=matsOf(R),ao=b64(R.ao),J=still?new Uint8Array(n*4):b64(R.j),W=still?new Uint8Array(n*4).map((_,i)=>i%4?0:255):b64(R.w),I0=new (R.big&&!L.fit?Uint32Array:Uint16Array)(b64(R.i).buffer),vc=R.c&&b64(R.c);
    const P0=new Float32Array(n*3),col=new Float32Array(n*4),x=new Float32Array(n*2),co=new THREE.Color();
    const vcOff=L.flat;const pal=R.mats.map(m=>{if(L.fit){const k=MATS[m[0].split('|')[1]]||'cloth',q=m[0].slice(0,2)==='g3'&&k==='leather'?'cloth':(m[0].slice(0,2)==='A0'&&L.fit.includes('c3')&&k[0]==='c')?'chain':k;co.set(L.c[q]||FITC[q]);return[co.r,co.g,co.b,DCLS[q]];}const c=L.c&&L.c[m[0]];co.set(c||'#fff');if(!c)co.setRGB(...m.slice(1).map(v=>Math.pow(v,1.9)));return[co.r,co.g,co.b,clsOf(m[0])];}),tn=new THREE.Color(L.tint||'#fff'),gm=L.gl&&R.mats.findIndex(m=>m[0]===L.gl[0]);
    for(let i=0;i<n;i++){for(let k=0;k<3;k++)P0[i*3+k]=pu[i*3+k]/65535*q[3]+q[k];const p=pal[mi[i]];
      if(vcOff){co.set(vcOff);co.toArray(col,i*4);col[i*4+3]=2;}else if(vc){for(let k=0;k<3;k++)col[i*4+k]=Math.pow(vc[i*3+k]/255,2.2)*tn.toArray()[k];col[i*4+3]=L.m==='golem'?10:L.m==='wolf'?5:2;}else for(let k=0;k<4;k++)col[i*4+k]=p[k];if(R.uv&&!R.hero){col[i*4]=col[i*4+1]=col[i*4+2]=1;col[i*4+3]=8;}
      x[i*2]=ao[i]/255;x[i*2+1]=col[i*4+3]===7?(L.fit?.7:2.6):mi[i]===gm?L.gl[1]:0;if(mi[i]===gm){co.set(L.gl[2]);co.toArray(col,i*4);}
      if(L.fat){const y=P0[i*3+1],b=Math.exp(-Math.pow((y-1.02)/.3,2)),r=Math.hypot(P0[i*3]-.0,P0[i*3+2]);if(r<.42){P0[i*3]*=1+b*2.1;P0[i*3+2]*=1+b*1.3;P0[i*3]+=b*L.fat;}}}
    // the Rogue's nose stuck out of the mask: the cloth is a little wider there, and the nose a little shorter
    if(L.m==='rogue'){const kind=R.mats.map(m=>m[0].startsWith('d1|')?1:m[0]==='f0|Skin'?2:0);for(let i=0;i<n;i++){const k=kind[mi[i]];if(!k)continue;const X=P0[i*3],y=P0[i*3+1],z=Math.abs(P0[i*3+2]);if(X<.05||y<1.6||z>.075)continue;if(k===1)P0[i*3]=X+.013*(1-z/.075)*Math.min(1,(y-1.6)/.03);else if(y<1.685&&X>.098)P0[i*3]=.098+(X-.098)*.45;}}
    const idx=L.hide?Array.from(I0).filter((_,i)=>!L.hide.test(R.mats[mi[I0[i-i%3]]][0])):I0;
    const g=new THREE.BufferGeometry(),IX=L.cells?thin(P0,J,idx,L.cells):null;g.setAttribute('position',new THREE.BufferAttribute(P0,3));g.setAttribute('normal',new THREE.BufferAttribute(ni,3,true));g.setAttribute('aC',new THREE.BufferAttribute(col,4));g.setAttribute('aO',new THREE.BufferAttribute(x,2));g.setAttribute('aJ',new THREE.BufferAttribute(J,4));g.setAttribute('aW',new THREE.BufferAttribute(W,4,true));if(R.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b64(R.uv).buffer),2,true));g.setIndex(new THREE.BufferAttribute(IX||(L.gear?idx.slice():idx instanceof Uint16Array?idx:new Uint16Array(idx)),1));if(L.gear){this.mi=mi;this.I0=I0;}
    if(!L.gear&&!still&&!IX&&idx.length>4500){this.full=g.index;this.thin=()=>this.lo||(this.lo=new THREE.BufferAttribute(thin(P0,J,idx,30),1));}
    this.a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.a.setUsage(THREE.DynamicDrawUsage);this.b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',this.a);g.setAttribute('iB',this.b);
    // bone matrices, one row per frame, plus one free row for a pose mixed by hand
    const hf=still?[]:new Uint16Array(b64(R.f).buffer),bw=still?3:R.b*3,rows=still?1:R.fr+1;this.F=new Float32Array(bw*rows*4);for(let i=0;i<hf.length;i++)this.F[i]=half(hf[i]);if(still)this.F.set([1,0,0,0,0,1,0,0,0,0,1,0]);this.bw=bw;if(L.gear)handsRound(this.F,R,L);this.fr=R.fr;
    this.tex=new THREE.DataTexture(this.F,bw,rows,THREE.RGBAFormat,THREE.FloatType);this.tex.needsUpdate=true;
    // a thing that never moves has no bones to read. The others read only the bones that pull at a point: mostly one of the four
    const VH=still?'attribute vec4 iA;\n':'attribute vec4 aJ;attribute vec4 aW;attribute vec4 iA;uniform highp sampler2D uBones;\nmat4 rowM(int r,int j){vec4 a=texelFetch(uBones,ivec2(j*3,r),0),b=texelFetch(uBones,ivec2(j*3+1,r),0),c=texelFetch(uBones,ivec2(j*3+2,r),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}\nmat4 poseM(int r){mat4 m=rowM(r,int(aJ.x))*aW.x;if(aW.y>0.)m+=rowM(r,int(aJ.y))*aW.y;if(aW.z>0.)m+=rowM(r,int(aJ.z))*aW.z;if(aW.w>0.)m+=rowM(r,int(aJ.w))*aW.w;return m;}\nmat4 skinM(){int k=int(iA.x+.5);return poseM(k/256)*(1.-iA.y)+poseM(k-(k/256)*256)*iA.y;}\n';
    const ghost=L.ghost?new THREE.Color(L.ghost).toArray().map(v=>v.toFixed(3)).join():null,u={uBones:{value:this.tex}};
    const mat=new THREE.MeshStandardMaterial({roughness:.8,metalness:0,side:L.cells?THREE.FrontSide:THREE.DoubleSide,map:L.map?R3.maps[L.map]:null,transparent:!!L.cells}),HR=!!R.hero;mat.customProgramCacheKey=()=>(HR?'hero':'skin')+(L.map?1:0)+(ghost||'')+(still?L.rim?'R':'S':'');
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u,R3.su);if(HR){s.uniforms.tHero={value:R3.maps.hero_d};s.uniforms.tHeroN={value:R3.maps.hero_n};}
      s.vertexShader=VH+'attribute vec4 aC;attribute vec2 aO;attribute vec4 iB;varying vec4 vC4;varying vec2 vO;varying vec3 vR;varying vec4 vA;varying vec4 vB;varying vec3 vW3;varying vec3 vN3;'+(HR?'varying vec2 vU;':'')+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>',still?'vec3 objectNormal=normal;':'mat4 SK=skinM();vec3 objectNormal=mat3(SK)*normal;').replace('#include <begin_vertex>',(still?'vec3 transformed=position;':'vec3 transformed=(SK*vec4(position,1.)).xyz;')+'vC4=aC;vO=aO;vR=position;vW3=position*length(instanceMatrix[1].xyz);vN3=normal;vA=iA;vB=iB;'+(HR?'vU=uv;':''));
      s.fragmentShader='varying vec4 vC4;varying vec2 vO;varying vec3 vR;varying vec4 vA;varying vec4 vB;varying vec3 vW3;varying vec3 vN3;uniform float uDet;uniform sampler2D tStone;vec4 dN;float dS;\n'+(HR?HEROGL:'')+N3+s.fragmentShader.replace('#include <color_fragment>',`
        int cl=int(vC4.w+.5);vec3 bc=diffuseColor.rgb*vC4.rgb;dN=vec4(.5,0.,0.,0.);dS=0.;
        if(uDet>.5){vec3 q=vR*(cl==2?vec3(26.,9.,26.):cl==5?vec3(34.,7.,34.):cl==6?vec3(40.,5.,40.):cl==1?vec3(17.):cl==8?vec3(22.):cl==10?vec3(11.):vec3(15.));vec4 a=nz(q),b=nz(vR*5.5+3.);dN=vec4(a.x*.55+b.x*.45,a.yzw*.55+b.yzw*.3);dS=cl==1?.10:cl==5?.34:cl==3?.26:cl==8?.3:cl==10?.3:.2;
          bc*=mix(cl==1?.62:.5,cl==1?1.25:1.4,smoothstep(.22,.78,dN.x));if(cl==1)bc+=vec3(.05,.03,.012)*smoothstep(.6,.8,b.x);if(cl==4||cl==3)bc=mix(bc,bc*vec3(.75,.5,.4),smoothstep(.55,.75,b.x)*.6);}
        if(cl==10){vec3 wn=pow(abs(vN3),vec3(3.));wn/=wn.x+wn.y+wn.z;vec3 st=texture2D(tStone,vW3.zy*.42).rgb*wn.x+texture2D(tStone,vW3.xz*.42).rgb*wn.y+texture2D(tStone,vW3.xy*.42).rgb*wn.z;bc=diffuseColor.rgb*vC4.rgb*st*2.6;}${still&&!L.rim?'bc*=vB.rgb;':''}float ao=vO.x;bc*=mix(cl==3?vec3(.2,.13,.08):vec3(.22,.2,.24),vec3(1.),smoothstep(.12,.95,ao));bc*=.72+.28*clamp(vR.y*.9,0.,1.);
        if(cl==4)bc*=.5;bc=mix(vec3(dot(bc,vec3(.3,.55,.15))),bc,cl==4?.7:.76);diffuseColor.rgb=mix(bc*1.12,vec3(.16,.36,.52),vA.w*.72);${HR?HEROC:''}${L.cells?'diffuseColor.a*=(1.-vA.w)*.88;':''}`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=cl==1?.36+.25*dN.x:cl==4||cl==9?.55:cl==8?.42:cl==3?.6:.86;'+(HR?'if(cl==13)roughnessFactor=.08;if(pic)roughnessFactor=cl==1||cl==8?.38:cl==12?.12:clamp(hd.g*(cl==4?.95:1.05),.25,1.);if(cl==11)roughnessFactor=.26;':''))
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=cl==1||cl==11?.45:0.;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uDet>.5)normal=normalize(normal-dS*(normalMatrix*vec3(dN.yzw)));'+(HR?HERON:''))
        .replace('#include <emissivemap_fragment>',`float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);totalEmissiveRadiance+=vC4.rgb*vO.y*(1.-vA.w*.7);${HR?HEROE:''}
        ${ghost?`totalEmissiveRadiance+=vec3(${ghost})*(fr*1.5+.05+.25*smoothstep(.55,.8,dN.x));`:''}${still&&!L.rim?'':'totalEmissiveRadiance+=vB.rgb*vB.a*(fr*.85+.015);'}totalEmissiveRadiance+=vec3(1.,.9,.75)*vA.z*(.16+fr*.7)+vec3(.3,.7,1.)*vA.w*fr*.26;`)
        .replace('uniform mat3 normalMatrix;','');if(!/uniform mat3 normalMatrix/.test(s.fragmentShader))s.fragmentShader='uniform mat3 normalMatrix;\n'+s.fragmentShader;};
    // a see-through body shows its far side first and its near side over it. Three did that with one material that changed sides, and looked up its program again both times. Now they are two bodies on the same points
    if(L.cells){const m2=mat.clone();m2.side=THREE.BackSide;m2.onBeforeCompile=mat.onBeforeCompile;m2.customProgramCacheKey=mat.customProgramCacheKey;const b=this.back=new THREE.InstancedMesh(g,m2,max);b.frustumCulled=false;b.receiveShadow=true;}
    this.m=new THREE.InstancedMesh(g,mat,max);if(this.back){this.back.instanceMatrix=this.m.instanceMatrix;scene.add(fixed(this.back));}this.m.frustumCulled=false;this.m.castShadow=!L.cells;this.m.receiveShadow=true;this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dm.customProgramCacheKey=()=>still?'stilldepth':'skindepth';if(!still)dm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(skinM()*vec4(position,1.)).xyz;');};this.m.customDepthMaterial=dm;if(!L.gear)fixed(this.m);scene.add(this.m);}
  // picks the two frames to show for one actor and fades between performances. o keeps its own state between frames
  pose(o,clip,p,loop,rdt,A){const c=this.C[clip]||this.C.idle,n=c[1];let a,b,m;
    if(loop===1){const u=((p%1)+1)%1*n;a=Math.floor(u)%n;b=(a+1)%n;m=u-Math.floor(u);}else if(loop===2){const u=(1-Math.abs(1-((p%1)+1)%1*2))*(n-1);a=Math.min(n-1,Math.floor(u));b=Math.min(n-1,a+1);m=u-a;}else{const u=clamp(p,0,1)*(n-1);a=Math.floor(u);b=Math.min(n-1,a+1);m=u-a;}
    a+=c[0];b+=c[0];if(o.pk!==clip){o.pl=o.pf??a;o.pk=clip;o.pb=o.pf===undefined?0:1;}
    if(o.pb>0){o.pb-=rdt/.09;if(o.pb>0){A[0]=o.pl*256+(m<.5?a:b);A[1]=1-o.pb;return;}}
    o.pf=m<.5?a:b;A[0]=a*256+b;A[1]=m;}
}
Skin.prototype.detail=function(q){if(this.full)this.m.geometry.setIndex(q?this.full:this.thin());};
const WHITE=[1,1,1,0],NOA=[0,0,0,0];Skin.prototype.begin=Crowd.prototype.begin;Skin.prototype.put=function(x,y,z,r,s,A,B,q){Crowd.prototype.put.call(this,x,y,z,r,this.still?s*this.L.s:s,this.still?NOA:A,B||(this.still?WHITE:null),q);};Skin.prototype.end=Crowd.prototype.end;
const _yq=new THREE.Quaternion(),_lq=new THREE.Quaternion(),_X=new THREE.Vector3(0,0,1),_Y=new THREE.Vector3(0,1,0);
// some kinds come in more than one body, by act
const skinOf=m=>m.type==='boss'?TYPES[m.def.model]:m.type==='husk'&&(m.id*7)%5<([4,1,3,0,2,2][REALMS.indexOf(G.realm)]??1)?TYPES.legion:m.type==='gnasher'&&G.realm===REALMS[3]&&m.id%2?TYPES.goblin:TYPES[m.type];
const turned=(face,lean)=>_yq.setFromAxisAngle(_Y,-face).multiply(_lq.setFromAxisAngle(_X,-lean));
// a monster: what it is doing decides the performance. px is how far its walk counter moves it, in pixels
function drawActor(T,o,x,h,z,s,A,rim,rdt,t,px){const L=T.L,C=T.C;let q=null;s*=L.s;h+=(L.fly||0)*(L.fly>0?1:s/L.s);
  if(o.wind>0)o.wm=Math.max(o.wm||0,o.wind);else o.wm=0;if(o.cast>0)o.cm=Math.max(o.cm||0,o.cast);else o.cm=0;
  const cyc=o.walk*px*U/(L.st*s),go=o.walk!==o.wl;o.wl=o.walk;o.idle=go?0:(o.idle||0)+rdt;const sh=o.type==='archer'?'shoot':MT[o.type]&&MT[o.type].ranged?'cast':'att';
  if(L.lean){const wnd=o.wind>0?(1-o.wind/o.wm)*-.34:o.cast>0?-.28*Math.sin((1-o.cast/o.cm)*Math.PI):o.lunge>0?.5*o.lunge:0;if(o.frz>0)A[0]=(o.pf||0)*257;else T.pose(o,o.idle>.12?'idle':px===40?'walk':'run',o.idle>.12?t*.4+(o.id||0)*.3:cyc,o.idle>.12?2:1,rdt,A);if(wnd)q=turned(o.face,wnd);}
  else if(o.frz>0){A[0]=(o.pf||0)*257;A[1]=0;}
  else if(o.wind>0)T.pose(o,sh,(1-o.wind/o.wm)*.55,0,rdt,A);else if(o.lunge>0)T.pose(o,sh,.55+(1-o.lunge)*.45,0,rdt,A);else if(o.cast>0)T.pose(o,'cast',1-o.cast/o.cm,0,rdt,A);
  else if(o.idle>.12)T.pose(o,'idle',t*(C.idle[1]>4?.8:.5)+(o.id||0)*.37,C.idle[1]>4?1:2,rdt,A);else T.pose(o,'run',cyc+(o.id||0)*.31,1,rdt,A);
  if(o.type==='wisp')h+=Math.sin(t*3+o.id)*.12;T.put(x,h,z,o.face,s,A,rim,q);}
// the hero runs with the legs while the arms cast: legs and hips from the run, everything above from the spell
const _m1=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_m3=new THREE.Matrix4();
// the pose of the hero is one row of the picture with bones: only that row is sent. Three forgets to choose the place first when the picture is already in it, and would write into another one
const _ra=new THREE.Vector2();function heroRow(T,B){const s=T.rowTex||(T.rowTex=new THREE.DataTexture(B,T.bw,1,THREE.RGBAFormat,THREE.FloatType));s.image.data=B;ren.state.activeTexture(33984);ren.copyTextureToTexture(_ra.set(0,T.fr),s,T.tex);}
function drawHero(T,o,x,h,z,A,rim,rdt,t){const L=T.L,C=T.C,s=L.s;
  const thr=o.dashT>0?1:o.thT===undefined?1:(G.t-o.thT)*thrSpd()/THROWD;
  o.ca=o.castT>0&&!(o.handy&&thr<1.15)?Math.min(1,(o.ca||0)+rdt/.07):Math.max(0,(o.ca||0)-rdt/.16);o.mv=o.moving?Math.min(1,(o.mv||0)+rdt/.1):Math.max(0,(o.mv||0)-rdt/.12);
  const F=T.F,bw=T.bw*4,fr=(c,u,tri)=>{const n=c[1];if(tri){u=(1-Math.abs(1-((u%1)+1)%1*2))*(n-1);}else u=((u%1)+1)%1*n;const a=Math.floor(u)%n;return[c[0]+a,c[0]+(tri?Math.min(n-1,a+1):(a+1)%n),u-Math.floor(u)];};
  const HR=RAW[L.m],i=fr(G.state==='title'&&C.show||C.idle,t*.4,0),r=fr(C.run,o.walk*42*U/(L.st*s)),k=o.castT>0?clamp(1-o.castT/(o.castD||.22),0,1):1,K1=o.ck&&C[o.ck]||(L.melee?C.att:C.cast),cu=Math.min(k*(L.melee?4.4:3.6),K1[1]-1.001),c=[K1[0]+Math.floor(cu),K1[0]+Math.floor(cu)+1,cu%1],row=T.fr*bw,mv=o.dashT>0?1:o.mv,ca=o.dashT>0?0:o.ca;
  // blend each bone, then hang the casting upper body on the running hips
  const mix=(f,o1)=>{for(let j=0;j<bw;j++)o1[j]=F[f[0]*bw+j]*(1-f[2])+F[f[1]*bw+j]*f[2];return o1;},B0=mix(i,T.t0||(T.t0=new Float32Array(bw))),B1=mix(r,T.t1||(T.t1=new Float32Array(bw)));for(let j=0;j<bw;j++)B0[j]=B0[j]*(1-mv)+B1[j]*mv;
  if(ca>0){const B2=mix(c,T.t2||(T.t2=new Float32Array(bw))),M=(B,k,m)=>m.set(B[k*12],B[k*12+1],B[k*12+2],B[k*12+3],B[k*12+4],B[k*12+5],B[k*12+6],B[k*12+7],B[k*12+8],B[k*12+9],B[k*12+10],B[k*12+11],0,0,0,1);
    M(B0,HR.hip,_m1).multiply(M(B2,HR.hip,_m2).invert());for(let b=0;b<bw/12;b++){if(HR.low.includes(b))continue;_m3.copy(_m1).multiply(M(B2,b,_m2));const e=_m3.elements;for(let y=0;y<3;y++)for(let x2=0;x2<4;x2++){const j=b*12+y*4+x2;B0[j]=B0[j]*(1-ca)+e[x2*4+y]*ca;}}}
  if(o.bow)bowPose(T,B0,o,rdt);if(thr<1)throwPose(T,B0,o,thr);F.set(B0,row);
  heroRow(T,B0);A[0]=T.fr*257;A[1]=0;const ln=o.dashT>0?turned(o.face,.35):null;T.put(x,h,z,o.face,s,A,rim,ln);if(o.bow)placeBow(o,x,h,z,s,!!ln,T.home);placeLent(T,o,B0,x,h,z,s,!!ln,T.home);}
