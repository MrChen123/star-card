// 一次短促的弹出声，随后是星币碰撞的金属余响。仅首次中大奖时合成。
function makeCoinSound(context){
 const rate=context.sampleRate;
 const sample=context.createBuffer(1,Math.ceil(rate*.89),rate),data=sample.getChannelData(0);
 for(let i=0;i<rate*.14;i++){
  const t=i/rate;
  data[i]=.66*Math.sin(tau*(175*t-425*t*t))*Math.min(1,500*t)*Math.exp(-42*t);
 }
 coinLandings.forEach((ms,index)=>{
  const onset=Math.round(ms*rate/1000),hz=1840+(index*317)%550;
  for(let i=0;i<rate*.14;i++){
   const t=i/rate,a=tau*hz*t;
   const ring=Math.sin(a)+.46*Math.sin(1.63*a)+.2*Math.sin(2.74*a);
   data[onset+i]+=.29*ring*Math.min(1,t*1100)*Math.exp(-46*t);
  }
 });
 return sample;
}
// 本地原创 16 小节循环。第一次游戏操作才解码一次，切换静音或前后台复用同一个音源。
function setupMusic(){
 const button=$('music'),pref=KEY+'.music',AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,volume,effects,source,bufferTask,sleepTimer,active=false,muted=false,revision=0;
 let coinSample,coinSource;
 function stopCoinSound(){
  coinSource?.stop();coinSource=null;
 }
 window.stopCoinSound=stopCoinSound;
 try{muted=localStorage.getItem(pref)==='off';}catch{}
 function label(state){
  const playing=state==='playing',blocked=state==='blocked';
  const text=blocked?'音乐暂时无法播放，点击重试':playing?'关闭背景音乐':'播放背景音乐';
  button.dataset.sound=state;button.setAttribute('aria-pressed',String(playing));
  button.setAttribute('aria-label',text);button.title=text;
 }
 function remember(value){
  muted=value;
  try{localStorage.setItem(pref,value?'off':'on');}catch{}
 }
 function fade(to,seconds){
  const now=context.currentTime,level=volume.gain;
  level.cancelScheduledValues(now);
  level.setValueAtTime(level.value,now);
  level.linearRampToValueAtTime(to,now+seconds);
 }
 function pause(immediate=false){
  revision++;clearTimeout(sleepTimer);stopCoinSound();
  if(!context)return;
  const sleep=()=>{if(context.state==='running')context.suspend().catch(()=>{});};
  fade(0,immediate?0:.1);
  if(immediate)sleep();else sleepTimer=setTimeout(sleep,125);
 }
 function ensureContext(){
  if(context)return;
  context=new AudioEngine();
  volume=context.createGain();volume.gain.value=0;volume.connect(context.destination);
  effects=context.createGain();effects.gain.value=.23;effects.connect(context.destination);
 }
 function playRewardSound(amount=0,jackpot=false,summary=false){
  if(!(amount>0)||muted||document.hidden||!AudioEngine)return;
  try{
   ensureContext();
   context.resume().catch(()=>{});
   const now=context.currentTime,base=jackpot?740:amount>=20?620:amount>=12?540:430;
   const notes=jackpot?[base,base*1.26,base*1.5]:[base,base*1.19];
   notes.forEach((frequency,index)=>{
    const start=now+index*.045,osc=context.createOscillator(),gain=context.createGain();
    osc.type=jackpot?'triangle':'sine';osc.frequency.setValueAtTime(frequency,start);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(jackpot?.22:.14,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+(jackpot?.34:.25));
    osc.connect(gain);gain.connect(effects);osc.start(start);osc.stop(start+(jackpot?.38:.29));
   });
   if(jackpot&&!summary){
    stopCoinSound();
    coinSample??=makeCoinSound(context);
    const coins=context.createBufferSource();
    coins.buffer=coinSample;coins.connect(effects);coins.start(now);
    coinSource=coins;
   }
  }catch{}
 }
 window.playRewardSound=playRewardSound;
 async function play(){
  if(muted||document.hidden||!AudioEngine)return;
  active=true;clearTimeout(sleepTimer);
  const turn=++revision;
  label('playing');
  try{
   ensureContext();
   // 在点击回调中直接唤醒音频，避免移动浏览器阻止播放。
   const resumed=context.resume();
   if(!bufferTask){
    const raw=atob($('score').textContent.trim());
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    bufferTask=context.decodeAudioData(bytes.buffer);
   }
   const [,buffer]=await Promise.all([resumed,bufferTask]);
   if(turn!==revision||muted||document.hidden){
    if(muted||document.hidden)pause(true);
    return;
   }
   if(!source){
    source=context.createBufferSource();
    source.buffer=buffer;source.loop=true;source.connect(volume);source.start();
   }
   fade(.31,.38);
  }catch{
   if(turn!==revision)return;
   active=false;bufferTask=null;label('blocked');
  }
 }
 label(muted?'off':'ready');
 if(!AudioEngine){button.hidden=true;return;}
 button.addEventListener('click',()=>{
  if(active){remember(true);active=false;pause();label('off');}
  else{remember(false);play();}
 });
 function onGameAction(){
  if(!muted&&(!active||context?.state!=='running'))play();
 }
 for(const id of ['single','multi','auto','skip'])$(id).addEventListener('click',onGameAction);
 foil.addEventListener('pointerdown',e=>{if(e.button===0)onGameAction();});
 document.addEventListener('visibilitychange',()=>{
  if(!active)return;
  if(document.hidden)pause(true);else play();
 });
}
setupMusic();
