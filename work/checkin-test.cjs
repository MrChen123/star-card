const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:1280,height:940}});
  p.on('pageerror',e=>errors.push(String(e)));
  const now=Date.now();await p.clock.install({time:new Date(now)});await p.clock.pauseAt(new Date(now+1500));await p.goto(url);
  const state=()=>p.evaluate(()=>({day:state.day,checkinDay:state.checkinDay,balance:state.balance,used:state.used,history:state.history.length,net:$('net').textContent}));
  assert.equal((await state()).balance,100);
  assert.equal(await p.textContent('#checkinText'),'每日签到');assert.equal(await p.isDisabled('#checkin'),false);
  await p.click('#checkin');
  assert.deepEqual(await state(),{day:await p.evaluate(()=>today()),checkinDay:await p.evaluate(()=>today()),balance:125,used:0,history:0,net:'0'});
  assert.equal(await p.textContent('#checkinText'),'今日已签到');assert.equal(await p.isDisabled('#checkin'),true);
  await p.evaluate(()=>$('checkin').click());assert.equal((await state()).balance,125);
  await p.reload();
  assert.equal((await state()).balance,125);assert.equal(await p.isDisabled('#checkin'),true);assert.equal(await p.textContent('#checkinText'),'今日已签到');
  await p.evaluate(()=>{const t=Date.now();Date.now=()=>t+86400000;checkDay();init();});
  assert.equal(await p.isDisabled('#checkin'),false);assert.equal(await p.textContent('#checkinText'),'每日签到');
  await p.click('#checkin');assert.equal((await state()).balance,150);assert.equal((await state()).history,0);assert.equal(await p.textContent('#net'),'0');
  await p.click('#resetBtn');await p.click('#accept');
  assert.deepEqual(await state(),{day:await p.evaluate(()=>today()),checkinDay:await p.evaluate(()=>today()),balance:100,used:0,history:0,net:'0'});
  assert.equal(await p.isDisabled('#checkin'),true);assert.equal(await p.textContent('#checkinText'),'今日已签到');
  assert.deepEqual(errors,[]);console.log('initial 100 points, 25-point daily check-in, refresh guard, next-day unlock and reset preservation passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
