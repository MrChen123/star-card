const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const file=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=user-gesture-required']});
 const issues=[];
 try{
 for(const touch of [false,true]){
  const p=await browser.newPage({viewport:{width:touch?360:1360,height:840},hasTouch:touch,isMobile:touch});
  p.setDefaultTimeout(5500);
  p.on('pageerror',e=>issues.push(String(e)));
  p.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url().slice(0,48));});
  await p.addInitScript(()=>{
   window.players=[];window.tracks=[];
   const Native=window.AudioContext;
   window.AudioContext=class MusicProbe extends Native{
    constructor(...args){super(...args);players.push(this)}
    createGain(){
     const node=super.createGain();
     if(!window.fader){window.fader=node;window.scope=this.createAnalyser();scope.fftSize=4096;node.connect(scope)}
     return node;
    }
    createBufferSource(){const src=super.createBufferSource();tracks.push(src);return src;}
   }
   window.audioStats=()=>{
    if(!window.scope)return {};
    const data=new Float32Array(scope.fftSize);scope.getFloatTimeDomainData(data);
    return {players:players.length,tracks:tracks.length,loop:tracks[0]?.loop,seconds:tracks[0]?.buffer?.duration,
     state:players[0].state,level:fader.gain.value,rms:Math.sqrt(data.reduce((a,b)=>a+b*b,0)/data.length)};
   }
  });
  const click=sel=>touch?p.tap(sel):p.click(sel);
  await p.goto(file);
  assert.equal(await p.evaluate(()=>players.length),0);
  assert.equal(await p.getAttribute('#music','data-sound'),'ready');
  await click('#single');
  await p.waitForFunction(()=>audioStats().rms>.002&&fader.gain.value>.30);
  let stats=await p.evaluate(()=>audioStats());
  assert.equal(stats.players,1);assert.equal(stats.tracks,1);assert.equal(stats.loop,true);assert.ok(Math.abs(stats.seconds-40)<.08);
  console.log(touch?'touch':'desktop','Audio output',JSON.stringify(stats));
  assert.equal(await p.getAttribute('#music','aria-pressed'),'true');
  await click('#music');await p.waitForFunction(()=>players[0].state==='suspended');
  assert.ok(await p.evaluate(()=>fader.gain.value<.001));
  assert.equal(await p.getAttribute('#music','data-sound'),'off');
  await p.reload();assert.equal(await p.getAttribute('#music','data-sound'),'off');
  await click('#auto');await p.waitForTimeout(120);
  assert.equal(await p.evaluate(()=>players.length),0);
  await click('#music');await p.waitForFunction(()=>audioStats().rms>.002);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  await p.waitForFunction(()=>players[0].state==='suspended');
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await p.waitForFunction(()=>audioStats().rms>.002&&fader.gain.value>.30&&players[0].state==='running');
  await p.evaluate(()=>{for(let i=0;i<10;++i)$('music').click()});await p.waitForTimeout(550);
  stats=await p.evaluate(()=>audioStats());
  assert.equal(stats.tracks,1);assert.equal(stats.players,1);assert.ok(stats.rms>.002);
  await p.waitForFunction(()=>!state.pending&&!locked);
  await p.evaluate(()=>{if(!$('checkin').disabled)$('checkin').click()});
  await click('#multi');await click('#skip');await p.waitForTimeout(250);
  assert.equal(await p.evaluate(()=>tracks.length),1);
  for(const w of [320,360,361,375,390,391,414,540,620,621,760,820,1024,1280]){
   await p.setViewportSize({width:w,height:900});
   let test=await p.evaluate(()=>{
    const tools=['.brand','#music','#rules','#resetBtn'].map(s=>document.querySelector(s).getBoundingClientRect());
    return tools.every((r,i)=>r.left>=0&&r.right<=innerWidth&&r.height<52&&(!i||tools[i-1].right<=r.left));
   });
   assert.ok(test,'header at '+w);
  }
  console.log('mute + persisted preference, visibility, rapid toggles, single loop and responsive header OK');
  await p.close();
 }
 assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
