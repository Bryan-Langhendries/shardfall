// joins the readable source files into one page: node build.js
const fs=require('fs'),d=__dirname+'/src/',r=f=>fs.readFileSync(d+f,'utf8');
const js=fs.readdirSync(d).filter(f=>/^\d.*\.js$/.test(f)).sort().map(f=>r(f).trimEnd()).join('\n\n');
if(js.includes('</script'))throw new Error('script would close early');
// the small tag at the bottom of the screen: "node build.js release" makes it the next version
const vf=__dirname+'/version.txt';let ver=+fs.readFileSync(vf,'utf8');if(process.argv[2]==='release')fs.writeFileSync(vf,String(++ver));
const tag='v'+ver+', '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Europe/Brussels'});
fs.writeFileSync(__dirname+'/index.html',r('shell.html').replace('/*VER*/',tag).replace('/*CSS*/',()=>r('style.css').trimEnd()).replace('/*JS*/',()=>js));
console.log('index.html',tag,(fs.statSync(__dirname+'/index.html').size/1024).toFixed(0)+' KB');
