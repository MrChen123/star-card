const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url'),fs=require('fs');
const source=fs.readFileSync('source.html','utf8'), url=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html'),content=fs.readFileSync(url,'utf8');
const errors=[],network=[];
const BASE=100,KEY='lucky.orbit.scratch.v1', sequence=[2400,0,220,2000,9300,8777,9,5000,2700,1500];
const rewards=[12,50,20,17,5,5,50,5,12,17];
function sum(arr){return arr.reduce((a,b)=>a+b,0)}
function log(...args){console.log(new Date().toISOString().slice(11,23),...args)}
for(const [start,end] of [['const START','const money'],['function rewardFor','let persistent'],['function validBatch','let state=loadState'],['function save','// 星图'],['function renderHistory','function controls'],['const values=Array.from',';save();'],['function mark','function ']]){
 const cut=t=>t.slice(t.indexOf(start),t.indexOf(end,t.indexOf(start)+start.length));
 assert.ok(cut(source).length>20);assert.equal(cut(source),cut(content),start);
}
log('unchanged prize tiers, likelihood, sampler, balance, scratch threshold, storage and ledger');
async function newPage(browser, width=1360,height=940,options={}){
 const page=await browser.newPage({viewport:{width,height},...options});
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(r.url()!==url.href)network.push(r.url())});
 await page.goto(url.href);
 return page;
}
async function rig(p,list=sequence){
 await p.evaluate(arr=>{window.samples=arr.slice();window.picks=0;Object.defineProperty(window.crypto,'getRandomValues',{configurable:true,value:a=>{a[0]=window.samples[window.picks++%window.samples.length];return a}})},list);
}
const state=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
const click=(p,id)=>p.locator('#'+id).click();
const phase=p=>p.getAttribute('body','data-phase');
const full=p=>p.waitForFunction(()=>!state.pending&&state.history.length>0,null,{timeout:18000});
async function settled(page){
 await page.waitForFunction(()=>!locked&&!sequenceRunning&&scratchFrame===0);
}
async function verify(p,expected,used=expected.length,n=1,balance=BASE-used*10+sum(expected),net=balance-BASE){
 const s=await state(p);
 assert.equal(s.pending,null);assert.equal(s.history.length,n);assert.equal(s.used,used);
 assert.deepEqual(s.history[0].values,expected);assert.equal(s.balance,balance);
 assert.equal(await p.textContent('#balance'),balance.toLocaleString('en-US'));
 assert.equal(await p.textContent('#left'),String(100-used));
 assert.equal(await p.textContent('#total'),sum(expected)+' 积分');
 assert.equal(await p.textContent('#net'),(net>0?'+':'')+net);
 assert.equal(await p.getAttribute('#prize','aria-hidden'),'false');
 assert.equal(await p.locator('#historyBody > tr:not(.more)').count(),Math.min(5,n));
}
async function reset(p){
 await click(p,'resetBtn');await click(p,'accept');
 await p.waitForFunction(()=>phase==='idle');
 assert.equal((await state(p)).used,0);assert.equal((await state(p)).balance,BASE);
 assert.ok(await p.isVisible('#friends'));
}
async function desktop(browser){
 const p=await newPage(browser);await rig(p);
 assert.equal(await phase(p),'idle');
 assert.equal(await p.locator('#friends canvas').count(),3);
 assert.equal(await p.evaluate(()=>document.querySelectorAll('[id]').length-new Set([...document.querySelectorAll('[id]')].map(e=>e.id)).size),0);
 await click(p,'rules');await click(p,'accept');
 await click(p,'single');assert.equal(await phase(p),'pending');
 assert.equal(await p.textContent('#balance'),'100');
 assert.equal(await p.getAttribute('#prize','aria-hidden'),'true');
 await p.waitForTimeout(390);
 let q=await p.locator('#coat').boundingBox();
 await p.mouse.move(q.x+10,q.y+30);await p.mouse.down();await p.mouse.move(q.x+q.width-10,q.y+30,{steps:3});await p.mouse.up();
 let ratio=await p.evaluate(()=>marks.size*128/(420*176));assert.ok(ratio>.4&&ratio<.6);
 await p.mouse.down();await p.mouse.move(q.x+10,q.y+30,{steps:3});await p.mouse.up();
 let again=await p.evaluate(()=>marks.size*128/(420*176));assert.ok(again-ratio<.03);
 await p.evaluate(()=>{
  window.motionLog=[];
  const inspect=()=>{
   if(phase==='auto'&&tip?.auto)motionLog.push([parseFloat($('fill').style.transform.slice(7)),tip.x,tip.y,previous[0],previous[1],scratchFrame,dust.length]);
   if(state.pending)requestAnimationFrame(inspect);
  };
  requestAnimationFrame(inspect);
 });
 await click(p,'auto');await full(p);
 const frames=await p.evaluate(()=>motionLog);
 assert.ok(frames.length>1);
 for(const [i,[ratio,x,y,a,b,frame,n]] of frames.entries()){
  assert.ok(ratio>=again&&frame>0&&n>0);assert.equal(x,a);assert.equal(y,b);
  if(i)assert.ok(ratio>=frames[i-1][0]);
 }
 log('partial progress continued',again.toFixed(2),'->',frames.at(-1)[0].toFixed(2),'coin and scratch endpoints matched over',frames.length,'samples');
 await full(p);await verify(p,[12]);assert.equal(await phase(p),'result');
 await settled(p);await click(p,'single');await p.reload();
 assert.equal(await phase(p),'pending');assert.equal(await p.evaluate(()=>marks.size),0);
 await click(p,'auto');await full(p);assert.equal(await phase(p),'jackpot');
 await verify(p,[50],2,2,142);
 assert.ok(await p.evaluate(()=>burstFrame>0));
 await p.waitForTimeout(1900);
 assert.ok(await p.evaluate(()=>!burstFrame&&!dustFrame&&!tip&&running.size===0));
 log('desktop mouse, overlaps, switch to auto, refresh single, jackpot particles and disposal passed');
 await rig(p);await click(p,'multi');await p.waitForFunction(()=>state.pending.revealed>=1);
 await click(p,'skip');await verify(p,rewards,12,3,142+sum(rewards)-100);
 assert.equal(await p.evaluate(()=>picks),10);
 assert.equal(await p.locator('#batch .bigwin').count(),2);
 await p.locator('td button').first().click();assert.equal(await p.locator('.details span').count(),10);
 await p.waitForTimeout(520);
 assert.ok(await p.evaluate(()=>!scratchFrame&&!sequenceRunning&&!burstFrame&&!tip&&!dustFrame));
 await click(p,'multi');await p.waitForTimeout(103);await click(p,'resetBtn');await click(p,'cancel');
 assert.equal((await state(p)).used,22);
 await reset(p);await p.waitForTimeout(900);
 assert.ok(await p.evaluate(()=>!scratchFrame&&!sequenceRunning&&!burstFrame&&!tip&&!dustFrame&&state.history.length===0&&!state.pending));
 log('skip, history, reset cancellation and reset during auto passed');
 await p.close();
}
async function batch(browser){
 const p=await newPage(browser,390,844,{isMobile:true,hasTouch:true,deviceScaleFactor:2});await rig(p);
 await p.tap('#multi');
 await p.waitForFunction(()=>state.pending.revealed===2);
 const before=await state(p);assert.deepEqual(before.pending.values,rewards);
 await p.reload();await rig(p);
 const seen=await p.evaluate(()=>state.pending.revealed);
 assert.ok(seen>=2&&seen<4);
 await p.evaluate(()=>{window.samplesSeen=[];window.panelHeights=new Set();window.cellTops=new Set();window.events=[];
 let prev=null;
 function step(t){
  const cur=state.pending?.revealed;
  if(cur!==prev){events.push([t,cur,$('balance').textContent]);prev=cur;}
  panelHeights.add(document.querySelector('.sky').clientHeight);cellTops.add($('batch').getBoundingClientRect().top);
  if(state.pending){samplesSeen.push(t);requestAnimationFrame(step);}
 }
 requestAnimationFrame(step);
 });
 await full(p);await verify(p,rewards);
 assert.equal(await p.evaluate(()=>picks),0);
 const m=await p.evaluate(()=>({heights:[...panelHeights],tops:[...cellTops],events,frames:samplesSeen.length,
  largeGaps:samplesSeen.filter((t,i)=>i>0&&t-samplesSeen[i-1]>70).length}));
 assert.equal(m.heights.length,1);assert.equal(m.tops.length,1);
 assert.deepEqual(m.events.map(a=>a[1]).slice(0,-1),Array.from({length:11-seen},(_,i)=>i+seen));
 for(const [,n,b] of m.events) if(n!=null)assert.equal(b,(BASE-n*10+sum(rewards.slice(0,n))).toLocaleString('en-US'));
 log('full auto + resumed ten draw on phone',JSON.stringify(m));
 await p.close();
}
async function touch(browser){
 const p=await newPage(browser,375,812,{isMobile:true,hasTouch:true,deviceScaleFactor:2});await rig(p,[7123]);
 await p.tap('#single');await p.waitForTimeout(410);
 const b=await p.locator('#coat').boundingBox(),c=await p.context().newCDPSession(p);
 let event=(type,x=0,y=0)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:b.x+x*b.width,y:b.y+y*b.height}]});
 await event('touchStart',.07,.23);
 for(let [x,y] of [[.9,.23],[.9,.54],[.07,.54],[.07,.8],[.9,.8]])await event('touchMove',x,y);
 await event('touchEnd');await full(p);await verify(p,[5]);assert.equal(await p.evaluate(()=>scrollY),0);
 await settled(p);await p.evaluate(()=>$('checkin').click());assert.equal((await state(p)).balance,120);await p.evaluate(()=>$('multi').click());await p.waitForTimeout(160);await p.emulateMedia({reducedMotion:'reduce'});
 assert.ok(await p.evaluate(()=>sequenceRunning&&!!state.pending&&!$('skip').hidden));
 await p.waitForFunction(()=>state.pending?.revealed>=1);
 assert.ok(await p.evaluate(()=>!burstFrame&&!tip&&document.getAnimations().length===0));
 await full(p);await verify(p,Array(10).fill(5),11,2,70,-55);
 assert.ok(await p.evaluate(()=>!locked&&!scratchFrame&&!burstFrame&&!tip));
 log('touch-only scratch + changing reduced motion mid-batch passed');await p.close();
}
async function reduced(browser){
 const p=await newPage(browser,320,760,{reducedMotion:'reduce'});await rig(p);
 await click(p,'multi');
 assert.ok(await p.evaluate(()=>sequenceRunning&&!$('skip').hidden&&state.pending?.revealed===0));
 await full(p);await verify(p,rewards);
 assert.ok(await p.evaluate(()=>document.getAnimations().length===0&&!scratchFrame&&!tip&&!locked&&friends.hidden));
 await click(p,'single');await click(p,'auto');await verify(p,[12],11,2,BASE+2+sum(rewards)-100);
 await reset(p);
 for(let i=1;i<=10;i++){
  await click(p,'multi');assert.equal(await p.isVisible('#skip'),true);
  await click(p,'skip');assert.equal((await state(p)).history.length,i);
 }
 assert.equal(await p.textContent('#left'),'0');assert.ok(await p.isDisabled('#single'));assert.ok(await p.isDisabled('#multi'));
 await click(p,'next');assert.equal(await p.textContent('#page'),'2 / 2');await click(p,'prev');
 for(const w of [320,360,375,390,414,540,575,768,830,831,930,1024,1031,1280,1536]){
  await p.setViewportSize({width:w,height:900});
  const result=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,
   crop:['#delta','#total','#what','.title','.stub','.legend','.action:not([hidden])','#batch span'].flatMap(k=>Array.from(document.querySelectorAll(k)).filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>k+' '+n.scrollWidth+'/'+n.clientWidth))}));
  assert.equal(result.over,0,'viewport overflow at '+w);assert.deepEqual(result.crop,[],'crop at '+w+' '+result.crop.join(' '));
 }
 log('reduced motion, quota, pagination, 15 viewport sizes passed');await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const checks=[];
  for(const task of [desktop,batch,touch,reduced]){
   if(process.argv[2]&&task.name!==process.argv[2])continue;
   checks.push(...await Promise.allSettled([task(browser)]));
  }
  for(const check of checks)if(check.status==='rejected'){console.error(check.reason);process.exitCode=1}
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);log('0 script/console errors, 0 external requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
