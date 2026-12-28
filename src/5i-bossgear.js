// ============================================================ gear of the great bosses: 18 pieces with a shape of their own, built here and hung on the bones of every hero before the first frame
// part names: H helm, C armor, E gloves, F boots, N amulet, R ring. The number is the boss: 1 Azgoth, 2 Eidra, 3 Halvgrim, 4 Nethra, 5 the Nameless King, 6 Morvane
const BOSSG={'Ashen Diadem':'H1','Hands of the Pyre':'E1','Heart of the Throne':'N1','Stormstep':'F2','Eye of the Gale':'R2','Voice of Thunder':'N2','Glacier Mail':'C3','Crown of Winter':'H3','Stillwater':'R3','Venom Glands':'E4','Webwalkers':'F4','Skin of the Mother':'C4',
  'Seal of No Name':'N5','Robe of the Empty Hall':'C5','The Nameless Crown':'H5','Mantle of the Last Dawn':'C6','Band of the Broken Sky':'R6','The First Shard':'N6'};
// which plain clothes lie under a piece
const BOSSU={H1:0,H3:2,H5:1,C3:3,C4:2,C5:1,C6:5,E1:2,E4:2,F2:3,F4:3};
const bossPart=it=>it&&it.rarity==='relic'&&BOSSG[it.name]||'';
// the colours of a boss, the same on every hero
const BOSSC={
  1:{star:'#2a1c18',dark:'#120c0a',steel:'#3a2822',trim:'#8a3a16',cloth:'#3a0e08',cloth2:'#1c0806',leather:'#22120e',chain:'#3c2a24',scale:'#3a2822',horn:'#4a2a1c',gem:'#ff6a14',glass:'#ff9a30',linen:'#4a2a20'},
  2:{star:'#c8d8ec',dark:'#16202e',steel:'#7c94b4',trim:'#e4c47a',cloth:'#1c4a7c',cloth2:'#101e34',leather:'#26344a',chain:'#6a80a0',scale:'#5a7698',horn:'#b8d0e8',gem:'#58c0ff',glass:'#a8e6ff',linen:'#c0d0e0'},
  3:{star:'#d4e8f4',dark:'#1a2834',steel:'#8aa4b8',trim:'#c4dcea',cloth:'#2c5a78',cloth2:'#142a3a',leather:'#2a3844',chain:'#7890a4',scale:'#7c98ac',horn:'#cfe6f0',gem:'#7adcff',glass:'#bdefff',linen:'#c8dce8'},
  4:{star:'#4a5a24',dark:'#14160c',steel:'#343c1c',trim:'#7c7c34',cloth:'#26321a',cloth2:'#12180c',leather:'#241c14',chain:'#3c4424',scale:'#46562a',horn:'#1e2212',gem:'#a8ff2c',glass:'#d0ff5a',linen:'#c8ccb0'},
  5:{star:'#8a8094',dark:'#0e0c12',steel:'#2c2834',trim:'#c4a468',cloth:'#16121e',cloth2:'#0a080e',leather:'#1c1820',chain:'#4a4456',scale:'#342e3e',horn:'#b8b0c4',gem:'#b45cff',glass:'#dcb0ff',linen:'#5a5264'},
  6:{star:'#c4b4aa',dark:'#180a10',steel:'#5a4650',trim:'#f0b860',cloth:'#5a0c18',cloth2:'#22060e',leather:'#2a1418',chain:'#6a545c',scale:'#5a4650',horn:'#f0e4da',gem:'#ff2c3c',glass:'#ff8a78',linen:'#e8d4c8'}};
