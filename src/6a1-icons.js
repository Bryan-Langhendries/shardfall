// ============================================================ skill icons: drawn pictograms. Each one shows what the skill does, in the colour of its element
const GLYPH=(()=>{
  const at=(x,y,r,s,b)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`,p=(c,d)=>`<path class="${c}" d="${d}"/>`,dot=(c,x,y,r)=>`<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
  const ring=(n,f,o=0)=>Array.from({length:n},(_,i)=>f(o+i*360/n,i)).join(''),around=(n,r,s,b,o=0,cx=32,cy=32)=>ring(n,a=>`<g transform="translate(${cx} ${cy}) rotate(${a}) translate(0 ${-r}) scale(${s})">${b}</g>`,o);
  const star=(n,a,b)=>'M'+Array.from({length:n*2},(_,i)=>{const r=i%2?b:a,t=i*Math.PI/n;return `${(Math.sin(t)*r).toFixed(1)} ${(-Math.cos(t)*r).toFixed(1)}`;}).join('L')+'Z';
  // parts, drawn around 0 0 and pointing up
  const dagger=p('A m','M0-28 5.500-10 4.500 6H-4.500L-5.500-10Z')+p('S m','M0-28 5.500-10 4.500 6H0Z')+p('G m','M-10 5H10L8 10H-8Z')+p('H','M-2.600 10H2.600V20H-2.600Z')+dot('G',0,22,3.2);
  const knife=p('A m','M0-18 4.500-4 3 5H-3L-4.500-4Z')+p('S m','M0-18 4.500-4 3 5H0Z')+p('G m','M-2.200 5H2.200V15H-2.200Z');
  const arw=p('A m','M0-26 6-12 2-14H-2L-6-12Z')+p('G m','M-1.300-14H1.300V16H-1.300Z')+p('B','M0 12 5 18V25L0 20-5 25V18Z');
  const sword=p('A m','M0-32 4-26 3.500 10H-3.500L-4-26Z')+p('S m','M0-32 4-26 3.500 10H0Z')+p('G m','M-10 9H10V13H-10Z')+p('H','M-2.200 13H2.200V24H-2.200Z');
  const axe=p('H','M-2.400-28H2.400V28H-2.400Z')+`<g transform="translate(1 -12) scale(1.42) translate(-1 12)">`+p('A m','M2-22C10-28 19-24 22-10 17-4 10-3 2-7 6-12 6-17 2-22Z')+p('S m','M14-25C19-22 21-16 22-10 19-6 16-5 13-5 17-11 17-18 14-25Z')+`</g>`+p('G m','M-4-24H5V-4H-4ZM-4-20-12-13-4-9Z');
  const axe2=p('H','M-2.200-28H2.200V32H-2.200Z')+[1,-1].map(k=>`<g transform="scale(${k} 1)">${p('A m','M2-24C14-34 25-24 25-11 24 0 13 3 2-6 7-12 7-18 2-24Z')+p('S m','M14-28C22-24 25-17 25-11 24-3 20 0 14-1 20-9 20-19 14-28Z')}</g>`).join('')+p('G m','M-4-28H4V-3H-4Z');
  const shieldP=p('G m','M0-28 24-20V2C24 16 13 25 0 31-13 25-24 16-24 2V-20Z')+p('A m','M0-22 19-16V2C19 13 10 20 0 25-10 20-19 13-19 2V-16Z')+p('S m','M0-22 19-16V2C19 13 10 20 0 25Z')+p('G m','M-3-19H3V21H-3ZM-17-4H17V2H-17Z')+dot('W',0,-1,4);
  const fistP=p('A','M-13-8C-13-13-7-13-6-10-5-14 1-14 2-10 3-13 8-13 9-9 13-10 15-6 14 0L12 12H-10L-13 4Z')+p('K','M-6-9V-1M2-9V-1M8-8V-1')+p('G','M-11 12H13V18H-11Z');
  const bolt=c=>p(c,'M7-28-14 4H-2L-8 28 15-7H3Z'),flame=p('A','M2-28C6-16 18-10 18 8A18 18 0 0 1-18 8C-18-2-12-8-9-16-4-12-3-8-3-4 3-10 5-18 2-28Z')+p('W','M0 24A9 9 0 0 1-9 14C-9 7-2 4 0-4 4 3 9 7 9 14A9 9 0 0 1 0 24Z');
  const tongue=p('A','M0-16C2-6 9-2 9 6A9 9 0 0 1-9 6C-9 0-3-4 0-16Z')+p('W','M0 13A4.500 4.500 0 0 1-4.500 8C-4.500 4-1 3 0-2 1 3 4.500 4 4.500 8A4.500 4.500 0 0 1 0 13Z');
  const flake=ring(6,a=>`<g transform="rotate(${a})"><path class="LW" d="M0 0V-24M0-15 6-21M0-15-6-21M0-8 5-12M0-8-5-12"/></g>`);
  const arc=c=>p(c,'M-27 15A31 31 0 0 1 27-15 46 46 0 0 0-27 15Z'),cut=c=>p(c,'M-30 0Q0-4.500 30 0 0 4.500-30 0Z');
  const hood=(c,e)=>p(c,'M0-22C10-22 15-13 15-4 15 3 23 7 25 24H-25C-23 7-15 3-15-4-15-13-10-22 0-22Z')+p('K','M0-14C6-14 9-9 9-3 9 3 5 8 0 8-5 8-9 3-9-3-9-9-6-14 0-14Z')+(e?p('W','M-6.500-4-1.500-1.500-6-.500ZM6.500-4 1.500-1.500 6-.500Z'):'');
  const man=c=>`<g class="${c}"><path d="M1-9-7 7M-7 7 6 12 5 26M-7 7-19 11-28 23M1-8 11-2 19-9"/><circle cx="5" cy="-17" r="6.500"/><path class="sc" d="M1-13C-8-18-15-11-25-16"/></g>`;
  const rock=p('A r','M-8-12 6-14 14-4 11 9-1 14-13 8-15-3Z')+p('S r','M6-14 14-4 11 9-1 14 2 0Z'),cloud=c=>p(c,'M-20 13A10 10 0 0 1-20-7 14 14 0 0 1 5-13 12 12 0 0 1 21-3 8.500 8.500 0 0 1 20 13Z'),spike=p('A','M0-24 7 14H-7Z')+p('S','M0-24 7 14H1Z');
  const totem=p('G r','M-9-14H9L11 22H-11Z')+p('K','M-6-7-1-4-6-2ZM6-7 1-4 6-2ZM-5 6H5V9H-5Z')+p('A r','M-9-14-20-22-17-8-9-5ZM9-14 20-22 17-8 9-5Z')+p('A r','M-14 22H14V27H-14Z'),drop=c=>p(c,'M0-13C4-5 8-1 8 5A8 8 0 0 1-8 5C-8-1-4-5 0-13Z'),shard=p('A','M0-15 5-3 0 12-5-3Z')+p('S','M0-15 5-3 0 12Z');
  const skullP=p('A r','M0-17C11-17 16-10 16-2 16 4 12 7 9 9V15H-9V9C-12 7-16 4-16-2-16-10-11-17 0-17Z')+dot('K',-6.5,-2,4.6)+dot('K',6.5,-2,4.6)+p('K','M0 3 2.6 8H-2.6ZM-4 11V15M0 11V15M4 11V15'),shardP=p('A','M0-16 4-6 3 13 0 16-4 8-3-7Z')+p('S','M0-16 4-6 3 13 0 16Z');
  const ground=p('LD','M4 55H60'),orbit=(r,c='LD')=>`<circle class="${c}" cx="32" cy="32" r="${r}"/>`;
  return {
   spark:()=>[-58,-29,0,29,58].map((a,i)=>`<g transform="translate(32 58) rotate(${a}) translate(0 ${i%2?-32:-36})">${at(0,0,8,.72,bolt('A'))}</g>`).join('')+dot('W',32,56,6),
   arc:()=>p('L','M6 46 18 26 26 38 36 16 44 32 58 14')+p('LW','M6 46 18 26 26 38 36 16 44 32 58 14')+[[18,26],[36,16],[58,14],[6,46],[44,32]].map(([x,y])=>dot('A',x,y,5)).join(''),
   strike:()=>at(33,28,0,.95,bolt('A'))+`<ellipse class="LD" cx="28" cy="56" rx="22" ry="5"/><ellipse class="L" cx="28" cy="56" rx="11" ry="2.500"/>`,
   tempest:()=>at(32,20,0,1.15,cloud('G'))+at(18,46,0,.42,bolt('A'))+at(33,49,0,.5,bolt('A'))+at(48,45,0,.42,bolt('A')),
   fbolt:()=>at(40,24,45,1.35,shard)+p('LD','M26 28 8 46M32 36 16 54M22 22 10 34'),
   nova:()=>around(8,22,.72,shard)+dot('B',32,32,8)+dot('W',32,32,4),
   orb:()=>dot('B',32,32,15)+at(32,32,0,.56,flake)+around(6,25,.5,shard,30),
   blizzard:()=>at(32,18,0,1.1,cloud('G'))+at(16,45,18,.62,shard)+at(29,51,18,.72,shard)+at(42,43,18,.62,shard)+at(53,51,18,.5,shard),
   ball:()=>dot('D',32,32,22)+dot('A',32,32,13)+ring(5,a=>`<g transform="translate(32 32) rotate(${a})"><path class="LW" d="M0-13 4-18-3-22 2-28"/></g>`),
   totem:()=>at(32,34,0,1,totem)+at(10,14,30,.36,bolt('A'))+at(54,14,-30,.36,bolt('A')),
   field:()=>orbit(25,'L')+ring(8,a=>`<g transform="translate(32 32) rotate(${a})"><path class="LW" d="M-6-25 0-21-1-28 7-24"/></g>`)+at(32,32,0,.45,man('M')),
   colossus:()=>at(32,28,0,1.05,totem)+p('LW','M20 56 10 60M44 56 54 60M32 57V62')+p('L','M4 50 12 46 8 40M60 50 52 46 56 40')+at(32,8,0,.3,bolt('A')),
   flame:()=>p('A','M4 40C18 38 24 22 40 14 38 20 42 22 48 18 46 26 52 28 60 26 54 34 56 38 60 44 50 42 46 46 46 54 38 46 20 44 4 44Z')+p('W','M12 41C24 40 30 32 40 26 40 32 44 34 49 33 44 38 40 41 38 45 30 42 20 42 12 42Z'),
   wave:()=>p('A','M4 54C4 34 14 16 34 12 30 18 33 22 40 20 36 26 40 31 48 29 42 36 48 42 60 40 54 48 58 52 60 54Z')+p('W','M16 54C16 42 22 32 32 28 31 36 36 40 42 40 40 46 44 50 48 54Z'),
   combust:()=>at(32,32,0,1,p('B',star(9,30,16)))+at(32,32,20,1,p('A',star(9,21,11)))+dot('W',32,32,7),
   meteor:()=>p('D','M60 4 34 24 26 40 44 34Z')+p('B','M62 14 42 26 34 46 50 38ZM48 2 26 18 18 38 34 28Z')+at(24,42,0,1.1,rock)+p('W','M14 38 20 33 24 36 18 42Z'),
   cinder:()=>p('B','M58 6C50 10 44 8 36 14 24 18 12 28 12 40A17 17 0 0 0 46 44C50 36 48 30 54 24 50 24 48 22 58 6Z')+dot('A',29,40,14)+dot('W',27,42,7),
   rain:()=>[[18,22,.55],[42,16,.6],[32,40,.62],[54,40,.5],[12,50,.46]].map(([x,y,s])=>at(x,y,0,s,p('B','M22-26 2-14-12 8 12 10Z')+rock)).join(''),
   phoenix:()=>p('A','M32 20C24 6 10 6 2 12 8 14 10 18 10 22 14 22 16 26 17 30 22 30 26 34 28 38L24 58 32 48 40 58 36 38C38 34 42 30 47 30 48 26 50 22 54 22 54 18 56 14 62 12 54 6 40 6 32 20Z')+p('W','M32 12 36 20 34 34 32 42 30 34 28 20Z')+dot('K',32,20,1.6),
   slash:()=>at(30,34,0,1,arc('B'))+at(33,38,0,.86,arc('A'))+at(16,24,-30,.55,tongue)+at(30,13,10,.6,tongue)+at(48,11,40,.5,tongue),
   cyclone:()=>ring(3,a=>`<g transform="translate(32 32) rotate(${a}) translate(0 -13) rotate(38) scale(.72)">${p('A','M0-30C10-20 12-6 5 8H-5C2-6 2-18 0-30Z')}${p('G','M-8 7H8V11H-8ZM-2 11H2V19H-2Z')}</g>`)+orbit(28)+dot('W',32,32,3.5),
   fjump:()=>at(36,22,14,.68,man('M'))+p('LD','M8 44C10 22 20 10 32 8')+at(32,58,0,1,p('A','M-26 4-18-10-12-2-6-14 0-4 7-14 12-2 19-10 26 4Z')),
   inferno:()=>around(7,21,.72,tongue)+at(32,33,0,.42,man('M')),
   cleave:()=>at(32,38,0,1.08,arc('A'))+at(28,29,0,.8,arc('D'))+at(43,45,-42,.62,sword),
   leap:()=>at(38,20,20,.66,man('M'))+p('LD','M6 42C8 20 18 8 30 6')+p('L','M10 54 22 50 28 57 38 49 44 57 56 52')+p('A','M22 48 32 60 42 48 34 50 32 44 30 50Z'),
   harrow:()=>[[10,46,.5],[21,42,.72],[34,37,1],[48,34,1.15]].map(([x,y,s])=>at(x,y,14,s,spike)).join('')+ground,
   well:()=>ring(4,(a,i)=>`<g transform="translate(32 32) rotate(${a})">${p(i%2?'B':'A','M0.0 -30.1L8.8 -27.9L16.3 -23.2L21.7 -16.6L24.6 -8.9L24.8 -1.1L22.7 6.1L18.5 11.8L13.1 15.6L7.1 17.2L1.5 16.8L-3.3 14.7L-6.5 11.3L-6.5 11.3L-3.0 13.3L1.3 14.4L5.9 14.2L10.5 12.5L14.7 9.3L17.9 4.8L19.8 -0.9L19.9 -7.3L18.0 -13.8L13.9 -19.9L7.8 -24.9L0.0 -27.9Z')}</g>`)+dot('K',32,32,11)+orbit(11,'LW'),
   slam:()=>at(32,21,0,1.12,p('A r','M-13-15H9A5 5 0 0 1 14-10V9A6 6 0 0 1 8 15H-9A6 6 0 0 1-15 9V-4H-13Z')+p('KL','M-7-15V-2M0-15V-2M7-15V-2M-15 1H4'))+p('B',star(9,14,6)).replace('<path','<path transform="translate(32 47) scale(1.9 .8)"')+p('W','M22 47 32 41 42 47 32 51Z'),
   guard:()=>p('B m','M32 4 56 12V30C56 46 44 55 32 60 20 55 8 46 8 30V12Z')+p('K','M32 11 50 17V30C50 42 41 49 32 53 23 49 14 42 14 30V17Z')+p('A','M32 17C38 26 44 29 44 36A12 12 0 0 1 20 36C20 29 26 26 32 17Z')+dot('K',32,36,5)+dot('W',32,36,2.2),
   grip:()=>p('F','M17 40 11 24M25 33 21 11M34 32 35 8M43 34 48 13M47 44 57 33')+p('A','M15 38C22 30 40 28 49 40 50 50 44 60 33 60 22 60 16 50 15 38Z')+dot('K',32,45,8)+dot('W',32,45,3.5),
   quake:()=>`<ellipse class="LD" cx="32" cy="46" rx="29" ry="13"/><ellipse class="L" cx="32" cy="46" rx="20" ry="8.500"/><ellipse class="LW" cx="32" cy="46" rx="11" ry="4.500"/>`+at(32,24,180,.85,p('A m','M-6 22V2H-13V-14L0-26 13-14V2H6V22Z')),
   vblades:()=>at(14,28,-28,.95,knife)+at(32,24,0,1.15,knife)+at(50,28,28,.95,knife)+p('LD','M32 46V60M22 46 26 56M42 46 38 56'),
   lance:()=>at(34,30,-45,1.15,cut('B'))+at(34,30,-45,1,cut('A'))+at(34,30,-45,.8,p('W','M-32 0Q0-2 32 0 0 2-32 0Z'))+at(12,52,0,1,p('A',star(6,12,5)))+p('LD','M20 58 60 18M6 44 46 4'),
   swarm:()=>around(8,20,.66,knife,0).replace(/scale\(.66\)/g,'rotate(62) scale(.66)')+dot('B',32,32,5)+dot('W',32,32,2.4),
   fangs:()=>at(20,28,176,.96,dagger)+at(44,28,184,.96,dagger)+at(18,59,0,.3,drop('W'))+at(46,59,0,.3,drop('W')),
   knives:()=>around(10,21,.68,knife)+at(32,33,0,.62,drop('B')),
   pblades:()=>ring(5,a=>`<g transform="translate(32 32) rotate(${a}) translate(0 -21) rotate(68) scale(.6)">${knife}</g>`)+orbit(29)+at(32,34,0,.95,drop('A')),
   gas:()=>at(32,40,0,1.25,cloud('G'))+at(26,24,0,.95,cloud('B'))+at(32,37,0,.62,p('W b','M0-20C12-20 17-12 17-3 17 3 13 6 11 8V16H-11V8C-13 6-17 3-17-3-17-12-12-20 0-20Z')+dot('K',-6.5,-3,4.6)+dot('K',6.5,-3,4.6)+p('K','M0 3 3 8H-3ZM-5 11H-3V16H-5ZM3 11H5V16H3Z')),
   vburst:()=>at(32,33,0,1,p('D',star(10,31,17)))+at(32,31,0,1.5,drop('A'))+around(8,26,.4,drop('B'),22)+p('W','M27 36A6 6 0 0 0 32 42 9 9 0 0 1 27 36Z'),
   sslash:()=>at(27,25,0,.92,arc('D'))+at(30,33,0,1.02,arc('B'))+at(34,42,0,1.08,arc('A')),
   clones:()=>at(13,31,0,.62,hood('G',0))+at(51,31,0,.62,hood('G',0))+at(32,36,0,1,hood('A',1)),
   smoke:()=>at(20,24,0,.8,cloud('D'))+at(44,20,0,.85,cloud('D'))+at(32,33,0,1.2,cloud('G'))+dot('K',32,47,11)+dot('B',32,47,9)+dot('W',28.5,43.5,2.4)+p('LW','M38 39 42 33')+at(43,31,0,.3,p('W',star(6,12,4))),
   myriad:()=>[[10,15],[32,11],[54,15]].map(([x,y])=>at(x,y,0,.4,hood('D',0))).join('')+[[20,25],[44,25]].map(([x,y])=>at(x,y,0,.55,hood('G',0))).join('')+at(32,42,0,.78,hood('A',1))+at(32,46,-28,1.02,cut('W'))+at(32,46,28,1.02,cut('W')),
   arrow:()=>at(24,24,45,.95,arw)+at(40,40,45,.95,arw)+p('LD','M6 22 14 14M22 58 30 50'),
   earrow:()=>at(30,34,45,1.5,arw)+at(47,17,0,.62,p('A',star(8,20,8)))+p('LD','M4 44 12 36M20 60 28 52'),
   multi:()=>[-48,-24,0,24,48].map(r=>`<g transform="translate(32 58) rotate(${r}) translate(0 -32) scale(.95)">${arw}</g>`).join(''),
   sarrow:()=>around(8,20,.62,arw,22)+dot('B',32,32,5)+dot('W',32,32,2.4),
   viper:()=>at(30,34,45,1.7,arw)+p('LD','M10 40C16 36 14 30 20 28M24 54C30 50 28 44 34 42')+dot('G',46,20,5),
   pods:()=>[[16,16],[34,12],[50,20]].map(([x,y])=>at(x,y,200,.62,arw)).join('')+[[16,46,8],[34,50,10],[51,45,7]].map(([x,y,r])=>dot('A',x,y,r)+dot('W',x-r*.3,y-r*.3,r*.3)).join(''),
   arain:()=>[[14,20],[32,30],[50,18],[23,44],[43,46]].map(([x,y])=>at(x,y,200,.72,arw)).join('')+ground,
   icicle:()=>[[16,30,.8],[32,34,1.2],[48,28,.75]].map(([x,y,s])=>at(x,y,180,s,spike)).join(''),
   tknife:()=>[[22,14],[34,32],[22,50]].map(([x,y],i)=>at(x+12,y,90,.95,knife)+p('LD',`M${x-6} ${y}H${x-18+i%2*4}`)).join(''),
   flash:()=>at(18,34,0,.86,man('M3'))+at(28,34,0,.86,man('M2'))+at(39,34,0,.86,man('M'))+at(54,20,-52,.42,cut('W'))+at(54,20,38,.3,cut('W')),
   srush:()=>at(34,26,90,.92,sword)+p('LD','M2 14H30M2 40H24')+p('L','M8 50H52')+[16,32,48].map(x=>at(x,50,0,1,p('W','M-5-6 5 6M5-6-5 6').replace('class="W"','class="LW"'))).join(''),
   spear:()=>at(30,34,45,1,p('B','M-3.500 34V-10H-10L0-38 10-10H3.500V34Z')+p('W','M0-34 5-13H-5Z')+p('S','M-3.500 34V-8H0V34Z'))+at(14,16,-20,.42,bolt('A'))+at(50,46,-20,.42,bolt('A')),
   glacier:()=>p('B','M4 54 16 26 24 36 34 6 46 32 52 24 60 54Z')+p('A','M34 6 46 32 40 54H28L24 36ZM16 26 20 54H4Z')+p('W','M34 6 40 20 34 26 29 21Z')+p('LD','M2 60H62'),
   magma:()=>dot('B',32,33,24)+p('A','M14 24 26 28 30 18 38 26 50 20 44 34 52 42 38 42 34 54 26 42 14 46 20 34Z')+dot('W',32,34,6)+p('LD','M4 10 12 18M2 32H6M10 58 14 52'),
   sunfall:()=>at(32,24,0,1,p('B',star(12,23,14)))+dot('A',32,24,12)+dot('W',32,24,7)+p('L','M6 58 16 50 24 57 32 48 40 57 48 50 58 58'),
   execute:()=>at(29,34,34,1.18,axe)+p('LW','M44 52 58 40M48 60 62 50'),
   doom:()=>at(32,28,180,1.05,sword)+p('L','M8 54 18 48 24 56 32 60 40 56 46 48 56 54')+p('LD','M12 8V30M52 8V30M20 14V24M44 14V24'),
   assn:()=>`<circle class="L" cx="32" cy="32" r="21"/>`+p('LW','M32 4V14M32 50V60M4 32H14M50 32H60')+`<g class="out">${at(35,29,225,.82,dagger)}</g>`,
   dcut:()=>at(28,30,0,1.05,arc('B'))+at(32,34,0,.95,arc('A'))+at(20,48,0,.5,drop('B'))+at(33,53,0,.62,drop('A'))+at(46,46,0,.42,drop('B')),
   mark:()=>`<circle class="L" cx="32" cy="32" r="25"/>`+around(4,27,.42,p('A','M0 14 9-8H-9Z'))+at(32,31,0,.95,p('W b','M0-17C10-17 15-10 15-2 15 3 12 6 9 8V15H-9V8C-12 6-15 3-15-2-15-10-10-17 0-17Z')+dot('K',-6,-2,4)+dot('K',6,-2,4)+p('K','M0 3 2.500 7H-2.500ZM-4 10H-2.500V15H-4ZM2.500 10H4V15H2.500Z')),
   frenzy:()=>[[0,'D'],[90,'D'],[22,'B'],[158,'B']].map(([r,c])=>at(32,30,r,1.08,cut(c))).join('')+`<g class="out">${at(38,36,-40,1.12,dagger)}${at(26,36,40,1.12,dagger)}</g>`+at(32,29,0,.36,p('W',star(4,30,6))),
   // the Priest
   smite:()=>at(41,23,45,1,p('LD','M0 10V46M-9 14V38M9 14V38'))+at(42,22,0,1,p('B',star(8,20,11)))+dot('A',42,22,11)+dot('W',42,22,6),
   hnova:()=>orbit(28,'LD')+orbit(20,'L')+around(8,21,.5,p('A','M0-18 6 8H-6Z'))+dot('A',32,32,9)+dot('W',32,32,5),
   hground:()=>`<ellipse class="L" cx="32" cy="48" rx="28" ry="11"/><ellipse class="LD" cx="32" cy="48" rx="18" ry="6.500"/>`+p('B','M20 47 25 14H39L44 47Z')+p('W','M29 47 30.500 14H33.500L35 47Z')+p('A',star(4,10,3)).replace('<path','<path transform="translate(32 11)"'),
   dawn:()=>p('B','M18 58 24 20H40L46 58Z')+p('W','M29 58 30.500 20H33.500L35 58Z')+at(32,18,0,1,p('A',star(12,17,11)))+dot('W',32,18,6.500)+`<ellipse class="L" cx="32" cy="57" rx="24" ry="5"/>`,
   ray:()=>at(34,30,-45,1.2,cut('B'))+at(34,30,-45,1.05,p('W','M-32 0Q0-3 32 0 0 3-32 0Z'))+at(13,51,0,1,p('A',star(8,13,7)))+dot('W',13,51,4)+at(52,12,0,.7,p('A',star(4,12,3))),
   barrier:()=>p('B m','M32 4 56 12V30C56 46 44 55 32 60 20 55 8 46 8 30V12Z')+p('K','M32 11 50 17V30C50 42 41 49 32 53 23 49 14 42 14 30V17Z')+at(32,31,0,1,p('A',star(8,16,8)))+dot('W',32,31,5),
   halo:()=>`<ellipse class="L" cx="32" cy="32" rx="25" ry="25"/><circle class="LW" cx="32" cy="32" r="18"/>`+around(8,28,.42,p('A','M0-12 7 8H-7Z'))+p('LD','M14 32H50M32 14V50'),
   wrath:()=>at(32,32,0,1,p('D',star(12,31,20)))+at(32,32,15,1,p('A',star(12,22,13)))+at(32,31,0,.42,p('W','M0-26 22-19V0C22 15 11 24 0 28-11 24-22 15-22 0V-19Z')),
   sspark:()=>[-64,-22,22,64].map((a,i)=>`<g transform="translate(32 56) rotate(${a})">${p(i%2?'W':'LW','M0-8 6-15-6-24 5-32-3-42')}${dot('A',-3,-44,3.6)}</g>`).join('')+dot('B',32,56,8)+dot('W',32,56,4.5),
   sbolt:()=>at(34,28,45,1.5,p('A','M0-13C8-13 11-6 10 1 9 10 4 14 6 24 1 20-1 22-5 27-4 18-10 11-10 1-11-6-8-13 0-13Z')+dot('K',-3.800,-3,2.600)+dot('K',3.800,-3,2.600)+p('K','M0 3 2 7H-2Z'))+p('LD','M6 40 16 34M18 60 24 50'),
   guardian:()=>at(32,34,0,1,p('B','M-6-4C-18-22-30-18-31-8-24-10-24-4-28 0-20 0-20 6-22 10-14 8-9 10-6 14ZM6-4C18-22 30-18 31-8 24-10 24-4 28 0 20 0 20 6 22 10 14 8 9 10 6 14Z'))+at(32,37,0,.72,man('A'))+`<ellipse class="LW" cx="35" cy="10" rx="9" ry="3"/>`,
   bless:()=>p('A','M16 60C12 48 14 40 22 36L30 44V60ZM48 60C52 48 50 40 42 36L34 44V60Z')+at(32,22,0,1,p('B',star(8,19,10)))+dot('W',32,22,7),
   host:()=>[[13,20,.44],[51,20,.44],[32,16,.62]].map(([x,y,s])=>at(x,y,0,s,p('B','M-6-4C-18-22-30-18-31-8-24-10-24-4-28 0-20 0-20 6-22 10-14 8-9 10-6 14ZM6-4C18-22 30-18 31-8 24-10 24-4 28 0 20 0 20 6 22 10 14 8 9 10 6 14Z')+p('A','M0-16C6-16 8-10 6-4L9 22H-9L-6-4C-8-10-6-16 0-16Z'))).join('')+p('L','M13 36V52M32 38V56M51 36V52')+ground,
   hammer:()=>at(32,26,24,1.1,p('H','M-2.800 6H2.800V34H-2.800Z')+p('A m','M-20-16H20V8H-20Z')+p('S m','M0-16H20V8H0Z')+p('G m','M-23-18H-15V10H-23ZM15-18H23V10H15Z')+p('W',star(4,9,3)).replace('<path','<path transform="translate(0 -4)"'))+p('L','M6 58 18 53 26 59 38 53 46 59 58 53'),
   hex:()=>`<circle class="L" cx="32" cy="32" r="26"/>`+at(32,31,0,1.05,p('B','M-24 0C-14-15 14-15 24 0 14 15-14 15-24 0Z')+dot('A',0,0,9)+dot('K',0,0,4.500))+p('LW','M12 8 20 16M52 8 44 16M12 56 20 48M52 56 44 48'),
   trap:()=>p('G m','M6 44C6 34 18 28 32 28 46 28 58 34 58 44 58 52 46 57 32 57 18 57 6 52 6 44Z')+`<ellipse class="K" cx="32" cy="44" rx="18" ry="8"/>`+[[8,42,-24],[18,32,-10],[32,28,0],[46,32,10],[56,42,24]].map(([x,y,r])=>at(x,y,r,.72,spike)).join('')+dot('W',32,45,5),
   serve:()=>at(16,30,0,.62,hood('B',1))+at(48,30,0,.62,hood('B',1))+at(32,36,0,.95,hood('A',1)),
   bburst:()=>at(32,32,0,1,p('B',star(10,30,17)))+at(32,33,0,1.55,drop('A'))+at(29,38,0,.6,drop('W')),
   prey:()=>`<circle class="L" cx="32" cy="32" r="24"/><circle class="LD" cx="32" cy="32" r="14"/>`+p('LW','M32 2V18M32 46V62M2 32H18M46 32H62')+at(32,32,45,.8,p('A','M-9-9H9V9H-9Z'))+dot('W',32,32,3),
   // the Necromancer
   bshard:()=>at(20,40,40,1.25,shardP)+at(33,28,40,1.55,shardP)+at(46,42,40,1.1,shardP)+p('LD','M4 52 12 46M10 60 20 52M26 58 32 52'),
   raise:()=>at(32,23,0,1.05,skullP)+p('B','M12 60C12 50 16 46 20 40L24 43C21 48 20 52 20 60ZM52 60C52 50 48 46 44 40L40 43C43 48 44 52 44 60Z')+p('A','M17 41 12 31M20 39 18 28M47 41 52 31M44 39 46 28')+p('L','M17 41 12 31M20 39 18 28M47 41 52 31M44 39 46 28')+p('LW','M4 60H60'),
   cexp:()=>at(32,32,0,1,p('B',star(12,30,16)))+at(32,31,0,1.02,skullP),
   golem:()=>p('A m','M14 34C14 22 22 18 32 18S50 22 50 34L46 52H18Z')+p('G m','M4 32C4 24 12 22 16 26L17 38 12 50 4 48ZM60 32C60 24 52 22 48 26L47 38 52 50 60 48Z')+at(32,15,0,.66,skullP)+p('L','M24 34H40M25 41H39M27 47H37'),
   smages:()=>at(22,24,0,.82,skullP)+p('G m','M46 12H50V60H46Z')+`<circle class="B" cx="48" cy="12" r="9"/>`+dot('W',48,12,4)+p('B','M8 60C8 46 14 40 22 40S36 46 36 60Z'),
   pact:()=>at(32,24,0,1.15,drop('A'))+at(29,28,0,.45,drop('W'))+p('B','M6 46C14 40 22 42 28 47H40C44 47 44 52 40 53H30 44L56 45C60 44 61 49 58 51L44 60H18L6 56Z'),
   wither:()=>`<ellipse class="LD" cx="32" cy="48" rx="28" ry="10"/><ellipse class="L" cx="32" cy="48" rx="18" ry="6"/>`+at(32,24,0,.95,skullP)+p('B','M12 44C8 36 14 32 11 24 18 30 18 38 16 44ZM52 44C56 36 50 32 53 24 46 30 46 38 48 44Z'),
   bspear:()=>p('A m','M60 4 52 26 42 22 38 12Z')+p('H','M44 16 48 20 14 54 10 50Z')+p('G m','M14 44 20 50 8 60 4 56Z')+p('LW','M6 34 24 20M30 58 46 42'),
   // the Warrior
   dstrike:()=>at(25,35,40,1.05,axe)+`<g transform="translate(39 35) rotate(-40) scale(-1.05 1.05)">${axe}</g>`+at(32,42,0,.55,p('W',star(4,16,3))),
   wwind:()=>`<circle class="LD" cx="32" cy="32" r="27"/>`+around(3,17,.72,axe)+p('LW','M32 5A27 27 0 0 1 58 26M32 59A27 27 0 0 1 6 38'),
   faxes:()=>at(43,22,60,.72,axe)+at(27,42,50,.62,axe)+p('LD','M4 30 22 20M3 42 14 36M6 58 20 54'),
   rampage:()=>at(32,31,0,1.95,p('B','M-14 12C-18-2-8-6-10-16-3-12-2-8 0-4 2-12 6-14 6-18 14-10 18 2 13 12 9 17-9 17-14 12Z'))+at(32,39,0,1.05,fistP),
   sbash:()=>at(28,33,0,.98,shieldP)+p('LW','M56 14 48 20M61 32H51M56 50 48 44'),
   sthrow:()=>`<ellipse class="B m" cx="40" cy="28" rx="20" ry="20"/><ellipse class="A m" cx="40" cy="28" rx="15" ry="15"/>`+dot('G',40,28,5.5)+dot('W',40,28,2.5)+p('L','M4 42 18 34M6 54 26 46M22 60 36 53'),
   swall:()=>at(14,34,0,.62,shieldP)+at(50,34,0,.62,shieldP)+at(32,33,0,.95,shieldP),
   fslam:()=>at(32,22,0,.78,shieldP)+p('L','M32 46V58M22 45 14 56M42 45 50 56')+p('LD','M10 46 3 50M54 46 61 50'),
   gcleave:()=>at(30,31,0,1.05,arc('B'))+at(29,33,0,.9,arc('D'))+at(35,34,40,1.15,axe),
   eleap:()=>p('L','M5 44C8 14 30 4 44 18')+at(44,30,155,.95,axe)+p('A','M22 60 27 48 33 55 40 44 46 55 53 48 59 60Z')+p('LW','M20 60H62'),
   fissure:()=>p('B','M6 60 18 40 14 34 30 22 28 14 44 4 40 18 46 22 34 34 38 42 22 60Z')+p('W','M13 57 23 41 20 36 34 25 33 18 40 11 36 20 41 23 29 34 32 41 20 57Z')+p('LD','M44 38 54 44M36 50 46 58M10 24 18 28'),
   cata:()=>`<ellipse class="LD" cx="32" cy="50" rx="29" ry="9"/><ellipse class="L" cx="32" cy="50" rx="19" ry="5.5"/>`+at(30,24,172,.98,axe)+p('LW','M32 50 18 57M32 50 47 57M32 50V60'),
   clash:()=>p('LD','M4 56C2 24 24 4 50 10')+ring(6,(a,i)=>{const q=i/5,x=10+38*q,y=54-34*Math.sin(q*1.45);return at(x,y,60-55*q,.42,p('B m','M0-11C7-11 8-5 8 0S7 11 0 11-8 5-8 0-7-11 0-11M0-5C-3-5-3 0-3 0S-3 5 0 5 3 0 3 0 3-5 0-5Z'));})+at(50,22,120,.72,axe),
   hookc:()=>ring(5,(a,i)=>at(8+8*i,56-8*i,45,.42,p('B m','M0-11C7-11 8-5 8 0S7 11 0 11-8 5-8 0-7-11 0-11M0-5C-3-5-3 0-3 0S-3 5 0 5 3 0 3 0 3-5 0-5Z')))+p('A m','M40 28 46 22C54 18 56 10 50 4 62 8 64 22 54 30 46 36 36 34 32 24L26 26 34 12 42 24 37 24C38 28 42 30 47 27Z')+p('LW','M4 34 14 28M30 60 36 50'),
   shackle:()=>`<circle class="B m" cx="17" cy="38" r="14"/><circle class="K" cx="17" cy="38" r="7.5"/><circle class="B m" cx="47" cy="38" r="14"/><circle class="K" cx="47" cy="38" r="7.5"/>`+p('A m','M26 22H38V28H26ZM22 18H28V32H22ZM36 18H42V32H36Z')+p('LW','M32 6V13M20 8 24 14M44 8 40 14'),
   cstorm:()=>`<circle class="LD" cx="32" cy="32" r="28"/>`+ring(8,a=>`<g transform="translate(32 32) rotate(${a}) translate(0 -14) scale(.32)">${p('B m','M0-11C7-11 8-5 8 0S7 11 0 11-8 5-8 0-7-11 0-11M0-5C-3-5-3 0-3 0S-3 5 0 5 3 0 3 0 3-5 0-5Z')}</g>`)+at(52,18,120,.68,axe)+at(12,46,-60,.68,axe)+p('LW','M32 4A28 28 0 0 1 48 9M32 60A28 28 0 0 1 16 55'),
   cball:()=>around(8,20,1,p('B m','M-5 0 0-11 5 0Z'),0,36,38)+`<circle class="A m" cx="36" cy="38" r="19"/>`+p('S','M42 20C54 26 58 42 48 53 50 40 50 30 42 20Z')+ring(3,(a,i)=>at(18-6*i,20-6*i,-45,.45,p('G m','M0-11C7-11 8-5 8 0S7 11 0 11-8 5-8 0-7-11 0-11M0-5C-3-5-3 0-3 0S-3 5 0 5 3 0 3 0 3-5 0-5Z')))+dot('W',30,31,3),
   warcry:()=>at(24,33,0,.92,p('A r','M-14-14C-10-24 12-24 14-10L16 0 11 2V10L2 12-2 22H-16C-16 8-20 0-14-14Z')+p('K','M4 0 14 1 11 7 3 6Z')+dot('K',5,-7,2.4))+p('LW','M46 24C49 28 49 38 46 42')+p('L','M52 17C58 26 58 40 52 49'),
   focus:()=>p('A','M4 58 14 48 50 12 56 6 60 10 54 18 18 54 8 62Z')+p('W','M12 53 48 16 51 19 16 55Z')+at(48,16,0,.62,p('W','M0-20 4-5 20 0 4 5 0 20-4 5-20 0-4-5Z'))+p('L','M22 58A26 26 0 0 0 40 40M6 42A26 26 0 0 0 24 24'),
   impale:()=>man('G').replace('<g ','<g transform="translate(32 34) scale(1.02)" ')+[-150,-110,-60,110,60].map(a=>`<g transform="translate(32 33) rotate(${a}) translate(0 -27) rotate(180) scale(.62)">${sword}</g>`).join(''),
   snipe:()=>at(36,28,45,1.05,arw)+`<circle class="LD" cx="44" cy="20" r="15"/><circle class="L" cx="44" cy="20" r="9"/>`+p('LW','M44 1V10M44 30V39M25 20H34M54 20H63'),
   breaker:()=>at(24,23,-38,.86,axe2)+p('A r','M30 62 36 48 44 44 58 50 61 62Z')+p('S r','M44 44 58 50 61 62 48 62Z')+p('LW','M44 44 40 36M52 46 58 36M36 48 27 44'),
   brand:()=>p('A','M26 2H38L41 34H23Z')+p('W','M30 2H34L36 34H28Z')+`<circle class="A" cx="32" cy="42" r="11"/><circle class="W" cx="32" cy="42" r="5.500"/>`+ring(8,a=>`<g transform="translate(32 42) rotate(${a}) translate(0 -18)">${p('A','M0-6 3 3H-3Z')}</g>`,22),
   sentence:()=>at(30,43,0,.92,skullP)+at(35,24,28,1,p('H','M-2 34 1-22H5L2 34Z')+p('A m','M5-23C-12-32-28-20-31-4-20-14-8-16 4-13Z')+p('S m','M5-23C-6-27-18-21-24-13-15-17-6-17 4-13Z')),
   splitter:()=>at(30,42,0,1.15,p('W b','M0-17C10-17 15-10 15-2 15 3 12 6 9 8V15H-9V8C-12 6-15 3-15-2-15-10-10-17 0-17Z')+dot('K',-6,-1,4)+dot('K',6,-1,4)+p('K','M0 4 2.500 8H-2.500ZM0-17 2.500-10-1-6 1-3H-.500L-3-6 0-10Z'))+at(34,16,205,.72,axe),
  };
})();
const iconSvg=k=>`<svg class="ico" viewBox="0 0 64 64" aria-hidden="true">${GLYPH[k]()}</svg>`;

