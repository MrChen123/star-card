const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const file=pathToFileURL(process.cwd()+'/../outputs/星愿刮刮乐-动效优化版.html').href;
const rewards=[12,50,20,17,5,5,50,5,12,17],samples=[2400,0,220,2000,9300,8777,9,5000,2700,1500];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:900,height:900}});page.setDefaultTimeout(7000);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{
   window.rewardTones=[];window.coinSounds=[];
   const Native=window.AudioContext;
   window.AudioContext=class RewardProbe extends Native{
    createOscillator(){const oscillator=super.createOscillator(),start=oscillator.start.bind(oscillator);oscillator.start=(...args)=>{rewardTones.push(oscillator.frequency.value);return start(...args)};return oscillator;}
    createBufferSource(){
     const source=super.createBufferSource(),start=source.start.bind(source);
     source.start=(...args)=>{if(!source.loop)coinSounds.push(source);return start(...args)};
     return source;
    }
   };
  });
  await page.goto(file);
  const rig=values=>page.evaluate(v=>{window.samples=v.slice();window.picks=0;Object.defineProperty(window.crypto,'getRandomValues',{configurable:true,value:a=>{a[0]=window.samples[window.picks++%window.samples.length];return a}})},values);
  await rig([2400]);await page.click('#single');await page.click('#auto');
  await page.waitForFunction(()=>!state.pending&&state.history[0]?.values[0]===12);
  assert.equal(await page.evaluate(()=>rewardTones.length),2,'ordinary positive single reward should play a two-note cue');
  assert.equal(await page.evaluate(()=>coinSounds.length),0);
  assert.ok(await page.evaluate(()=>burstFrame>0),'ordinary positive reward should celebrate');
  await page.waitForFunction(()=>!locked);
  await rig([0]);await page.click('#single');await page.click('#auto');
  await page.waitForFunction(()=>!state.pending&&state.history.length===2);
  assert.equal(await page.evaluate(()=>rewardTones.length),5,'jackpot should play its three-note cue');
  const impact=await page.evaluate(()=>{
   const sample=coinSounds[0].buffer,pcm=sample.getChannelData(0);
   const peak=ms=>{
    const start=Math.round(ms*sample.sampleRate/1000);
    return pcm.subarray(start,start+Math.round(.012*sample.sampleRate)).reduce((v,n)=>Math.max(v,Math.abs(n)),0);
   };
   return {count:coinSounds.length,launch:peak(0),quiet:peak(300),hits:coinLandings.map(peak)};
  });
  assert.equal(impact.count,1);
  assert.ok(impact.launch>.1&&impact.quiet===0&&impact.hits.length===6&&impact.hits.every(v=>v>.1));
  assert.ok(await page.evaluate(()=>burstFrame>0),'jackpot should launch fireworks');
  await page.waitForFunction(()=>!locked);
  await rig(samples);await page.click('#multi');
  await page.waitForFunction(()=>!state.pending&&state.history.length===3,{},{timeout:24000});
  const soundSummary=await page.evaluate(()=>({tones:rewardTones,values:state.history[0].values}));
  assert.equal(soundSummary.tones.length,27,'each positive ten-draw reward should sound once, with a longer jackpot cue '+JSON.stringify(soundSummary));
  assert.equal(await page.evaluate(()=>coinSounds.length),3,'one coin sound for each individual jackpot');
  await page.waitForFunction(()=>!locked);
  await rig(Array(10).fill(0));await page.click('#multi');await page.click('#skip');
  assert.equal(await page.evaluate(()=>coinSounds.length),3,'skip must not trigger a flight sound');
  await page.evaluate(()=>localStorage.setItem('lucky.orbit.scratch.v1.music','off'));
  await page.reload();
  for(const [roll,points] of [[2400,12],[0,50]]){
   await rig([roll]);await page.click('#single');await page.click('#auto');
   await page.waitForFunction(value=>!state.pending&&state.history[0]?.values[0]===value,points);
   assert.equal(await page.evaluate(()=>rewardTones.length+coinSounds.length),0,'stored mute preference should mute reward cues');
  }
  assert.deepEqual(errors,[]);
  console.log('single ordinary reward, jackpot, ten positive rewards, and stored mute preference passed');
  await page.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