const BOSSE={gem:.8,glass:.16,trim:.03};
// measures of the bodies in the resting pose, arms out to the side: x is forward, y up, z to the right
const BODYM={man:{h:1.69,sy:1.535,sz:.225,ay:1.452,el:.463,wr:.70,cx:.125,cy:1.36,bx:-.17,lz:.098,k:1},woman:{h:1.655,sy:1.49,sz:.18,ay:1.41,el:.40,wr:.62,cx:.135,cy:1.31,bx:-.16,lz:.105,k:.92}};BODYM.rogue=BODYM.man;BODYM.war={...BODYM.man,war:1};
const v3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);},dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function gearShop(){const T=[];let bone=[0,0,0],mir=false; // a triangle is [material, a, b, c, where it hangs]
  const tri=(m,a,b,c)=>{if(mir){const f=p=>[p[0],p[1],-p[2]];T.push([m,f(a),f(c),f(b),f(bone)]);}else T.push([m,a,b,c,bone]);},quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d);};
  const S={T,tri,quad,on(p){bone=p;return S;},both(fn){for(const s of [false,true]){mir=s;fn();}mir=false;},
    // rings of points along a path. rs: how thick at every point. sq: squeezed in the second direction
    tube(m,pts,rs,n=6,o={}){const R=[];let u=o.up||[0,1,0];pts.forEach((p,i)=>{const d=nrm(sub3(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));if(Math.abs(dot3(d,u))>.95)u=[1,0,0];u=nrm(v3(u,d,-dot3(u,d)));const w=crs(d,u),r=Array.isArray(rs)?rs[i]:rs;R.push(Array.from({length:n},(_,k)=>{const a=k/n*TAU+(o.tw||0);return v3(v3(p,u,Math.cos(a)*r),w,Math.sin(a)*r*(o.sq||1));}));});
      for(let i=0;i+1<R.length;i++)for(let k=0;k<n;k++){const q=(k+1)%n;quad(typeof m==='function'?m(i,k):m,R[i][q],R[i+1][q],R[i+1][k],R[i][k]);}
      const mm=typeof m==='function'?m(0,0):m;if(!o.open)for(const [r,f] of [[R[0],0],[R[R.length-1],1]])for(let k=1;k+1<n;k++)f?tri(mm,r[0],r[k+1],r[k]):tri(mm,r[0],r[k],r[k+1]);return S;},
    crystal(m,p,dir,L,r,n=5,tw=0){const d=nrm(dir),at=k=>v3(p,d,L*k);return S.tube(m,[at(-.04),at(.12),at(.66),at(1)],[r*.55,r,r*.74,r*.03],n,{tw,open:0});},
    // a flat blade along a path: w is how wide, side the way it is wide, th how thick, edge the stuff of its rim
    blade(m,edge,pts,w,side,th=.012,rim=.7){const R=pts.map((p,i)=>{const d=nrm(sub3(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)])),s=nrm(v3(side,d,-dot3(side,d))),n=crs(d,s),k=w[i];return[[k,0],[k*rim,th*.7],[0,th],[-k*rim,th*.7],[-k,0],[-k*rim,-th*.7],[0,-th],[k*rim,-th*.7]].map(([a,b])=>v3(v3(p,s,a),n,b*Math.min(1,k/.02)));});
      for(let i=0;i+1<R.length;i++)for(let k=0;k<8;k++){const q=(k+1)%8,out=k===0||k===3||k===4||k===7;quad(out?edge:m,R[i][q],R[i+1][q],R[i+1][k],R[i][k]);}for(const [r,f] of [[R[0],0],[R[R.length-1],1]])for(let k=1;k<7;k++)f?tri(m,r[0],r[k+1],r[k]):tri(m,r[0],r[k],r[k+1]);return S;},
    // a piece of an egg around c: u goes around the up axis from the front to the right, v from -90 at the bottom to 90 at the top. Has a rim and an inside
    shell(m,rim,c,r,[u0,u1],[a0,a1],nu=8,nv=4,o={}){const t=o.t||.014,D=Math.PI/180,P=(u,v,k)=>{const f=1+(o.flare||0)*(1-v)*(1-v)+(o.ridge?o.ridge*Math.abs(Math.sin(v*nv*Math.PI)):0),a=lerp(u0,u1,u)*D,b=lerp(a0,a1,v)*D,q=[Math.cos(b)*Math.cos(a)*(r[0]-k),Math.sin(b)*(r[1]-k),Math.cos(b)*Math.sin(a)*(r[2]-k)].map(x=>x*f);let p=v3(c,q);if(o.tilt){const s=Math.sin(o.tilt),e=Math.cos(o.tilt),y=p[1]-c[1],z=p[2]-c[2];p=[p[0],c[1]+y*e-z*s,c[2]+y*s+z*e];}return p;};
      const M=(i,j)=>typeof m==='function'?m(i,j):m;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const g=k=>[P(i/nu,j/nv,k),P((i+1)/nu,j/nv,k),P((i+1)/nu,(j+1)/nv,k),P(i/nu,(j+1)/nv,k)],A=g(0),B=g(t);quad(M(i,j),A[0],A[3],A[2],A[1]);quad('Dark',B[0],B[1],B[2],B[3]);
        if(j===0)quad(rim,A[0],A[1],B[1],B[0]);if(j===nv-1&&a1<89)quad(rim,A[3],B[3],B[2],A[2]);if(i===0&&u1-u0<359)quad(rim,A[0],B[0],B[3],A[3]);if(i===nu-1&&u1-u0<359)quad(rim,A[1],A[2],B[2],B[1]);}
      if(o.edge){const pts=[];for(let i=0;i<=nu;i++)pts.push(P(i/nu,0,t*.5));S.tube(rim,pts,o.edge,5,{open:u1-u0>=359});}return S;},
    // part of a ring around c, in the plane of a and b
    arc(m,c,R,r,a0,a1,a=[0,1,0],b=[0,0,1],n=16,k=6,o={}){const pts=[],rs=[];for(let i=0;i<=n;i++){const t=(a0+(a1-a0)*i/n)*Math.PI/180;pts.push(v3(v3(c,a,Math.cos(t)*R),b,Math.sin(t)*R));rs.push(o.thin?r*(.12+.88*Math.sin(Math.PI*i/n)):r);}return S.tube(m,pts,rs,k,{up:crs(a,b),sq:o.sq||1,open:a1-a0>=359});},
    gem(m,c,r,d=[0,1,0],k=1.6,n=6){d=nrm(d);return S.tube(m,[v3(c,d,-r*k),c,v3(c,d,r*k)],[r*.04,r,r*.04],n);},
  };return S;}