// ---- the painted pictures: a grey sheet with glow, material and warmth side by side. The colour of the skill's element goes on here, so one picture works in every colour
const ICOS=new Image(),ICOCSS=document.createElement('style'),icoSeen={};document.head.append(ICOCSS);
ICOS.onload=()=>{for(const c in icoSeen)icoRule(c);};ICOS.src='assets/icons6.webp';
function icoRule(cls){const [i,hex]=icoSeen[cls],S=144,W=11,cv=document.createElement('canvas');cv.width=S*3;cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});
  for(let j=0;j<3;j++)x.drawImage(ICOS,(j*W+i%W)*S,Math.floor(i/W)*S,S,S,j*S,0,S,S);
  const d=x.getImageData(0,0,S*3,S).data,o=x.createImageData(S,S),c=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16)/255),lo=c.map(v=>Math.pow(v,1.9)*.62),cool=[1,1.02,1.06],warm=[1.32,.98,.56],R=[0,1,2].map(k=>{const r=new Float32Array(256);for(let e=0;e<256;e++){const E=e/255;r[e]=E<.5?lo[k]*Math.pow(E/.5,1.35):E<.8?lo[k]+(c[k]-lo[k])*(E-.5)/.3:c[k]+(1-c[k])*(E-.8)/.2;}return r;});
  for(let y=0;y<S;y++)for(let q=0;q<S;q++){const p=(y*S*3+q)*4,E=d[p],M=d[p+S*4]/255,T=d[p+S*8]/255,t=(y*S+q)*4;for(let k=0;k<3;k++)o.data[t+k]=255*(1-(1-R[k][E])*(1-Math.min(1,M*(cool[k]*(1-T)+warm[k]*T))));o.data[t+3]=255;}
  cv.width=S;x.putImageData(o,0,0);ICOCSS.sheet.insertRule(`.${cls}{background-image:url(${cv.toDataURL('image/webp',.92)})!important}`,ICOCSS.sheet.cssRules.length);}
function painted(key,hex){const i=ICOMAP.indexOf(key);if(i<0)return '';const cls='pi-'+key+'-'+hex.slice(1);if(!icoSeen[cls]){icoSeen[cls]=[i,hex];if(ICOS.complete&&ICOS.naturalWidth)icoRule(cls);}return cls;}
