// ============================================================ characters made by artists: skinned, animated, drawn as crowds
// The models and their movements come from the game Flare (CC BY-SA 3.0) and Grab3D (CC0). art/export.py turns the originals into assets/models.json
const RAW={};// filled by loadArt() before the first frame
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return u;};
const half=h=>{const e=(h>>10)&31,f=h&1023,s=h&32768?-1:1;return e?s*Math.pow(2,e-15)*(1+f/1024):s*Math.pow(2,-14)*f/1024;};
async function loadArt(){
  const j=await(await fetch('assets/models.json')).json();Object.assign(RAW,j);
  const tex=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.flipY=true;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true;ok(t);};i.onerror=no;i.src='assets/'+n;});
  const surf=async(n,c)=>{const t=await tex(n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=c?THREE.sRGBEncoding:THREE.LinearEncoding;return t;};R3.surf={};
  R3.maps={};await Promise.all([...SURF.map(async k=>{R3.surf[k]=await surf(k,1);}),...SURF.map(async k=>{R3.surf[k+'_n']=await surf(k+'_n',0);}),...['fire','earth','air','water'].map(async k=>{R3.maps[k]=await tex(`wyvern_${k}.jpg`);})]);
}
const SURF=['tiles','brick','cracked','forest','gravel','marble','rock','dirt','cliff'];
// ground of each act: main surface, patches, wall, and how many units one picture covers. 6 is the town
const GROUND=[["brick","dirt","brick",4.4,9,3.6,1.5],['tiles','cracked','cliff',7,9,6,.4],['cracked','gravel','rock',10,6,7,.3],['forest','tiles','cliff',8,7,6,.8],['gravel','rock','rock',6,12,8,.7],['marble','cracked','marble',9,9,6,.6],["tiles","dirt","brick",5,9,3.6,.8]];
// what each material is made of, read from the name the artist gave it. This picks the surface detail in the shader
const MATCLS=[[/crystal|gem|ember|lilac|liquid/i,7],[/chain$/i,8],[/steel|metal|silver|iron|gold|brass|blade|gray|shiny|dull/i,1],[/fur|hair|hay|straw/i,5],[/bone|teeth|horn/i,3],[/stone|rock|marble|cave|plaster|testa/i,10],[/wood|bark|fence/i,6],[/chitin|scale/i,8],[/skin/i,4],[/bloody/i,9]];
const clsOf=n=>{for(const [r,c] of MATCLS)if(r.test(n))return c;return 2;};
// frames of each performance: [first, count]
const HUMAN={idle:[0,4],run:[4,8],att:[12,4],die:[18,6],cast:[24,4],shoot:[28,4]},SKELE={idle:[0,4],run:[4,8],att:[12,4],cast:[16,4],die:[22,6],shoot:[28,4]},
  GOBL={idle:[0,4],run:[4,8],att:[28,4],cast:[8,4],die:[42,6]},STAND={idle:[0,4]},BEAST={idle:[6,2],run:[8,8],walk:[0,8]};
const MOVES={antlion:{idle:[0,4],run:[4,8],att:[12,4],cast:[12,4],die:[18,6]},zombie:{idle:[0,4],run:[4,8],att:[12,4],cast:[16,4],die:[22,6]},goblin:GOBL,hob:GOBL,archer:SKELE,smage:{...SKELE,shoot:[16,4]},skel:SKELE,sknight:SKELE,smhigh:SKELE,socc:SKELE,
  minotaur:{idle:[0,8],run:[8,8],att:[16,8],cast:[32,8],die:[40,8]},wyvern:{idle:[0,8],run:[8,8],att:[24,8],cast:[24,8],die:[48,8]},stealth:{idle:[0,4],run:[4,8],att:[44,4],cast:[24,4],die:[16,6]},golem:BEAST,wolf:BEAST,mage:HUMAN,man:HUMAN,woman:HUMAN,smith:STAND,sage:STAND,captain:STAND};