const DEG=Math.PI/180,rim3=(a,r,y,c)=>[c[0]+Math.cos(a*DEG)*r,c[1]+y,c[2]+Math.sin(a*DEG)*r];
const BOSSM={
  // ---- Azgoth: burnt black stone with fire inside
  H1(S,b){const c=[-.005,b.h+.075,0];S.on(c).arc('Star',c,.137,.026,0,360,[1,0,0],[0,0,1],20,6,{sq:.5});S.arc('Gem',v3(c,[0,.018,0]),.133,.007,0,360,[1,0,0],[0,0,1],20,4);
    for(let i=0;i<9;i++){const a=-160+i*40,f=Math.abs(a),L=f<5?.27:f<45?.19:f<85?.145:.12,w=f<5?.040:.030,p=rim3(a,.137,.008,c),o=[Math.cos(a*DEG),0,Math.sin(a*DEG)],t=[-o[2],0,o[0]],cv=i<4?-1:i>4?1:0;S.blade('Star','Gem',[p,v3(v3(p,[0,L*.38,0]),o,.030),v3(v3(v3(p,[0,L*.72,0]),o,.028),t,cv*.018),v3(v3(v3(p,[0,L,0]),o,-.004),t,cv*.045)],[w*.8,w,w*.62,.002],t,.013,.68);}
    S.gem('Gem',v3(c,[.158,.004,0]),.026,[0,1,0],1.7);for(const s of [-1,1])S.tube('Horn',[rim3(s*62,.13,-.005,c),rim3(s*74,.20,-.035,c),rim3(s*92,.235,-.015,c),rim3(s*108,.245,.06,c)],[.024,.022,.014,.001],6);},
  E1(S,b){S.both(()=>{const y=b.ay,z0=b.el+.03,z1=b.wr,L=z1-z0,c=[-.068,y,0];S.on([c[0],y,(z0+z1)/2]);
      S.tube((i,k)=>i%2?'Star':'Dark',[0,.12,.14,.45,.47,.8,.82,1].map(t=>[c[0],y,z0+L*t]),[.078,.074,.069,.067,.062,.060,.056,.060].map(r=>r*b.k),8,{open:1});for(const t of [.13,.46,.81])S.arc('Gem',[c[0],y,z0+L*t],(.078-.018*t)*b.k,.0055,0,360,[1,0,0],[0,1,0],12,4);
      for(let i=0;i<3;i++){const t=.1+.28*i,p=[c[0]-.01,y+.055*b.k,z0+L*t];S.blade('Star','Gem',[p,v3(p,[-.02,.07-.012*i,-.02]),v3(p,[-.025,.155-.03*i,-.085])],[.034,.026,.002],[0,0,1],.012,.62);}
      const h=[c[0],y,z1+.075];S.on(h);S.shell('Star','Gem',[c[0]-.002,y-.012,z1+.07],[.062*b.k,.050,.075],[-180,180],[12,85],8,3,{t:.01,edge:.005});for(let i=0;i<4;i++){const x=c[0]-.045+.030*i,z=z1+.135-Math.abs(i-1.5)*.008;S.tube(j=>j?'Gem':'Star',[[x,y+.018,z-.02],[x,y+.022,z+.03],[x,y-.006,z+.085]],[.012,.011,.001],5);}});},
  N1(S,b){const c=[b.cx+.055,b.cy+.045,0],k=b.k;S.on([b.cx,b.cy,0]);S.gem('Gem',c,.036*k,[0,1,0],1.45,7);for(let i=0;i<6;i++){const a=i/6*TAU+.52,o=[0,Math.cos(a),Math.sin(a)];S.tube('Star',[v3(v3(c,o,.085*k),[-.045,0,0]),v3(v3(c,o,.066*k),[.012,0,0]),v3(v3(c,o,.022*k),[.044,0,0])],[.014,.011,.002],5);}
    S.arc('Star',v3(c,[-.040,0,0]),.082*k,.014,0,360,[0,1,0],[0,0,1],18,5);S.arc('Gem',v3(c,[-.026,0,0]),.070*k,.006,0,360,[0,1,0],[0,0,1],18,4);
    for(const s of [-1,1])S.tube('Trim',[v3(c,[-.045,.075*k,s*.05*k]),[b.cx-.005,b.sy-.03,s*.095*k],[-.02,b.sy+.045,s*.105*k],[-.10,b.sy+.03,s*.07*k]],.009,5);for(const s of [-1,1])S.blade('Star','Gem',[v3(c,[-.03,-.075*k,s*.02]),v3(c,[-.034,-.13*k,s*.035]),v3(c,[-.045,-.20*k,s*.02])],[.018,.016,.002],[0,0,1],.010,.6);},
  // ---- Eidra: silver, gold and lightning
  F2(S,b){S.both(()=>{const z=b.lz,sh=[-.035,.32,z];S.on(sh);S.tube('Steel',[[-.028,.13,z],[-.036,.24,z],[-.045,.36,z],[-.028,.485,z]],[.060,.070,.084,.080],9,{open:1});for(const [y,r] of [[.135,.066],[.475,.088]])S.arc('Trim',[-.03,y,z],r,.009,0,360,[1,0,0],[0,0,1],14,5);
      S.blade('Star','Gem',[[.045,.16,z],[.052,.30,z],[.055,.44,z],[.075,.60,z]],[.022,.034,.040,.002],[0,0,1],.014,.62);S.gem('Gem',[.068,.485,z],.019,[0,1,0],1.5);
      // lightning wings at the ankles
      for(let i=0;i<4;i++){const y=.20+.055*i,L=.30-.052*i,p=[-.06,y,z+.050];S.blade(i%2?'Star':'Glass','Gem',[p,v3(p,[-L*.42,.03+.03*i,.045]),v3(p,[-L*.60,.085+.03*i,.030]),v3(p,[-L*1.05,.15+.045*i,.075])],[.020,.026,.018,.001],[0,1,0],.007,.55);}});},
  R2(S,b){const c=[-.066,b.ay,b.wr-.035];S.on(c);const e=[[1,0,0],[0,1,0]];S.tube('Steel',[[c[0],c[1],c[2]-.055],[c[0],c[1],c[2]+.03]],[.062*b.k,.054*b.k],10,{open:1});for(const [R,z,t] of [[.105,-.06,.3],[.13,-.015,-.25],[.105,.035,.2]])S.arc(z===-.015?'Trim':'Gem',[c[0],c[1],c[2]+z],R*b.k,.0075,20,340,[Math.cos(t),0,Math.sin(t)],[0,1,0],22,5,{thin:1});
    S.gem('Gem',[c[0],c[1]+.088*b.k,c[2]-.015],.024,[0,0,1],1.6);for(const s of [-1,1])S.tube('Trim',[[c[0]+s*.045,c[1]+.045,c[2]-.015],[c[0]+s*.045,c[1]+.09,c[2]-.015],[c[0],c[1]+.125*b.k,c[2]-.015]],[.009,.008,.004],5);},
  N2(S,b){const k=b.k,c=[b.bx-.075,b.sy+.045,0];S.on([-.10,b.sy-.10,0]);// a broken ring of storm behind the shoulders
    for(const [a0,a1] of [[-150,-98],[-84,-28],[28,84],[98,150]]){S.arc('Star',c,.345*k,.017,a0,a1,[0,1,0],[0,0,1],10,6,{thin:1,sq:.6});S.arc('Gem',v3(c,[.006,0,0]),.305*k,.0065,a0+4,a1-4,[0,1,0],[0,0,1],10,4);}
    for(let i=0;i<11;i++){const a=(-125+i*25)*DEG,o=[0,Math.cos(a),Math.sin(a)],t=[0,-o[2],o[1]],big=i%2===0,L=(big?.17:.09)*k,p=v3(c,o,.345*k);if(i===5)S.blade('Glass','Gem',[v3(c,o,.29*k),v3(v3(c,o,.40*k),t,.02),v3(v3(c,o,.42*k),t,-.02),v3(c,o,.60*k)],[.020,.030,.024,.001],[0,0,1],.010,.5);else S.blade(big?'Glass':'Star','Gem',[p,v3(v3(p,o,L*.45),t,.016),v3(v3(p,o,L*.55),t,-.012),v3(p,o,L)],[.015,.018,.014,.001],t,.008,.5);}
    for(const s of [-1,1])S.tube('Trim',[[b.bx+.01,b.sy-.12,s*.06],[b.bx-.04,b.sy-.05,s*.13],[c[0],c[1]+.10*k,s*.29*k]],[.013,.011,.007],5);
    S.arc('Trim',[-.02,b.sy+.028,0],.115*k,.012,0,360,[1,.16,0],[0,0,1],18,5);S.gem('Gem',[b.cx+.022,b.cy+.125*k,0],.026,[0,1,0],1.7);for(const s of [-1,1])S.blade('Star','Trim',[[b.cx+.012,b.cy+.13*k,s*.015],[b.cx+.012,b.cy+.165*k,s*.07],[b.cx-.02,b.cy+.215*k,s*.12]],[.016,.014,.002],[0,1,0],.007);},
  // ---- Halvgrim: old steel under living ice
  H3(S,b){const c=[.005,b.h+.085,0];S.on(c);S.arc('Steel',c,.145,.032,0,360,[1,0,0],[0,0,1],20,6,{sq:.45});
    for(let i=0;i<11;i++){const a=-150+i*30,f=Math.abs(a),L=f<5?.30:f<35?.215:f<65?.25:f<95?.15:.18,p=rim3(a,.142,.0,c),o=[Math.cos(a*DEG),0,Math.sin(a*DEG)];S.crystal(i%3===2?'Gem':'Glass',p,v3([0,1,0],o,.20+.10*(i%2)),L,f<5?.030:.024,5,i);if(i%2)S.crystal('Glass',v3(p,o,.012),v3([0,1,0],o,.65),L*.42,.016,5,i*2);}
    for(const s of [-1,1]){S.crystal('Glass',rim3(s*78,.142,-.02,c),[-.35,.5,s*1],.23,.026,6,.4);S.crystal('Gem',rim3(s*66,.145,-.05,c),[.15,-.1,s*1],.10,.014,5);}S.gem('Gem',v3(c,[.165,-.008,0]),.028,[0,1,0],1.5);},
  C3(S,b){const k=b.k;S.on([b.cx,b.cy,0]);S.shell('Star','Trim',[-.02,b.cy+.01,0],[.185*k,.21*k,.205*k],[-62,62],[-38,40],10,5,{t:.016,edge:.009});S.gem('Gem',[b.cx+.085*k,b.cy+.03,0],.040*k,[0,1,0],1.5);for(let i=0;i<6;i++){const a=i/6*TAU,o=[0,Math.cos(a),Math.sin(a)];S.crystal('Glass',v3([b.cx+.050*k,b.cy+.03,0],o,.045*k),v3([.30,0,0],o,1),i%3?.085*k:.125*k,.014,5,i);}
    S.both(()=>{const c=[-.045,b.sy-.055,b.sz+.035];S.on([-.04,b.sy-.01,.10]);S.shell('Steel','Trim',c,[.155*k,.150*k,.165*k],[-85,265],[4,84],12,4,{t:.016,tilt:-.40,flare:.12,edge:.011});S.shell('Star','Trim',v3(c,[0,-.055,.03]),[.150*k,.13*k,.165*k],[-30,210],[0,42],10,2,{t:.014,tilt:-.62,flare:.10,edge:.008});
      for(const [x,z,dx,dz,L,r,m] of [[0,.05,-.12,.42,.33,.036,'Glass'],[.06,.05,.35,.55,.21,.028,'Glass'],[-.07,.04,-.5,.40,.25,.030,'Glass'],[.015,.0,.10,-.05,.19,.026,'Gem'],[-.02,.10,-.1,1.0,.24,.028,'Glass'],[.075,.0,.5,.05,.13,.020,'Glass'],[-.085,-.005,-.6,.0,.15,.020,'Gem']])S.crystal(m,v3(c,[x*k,.095*k-Math.abs(z)*.55,z*k]),[dx,1,dz],L*k,r*k,6,x*30);});
    S.on([-.13,b.cy,0]);for(const [y,z,L] of [[.12,0,.20],[.02,.05,.15],[.02,-.05,.15],[-.09,0,.12]])S.crystal(y===.12?'Gem':'Glass',[b.bx+.02,b.cy+y,z],[-1,.75,z*5],L*k,.026*k,6,y*20);},
  R3(S,b){const c=[-.068,b.ay,b.wr-.05];S.on(c);S.tube('Steel',[[c[0],c[1],c[2]-.075],[c[0],c[1],c[2]],[c[0],c[1],c[2]+.05]],[.066*b.k,.060*b.k,.066*b.k],9,{open:1});for(const [x,z,dz,L,m] of [[0,-.05,-.55,.17,'Glass'],[.03,-.01,-.2,.12,'Gem'],[-.035,-.005,-.35,.14,'Glass'],[0,.03,.1,.09,'Glass'],[.05,-.055,-.6,.10,'Glass'],[-.055,-.055,-.7,.10,'Gem']])S.crystal(m,[c[0]+x,c[1]+.05*b.k,c[2]+z],[x*9,1,dz],L,.019,5,z*40);},
  // ---- Nethra: the shell of a spider that still holds venom
  E4(S,b){S.both(()=>{const y=b.ay,z0=b.el+.02,z1=b.wr,L=z1-z0,x=-.068;S.on([x,y,(z0+z1)/2]);for(let i=0;i<4;i++){const t=i/4;S.shell(i%2?'Star':'Scale','Horn',[x,y-.008,z0+L*(t+.13)],[.080*b.k-.006*i,.084*b.k-.006*i,L*.19],[-180,180],[-10,88],10,3,{t:.010});}
      for(const [t,r] of [[.16,.034],[.48,.029],[.76,.022]]){const p=[x-.052*b.k,y+.036*b.k,z0+L*t];S.gem('Gem',p,r,[0,0,1],1.35,8);S.arc('Horn',p,r*1.02,.006,0,360,[1,0,0],[0,1,0],10,4);}
      S.tube('Horn',[[x+.03,y+.06*b.k,z0+L*.25],[x+.05,y+.12,z0+L*.05],[x+.045,y+.17,z0-L*.30]],[.016,.013,.001],5);S.tube('Horn',[[x+.03,y+.05*b.k,z0+L*.62],[x+.05,y+.10,z0+L*.48],[x+.045,y+.135,z0+L*.18]],[.013,.010,.001],5);
      S.on([x,y,z1+.07]);S.shell('Scale','Horn',[x,y-.010,z1+.06],[.060*b.k,.048,.072],[-180,180],[10,86],8,3,{t:.01});for(let i=0;i<4;i++){const q=x-.045+.030*i;S.tube(j=>j?'Gem':'Horn',[[q,y+.018,z1+.115],[q,y+.028,z1+.165],[q,y-.018,z1+.225]],[.011,.010,.001],5);}});},
  F4(S,b){S.both(()=>{const z=b.lz;S.on([-.035,.30,z]);for(let i=0;i<4;i++)S.shell(i%2?'Star':'Scale','Horn',[-.035,.15+.088*i,z],[.088+.006*i,.072,.080+.005*i],[-120,120],[-20,82],9,3,{t:.010});for(let i=0;i<3;i++){const y=.21+.11*i;S.tube('Horn',[[-.035,y,z+.070],[-.045,y+.05,z+.135],[-.075,y-.015,z+.175]],[.015,.012,.001],5);S.gem('Gem',[.052+.005*i,y,z],.017,[0,1,0],1.6);}
      S.tube('Horn',[[.045,.49,z],[.085,.56,z],[.075,.66,z+.01]],[.024,.018,.001],5);for(const s of [-1,1])S.tube('Horn',[[-.115,.17,z+s*.02],[-.18,.19,z+s*.05],[-.24,.12,z+s*.075]],[.013,.011,.001],5);
      S.on([.07,.03,z]);S.shell('Scale','Horn',[.02,.012,z],[.135,.075,.068],[-100,100],[8,86],8,3,{t:.01});});},
  C4(S,b){const k=b.k;S.on([b.cx,b.cy,0]);for(let i=0;i<4;i++)S.shell(i%2?'Star':'Scale','Horn',[-.02,b.cy+.115*k-.080*i,0],[(.185-.006*i)*k,.085*k,(.200-.012*i)*k],[-58,58],[-25,55],10,3,{t:.012});for(const s of [-1,1])for(let i=0;i<3;i++)S.gem('Gem',[b.cx+.040*k-.004*i,b.cy+.085*k-.065*i,s*(.075-.012*i)*k],.017,[0,1,0],1.25,7);
    S.on([-.12,b.cy+.04,0]);S.shell((i,j)=>j===1&&i%3===1?'Gem':'Star','Horn',[b.bx-.035,b.cy+.05,0],[.105*k,.215*k,.150*k],[80,280],[-65,80],12,6,{t:.012});
    // six legs that arch out of the back
    S.both(()=>{for(const [y,o,up,dn,m] of [[.17,.40,.46,.10,1],[.06,.47,.24,-.16,.95],[-.05,.41,.05,-.36,.82]]){const a=[b.bx-.05,b.cy+y,.055],e=[b.bx-.15,b.cy+y+up*.62,o*.55],f=[b.bx-.13,b.cy+up+.02,o*.86],g=[b.bx+.02,b.cy+(up+dn)/2,o*1.13],h=[b.bx+.20,b.cy+dn-.03,o*1.18].map((v,i)=>v);S.tube(j=>j%2?'Star':'Horn',[a,e,f,g,h].map(p=>[p[0],p[1],p[2]*k]),[.024*m,.027*m,.030*m,.016*m,.001],6);S.gem('Gem',[f[0],f[1]+.012,f[2]*k],.021*m,[0,1,0],1.1,7);S.tube('Horn',[v3([f[0],f[1],f[2]*k],[0,.01,0]),v3([f[0],f[1],f[2]*k],[-.03,.075*m,.03])],[.011*m,.001],4);}
      S.on([-.04,b.sy-.01,.10]);const c=[-.045,b.sy-.05,b.sz+.02];for(let i=0;i<3;i++)S.shell(i%2?'Scale':'Star','Horn',v3(c,[0,.012-.038*i,.022*i]),[(.120+.012*i)*k,.115*k,(.115+.022*i)*k],[-80,260],[8,82],10,3,{t:.012,tilt:-.45});});},
  // ---- the Nameless King: black iron, old gold, and a throne that nobody sees
  H5(S,b){const c=[-.02,b.h+.095,0];S.on(c);S.arc('Steel',c,.148,.032,0,360,[1,0,0],[0,0,1],22,6,{sq:.4});S.arc('Trim',v3(c,[0,.026,0]),.152,.006,0,360,[1,0,0],[0,0,1],22,4);S.arc('Trim',v3(c,[0,-.026,0]),.152,.006,0,360,[1,0,0],[0,0,1],22,4);
    for(let i=0;i<9;i++){const a=-160+i*40,f=Math.abs(a),L=f<5?.36:f<45?.27:f<85?.23:.19,p=rim3(a,.150,.02,c),o=[Math.cos(a*DEG),0,Math.sin(a*DEG)],t=[-o[2],0,o[0]];S.blade('Dark','Trim',[p,v3(v3(p,[0,L*.30,0]),o,.022),v3(v3(p,[0,L*.62,0]),o,.030),v3(v3(p,[0,L,0]),o,.012)],[.030,.021,.026,.001],t,.011,.72);S.gem('Gem',v3(v3(p,[0,L*.36,0]),o,.036),.0125,[0,1,0],1.9);}
    // pieces of the crown that broke off and never fell
    for(let i=0;i<7;i++){const a=i*51.4+18,p=rim3(a,.215+.02*(i%2),.20+.055*(i%3),c),o=[Math.cos(a*DEG),0,Math.sin(a*DEG)];S.blade('Dark','Gem',[v3(p,[0,-.035,0]),p,v3(v3(p,[0,.055,0]),o,.012)],[.002,.016,.002],[-o[2],0,o[0]],.007,.55);}
    S.gem('Gem',v3(c,[.170,0,0]),.027,[0,1,0],1.5);},
  C5(S,b){const k=b.k;S.on([-.10,b.sy-.02,0]);// a high collar
    S.shell('Dark','Trim',[-.02,b.sy+.05,0],[.165*k,.23*k,.185*k],[62,298],[-20,48],14,3,{t:.012,flare:-.10,edge:.007});
    // the back of a throne
    const P=[[0,.66,.030],[.085,.52,.026],[.165,.40,.024],[.245,.24,.020]];for(const [z,h,w] of P)for(const s of z?[-1,1]:[1]){const x=b.bx-.075-.05*z,y=b.cy-.02;S.blade('Dark','Trim',[[x,y-.10,s*z*k],[x-.02,y+h*.45,s*z*1.16*k],[x-.035,y+h*.86,s*z*1.35*k],[x-.02,y+h+.10,s*z*1.42*k]],[w*.8,w,w*1.25,.001],[0,0,1],.013,.74);S.gem('Gem',[x-.012,y+h*.80,s*z*1.32*k],.014,[0,1,0],2.4);}
    for(const [y,w] of [[.10,.27],[.28,.24]])S.tube('Steel',[-1,-.5,0,.5,1].map(t=>[b.bx-.085-.02*Math.abs(t),b.cy+y+.05*(1-t*t),t*w*k]),.011,5);
    S.both(()=>{const c=[-.045,b.sy-.05,b.sz+.025];S.on([-.04,b.sy-.01,.10]);S.shell('Dark','Trim',c,[.140*k,.135*k,.150*k],[-85,265],[2,84],12,4,{t:.014,tilt:-.42,flare:.16,edge:.010});for(const x of [-.05,.0,.05])S.blade('Dark','Trim',[v3(c,[x,.10*k,.035]),v3(c,[x*1.3,.19*k,.085]),v3(c,[x*1.5,.28*k-Math.abs(x)*.9,.085])],[.020,.016,.001],[1,0,0],.009);S.gem('Gem',v3(c,[.115*k,.045,.075*k]),.018,[0,1,0],1.6);
      // chains across the chest
      S.on([b.cx,b.cy,0]);for(const d of [0,.055])S.tube('Trim',[0,.25,.5,.75,1].map(t=>[b.cx+.030+.012*Math.sin(t*Math.PI)-.05*t*t,lerp(b.cy-.02-d,b.sy-.035,t)-.055*Math.sin(t*Math.PI)*(1+d*8),lerp(0,b.sz-.02,t)]),.0065,4);});},
  N5(S,b){const k=b.k,c=[b.cx+.075,b.cy+.02,0];S.on([b.cx,b.cy,0]);S.arc('Trim',c,.088*k,.009,0,360,[0,1,0],[0,0,1],22,5);S.arc('Gem',c,.068*k,.005,0,360,[0,1,0],[0,0,1],20,4);S.tube('Dark',[v3(c,[-.014,0,0]),v3(c,[.004,0,0])],[.064*k,.058*k],14);
    for(let i=0;i<4;i++){const a=(45+i*90)*DEG,o=[0,Math.cos(a),Math.sin(a)];S.blade('Dark','Trim',[v3(c,o,.080*k),v3(c,o,.112*k),v3(c,o,.150*k)],[.012,.018,.001],[0,-o[2],o[1]],.008);}for(const s of [-1,1])S.blade('Glass','Gem',[v3(c,[.012,-.045*k,s*.020]),v3(c,[.014,0,-s*.010]),v3(c,[.012,.045*k,s*.020])],[.003,.009,.003],[0,0,1],.004,.5);
    for(const s of [-1,1])S.tube('Trim',[v3(c,[-.01,.080*k,s*.03]),[b.cx+.01,b.sy-.04,s*.09*k],[-.02,b.sy+.045,s*.105*k]],.006,4);},
  // ---- Morvane: what is left of the last sunrise
  C6(S,b){const k=b.k,c=[b.bx-.095,b.sy+.02,0];S.on([-.10,b.sy-.10,0]);
    // half a sun behind the back, broken into blades
    for(const [a0,a1] of [[-118,-66],[-58,-8],[8,58],[66,118]]){S.arc('Trim',c,.235*k,.014,a0,a1,[0,1,0],[0,0,1],9,5,{sq:.7});S.arc('Gem',c,.200*k,.008,a0+3,a1-3,[0,1,0],[0,0,1],9,4);}
    for(let i=0;i<13;i++){const a=(-120+i*20)*DEG,o=[0,Math.cos(a),Math.sin(a)],t=[0,-o[2],o[1]],L=(i%2?.20:i===6?.43:.36-.012*Math.abs(i-6))*k,gap=(i*37%5)*.008,p=v3(v3(c,o,.255*k+gap),[-.02-.02*(i%3),0,0]);S.blade(i%2?'Glass':'Star',i%2?'Gem':'Trim',[p,v3(p,o,L*.32),v3(p,o,L*.70),v3(p,o,L)],[.017,i%2?.022:.034,i%2?.016:.026,.001],t,.012,.66);if(!(i%2))S.gem('Gem',v3(v3(p,o,L*.34),[.014,0,0]),.013,o,2.6);}
    for(const s of [-1,1])S.tube('Trim',[[b.bx+.01,b.sy-.10,s*.05],[b.bx-.05,b.sy-.03,s*.12],v3(c,[0,.06*k,s*.22*k])],[.015,.013,.010],5);
    S.on([b.cx,b.cy,0]);S.shell('Star','Trim',[-.02,b.cy+.045,0],[.190*k,.165*k,.205*k],[-55,55],[-30,42],10,4,{t:.016,edge:.009});
    // cracks that run out from the heart
    for(let i=0;i<6;i++){const a=(30+i*60)*DEG,P=[.055,.10,.135].map((r,j)=>{const y=Math.cos(a+(j===1?.16:0))*r*k*.95,z=Math.sin(a+(j===1?.16:0))*r*k*1.15,q=1-((y)/(.165*k))**2-(z/(.205*k))**2;return[-.02+.190*k*Math.sqrt(Math.max(.05,q))+.002,b.cy+.045+y,z];});S.tube('Gem',P,[.007,.006,.001],4);}
    S.both(()=>{const q=[-.045,b.sy-.045,b.sz+.045];S.on([-.04,b.sy-.01,.10]);S.shell('Star','Trim',q,[.165*k,.150*k,.180*k],[-90,270],[2,84],14,4,{t:.018,tilt:-.38,flare:.16,edge:.012});S.shell('Steel','Trim',v3(q,[0,-.050,.040]),[.155*k,.125*k,.180*k],[-40,220],[-2,42],10,2,{t:.014,tilt:-.60,flare:.12,edge:.009});
      for(const [x,L,z] of [[.02,.34,.05],[-.06,.27,.045],[.085,.20,.05]])S.crystal('Gem',v3(q,[x*k,.10*k,z*k]),[x*2.2,1,.72],L*k,.030*k,5,x*20);for(let i=0;i<3;i++)S.blade('Star','Trim',[v3(q,[-.02+.05*i-.03,.06,.13*k]),v3(q,[-.02+.06*i-.04,.10,.24*k]),v3(q,[-.03+.07*i-.05,.20,.35*k])],[.028,.024,.001],[1,0,0],.012,.7);S.gem('Gem',v3(q,[.125*k,.05,.07*k]),.023,[0,1,0],1.6);});},
  R6(S,b){const c=[-.066,b.ay,b.wr-.06];S.on(c);S.tube((i)=>i===1?'Gem':'Star',[[c[0],c[1],c[2]-.10],[c[0],c[1],c[2]-.045],[c[0],c[1],c[2]-.025],[c[0],c[1],c[2]+.055]],[.076*b.k,.066*b.k,.066*b.k,.060*b.k],10,{open:1});S.arc('Trim',[c[0],c[1],c[2]-.10],.077*b.k,.008,0,360,[1,0,0],[0,1,0],16,5);
    for(let i=0;i<7;i++){const a=(i*51.4)*DEG,o=[Math.cos(a),Math.sin(a),0],R=.125+.022*(i%2),p=v3([c[0],c[1],c[2]-.03+.022*(i%3-1)],o,R);S.blade(i%2?'Glass':'Star','Gem',[v3(p,[0,0,.055]),p,v3(v3(p,[0,0,-.085]),o,.03)],[.002,.018,.001],[-o[1],o[0],0],.008,.55);}},
  N6(S,b){const k=b.k,c=[b.cx+.085,b.cy+.045,0];S.on([b.cx,b.cy,0]);S.tube('Gem',[v3(c,[0,-.125*k,0]),v3(c,[0,-.02,.0]),v3(c,[0,.045*k,0]),v3(c,[0,.105*k,0])],[.001,.036*k,.030*k,.001],5,{tw:.3});for(const [y,z,L,t] of [[.02,.062,.085,.3],[-.03,-.058,.075,-.2],[.075,-.045,.055,-.5],[-.075,.040,.050,.4]])S.crystal('Glass',v3(c,[-.01,y*k,z*k]),[0,1,t],L*k,.012,5,y*50);
    for(const s of [-1,1]){S.arc('Trim',v3(c,[-.020,0,0]),.105*k,.010,s>0?25:205,s>0?155:335,[0,1,0],[0,0,1],12,5,{thin:1});S.tube('Trim',[v3(c,[-.02,.095*k,s*.045*k]),[b.cx+.01,b.sy-.03,s*.095*k],[-.02,b.sy+.05,s*.11*k],[-.10,b.sy+.035,s*.07*k]],.008,5);}},
};
// the corners of all pieces for one set of measures. The man, the Rogue and the Warrior share theirs
function bossShapes(B){const pos=[],nor=[],mat=[],hang=[],idx=[],names=[],on=[],nameAt=new Map(),onAt=new Map(),nr=(M,k,l)=>{let i=M.get(k);if(i===undefined)M.set(k,i=l());return i;};let v=0;const key=p=>(Math.round((p[0]+2)*4e3)*32768+Math.round((p[1]+2)*4e3))*32768+Math.round((p[2]+2)*4e3);
  for(const part in BOSSM){if(part==='C9'&&!B.war)continue;const S=gearShop();BOSSM[part](S,B);const F=[],near=new Map(),seen=new Map();
    for(const [m,a,b,c,o] of S.T){const n=crs(sub3(b,a),sub3(c,a)),l=Math.hypot(n[0],n[1],n[2]);if(l<1e-9)continue;const f={m,p:[a,b,c],k:[key(a),key(b),key(c)],n:[n[0]/l,n[1]/l,n[2]/l],n1:n,o};F.push(f);for(const k of f.k){const q=near.get(k);if(q)q.push(f);else near.set(k,[f]);}}
    for(const f of F){const nm=part+'|'+f.m,mi=nr(nameAt,nm,()=>names.push(nm)-1),bi=nr(onAt,f.o.join(),()=>on.push(f.o)-1),sharp=f.m==='Glass'||f.m==='Gem'?.97:.72;
      for(let i=0;i<3;i++){let x=0,y=0,z=0;for(const g of near.get(f.k[i]))if(dot3(g.n,f.n)>sharp){x+=g.n1[0];y+=g.n1[1];z+=g.n1[2];}const l=127/(Math.hypot(x,y,z)||1);x=Math.round(x*l);y=Math.round(y*l);z=Math.round(z*l);
        const h=((x+128)*256+y+128)*256+z+128,q=nr(seen,f.k[i],()=>[]);let j=-1;for(const e of q)if(e[0]===h&&e[1]===mi&&e[2]===bi){j=e[3];break;}if(j<0){j=v++;q.push([h,mi,bi,j]);const p=f.p[i];pos.push(p[0],p[1],p[2]);nor.push(x,y,z);mat.push(mi);hang.push(bi);}idx.push(j);}}}
  return{pos,nor,mat,hang,idx,names,on};}
