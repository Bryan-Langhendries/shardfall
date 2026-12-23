// ============================================================ the mouse, drawn as part of the game. Pictures are made here once per hero and used as real cursors, so they never lag behind
const CURS={
  // a short blade: the point clicks
  point(c,k){const P2=(q,f,s,w=1.6)=>{c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke();}};
    c.shadowColor='#000c';c.shadowBlur=3;P2([[1.5,1.5],[17,8],[13.4,11],[25,22.6],[22.6,25],[11,13.4],[8,17]],'#0b0910','#0b0910',3.2);c.shadowBlur=0;
    const a=c.createLinearGradient(2,2,16,14);a.addColorStop(0,'#ffffff');a.addColorStop(.5,'#cfd6e4');a.addColorStop(1,'#8c93a8');P2([[1.5,1.5],[17,8],[11,11]],a);const b=c.createLinearGradient(2,2,10,17);b.addColorStop(0,'#c4cbda');b.addColorStop(1,'#565c72');P2([[1.5,1.5],[11,11],[8,17]],b);
    c.strokeStyle='#fff';c.lineWidth=.9;c.beginPath();c.moveTo(2.4,2.4);c.lineTo(10.4,10.4);c.stroke();
    c.lineCap='round';c.strokeStyle='#7a5420';c.lineWidth=3.6;c.beginPath();c.moveTo(17.2,8.6);c.lineTo(8.6,17.2);c.stroke();c.strokeStyle='#ffd98a';c.lineWidth=1.7;c.beginPath();c.moveTo(16.6,8.6);c.lineTo(8.6,16.6);c.stroke();
    c.strokeStyle='#4a2f22';c.lineWidth=4;c.beginPath();c.moveTo(14,14);c.lineTo(22,22);c.stroke();c.strokeStyle='#a87848';c.lineWidth=1.4;for(const i of [15.4,18,20.6]){c.beginPath();c.moveTo(i+1.4,i-1.4);c.lineTo(i-1.4,i+1.4);c.stroke();}CURS.gem(c,24,24,3.6,k,.5);},
  gem(c,x,y,r,k,gl){c.save();c.shadowColor=k;c.shadowBlur=6*gl+2;c.fillStyle='#ffd98a';c.beginPath();c.arc(x,y,r+1.1,0,TAU);c.fill();c.shadowBlur=0;const g=c.createRadialGradient(x-r*.35,y-r*.4,.2,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,k);g.addColorStop(1,'#15101f');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();},
  // a mailed hand: something here can be used
  hand(c,k){const body=()=>{c.beginPath();c.moveTo(8.6,2.6);c.quadraticCurveTo(10.9,.9,12.4,3.4);c.lineTo(14.2,11);c.quadraticCurveTo(16.6,8.8,18.6,11);c.quadraticCurveTo(21,9.4,22.6,12);c.quadraticCurveTo(25.4,11.2,26.2,14.2);c.lineTo(26.4,20);c.lineTo(23.4,25.6);c.lineTo(12.6,27.4);c.lineTo(5.6,18.6);c.quadraticCurveTo(4.6,15.4,7.8,15.6);c.lineTo(10.4,17.4);c.lineTo(7.6,4.8);c.closePath();};
    c.lineJoin='round';c.shadowColor='#000c';c.shadowBlur=3;body();c.strokeStyle='#0b0910';c.lineWidth=3;c.stroke();c.shadowBlur=0;const g=c.createLinearGradient(6,2,26,27);g.addColorStop(0,'#f6f8ff');g.addColorStop(.45,'#aeb6c8');g.addColorStop(1,'#4c5268');body();c.fillStyle=g;c.fill();
    c.strokeStyle='#2c3042';c.lineWidth=1.1;for(const l of [[8.4,7.4,12.6,6.3],[9.5,12,13.7,11],[14.4,11.6,15.6,17],[18.7,11.4,19.6,16.6],[22.7,12.4,23.3,16.4],[10.4,17.4,12.4,20.4]]){c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke();}
    c.strokeStyle='#ffffffb0';c.lineWidth=.9;c.beginPath();c.moveTo(9,3.8);c.lineTo(11.6,15);c.stroke();
    c.strokeStyle='#0b0910';c.lineWidth=5.6;c.lineCap='butt';c.beginPath();c.moveTo(11.4,28.2);c.lineTo(25.2,25.6);c.stroke();c.strokeStyle='#d9a64c';c.lineWidth=3.6;c.beginPath();c.moveTo(12,28);c.lineTo(24.6,25.7);c.stroke();c.strokeStyle='#ffe9b4';c.lineWidth=1;c.beginPath();c.moveTo(12,27);c.lineTo(24.4,24.7);c.stroke();CURS.gem(c,18.6,20.4,2.7,k,1);},
  // aiming: four blades around a point, light on dark so it reads on fire and on ice
  aim(c,k){c.translate(16,16);const leaf=(w,r0,r1)=>{c.beginPath();c.moveTo(0,-r0);c.quadraticCurveTo(w,-(r0+(r1-r0)*.62),0,-r1);c.quadraticCurveTo(-w,-(r0+(r1-r0)*.62),0,-r0);c.closePath();};
    for(const pass of [0,1]){if(!pass){c.strokeStyle='#07050dd8';c.lineWidth=4.4;}else{c.strokeStyle=k;c.lineWidth=1.9;}for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,10.2,i*TAU/4+.32,i*TAU/4+TAU/4-.32);c.stroke();}
      for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);if(!pass){leaf(4.6,3.8,15.6);c.fillStyle='#07050dd8';c.fill();}else{leaf(3,5,14.6);const g=c.createLinearGradient(-2,0,2,0);g.addColorStop(0,'#fff');g.addColorStop(.5,'#fff');g.addColorStop(.52,k);g.addColorStop(1,k);c.fillStyle=g;c.fill();}c.restore();}}
    c.fillStyle='#07050dd8';c.beginPath();c.arc(0,0,2.8,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,0,1.5,0,TAU);c.fill();},
  // salvaging: the smith's hammer
  hammer(c,k){c.lineJoin=c.lineCap='round';c.shadowColor='#000c';c.shadowBlur=3;c.strokeStyle='#0b0910';c.lineWidth=6.6;c.beginPath();c.moveTo(11,11);c.lineTo(26,26);c.stroke();c.shadowBlur=0;c.strokeStyle='#6a4326';c.lineWidth=4;c.stroke();c.strokeStyle='#b98352';c.lineWidth=1.2;c.beginPath();c.moveTo(12.4,11.2);c.lineTo(26,24.8);c.stroke();
    c.save();c.translate(11.2,11.2);c.scale(.94,.94);c.rotate(-TAU/8);const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};r(-10.4,-5.6,20.8,11.2,'#0b0910');const g=c.createLinearGradient(0,-4.4,0,4.4);g.addColorStop(0,'#f2f5ff');g.addColorStop(.45,'#9aa2b6');g.addColorStop(1,'#434960');r(-9.2,-4.4,18.4,8.8,g);r(-9.2,-4.4,3.2,8.8,'#ffffff55');r(-3.4,-4.4,1.4,8.8,'#ffd98a');r(2,-4.4,1.4,8.8,'#ffd98a');c.restore();CURS.gem(c,26.4,26.4,2.4,'#ff7a4a',.6);},
};
const CURHOT={point:[1,1],hand:[9,2],aim:[16,16],hammer:[4,14]};let curFor='',curNow='';
function curPic(kind,color,x){const c=document.createElement('canvas');c.width=c.height=32*x;const g=c.getContext('2d');g.scale(x,x);CURS[kind](g,color);return c.toDataURL();}
// one style sheet per hero colour; the page only switches a word on <body>
function setCursors(){const col=CL().c;if(curFor===col)return;curFor=col;let s=$('#curs');if(!s){s=document.createElement('style');s.id='curs';document.head.append(s);}
  const v={};for(const k in CURHOT){const a=curPic(k,col,1),b=curPic(k,col,2),h=CURHOT[k].join(' ');v[k]=q=>`cursor:url(${a}) ${h},${q};cursor:image-set(url(${a}) 1x,url(${b}) 2x) ${h},${q}`;}
  s.textContent=`html,body,#gl,button:disabled{${v.point('default')}}button:not(:disabled),a,summary,input[type=range],.nd,body[data-cur=hand] #gl{${v.hand('pointer')}}body[data-cur=aim] #gl{${v.aim('crosshair')}}.scrapping .cell[data-item]{${v.hammer('crosshair')}}`;}
function cursor(k){if(k!==curNow)document.body.dataset.cur=curNow=k;}
