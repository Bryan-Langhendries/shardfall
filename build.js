// joins the readable source files into one page: node build.js
const fs=require('fs'),d=__dirname+'/src/',r=f=>fs.readFileSync(d+f,'utf8');
const js=fs.readdirSync(d).filter(f=>/^\d.*\.js$/.test(f)).sort().map(f=>r(f).trimEnd()).join('\n\n');
if(js.includes('</script'))throw new Error('script would close early');
fs.writeFileSync(__dirname+'/index.html',r('shell.html').replace('/*CSS*/',()=>r('style.css').trimEnd()).replace('/*JS*/',()=>js));
console.log('index.html',(fs.statSync(__dirname+'/index.html').size/1024).toFixed(0)+' KB');
