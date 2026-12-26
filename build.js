// joins the readable source files into one page: node build.js
const fs=require('fs'),d=__dirname+'/src/',r=f=>fs.readFileSync(d+f,'utf8');
const js=fs.readdirSync(d).filter(f=>/^\d.*\.js$/.test(f)).sort().map(f=>r(f).trimEnd()).join('\n\n');
if(js.includes('</script'))throw new Error('script would close early');
// the small tag at the bottom of the screen: "node build.js release" makes it the next version
const vf=__dirname+'/version.txt';let ver=+fs.readFileSync(vf,'utf8');if(process.argv[2]==='release')fs.writeFileSync(vf,String(++ver));
const tag='v'+ver+', '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Europe/Brussels'});
const page=r('shell.html').replace('/*VER*/',tag).replace('/*CSS*/',()=>r('style.css').trimEnd()).replace('/*JS*/',()=>js);
fs.writeFileSync(__dirname+'/index.html',page);
// the same page for the website. There every file the page names gets an address that changes with its content, so a browser that kept an old copy never mixes it with a new page
const stamp=f=>f+'?v='+require('crypto').createHash('sha256').update(fs.readFileSync(__dirname+'/'+f)).digest('hex').slice(0,8);
fs.writeFileSync(__dirname+'/index.web.html',page.replace('const WEB=false;','const WEB=true;').replace(/(['"(])((?:assets|audio)\/[\w-]+\.\w+)(?=['")])/g,(_,q,f)=>q+stamp(f)));
console.log('index.html',tag,(fs.statSync(__dirname+'/index.html').size/1024).toFixed(0)+' KB');
