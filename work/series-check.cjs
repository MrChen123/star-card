const {chromium}=require('playwright-core'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
for(const reducedMotion of ['reduce','no-preference']){
const p=await b.newPage({viewport:{width:390,height:844},reducedMotion,hasTouch:true,isMobile:true});
await p.goto(pathToFileURL(process.cwd()+'/'+(process.argv[2]||'before-series.html')).href);
p.on('pageerror',console.error);
await p.tap('#multi');
await p.waitForTimeout(215);
console.log(reducedMotion,await p.evaluate(()=>({phase,sequenceRunning,skip:!!$('skip').offsetWidth,revealed:state.pending?.revealed,history:state.history.length,fill:$('fill').style.transform,coat:getComputedStyle(foil).opacity,serial:$('serial').textContent})));
await p.close();
}
}finally{await b.close()}
})()
