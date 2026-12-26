const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
const file=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const errors=[];
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const start=Date.now();await page.clock.install({time:new Date(start)});await page.clock.pauseAt(new Date(start+1500));
 await page.goto(file.href);
 await page.evaluate(()=>{
  window.CaptureTimes=new WeakMap();
  // 仅在演示会话使用覆盖五档奖励的样例。
  const draws=[2350,6200,370,1800,100,9000,3100,8000,1500,4000];
  let index=0;Object.defineProperty(window.crypto,'getRandomValues',{value:arr=>{arr[0]=draws[index++];return arr;}});
 });
 const clip={x:0,y:0,width:390,height:735};
 fs.mkdirSync('batch-frames',{recursive:true});
 let last=0,prior='',cards=[],prizes=[];
 for(let i=0;i<510;i++){
  const t=Math.round(1000*i/30);if(t>last)await page.clock.runFor(t-last);last=t;
  if(i===24)await page.tap('#multi');
  const state=await page.evaluate(t=>{
   for(const anim of document.getAnimations()){
    if(!CaptureTimes.has(anim)){CaptureTimes.set(anim,t);anim.pause()}
    const elapsed=t-CaptureTimes.get(anim);
    if(elapsed>=anim.effect.getComputedTiming().endTime){anim.finish();continue}
    anim.currentTime=elapsed;
   }
   return {mode:phase,n:state.pending?.revealed,tip:!!tip,skip:!!$('skip').offsetWidth,amount:$('total').textContent,history:state.history.length};
  },t);
  if(state.n!==undefined)assert.ok(state.skip);
  if(state.mode==='auto'&&state.tip&&!cards.includes(state.n+1))cards.push(state.n+1);
  if(state.mode!=='auto'&&state.n!==undefined&&!prizes.includes(state.n))prizes.push(state.n);
  let status=state.mode+' '+state.n;
  if(prior!==status){console.log(i,t,status,state.amount);prior=status}
  await page.screenshot({clip,path:'batch-frames/'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:95,timeout:8000});
 }
 assert.deepEqual(cards,[1,2,3,4,5,6,7,8,9,10]);assert.deepEqual(prizes,cards);
 assert.equal(await page.evaluate(()=>state.history.length),1);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
