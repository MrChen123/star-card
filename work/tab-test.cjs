const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:1280,height:940},reducedMotion:'no-preference'});
  p.on('pageerror',e=>errors.push(String(e)));
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1500));
  await p.goto(url);
  await p.evaluate(()=>{
   window.picks=0;
   Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=++picks===1?0:9000;return a;}});
  });
  const press=key=>p.keyboard.press(key),run=ms=>p.clock.runFor(ms);
  const read=()=>p.evaluate(()=>[phase,picks,state.used,state.history.length,state.balance]);
  const click=id=>p.evaluate(id=>$(id).click(),id);
  const focus=()=>p.evaluate(()=>document.activeElement.id);
  assert.equal(await p.getAttribute('#single','aria-keyshortcuts'),'Space');
  assert.ok(await p.isVisible('#single kbd'));
  assert.equal(await p.textContent('#single kbd'),'空格');
  assert.match(await p.textContent('#instructions'),/按空格键单抽/);
  await press('Tab');assert.equal(await focus(),'music');
  assert.deepEqual(await read(),['idle',0,0,0,2000]);
  await p.evaluate(()=>document.activeElement.blur());
  await p.keyboard.down('Space');
  assert.deepEqual(await read(),['pending',1,1,0,2040]);assert.equal(await focus(),'auto');
  await p.keyboard.up('Space');
  assert.deepEqual(await read(),['pending',1,1,0,2040]);
  await press('Enter');await run(360);await press('Space');
  assert.deepEqual(await read(),['auto',1,1,0,2040]);
  await run(960);await press('Space');assert.deepEqual(await read(),['jackpot',1,1,1,2040]);
  await run(700);
  await p.locator('.legend').click();await p.keyboard.down('Space');
  await p.keyboard.down('Space');await p.keyboard.up('Space');
  assert.deepEqual(await read(),['pending',2,2,1,2035]);
  await run(400);await p.locator('#coat').click();await run(1000);
  assert.deepEqual(await read(),['result',2,2,2,2035]);await run(600);
  console.log('Space, key repeat, Enter, auto, jackpot lock, manual and subsequent draw passed');
  for(const id of ['rules','resetBtn']){
   await click(id);await press('Tab');assert.ok(await p.isVisible('#modal'));await press('Escape');
   await click(id);await press('Space');assert.ok(!await p.isVisible('#modal'));
   assert.deepEqual(await read(),['result',2,2,2,2035]);
  }
  await p.focus('#rules');await press('Tab');assert.equal(await focus(),'resetBtn');
  await press('Shift+Tab');assert.equal(await focus(),'rules');
  await p.evaluate(()=>{
   document.activeElement.blur();
   for(const flag of ['shiftKey','altKey','metaKey','ctrlKey','repeat','isComposing']){
    const e=new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true,[flag]:true});
    if(!document.body.dispatchEvent(e))throw Error('blocked '+flag);
   }
  });
  assert.deepEqual(await read(),['result',2,2,2,2035]);
  await click('multi');await run(450);await press('Tab');await p.evaluate(()=>document.activeElement.blur());await press('Space');
  assert.deepEqual(await read(),['auto',12,12,2,1985]);await click('skip');await run(500);
  assert.deepEqual(await read(),['result',12,12,3,1985]);
  await p.locator('.legend').click();
  for(let i=1;i<=2;i++){
   await press('Space');assert.equal(await focus(),'auto');
   await press('Enter');await run(1850);
   assert.deepEqual(await read(),['result',12+i,12+i,3+i,1985-i*5]);
  }
  for(const props of [{used:100},{used:0,balance:9}]){
   await p.evaluate(x=>{Object.assign(state,x);init();document.activeElement.blur()},props);
   const before=await read();await press('Space');assert.deepEqual(await read(),before);
  }
  assert.deepEqual(errors,[]);
  console.log('dialogs, focus navigation, modifiers, ten draws, quota and balance guards passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
