// ============================================================ the Focused Beam: a hot core in a wide glow, wider and brighter the longer it burns
Object.assign(RFX,{
  focus(x0,y0,x1,y1,k){const c=H3(EL[pEl('bolt')].rgb),dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ax=x0+dx/l*16,ay=y0+dy/l*16,j=()=>rnd(-.05,.05),L=[[ax*U,1.15,ay*U],[x1*U+j(),1.1,y1*U+j()]];
    bolts.push({pts:L,t:.2,m:.2,w:.5+1.1*k,c:c.map(v=>v*(.35+.35*k)),rc:1},{pts:L,t:.18,m:.18,w:.1+.26*k,c:[1.5+k,1.6+k,1.8+k],rc:1});while(bolts.length>90)bolts.shift();
    burst(x1,y1,1.1,2+Math.round(5*k),c,4+5*k,{life:.3,size:.22+.2*k,br:1.6});if(k>.6&&transient.length<4)light(x1,y1,1.2,EL[pEl('bolt')].rgb,.8*k,7,.16);},
});
