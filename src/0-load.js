// ============================================================ the load screen: a bar that shows how much has really arrived
const MSBYTES=18481993;// size of assets/models.json, by far the largest file. Only used for the bar, so it may be a little off
let msAt=0;
function msStep(x){const b=document.querySelector('.ms-bar');x=Math.min(1,x);if(!b||x<=msAt)return;msAt=x;b.style.setProperty('--ms',x.toFixed(3));b.setAttribute('aria-valuenow',Math.round(x*100));}
// reads a large file and moves the bar with every piece that comes in. A browser that can't do that gets the plain way
async function msJson(f){const r=await fetch(f);if(!r.ok)throw new Error(f);if(!r.body||typeof ReadableStream==='undefined')return r.json();
  const rd=r.body.getReader();let n=0;return new Response(new ReadableStream({async pull(c){const {done,value}=await rd.read();if(done){c.close();return;}n+=value.length;msStep(.02+.40*Math.min(1,n/MSBYTES));c.enqueue(value);}})).json();}
// the picture fades away and is then taken out of the page, so it costs nothing while playing
function msDone(){msStep(1);const l=document.querySelector('#ms-load');if(!l)return;setTimeout(()=>{l.classList.add('out');setTimeout(()=>l.remove(),500);},380);}
