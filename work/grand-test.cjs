const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const file=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html');
const errors=[];
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const reducedMotion of ['no-preference','reduce']){
  const p=await b.newPage({viewport:{width:1360,height:945},reducedMotion});
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const t=Date.now();await p.clock.install({time:new Date(t)});await p.clock.pauseAt(new Date(t+1500));await p.goto(file.href);
  await p.evaluate(()=>{
   window.pulses=[];
   Object.defineProperty(navigator,'vibrate',{configurable:true,value:pattern=>{pulses.push(pattern);return true;}});
   window.draws=[];Object.defineProperty(crypto,'getRandomValues',{value:arr=>{arr[0]=draws.shift();return arr;}});
   window.checkFrame=()=>{
    const v=document.querySelector('#grandBanner'),track=document.querySelector('#prizeTrack');
    const rect=el=>el.getBoundingClientRect(),b=rect(v),p=rect(panel),t=rect(ticket),s=rect(sky);
    const r=rect($('total')),l=rect(document.querySelector('.lucky-star.left')),u=rect(document.querySelector('.lucky-star.right'));
    const fx=$('grandFx'),flight=$('winCoins');
    const pixels=canvas=>{
     const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
     let count=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]>15)count++;
     return count;
    };
    const lit=pixels(field);
    return {phase,burstFrame,lit,star:l.width,top:Math.round(b.top-s.top),gap:Math.round(t.top-b.bottom),w:b.width,h:b.height,track:track.getBoundingClientRect().width,
     fits:b.left>=s.left&&b.right<=s.right&&r.left>l.right&&r.right<u.left&&r.top>rect($('what')).bottom&&r.bottom<rect($('delta')).top&&rect($('delta')).bottom<p.bottom,
     grandOpacity:getComputedStyle(fx).opacity,grandDisplay:getComputedStyle(fx).display,
     grandFlash:getComputedStyle(fx,'::before').animationName,grandRing:getComputedStyle(fx,'::after').animationName,
     flight:pixels(flight),clear:flight.hidden&&fx.hidden&&flight.width===1,pulses:pulses.slice(),
     passThrough:[fx,flight].every(el=>getComputedStyle(el).pointerEvents==='none'),
     hint:$('hint').textContent,skip:!$('skip').hidden,amount:$('total').textContent,bal:state.balance,history:state.history.length};
   };
  });
  const start=async values=>{await p.evaluate(a=>{draws.splice(0,draws.length,...a);$(a.length===1?'single':'multi').click();if(a.length===1)$('auto').click()},values);};
  const run=ms=>p.clock.runFor(ms);
  const check=()=>p.evaluate(()=>checkFrame());
  const render=async values=>{await start(values);if(reducedMotion==='no-preference')await run(1280);};
  for(const value of [8999,4000,1660,230]){
   await render([value]);await run(320);
   let c=await check();assert.equal(c.phase,'result');assert.equal(c.w,0);assert.equal(c.track,0);
   assert.ok(!c.hint.includes('大奖')&&!c.star&&c.clear&&!c.pulses.length);await run(300);
  }
  await render([101]);await run(415);let d=await check();
  assert.equal(d.phase,'jackpot');assert.equal(d.amount,'50 积分');assert.ok(d.w>220&&d.track>240&&d.hint.includes('大奖'));assert.equal(d.history,5);
  if(reducedMotion==='no-preference'){
   assert.ok(d.burstFrame&&d.lit>500);assert.equal(d.grandOpacity,'1');
   assert.equal(d.grandFlash,'grand-flash');assert.equal(d.grandRing,'grand-ring');
   assert.ok(d.flight>150&&d.passThrough);assert.deepEqual(d.pulses,[[24,34,56]]);
   await p.screenshot({path:'grand-desktop.png',clip:{x:120,y:101,width:1120,height:607}});
  }else assert.ok(!d.burstFrame&&!d.lit&&d.grandDisplay==='none'&&d.clear&&!d.pulses.length);
  console.log(reducedMotion,'single',d);
  await run(1550);d=await check();assert.ok(!d.burstFrame&&!d.lit&&d.clear);
  const results=[];
  for(const w of [320,360,375,390,414,540,575,768,830,831,930,1024,1031,1280,1536]){
   await p.setViewportSize({width:w,height:960});
   let z=await check();results.push([w,z.top,z.gap,z.fits]);
   assert.ok(z.top>=0&&z.gap>=0&&z.fits&&z.w>=225&&z.star>30,JSON.stringify([w,z]));
  }
  console.log('15 widths; min top gap / ticket clearance',Math.min(...results.map(x=>x[1])),Math.min(...results.map(x=>x[2])));
  await p.setViewportSize({width:390,height:844});
  await start([199,8000,2400,7100,300,7300,2000,100,1000,3000]);await run(1320);
  d=await check();assert.equal(d.phase,'jackpot');assert.equal(d.amount,'50 积分');assert.ok(d.skip&&d.hint.includes('大奖'));
  if(reducedMotion==='no-preference'){
   assert.ok(d.lit>100&&d.flight>100&&d.passThrough);assert.equal(d.pulses.length,2);
   await p.screenshot({path:'grand-phone.png'});
  }else assert.ok(d.clear&&!d.pulses.length);
  await run(670);d=await check();assert.equal(d.phase,'auto');assert.ok(!d.w&&!d.track&&!d.burstFrame&&!d.lit&&d.clear);
  await p.evaluate(()=>$('skip').click());d=await check();
  assert.ok(d.w&&!d.burstFrame&&!d.lit&&d.hint.includes('2 张大奖')&&d.history===6&&!d.skip&&d.fits&&d.clear);
  assert.equal(d.pulses.length,reducedMotion==='reduce'?0:2);
  await run(850);
  await start(Array(10).fill(8000));await run(570);await p.evaluate(()=>$('skip').click());d=await check();
  assert.equal(d.amount,'50 积分');assert.equal(d.phase,'result');assert.ok(!d.w&&!d.track&&!d.burstFrame&&!d.lit&&d.clear);
  await run(850);await start(Array(10).fill(0));await run(1250);
  assert.equal((await check()).phase,'jackpot');
  await p.evaluate(()=>$('skip').click());d=await check();
  assert.ok(d.clear&&!d.burstFrame&&d.hint.includes('10 张大奖'));
  assert.equal(d.pulses.length,reducedMotion==='reduce'?0:3);
  await p.evaluate(()=>Object.defineProperty(navigator,'vibrate',{value:()=>{throw new Error('vibration unavailable')}}));
  await run(850);await render([0]);await run(310);
  d=await check();assert.equal(d.phase,'jackpot');assert.equal(d.amount,'50 积分');
  await p.evaluate(()=>{$('resetBtn').click();$('accept').click();});await run(1400);d=await check();
  assert.ok(d.phase==='idle'&&!d.w&&!d.track&&!d.burstFrame&&!d.lit&&!d.history&&d.bal===100&&d.clear);
  console.log('single, batch, skip, two wins, total of 50 without a 50 tier, reset pass');
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