// builds every piece for every body and adds it to the model
function bossGear(){for(const who of ['man','woman','rogue','war']){const R=RAW[who],B=BODYM[who];if(!R||R.boss)continue;R.boss=1;R.mats=[...R.mats];
  const get=(s,T)=>new T(b64(s).buffer),q=R.q,P0=get(R.p,Uint16Array),M0=matsOf(R),J0=get(R.j,Uint8Array),W0=get(R.w,Uint8Array),n0=M0.length;
  // which bone moves the body at a place: the one that holds the nearest corner of the body itself
  const base=[],isB=R.mats.map(m=>/^(f0|T0|L0|A0|B0|G0|g0|c1)\|/.test(m[0]));for(let i=0;i<n0;i+=2)if(isB[M0[i]])base.push(i);const at=(i,k)=>P0[i*3+k]/65535*q[3]+q[k],memo=new Map();
  const boneAt=p=>{const id=p.join();if(memo.has(id))return memo.get(id);let b=0,d0=9;for(const i of base){const d=(at(i,0)-p[0])**2+(at(i,1)-p[1])**2+(at(i,2)-p[2])**2;if(d<d0){d0=d;b=i;}}let w=0;for(let k=1;k<4;k++)if(W0[b*4+k]>W0[b*4+w])w=k;const r=J0[b*4+w];memo.set(id,r);return r;};
  const G=B.made||(B.made=bossShapes(B)),pos=G.pos,nor=G.nor,at2=G.on.map(boneAt),mi=G.names.map(name=>{const k=R.mats.findIndex(m=>m[0]===name);return k<0?R.mats.push([name,.5,.5,.5])-1:k;}),N=G.mat.length,v=n0+N,mat=G.mat.map(k=>mi[k]),jn=new Uint8Array(N*4),wn=new Uint8Array(N*4),un=new Uint16Array(N*2),idx=G.idx.map(i=>i+n0);
  for(let i=0;i<N;i++){jn[i*4]=at2[G.hang[i]];wn[i*4]=255;un[i*2]=52429;un[i*2+1]=6554;}
  // the box the corners are measured in grows with what stands out of it
  const lo=[0,1,2].map(k=>q[k]),hi=lo.map(x=>x+q[3]);for(let i=0;i<pos.length;i++){lo[i%3]=Math.min(lo[i%3],pos[i]);hi[i%3]=Math.max(hi[i%3],pos[i]);}const Q=[...lo,Math.max(...hi.map((h,k)=>h-lo[k]))],PN=new Uint16Array(v*3),put=(x,k)=>clamp(Math.round((x-Q[k])/Q[3]*65535),0,65535);
  for(let i=0;i<n0*3;i++)PN[i]=put(P0[i]/65535*q[3]+q[i%3],i%3);for(let i=0;i<pos.length;i++)PN[n0*3+i]=put(pos[i],i%3);
  const more=(s,T,add,U=T)=>{const o=get(s,T),r=new U(o.length+add.length);r.set(o);r.set(add,o.length);return r;},M=new Uint16Array(v);M.set(M0);M.set(mat,n0);
  Object.assign(R,{q:Q,p:PN,m:M,n:more(R.n,Int8Array,nor),ao:more(R.ao,Uint8Array,new Uint8Array(N).fill(235)),j:more(R.j,Uint8Array,jn),w:more(R.w,Uint8Array,wn),uv:more(R.uv,Uint16Array,un),i:more(R.i,R.big?Uint32Array:Uint16Array,idx,Uint32Array),big:1,v});}}
// puts the pieces of the bosses into an outfit, in place of what else would sit there
function bossWear(on,O){for(const s of ['helm','armor','gloves','boots','amulet','ring','ring2']){const k=O[s]&&bossPart(O[s].it);if(!k)continue;const off={helm:/^(x\d|h3|h7)$/,armor:/^(p\d|S0)$/,gloves:/^j\d$/,boots:/^n\d$/,amulet:/^$/}[s];if(off)for(const p of [...on])if(off.test(p))on.delete(p);on.add(k);}
  if(on.has('C6')||on.has('C5')||on.has('C4')){on.delete('x2');if(on.has('N2'))on.delete('N2'),on.add('N2');}return on;}
