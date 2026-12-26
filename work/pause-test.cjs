const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const url=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
(async()=>{
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const errors=[];
 try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:{width:mobile?375:1360,height:900},hasTouch:mobile,isMobile:mobile});
  p.on('pageerror',e=>errors.push(String(e)));
  const t=Date.now();await p.clock.install({time:new Date(t)});await p.clock.pauseAt(new Date(t+1500));await p.goto(url);
  const click=id=>p.evaluate(id=>$(id).click(),id);
  const read=()=>p.evaluate(()=>[phase,!!revealTimer,state.history.length,state.used,!!state.pending]);
  const run=ms=>p.clock.runFor(ms);
  const open=async()=>{await click('single');await run(440);return p.locator('#coat').boundingBox()};
  const done=async n=>{
   const [phase,timer,history,used,pending]=await read();
   assert.ok(['result','jackpot'].includes(phase));assert.deepEqual([timer,history,used,pending],[false,n,n,false]);
   assert.equal(await p.evaluate(()=>ctx.getImageData(0,0,foil.width,foil.height).data.some((x,i)=>i%4===3&&x!==0)),false);
   assert.ok(await p.evaluate(()=>!state.pending&&state.balance===2000+state.history.reduce((v,b)=>v+change(b),0)));
   await run(800);
  };
  let box=await open();await run(1400);
  assert.deepEqual(await read(),['pending',false,0,1,true]);
  if(mobile)await p.touchscreen.tap(box.x+50,box.y+36);else await p.mouse.click(box.x+50,box.y+36);
  assert.deepEqual(await read(),['pending',true,0,1,true]);
  await run(999);assert.deepEqual(await read(),['pending',true,0,1,true]);await run(1);await done(1);
  box=await open();
  await p.mouse.move(box.x+42,box.y+36);await p.mouse.down();await run(760);
  await p.mouse.move(box.x+104,box.y+44);await run(999);
  assert.deepEqual(await read(),['pending',true,1,2,true]);await run(1);await done(2);await p.mouse.up();
  box=await open();await p.mouse.click(box.x+60,box.y+48);await run(850);
  await click('auto');await run(205);
  assert.deepEqual(await read(),['auto',false,2,3,true]);await run(1600);
  assert.deepEqual((await read()).slice(1),[false,3,3,false]);await run(750);
  box=await open();await p.mouse.click(box.x+80,box.y+26);await run(400);await click('resetBtn');await click('accept');
  await open();await run(1500);assert.deepEqual(await read(),['pending',false,0,1,true]);
  await p.mouse.click(box.x+48,box.y+42);await run(320);await p.reload();await run(1300);
  assert.deepEqual(await read(),['pending',false,0,1,true]);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.mouse.click(box.x+48,box.y+42);await run(999);assert.equal((await read())[0],'pending');await run(1);await done(1);
  box=await open();
  const dab=(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  await dab(box.x+52,box.y+50);await run(710);await dab(box.x+137,box.y+80);
  await run(999);assert.deepEqual(await read(),['pending',true,1,2,true]);await run(1);await done(2);
  console.log(mobile?'mobile':'desktop','OK: untouched, light dab, held still + renewed movement + separate taps, 999/1000ms, single settlement, automatic sweep, reset, reload, reduced motion');
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
