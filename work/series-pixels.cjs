const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const url=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
const expected=[12,5,20,17,50,5,12,5,17,12],sum=expected.reduce((a,b)=>a+b);
const errors=[];
(async()=>{
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{
 for(const reducedMotion of ['reduce','no-preference']){
  const small=reducedMotion==='reduce',p=await b.newPage({viewport:{width:small?375:1360,height:small?810:944},isMobile:small,hasTouch:small,reducedMotion});
  p.on('pageerror',e=>errors.push(String(e)));
  const t=Date.now();await p.clock.install({time:new Date(t)});await p.clock.pauseAt(new Date(t+1600));await p.goto(url);
  await p.evaluate(()=>{
   const draws=[2350,6200,370,1800,100,9000,3100,8000,1500,4000];
   window.picks=0;
   Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=draws[window.picks++%10];return a}});
   const probe=document.createElement('canvas');probe.width=105;probe.height=44;
   const c=probe.getContext('2d',{willReadFrequently:true});
   window.statusOfTicket=()=>{
    c.clearRect(0,0,105,44);c.drawImage(foil,0,0,105,44);
    const pixels=c.getImageData(0,0,105,44).data;
    let blank=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]<128)blank++;
    return {phase,seq:sequenceRunning,burst:!!burstFrame,erased:blank/(105*44),opacity:getComputedStyle(foil).opacity,
     skip:!!$('skip').offsetWidth,serial:$('serial').textContent,history:state.history.length,
     fill:parseFloat($('fill').style.transform.slice(7)),current:$('batch').querySelector('.current')?.textContent,
     known:state.pending?.revealed,cells:Array.from($('batch').children,s=>s.lastChild.textContent),
     at:$('what').textContent,amount:$('total').textContent,balance:$('balance').textContent,skipTap:!$('skip').disabled};
   };
  });
  const run=n=>p.clock.runFor(n);
  const click=id=>p.evaluate(id=>$(id).click(),id);
  const info=()=>p.evaluate(()=>statusOfTicket());
  const finalState=async (n)=>{
   const r=await p.evaluate(()=>({picks,used:state.used,history:state.history.length,balance:state.balance,pending:state.pending,done:!sequenceRunning&&!scratchFrame&&!tip&&$('skip').hidden&&$('what').textContent==='十连总奖励',first:state.history[0].values,show:$('total').textContent}));
   assert.deepEqual(r,{picks:n*10,used:n*10,history:n,balance:2000+(sum-100)*n,pending:null,done:true,first:expected,show:sum+' 积分'});
  };
  await click('multi');
  const all=[],celebrated=new Set(),stages=Array.from({length:10},()=>[]);
  for(let t=0;t<19000;t+=90){
   const d=await info();
   if(!d.seq){
    assert.equal(d.phase,'jackpot');
    assert.ok(!d.burst,'the ten-draw summary must not replay the fireworks');
    break;
   }
   assert.ok(d.skip&&d.skipTap,'skip not available at '+t);
   assert.equal(d.history,0);
   const i=d.known;
   assert.deepEqual(d.cells,expected.map((value,index)=>index<i?'+'+value:'···'));
   if(d.phase==='auto'){
    assert.ok(!d.burst);
    assert.equal(d.opacity,'1');assert.ok(d.serial.endsWith('· '+(i+1)+'/10'));assert.equal(d.current,'#'+(i+1)+'···');
    stages[i].push(d.erased);
   }else{
    assert.equal(d.phase,expected[i-1]===50?'jackpot':'result');
    if(d.burst)celebrated.add(i);
    assert.equal(d.at,'十连第 '+i+' 张');assert.equal(d.amount,expected[i-1]+' 积分');
    if(all.at(-1)!==i)all.push(i);
   }
   await run(90);
  }
  assert.deepEqual(all,[1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual([...celebrated],reducedMotion==='reduce'?[]:[1,2,3,4,5,6,7,8,9,10]);
  for(const level of stages){
   assert.equal(level[0],0);assert.ok(level.some(x=>x>.15&&x<.7));assert.ok(level.at(-1)>.77);
   for(let j=1;j<level.length;j++)assert.ok(level[j]>=level[j-1]);
  }
  await run(900);await finalState(1);
  console.log(reducedMotion,'10 separate coats passed; first card erased (%)',stages[0].map(x=>Math.round(100*x)).join(','));
  let n=1;
  for(const [ms,should] of [[70,'auto'],[540,'auto'],[1160,'result'],[6900,'jackpot'],[14600,'result']]){
   await click('multi');await run(ms);
   const before=await info();
   console.log(reducedMotion,'skip',ms,before.phase,before.known,before.fill.toFixed(2));
   assert.ok(before.skip);assert.equal(before.phase,should);
   await click('skip');await click('skip');await finalState(++n);
   assert.ok(!(await info()).burst);
   await run(2000);await finalState(n);
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