// who wears which model. s size, st stride in model units per run cycle, c colours by material name, hide parts to leave out, map picture, glow
const FOLK=/^([bcghl][1-4]|w\d)\|/;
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
  sovereign:{m:'socc',s:2.8,st:2.8,fly:.35,c:{Bone:'#8f86b4',Fur:'#1a0f30',Silver:'#6a5aa0','Steel.001':'#3c3560','Steel.002':'#c070ff'}},
  h_storm:{m:'man',s:1.36,st:3.3,gear:1},h_ember:{m:'woman',s:1.38,st:3.3,gear:1},h_void:{m:'man',s:1.4,st:3.3,gear:1}, // coloured by what they wear, see 5b-gear.js
  // people who live in town: the plain clothes from the heroes' wardrobe, in other colours
  v_a:{m:'man',s:1.33,st:3.3,hide:FOLK,c:{'c0|TanCloth':'#7a4a32','c0|WhiteCloth':'#c8b898','l0|BlueCloth':'#3c3a34','h0|DarkHair':'#3a2616'}},v_b:{m:'woman',s:1.33,st:3.3,hide:FOLK,c:{'c0|TanCloth':'#35606a','c0|WhiteCloth':'#d0c4a8','l0|BlueCloth':'#4a3a4c','h0|DarkHair':'#6a3418','h0|HairHighlights':'#8a4a22'}},v_c:{m:'man',s:1.38,st:3.3,hide:FOLK,c:{'c0|TanCloth':'#4c5a38','c0|WhiteCloth':'#a89878','l0|BlueCloth':'#5a4630','h0|DarkHair':'#8a8478'}},v_d:{m:'woman',s:1.3,st:3.3,hide:FOLK,c:{'c0|TanCloth':'#8a3a3c','c0|WhiteCloth':'#dccfae','l0|BlueCloth':'#3a4458','h0|DarkHair':'#1e1816','h0|HairHighlights':'#3a2c26'}},
  n_smith:{m:'smith',s:1.46,c:{VestCloth:'#6a3f22',WhiteCloth:'#b8a888',PantsCloth:'#4a4032',Skin:'#b87a58','Skin.000':'#b87a58',DarkHair:'#5a2410',Leather:'#3a2616','Leather.001':'#3a2616'}},
  n_trader:{m:'mage',s:1.38,hide:/Crystal|DarkSteel|Grip|Parch/,c:{Cloth:'#2f5a3c',Trim:'#d8b45a',Skin:'#c08a66'}},
  n_sage:{m:'sage',s:1.4,c:{VestCloth:'#4b3a78',PantsCloth:'#3a3060',WhiteCloth:'#cfc6e0',Skin:'#d0a080','DarkHair.001':'#b8b4c0',HairHighlights:'#e8e4f0'}},
  n_captain:{m:'captain',s:1.44,c:{VestCloth:'#7a2420',Undershirt:'#a8a49c',PantsCloth:'#3a3430',Skin:'#b88464',DarkHair:'#3a2818',Metal:'#a8a8b0'}},
};
// scenery and things on the ground
const STUFF={
  statue:{m:'s_statue',s:1,c:{WhiteMarble:'#8d8a92'}},brazier:{m:'s_brazier',s:1,c:{RustySteel:'#5a4638',Embers:'#ff8a30'}},candles:{m:'s_candles',s:.95,c:{Gold:'#7a5c2e',Candle:'#ffcf8a',Black:'#ffb040'},gl:['Black',3,'#ffb040']},
  pillar:{m:'s_pillar',s:.92,c:{Rock:'#8a868c'}},stump:{m:'s_stump',s:.8,c:{Rock:'#8a868c'}},bones:{m:'s_bones',s:1,c:{Bone:'#a89c80'}},bones2:{m:'s_bones2',s:1,c:{Bones:'#a89c80'}},rubble:{m:'s_rock',s:.42,c:{Rockface:'#8a868c'}},rub1:{m:'s_rub1',s:.8,c:{Cave:'#8a868c'}},rub2:{m:'s_rub2',s:.8,c:{Cave:'#8a868c'}},
  stal:{m:'s_stal',s:1,c:{Cave:'#86848c'}},stal2:{m:'s_stal2',s:1,c:{Cave:'#86848c'}},tree:{m:'s_tree',s:1,c:{Bark:'#4a3c30'}},grave:{m:'s_grave',s:1,c:{Stone:'#7a7a80'}},cross:{m:'s_cross',s:1,c:{Stone:'#7a7a80'}},shroom:{m:'s_shroom',s:1,c:{Shroom:'#7fae8a'}},
  banner:{m:'s_banner',s:1,flat:'#8f8a86'},barrel:{m:'s_barrel',s:1,c:{Wood:'#6b4a2e',Brass:'#5a4a3a'}},crate:{m:'s_crate',s:1,c:{Wood:'#74553a'}},shelf:{m:'s_shelf',s:1,c:{Marble:'#5c4632'}},lectern:{m:'s_lectern',s:1,c:{Wood:'#5a3f28'}},altar:{m:'s_altar',s:1,c:{Cloth:'#6a2028','Cloth.001':'#b08a40',Marble:'#77757c'}},barrier:{m:'s_barrier',s:1,c:{FenceMat:'#5a4632',StoneMat:'#77757c'}},
  chest:{m:'s_chest',s:1.5,c:{Wood:'#6a4226',Brass:'#b08a44'}},stall:{m:'s_stall',s:1},tent:{m:'s_tent',s:1.1,c:{Straw:'#7a6a3c',Fur:'#4a3a2c',Hide:'#8a6a4a',Bark:'#4a3826'}},wood:{m:'s_wood',s:1,c:{Wood:'#8a6a48',Bark:'#4a3826'}},campfire:{m:'s_fire',s:.8,c:{Rockface:'#77757c',Wood:'#5a3a24',Bark:'#33241a'},gl:['Wood',.5,'#c0461a']},
  cart:{m:'s_cart',s:1.2},well:{m:'s_well',s:1},cauldron:{m:'s_cauldron',s:1,gl:['Soup',.7,'#5fae3a']},hay:{m:'s_hay',s:1},bags:{m:'s_bags',s:.8},house:{m:'s_house',s:1,gl:['Windows',1.5,'#ffb050']},smithy:{m:'s_smithy',s:1,gl:['Windows',1.5,'#ffb050']},house2:{m:'s_house2',s:1,gl:['Windows',1.5,'#ffb050']},house3:{m:'s_house3',s:1},inn:{m:'s_inn',s:1,gl:['Windows',1.7,'#ffb050']},belltower:{m:'s_bell',s:1,gl:['Windows',1.4,'#ffb050']},bench:{m:'s_bench',s:1},arms:{m:'s_arms',s:1},pack:{m:'s_package',s:1},feast:{m:'t_table',s:1,c:{WoodPlank:'#7a5a3a',Wood:'#54402c',Straw:'#9a7c48',Bread:'#a8713a',Clay:'#8a5638',Paper:'#c8a858',Wax:'#d8caa2',Flame:'#ffc060'},gl:['Flame',4,'#ffb050']},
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
class Skin{
  constructor(key,max){const L=LOOK[key],R=RAW[L.m],n=R.v,C=MOVES[L.m],still=!R.f;this.L=L;this.C=C;this.still=still;this.max=max;this.n=0;
    const q=R.q,pu=new Uint16Array(b64(R.p).buffer),ni=new Int8Array(b64(R.n).buffer),mi=b64(R.m),ao=b64(R.ao),J=still?new Uint8Array(n*4):b64(R.j),W=still?new Uint8Array(n*4).map((_,i)=>i%4?0:255):b64(R.w),I0=new Uint16Array(b64(R.i).buffer),vc=R.c&&b64(R.c);
    const P0=new Float32Array(n*3),col=new Float32Array(n*4),x=new Float32Array(n*2),co=new THREE.Color();
    const vcOff=L.flat;const pal=R.mats.map(m=>{const c=L.c&&L.c[m[0]];co.set(c||'#fff');if(!c)co.setRGB(...m.slice(1).map(v=>Math.pow(v,1.9)));return[co.r,co.g,co.b,clsOf(m[0])];}),tn=new THREE.Color(L.tint||'#fff'),gm=L.gl&&R.mats.findIndex(m=>m[0]===L.gl[0]);
    for(let i=0;i<n;i++){for(let k=0;k<3;k++)P0[i*3+k]=pu[i*3+k]/65535*q[3]+q[k];const p=pal[mi[i]];
      if(vcOff){co.set(vcOff);co.toArray(col,i*4);col[i*4+3]=2;}else if(vc){for(let k=0;k<3;k++)col[i*4+k]=Math.pow(vc[i*3+k]/255,2.2)*tn.toArray()[k];col[i*4+3]=L.m==='golem'?10:L.m==='wolf'?5:2;}else for(let k=0;k<4;k++)col[i*4+k]=p[k];if(R.uv){col[i*4]=col[i*4+1]=col[i*4+2]=1;col[i*4+3]=8;}
      x[i*2]=ao[i]/255;x[i*2+1]=col[i*4+3]===7?2.6:mi[i]===gm?L.gl[1]:0;if(mi[i]===gm){co.set(L.gl[2]);co.toArray(col,i*4);}
      if(L.fat){const y=P0[i*3+1],b=Math.exp(-Math.pow((y-1.02)/.3,2)),r=Math.hypot(P0[i*3]-.0,P0[i*3+2]);if(r<.42){P0[i*3]*=1+b*2.1;P0[i*3+2]*=1+b*1.3;P0[i*3]+=b*L.fat;}}}
    const idx=L.hide?Array.from(I0).filter((_,i)=>!L.hide.test(R.mats[mi[I0[i-i%3]]][0])):I0;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P0,3));g.setAttribute('normal',new THREE.BufferAttribute(ni,3,true));g.setAttribute('aC',new THREE.BufferAttribute(col,4));g.setAttribute('aO',new THREE.BufferAttribute(x,2));g.setAttribute('aJ',new THREE.BufferAttribute(J,4));g.setAttribute('aW',new THREE.BufferAttribute(W,4,true));if(R.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b64(R.uv).buffer),2,true));g.setIndex(new THREE.BufferAttribute(L.gear?idx.slice():idx instanceof Uint16Array?idx:new Uint16Array(idx),1));if(L.gear){this.mi=mi;this.I0=I0;}
    if(!L.gear&&!still&&idx.length>4500){this.full=g.index;this.thin=()=>this.lo||(this.lo=new THREE.BufferAttribute(thin(P0,J,idx,30),1));}
    this.a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.a.setUsage(THREE.DynamicDrawUsage);this.b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',this.a);g.setAttribute('iB',this.b);
    // bone matrices, one row per frame, plus one free row for a pose mixed by hand
    const hf=still?[]:new Uint16Array(b64(R.f).buffer),bw=still?3:R.b*3,rows=still?1:R.fr+1;this.F=new Float32Array(bw*rows*4);for(let i=0;i<hf.length;i++)this.F[i]=half(hf[i]);if(still)this.F.set([1,0,0,0,0,1,0,0,0,0,1,0]);this.bw=bw;this.fr=R.fr;
    this.tex=new THREE.DataTexture(this.F,bw,rows,THREE.RGBAFormat,THREE.FloatType);this.tex.needsUpdate=true;
    const VH='attribute vec4 aJ;attribute vec4 aW;attribute vec4 iA;uniform highp sampler2D uBones;\nmat4 rowM(int r,int j){vec4 a=texelFetch(uBones,ivec2(j*3,r),0),b=texelFetch(uBones,ivec2(j*3+1,r),0),c=texelFetch(uBones,ivec2(j*3+2,r),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}\nmat4 poseM(int r){return rowM(r,int(aJ.x))*aW.x+rowM(r,int(aJ.y))*aW.y+rowM(r,int(aJ.z))*aW.z+rowM(r,int(aJ.w))*aW.w;}\nmat4 skinM(){int k=int(iA.x+.5);return poseM(k/256)*(1.-iA.y)+poseM(k-(k/256)*256)*iA.y;}\n';
    const ghost=L.ghost?new THREE.Color(L.ghost).toArray().map(v=>v.toFixed(3)).join():null,u={uBones:{value:this.tex}};
    const mat=new THREE.MeshStandardMaterial({roughness:.8,metalness:0,side:THREE.DoubleSide,map:L.map?R3.maps[L.map]:null});mat.customProgramCacheKey=()=>'skin'+(L.map?1:0)+(ghost||'')+(still&&!L.rim?'S':'');
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u,R3.su);
      s.vertexShader=VH+'attribute vec4 aC;attribute vec2 aO;attribute vec4 iB;varying vec4 vC4;varying vec2 vO;varying vec3 vR;varying vec4 vA;varying vec4 vB;varying vec3 vW3;varying vec3 vN3;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','mat4 SK=skinM();vec3 objectNormal=mat3(SK)*normal;').replace('#include <begin_vertex>','vec3 transformed=(SK*vec4(position,1.)).xyz;vC4=aC;vO=aO;vR=position;vW3=position*length(instanceMatrix[1].xyz);vN3=normal;vA=iA;vB=iB;');
      s.fragmentShader='varying vec4 vC4;varying vec2 vO;varying vec3 vR;varying vec4 vA;varying vec4 vB;varying vec3 vW3;varying vec3 vN3;uniform float uDet;uniform sampler2D tStone;vec4 dN;float dS;\n'+N3+s.fragmentShader.replace('#include <color_fragment>',`
        int cl=int(vC4.w+.5);vec3 bc=diffuseColor.rgb*vC4.rgb;dN=vec4(.5,0.,0.,0.);dS=0.;
        if(uDet>.5){vec3 q=vR*(cl==2?vec3(26.,9.,26.):cl==5?vec3(34.,7.,34.):cl==6?vec3(40.,5.,40.):cl==1?vec3(17.):cl==8?vec3(22.):cl==10?vec3(11.):vec3(15.));vec4 a=nz(q),b=nz(vR*5.5+3.);dN=vec4(a.x*.55+b.x*.45,a.yzw*.55+b.yzw*.3);dS=cl==1?.10:cl==5?.34:cl==3?.26:cl==8?.3:cl==10?.3:.2;
          bc*=mix(cl==1?.62:.5,cl==1?1.25:1.4,smoothstep(.22,.78,dN.x));if(cl==1)bc+=vec3(.05,.03,.012)*smoothstep(.6,.8,b.x);if(cl==4||cl==3)bc=mix(bc,bc*vec3(.75,.5,.4),smoothstep(.55,.75,b.x)*.6);}
        if(cl==10){vec3 wn=pow(abs(vN3),vec3(3.));wn/=wn.x+wn.y+wn.z;vec3 st=texture2D(tStone,vW3.zy*.42).rgb*wn.x+texture2D(tStone,vW3.xz*.42).rgb*wn.y+texture2D(tStone,vW3.xy*.42).rgb*wn.z;bc=diffuseColor.rgb*vC4.rgb*st*2.6;}${still&&!L.rim?'bc*=vB.rgb;':''}float ao=vO.x;bc*=mix(cl==3?vec3(.2,.13,.08):vec3(.22,.2,.24),vec3(1.),smoothstep(.12,.95,ao));bc*=.72+.28*clamp(vR.y*.9,0.,1.);
        if(cl==4)bc*=.5;bc=mix(vec3(dot(bc,vec3(.3,.55,.15))),bc,cl==4?.7:.76);diffuseColor.rgb=mix(bc*1.12,vec3(.16,.36,.52),vA.w*.72);`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=cl==1?.36+.25*dN.x:cl==4||cl==9?.55:cl==8?.42:cl==3?.6:.86;')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=cl==1?.45:0.;')
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uDet>.5)normal=normalize(normal-dS*(normalMatrix*vec3(dN.yzw)));')
        .replace('#include <emissivemap_fragment>',`float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);totalEmissiveRadiance+=vC4.rgb*vO.y*(1.-vA.w*.7);
        ${ghost?`totalEmissiveRadiance+=vec3(${ghost})*(fr*1.5+.05+.25*smoothstep(.55,.8,dN.x));`:''}${still&&!L.rim?'':'totalEmissiveRadiance+=vB.rgb*vB.a*(fr*.85+.015);'}totalEmissiveRadiance+=vec3(1.,.9,.75)*vA.z*(.16+fr*.7)+vec3(.3,.7,1.)*vA.w*fr*.26;`)
        .replace('uniform mat3 normalMatrix;','');if(!/uniform mat3 normalMatrix/.test(s.fragmentShader))s.fragmentShader='uniform mat3 normalMatrix;\n'+s.fragmentShader;};
    this.m=new THREE.InstancedMesh(g,mat,max);this.m.frustumCulled=false;this.m.castShadow=true;this.m.receiveShadow=true;this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dm.customProgramCacheKey=()=>'skindepth';dm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=VH+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(skinM()*vec4(position,1.)).xyz;');};this.m.customDepthMaterial=dm;scene.add(this.m);}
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
function drawHero(T,o,x,h,z,A,rim,rdt,t){const L=T.L,C=T.C,s=L.s;
  o.ca=o.castT>0?Math.min(1,(o.ca||0)+rdt/.07):Math.max(0,(o.ca||0)-rdt/.16);o.mv=o.moving?Math.min(1,(o.mv||0)+rdt/.1):Math.max(0,(o.mv||0)-rdt/.12);
  const F=T.F,bw=T.bw*4,fr=(c,u,tri)=>{const n=c[1];if(tri){u=(1-Math.abs(1-((u%1)+1)%1*2))*(n-1);}else u=((u%1)+1)%1*n;const a=Math.floor(u)%n;return[c[0]+a,c[0]+(tri?Math.min(n-1,a+1):(a+1)%n),u-Math.floor(u)];};
  const i=fr(C.idle,t*.45,1),r=fr(C.run,o.walk*42*U/(L.st*s)),k=o.castT>0?clamp(1-o.castT/.22,0,1):1,cu=k*2.2,c=[C.cast[0]+1+Math.min(2,Math.floor(cu)),C.cast[0]+1+Math.min(2,Math.floor(cu)+1),cu%1],row=T.fr*bw,mv=o.dashT>0?1:o.mv,ca=o.dashT>0?0:o.ca;
  // blend each bone, then hang the casting upper body on the running hips
  const mix=(f,o1)=>{for(let j=0;j<bw;j++)o1[j]=F[f[0]*bw+j]*(1-f[2])+F[f[1]*bw+j]*f[2];return o1;},B0=mix(i,T.t0||(T.t0=new Float32Array(bw))),B1=mix(r,T.t1||(T.t1=new Float32Array(bw)));for(let j=0;j<bw;j++)B0[j]=B0[j]*(1-mv)+B1[j]*mv;
  if(ca>0){const B2=mix(c,T.t2||(T.t2=new Float32Array(bw))),M=(B,k,m)=>m.set(B[k*12],B[k*12+1],B[k*12+2],B[k*12+3],B[k*12+4],B[k*12+5],B[k*12+6],B[k*12+7],B[k*12+8],B[k*12+9],B[k*12+10],B[k*12+11],0,0,0,1);
    M(B0,1,_m1).multiply(M(B2,1,_m2).invert());for(let b=0;b<bw/12;b++){if(b>=1&&b<=9)continue;_m3.copy(_m1).multiply(M(B2,b,_m2));const e=_m3.elements;for(let y=0;y<3;y++)for(let x2=0;x2<4;x2++){const j=b*12+y*4+x2;B0[j]=B0[j]*(1-ca)+e[x2*4+y]*ca;}}}
  F.set(B0,row);
  T.tex.needsUpdate=true;A[0]=T.fr*257;A[1]=0;T.put(x,h,z,o.face,s,A,rim,o.dashT>0?turned(o.face,.35):null);}
