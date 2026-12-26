const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
const file=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const errors=[];
 try{
 const page=await browser.newPage({viewport:{width:1360,height:920},deviceScaleFactor:1.5});
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const start=new Date('2026-12-25T10:00:00Z').getTime();
 await page.clock.install({time:new Date(start)});await page.clock.pauseAt(new Date(start+1500));
 await page.goto(file.href);
 await page.evaluate(()=>{
  // 预览使用独立的最高档样例，实际 HTML 不改动抽取函数。
  window.CaptureTimes=new WeakMap();
  Object.defineProperty(window.crypto,'getRandomValues',{value:arr=>{arr[0]=100;return arr;}});
 });
 const clip={x:96,y:81,width:800,height:648};
 fs.mkdirSync('frames',{recursive:true});
 let last=0;
 for(let i=0;i<156;i++){
  const t=Math.round(1000*i/30);
  if(t>last)await page.clock.runFor(t-last);last=t;
  if(i===34)await page.evaluate(()=>$('single').click());
  if(i===61)await page.evaluate(()=>$('auto').click());
  const state=await page.evaluate(t=>{
   for(const anim of document.getAnimations()){
    if(!CaptureTimes.has(anim)){CaptureTimes.set(anim,t);anim.pause()}
    const elapsed=t-CaptureTimes.get(anim);
    if(elapsed>=anim.effect.getComputedTiming().endTime){anim.finish();continue}
    anim.currentTime=elapsed;
   }
   return [phase,tip?.x,tip?.y,dust.length,burstFrame,$('total').textContent];
  },t);
  if(i%10===0)console.log(i,t,...state);
  if(i===80)assert.equal(state[0],'auto');
  if(i===112)assert.equal(state[0],'jackpot');
  await page.screenshot({clip,path:'frames/'+String(i).padStart(3,'0')+'.png',timeout:8000});
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
